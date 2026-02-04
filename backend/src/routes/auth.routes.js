const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken } = require('../middleware/auth.middleware');
const { sendWelcomeEmail, sendPasswordResetEmail, sendOTPEmail } = require('../services/email.service');

// Store OTP codes temporarily in memory (email -> {code, userId, expiresAt})
const otpStore = new Map();

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Clean expired OTPs every minute
setInterval(() => {
  const now = Date.now();
  for (const [email, data] of otpStore.entries()) {
    if (data.expiresAt < now) {
      otpStore.delete(email);
    }
  }
}, 60000);

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères'),
  body('name').trim().notEmpty().withMessage('Le nom est requis'),
  body('role').isIn(['client', 'influencer']).withMessage('Rôle invalide')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Email invalide'),
  body('password').notEmpty().withMessage('Mot de passe requis')
];

// POST /api/auth/register - Register new user
router.post('/register', registerValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password, name, role } = req.body;

    // Check if user already exists
    const [existingUsers] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Un compte avec cet email existe déjà'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userId = uuidv4();
    await pool.query(
      `INSERT INTO users (id, email, password, name, role, is_active, email_verified)
       VALUES (?, ?, ?, ?, ?, TRUE, FALSE)`,
      [userId, email, hashedPassword, name, role]
    );

    // Create profile based on role
    const profileId = uuidv4();
    if (role === 'client') {
      await pool.query(
        `INSERT INTO client_profiles (id, user_id) VALUES (?, ?)`,
        [profileId, userId]
      );
    } else if (role === 'influencer') {
      await pool.query(
        `INSERT INTO influencer_profiles (id, user_id) VALUES (?, ?)`,
        [profileId, userId]
      );
    }

    // Generate OTP code
    const otpCode = generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    // Store OTP in memory
    otpStore.set(email, {
      code: otpCode,
      userId,
      name,
      role,
      expiresAt
    });

    // Send OTP email
    sendOTPEmail(email, name, otpCode).catch(err => {
      console.error('Failed to send OTP email:', err);
    });

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès. Veuillez vérifier votre email pour le code OTP.',
      data: {
        email,
        requiresOTP: true
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du compte'
    });
  }
});

// POST /api/auth/verify-otp - Verify OTP code
router.post('/verify-otp', [
  body('email').isEmail().normalizeEmail(),
  body('code').isLength({ min: 6, max: 6 }).withMessage('Code OTP invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, code } = req.body;

    // Check if OTP exists
    const otpData = otpStore.get(email);
    
    if (!otpData) {
      return res.status(400).json({
        success: false,
        message: 'Code OTP expiré ou invalide. Veuillez vous réinscrire.'
      });
    }

    // Check if OTP is expired
    if (Date.now() > otpData.expiresAt) {
      otpStore.delete(email);
      return res.status(400).json({
        success: false,
        message: 'Code OTP expiré. Veuillez vous réinscrire.'
      });
    }

    // Verify OTP code
    if (otpData.code !== code) {
      return res.status(400).json({
        success: false,
        message: 'Code OTP incorrect. Veuillez réessayer.'
      });
    }

    // OTP is valid - generate JWT token
    const token = jwt.sign(
      { userId: otpData.userId, email, role: otpData.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Get user data
    const [users] = await pool.query(
      'SELECT id, email, name, role, avatar FROM users WHERE id = ?',
      [otpData.userId]
    );

    // Send welcome email now that account is verified
    sendWelcomeEmail(email, otpData.name, otpData.role).catch(err => {
      console.error('Failed to send welcome email:', err);
    });

    // Clear OTP from memory
    otpStore.delete(email);

    res.json({
      success: true,
      message: 'Compte vérifié avec succès',
      data: {
        user: users[0],
        token
      }
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification du code'
    });
  }
});

// POST /api/auth/login - Login user
router.post('/login', loginValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user
    const [users] = await pool.query(
      'SELECT id, email, password, name, role, avatar, is_active FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    const user = users[0];

    // Check if account is active
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Ce compte a été désactivé'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatar
        },
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion'
    });
  }
});

