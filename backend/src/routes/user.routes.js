const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { body, validationResult, query } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken, optionalAuth } = require('../middleware/auth.middleware');

// GET /api/users/profile - Get current user's full profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // Get basic user info
    const [users] = await pool.query(
      `SELECT id, email, name, role, avatar, is_active, created_at
       FROM users WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const user = users[0];

    if (userRole === 'influencer') {
      // Get influencer profile
      const [profiles] = await pool.query(
        `SELECT id, bio, location, rating, review_count, is_available,
                price_story, price_post, price_video, price_reel
         FROM influencer_profiles WHERE user_id = ?`,
        [userId]
      );

      if (profiles.length > 0) {
        const profile = profiles[0];
        user.bio = profile.bio;
        user.location = profile.location;
        user.rating = profile.rating;
        user.reviewCount = profile.review_count;
        user.isAvailable = profile.is_available;
        user.pricing = {
          story: profile.price_story,
          post: profile.price_post,
          video: profile.price_video,
          reel: profile.price_reel
        };

        // Get niches
        const [niches] = await pool.query(
          `SELECT niche FROM influencer_niches WHERE influencer_id = ?`,
          [profile.id]
        );
        user.niches = niches.map(n => n.niche);

        // Get languages
        const [languages] = await pool.query(
          `SELECT language FROM influencer_languages WHERE influencer_id = ?`,
          [profile.id]
        );
        user.languages = languages.map(l => l.language);

        // Get social accounts
        const [accounts] = await pool.query(
          `SELECT platform, username, followers, url, is_verified
           FROM social_accounts WHERE influencer_id = ?`,
          [profile.id]
        );
        user.socialAccounts = accounts.map(acc => ({
          platform: acc.platform,
          username: acc.username,
          followers: acc.followers,
          url: acc.url,
          isVerified: acc.is_verified
        }));

        // Calculate total followers
        user.totalFollowers = accounts.reduce((sum, acc) => sum + (acc.followers || 0), 0);
      }
    } else if (userRole === 'client') {
      // Get client profile
      const [profiles] = await pool.query(
        `SELECT company, industry, website, description
         FROM client_profiles WHERE user_id = ?`,
        [userId]
      );

      if (profiles.length > 0) {
        const profile = profiles[0];
        user.companyName = profile.company;
        user.companyDescription = profile.description;
        user.website = profile.website;
        user.industry = profile.industry;
      }
    }

    return res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du profil'
    });
  }
});

// GET /api/users/influencers - Get all influencers (with filters)
router.get('/influencers', optionalAuth, async (req, res) => {
  try {
    const { 
      niche, 
      platform, 
      minFollowers, 
      maxFollowers,
      minPrice,
      maxPrice,
      location,
      available,
      search,
      page = 1,
      limit = 10,
      sortBy = 'rating',
      sortOrder = 'DESC'
    } = req.query;

    let whereConditions = ['u.role = "influencer"', 'u.is_active = TRUE'];
    let params = [];

    // Search by name
    if (search) {
      whereConditions.push('u.name LIKE ?');
      params.push(`%${search}%`);
    }

    // Filter by location
    if (location) {
      whereConditions.push('ip.location LIKE ?');
      params.push(`%${location}%`);
    }

    // Filter by availability
    if (available === 'true') {
      whereConditions.push('ip.is_available = TRUE');
    }

    // Build query
    let sql = `
      SELECT DISTINCT
        u.id, u.email, u.name, u.avatar, u.created_at,
        ip.id as profile_id, ip.bio, ip.location, ip.rating, ip.review_count,
        ip.is_available, ip.price_story, ip.price_post, ip.price_video, ip.price_reel
      FROM users u
      LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
      WHERE ${whereConditions.join(' AND ')}
    `;

    // Filter by niche
    if (niche) {
      sql = `
        SELECT DISTINCT
          u.id, u.email, u.name, u.avatar, u.created_at,
          ip.id as profile_id, ip.bio, ip.location, ip.rating, ip.review_count,
          ip.is_available, ip.price_story, ip.price_post, ip.price_video, ip.price_reel
        FROM users u
        LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
        LEFT JOIN influencer_niches iniche ON ip.id = iniche.influencer_id
        WHERE ${whereConditions.join(' AND ')} AND iniche.niche = ?
      `;
      params.push(niche);
    }

    // Filter by platform
    if (platform) {
      sql = `
        SELECT DISTINCT
          u.id, u.email, u.name, u.avatar, u.created_at,
          ip.id as profile_id, ip.bio, ip.location, ip.rating, ip.review_count,
          ip.is_available, ip.price_story, ip.price_post, ip.price_video, ip.price_reel
        FROM users u
        LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
        LEFT JOIN social_accounts sa ON ip.id = sa.influencer_id
        WHERE ${whereConditions.join(' AND ')} AND sa.platform = ?
      `;
      params.push(platform);
    }

    // Sorting
    const validSortFields = ['rating', 'review_count', 'created_at', 'name'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'rating';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    
    sql += ` ORDER BY ip.${sortField} ${order}`;

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const [influencers] = await pool.query(sql, params);

    // Get requester info for collaboration check
    const requesterId = req.user?.id;
    const requesterRole = req.user?.role;

    // Get additional data for each influencer and map field names
    for (let influencer of influencers) {
      // Check if there's an accepted collaboration between the requester and this influencer
      let hasActiveCollaboration = false;
      if (requesterId && requesterRole === 'client') {
        const [collaborations] = await pool.query(
          `SELECT COUNT(*) as count 
           FROM collaborations col
           JOIN campaigns c ON col.campaign_id = c.id
           WHERE col.influencer_id = ? 
           AND c.client_id = ? 
           AND col.status = 'accepted'`,
          [influencer.id, requesterId]
        );
        hasActiveCollaboration = collaborations[0].count > 0;
      }

      // Map snake_case to camelCase
      influencer.isAvailable = influencer.is_available;
      influencer.reviewCount = influencer.review_count;
      influencer.priceStory = influencer.price_story;
      influencer.pricePost = influencer.price_post;
      influencer.priceVideo = influencer.price_video;
      influencer.priceReel = influencer.price_reel;
      influencer.profileId = influencer.profile_id;
      
      // Remove snake_case fields
      delete influencer.is_available;
      delete influencer.review_count;
      delete influencer.price_story;
      delete influencer.price_post;
      delete influencer.price_video;
      delete influencer.price_reel;
      delete influencer.profile_id;
      
      if (influencer.profileId) {
        // Get niches
        const [niches] = await pool.query(
          'SELECT niche FROM influencer_niches WHERE influencer_id = ?',
          [influencer.profileId]
        );
        influencer.niches = niches.map(n => n.niche);

        // Get social accounts
        const [socialAccounts] = await pool.query(
          'SELECT platform, username, followers, url, is_verified FROM social_accounts WHERE influencer_id = ?',
          [influencer.profileId]
        );
        // Map social accounts fields and hide sensitive info if no active collaboration
        influencer.socialAccounts = socialAccounts.map(sa => ({
          platform: sa.platform,
          username: hasActiveCollaboration ? sa.username : '***',
          followers: sa.followers,
          url: hasActiveCollaboration ? sa.url : null,
          isVerified: sa.is_verified
        }));
      }

      // Hide email if no active collaboration
      if (!hasActiveCollaboration) {
        influencer.email = null;
      }

      // Add flag to indicate if contact info is hidden
      influencer.contactInfoHidden = !hasActiveCollaboration;
    }

    // Get total count
    const [countResult] = await pool.query(
      'SELECT COUNT(DISTINCT u.id) as total FROM users u LEFT JOIN influencer_profiles ip ON u.id = ip.user_id WHERE u.role = "influencer" AND u.is_active = TRUE'
    );

    res.json({
      success: true,
      data: {
        influencers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get influencers error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des influenceurs'
    });
  }
});

// GET /api/users/influencers/:id - Get single influencer
router.get('/influencers/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user?.id;
    const requesterRole = req.user?.role;

    const [users] = await pool.query(
      `SELECT u.id, u.email, u.name, u.avatar, u.created_at,
              ip.id as profile_id, ip.bio, ip.location, ip.rating, ip.review_count,
              ip.is_available, ip.price_story, ip.price_post, ip.price_video, ip.price_reel
       FROM users u
       LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
       WHERE u.id = ? AND u.role = 'influencer' AND u.is_active = TRUE`,
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Influenceur non trouvé'
      });
    }

    const influencer = users[0];

    // Check if there's an accepted collaboration between the requester and this influencer
    let hasActiveCollaboration = false;
    if (requesterId && requesterRole === 'client') {
      const [collaborations] = await pool.query(
        `SELECT COUNT(*) as count 
         FROM collaborations col
         JOIN campaigns c ON col.campaign_id = c.id
         WHERE col.influencer_id = ? 
         AND c.client_id = ? 
         AND col.status = 'accepted'`,
        [id, requesterId]
      );
      hasActiveCollaboration = collaborations[0].count > 0;
    }

    // Map snake_case to camelCase
    influencer.isAvailable = influencer.is_available;
    influencer.reviewCount = influencer.review_count;
    influencer.priceStory = influencer.price_story;
    influencer.pricePost = influencer.price_post;
    influencer.priceVideo = influencer.price_video;
    influencer.priceReel = influencer.price_reel;
    influencer.profileId = influencer.profile_id;
    influencer.createdAt = influencer.created_at;
    
    // Remove snake_case fields
    delete influencer.is_available;
    delete influencer.review_count;
    delete influencer.price_story;
    delete influencer.price_post;
    delete influencer.price_video;
    delete influencer.price_reel;
    delete influencer.profile_id;
    delete influencer.created_at;

    if (influencer.profileId) {
      // Get niches
      const [niches] = await pool.query(
        'SELECT niche FROM influencer_niches WHERE influencer_id = ?',
        [influencer.profileId]
      );
      influencer.niches = niches.map(n => n.niche);

      // Get languages
      const [languages] = await pool.query(
        'SELECT language FROM influencer_languages WHERE influencer_id = ?',
        [influencer.profileId]
      );
      influencer.languages = languages.map(l => l.language);

      // Get social accounts
      const [socialAccounts] = await pool.query(
        'SELECT platform, username, followers, url, is_verified FROM social_accounts WHERE influencer_id = ?',
        [influencer.profileId]
      );
      
      // Hide sensitive info if no active collaboration
      influencer.socialAccounts = socialAccounts.map(sa => ({
        platform: sa.platform,
        username: hasActiveCollaboration ? sa.username : '***',
        followers: sa.followers,
        url: hasActiveCollaboration ? sa.url : null,
        isVerified: sa.is_verified
      }));

      // Get reviews
      const [reviews] = await pool.query(
        `SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar
         FROM reviews r
         JOIN users u ON r.reviewer_id = u.id
         WHERE r.reviewed_id = ?
         ORDER BY r.created_at DESC
         LIMIT 10`,
        [id]
      );
      influencer.reviews = reviews.map(r => ({
        ...r,
        reviewerName: r.reviewer_name,
        reviewerAvatar: r.reviewer_avatar,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      }));
    }

    // Hide email if no active collaboration
    if (!hasActiveCollaboration) {
      influencer.email = null;
    }

    // Add flag to indicate if contact info is hidden
    influencer.contactInfoHidden = !hasActiveCollaboration;

    res.json({
      success: true,
      data: influencer
    });

  } catch (error) {
    console.error('Get influencer error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'influenceur'
    });
  }
});

// GET /api/users/clients - Get all clients (admin only or limited info)
router.get('/clients', optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    let whereConditions = ['u.role = "client"', 'u.is_active = TRUE'];
    let params = [];

    if (search) {
      whereConditions.push('(u.name LIKE ? OR cp.company LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [clients] = await pool.query(
      `SELECT u.id, u.name, u.avatar, u.created_at,
              cp.company, cp.industry, cp.website, cp.location
       FROM users u
       LEFT JOIN client_profiles cp ON u.id = cp.user_id
       WHERE ${whereConditions.join(' AND ')}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM users u WHERE u.role = 'client' AND u.is_active = TRUE`
    );

    res.json({
      success: true,
      data: {
        clients,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des clients'
    });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const updates = req.body;

    // Update basic user info
    if (updates.name || updates.avatar) {
      const userUpdates = [];
      const userParams = [];

      if (updates.name) {
        userUpdates.push('name = ?');
        userParams.push(updates.name);
      }
      if (updates.avatar) {
        userUpdates.push('avatar = ?');
        userParams.push(updates.avatar);
      }

      if (userUpdates.length > 0) {
        userParams.push(userId);
        await pool.query(
          `UPDATE users SET ${userUpdates.join(', ')} WHERE id = ?`,
          userParams
        );
      }
    }

    // Update role-specific profile
    if (role === 'client') {
      const { company, industry, website, description, location } = updates;
      await pool.query(
        `UPDATE client_profiles 
         SET company = COALESCE(?, company),
             industry = COALESCE(?, industry),
             website = COALESCE(?, website),
             description = COALESCE(?, description),
             location = COALESCE(?, location)
         WHERE user_id = ?`,
        [company, industry, website, description, location, userId]
      );
    } else if (role === 'influencer') {
      const { bio, location, isAvailable, pricing, niches, languages, socialAccounts } = updates;

      // Get profile ID
      const [profiles] = await pool.query(
        'SELECT id FROM influencer_profiles WHERE user_id = ?',
        [userId]
      );

      if (profiles.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Profil non trouvé'
        });
      }

      const profileId = profiles[0].id;

      // Update basic profile
      await pool.query(
        `UPDATE influencer_profiles 
         SET bio = COALESCE(?, bio),
             location = COALESCE(?, location),
             is_available = COALESCE(?, is_available),
             price_story = COALESCE(?, price_story),
             price_post = COALESCE(?, price_post),
             price_video = COALESCE(?, price_video),
             price_reel = COALESCE(?, price_reel)
         WHERE id = ?`,
        [
          bio, location, isAvailable,
          pricing?.story, pricing?.post, pricing?.video, pricing?.reel,
          profileId
        ]
      );

      // Update niches
      if (niches && Array.isArray(niches)) {
        await pool.query('DELETE FROM influencer_niches WHERE influencer_id = ?', [profileId]);
        for (const niche of niches) {
          await pool.query(
            'INSERT INTO influencer_niches (id, influencer_id, niche) VALUES (?, ?, ?)',
            [uuidv4(), profileId, niche]
          );
        }
      }

      // Update languages
      if (languages && Array.isArray(languages)) {
        await pool.query('DELETE FROM influencer_languages WHERE influencer_id = ?', [profileId]);
        for (const language of languages) {
          await pool.query(
            'INSERT INTO influencer_languages (id, influencer_id, language) VALUES (?, ?, ?)',
            [uuidv4(), profileId, language]
          );
        }
      }

      // Update social accounts
      if (socialAccounts && Array.isArray(socialAccounts)) {
        await pool.query('DELETE FROM social_accounts WHERE influencer_id = ?', [profileId]);
        for (const account of socialAccounts) {
          await pool.query(
            `INSERT INTO social_accounts (id, influencer_id, platform, username, followers, url, is_verified)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [uuidv4(), profileId, account.platform, account.username, account.followers || 0, account.url, account.isVerified || false]
          );
        }
      }
    }

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès'
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du profil'
    });
  }
});