// GET /api/auth/me - Get current user
router.get('/me', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let userData = { ...req.user };

    // Get profile data based on role
    if (role === 'client') {
      const [profiles] = await pool.query(
        'SELECT * FROM client_profiles WHERE user_id = ?',
        [userId]
      );
      if (profiles.length > 0) {
        const profile = profiles[0];
        // Map snake_case to camelCase
        userData.profile = {
          id: profile.id,
          userId: profile.user_id,
          company: profile.company,
          industry: profile.industry,
          website: profile.website,
          description: profile.description,
          location: profile.location,
          phone: profile.phone,
          createdAt: profile.created_at,
          updatedAt: profile.updated_at
        };
      }
    } else if (role === 'influencer') {
      const [profiles] = await pool.query(
        'SELECT * FROM influencer_profiles WHERE user_id = ?',
        [userId]
      );
      if (profiles.length > 0) {
        const profile = profiles[0];
        // Map snake_case to camelCase
        userData.profile = {
          id: profile.id,
          userId: profile.user_id,
          bio: profile.bio,
          location: profile.location,
          rating: profile.rating,
          reviewCount: profile.review_count,
          isAvailable: profile.is_available,
          priceStory: profile.price_story,
          pricePost: profile.price_post,
          priceVideo: profile.price_video,
          priceReel: profile.price_reel,
          createdAt: profile.created_at,
          updatedAt: profile.updated_at
        };

        // Get niches
        const [niches] = await pool.query(
          'SELECT niche FROM influencer_niches WHERE influencer_id = ?',
          [profile.id]
        );
        userData.profile.niches = niches.map(n => n.niche);

        // Get languages
        const [languages] = await pool.query(
          'SELECT language FROM influencer_languages WHERE influencer_id = ?',
          [profile.id]
        );
        userData.profile.languages = languages.map(l => l.language);

        // Get social accounts
        const [socialAccounts] = await pool.query(
          'SELECT * FROM social_accounts WHERE influencer_id = ?',
          [profile.id]
        );
        userData.profile.socialAccounts = socialAccounts.map(sa => ({
          id: sa.id,
          influencerId: sa.influencer_id,
          platform: sa.platform,
          username: sa.username,
          followers: sa.followers,
          url: sa.url,
          isVerified: sa.is_verified,
          createdAt: sa.created_at,
          updatedAt: sa.updated_at
        }));
      }
    }

    res.json({
      success: true,
      data: userData
    });

  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des données utilisateur'
    });
  }
});

// POST /api/auth/forgot-password - Request password reset
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const { email } = req.body;

    const [users] = await pool.query(
      'SELECT id, name FROM users WHERE email = ?',
      [email]
    );

    // Always return success to prevent email enumeration
    if (users.length === 0) {
      return res.json({
        success: true,
        message: 'Si un compte existe avec cet email, vous recevrez un lien de réinitialisation'
      });
    }

    const user = users[0];

    // Generate reset token
    const resetToken = uuidv4();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    // Delete existing tokens
    await pool.query(
      'DELETE FROM password_reset_tokens WHERE user_id = ?',
      [user.id]
    );

    // Save new token
    await pool.query(
      `INSERT INTO password_reset_tokens (id, user_id, token, expires_at)
       VALUES (?, ?, ?, ?)`,
      [uuidv4(), user.id, resetToken, expiresAt]
    );

    // Send reset email
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    sendPasswordResetEmail(email, user.name, resetLink).catch(err => {
      console.error('Failed to send reset email:', err);
    });

    res.json({
      success: true,
      message: 'Si un compte existe avec cet email, vous recevrez un lien de réinitialisation'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la demande de réinitialisation'
    });
  }
});

// POST /api/auth/reset-password - Reset password with token
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 })
], async (req, res) => {
  try {
    const { token, password } = req.body;

    // Find valid token
    const [tokens] = await pool.query(
      `SELECT * FROM password_reset_tokens 
       WHERE token = ? AND expires_at > NOW()`,
      [token]
    );

    if (tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }

    const resetToken = tokens[0];

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, resetToken.user_id]
    );

    // Delete used token
    await pool.query(
      'DELETE FROM password_reset_tokens WHERE id = ?',
      [resetToken.id]
    );

    res.json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la réinitialisation du mot de passe'
    });
  }
});

// POST /api/auth/change-password - Change password (authenticated)
router.post('/change-password', verifyToken, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 })
], async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Get current password
    const [users] = await pool.query(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, users[0].password);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({
      success: true,
      message: 'Mot de passe modifié avec succès'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du changement de mot de passe'
    });
  }
});

module.exports = router;