// GET /api/users/:id - Get user by ID (client profile)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user?.id;
    const requesterRole = req.user?.role;

    const [users] = await pool.query(
      'SELECT id, email, name, role, avatar, created_at FROM users WHERE id = ? AND is_active = TRUE',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const user = users[0];

    // Check if there's an accepted collaboration between the requester and this client
    let hasActiveCollaboration = false;
    if (requesterId && requesterRole === 'influencer' && user.role === 'client') {
      const [collaborations] = await pool.query(
        `SELECT COUNT(*) as count 
         FROM collaborations col
         JOIN campaigns c ON col.campaign_id = c.id
         WHERE col.influencer_id = ? 
         AND c.client_id = ? 
         AND col.status = 'accepted'`,
        [requesterId, id]
      );
      hasActiveCollaboration = collaborations[0].count > 0;
    }

    // Get profile based on role
    if (user.role === 'client') {
      const [profiles] = await pool.query(
        'SELECT company, industry, website, location FROM client_profiles WHERE user_id = ?',
        [id]
      );
      if (profiles.length > 0) {
        user.profile = profiles[0];
      }
      
      // Hide email if no active collaboration
      if (!hasActiveCollaboration) {
        user.email = null;
      }
      user.contactInfoHidden = !hasActiveCollaboration;
    } else if (user.role === 'influencer') {
      const [profiles] = await pool.query(
        'SELECT * FROM influencer_profiles WHERE user_id = ?',
        [id]
      );
      if (profiles.length > 0) {
        user.profile = profiles[0];
      }
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'utilisateur'
    });
  }
});

module.exports = router;
