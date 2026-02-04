const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken, optionalAuth } = require('../middleware/auth.middleware');

// GET /api/reviews - Get reviews for a user
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { userId, page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur requis'
      });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [reviews] = await pool.query(
      `SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar,
              c.title as campaign_title
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       LEFT JOIN campaigns c ON r.campaign_id = c.id
       WHERE r.reviewed_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), offset]
    );

    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM reviews WHERE reviewed_id = ?',
      [userId]
    );

    const [avgResult] = await pool.query(
      'SELECT AVG(rating) as average FROM reviews WHERE reviewed_id = ?',
      [userId]
    );

    res.json({
      success: true,
      data: {
        reviews,
        stats: {
          total: countResult[0].total,
          average: avgResult[0].average ? parseFloat(avgResult[0].average).toFixed(1) : 0
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis'
    });
  }
});

// GET /api/reviews/my - Get current user's received reviews
router.get('/my', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [reviews] = await pool.query(
      `SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar,
              c.title as campaign_title
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       LEFT JOIN campaigns c ON r.campaign_id = c.id
       WHERE r.reviewed_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), offset]
    );

    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM reviews WHERE reviewed_id = ?',
      [userId]
    );

    const [avgResult] = await pool.query(
      'SELECT AVG(rating) as average FROM reviews WHERE reviewed_id = ?',
      [userId]
    );

    // Get rating distribution
    const [distribution] = await pool.query(
      `SELECT rating, COUNT(*) as count 
       FROM reviews 
       WHERE reviewed_id = ? 
       GROUP BY rating 
       ORDER BY rating DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        reviews,
        stats: {
          total: countResult[0].total,
          average: avgResult[0].average ? parseFloat(avgResult[0].average).toFixed(1) : 0,
          distribution: distribution
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get my reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis'
    });
  }
});

// POST /api/reviews - Create a review
router.post('/', verifyToken, [
  body('reviewedId').notEmpty().withMessage('ID de l\'utilisateur à évaluer requis'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Note invalide (1-5)'),
  body('comment').trim().notEmpty().withMessage('Commentaire requis')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const reviewerId = req.user.id;
    const { reviewedId, rating, comment, campaignId } = req.body;

    // Can't review yourself
    if (reviewerId === reviewedId) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas vous évaluer vous-même'
      });
    }

    // Check if reviewed user exists
    const [users] = await pool.query(
      'SELECT id, role FROM users WHERE id = ? AND is_active = TRUE',
      [reviewedId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // If campaignId provided, verify collaboration exists and is completed
    if (campaignId) {
      const [collaborations] = await pool.query(
        `SELECT col.* FROM collaborations col
         JOIN campaigns c ON col.campaign_id = c.id
         WHERE col.campaign_id = ? 
         AND col.status = 'completed'
         AND ((col.influencer_id = ? AND c.client_id = ?) OR (col.influencer_id = ? AND c.client_id = ?))`,
        [campaignId, reviewedId, reviewerId, reviewerId, reviewedId]
      );

      if (collaborations.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez évaluer que les collaborations terminées'
        });
      }

      // Check if already reviewed for this campaign
      const [existingReview] = await pool.query(
        'SELECT id FROM reviews WHERE reviewer_id = ? AND reviewed_id = ? AND campaign_id = ?',
        [reviewerId, reviewedId, campaignId]
      );

      if (existingReview.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Vous avez déjà évalué cette collaboration'
        });
      }
    }

    // Create review
    const reviewId = uuidv4();
    await pool.query(
      `INSERT INTO reviews (id, reviewer_id, reviewed_id, campaign_id, rating, comment)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [reviewId, reviewerId, reviewedId, campaignId || null, rating, comment]
    );

    // Update influencer rating if reviewed is influencer
    if (users[0].role === 'influencer') {
      const [avgResult] = await pool.query(
        'SELECT AVG(rating) as average, COUNT(*) as count FROM reviews WHERE reviewed_id = ?',
        [reviewedId]
      );

      await pool.query(
        `UPDATE influencer_profiles 
         SET rating = ?, review_count = ?
         WHERE user_id = ?`,
        [avgResult[0].average, avgResult[0].count, reviewedId]
      );
    }

    // Create notification
    await pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, related_id)
       VALUES (?, ?, 'review', ?, ?, ?)`,
      [
        uuidv4(),
        reviewedId,
        'Nouvel avis reçu',
        `${req.user.name} vous a laissé un avis (${rating}/5)`,
        reviewId
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Avis créé avec succès',
      data: { id: reviewId }
    });

  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'avis'
    });
  }
});

// DELETE /api/reviews/:id - Delete a review (admin only)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Check ownership or admin
    const [reviews] = await pool.query(
      'SELECT * FROM reviews WHERE id = ?',
      [id]
    );

    if (reviews.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    if (reviews[0].reviewer_id !== userId && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    const reviewedId = reviews[0].reviewed_id;

    // Delete review
    await pool.query('DELETE FROM reviews WHERE id = ?', [id]);

    // Update influencer rating
    const [users] = await pool.query(
      'SELECT role FROM users WHERE id = ?',
      [reviewedId]
    );

    if (users.length > 0 && users[0].role === 'influencer') {
      const [avgResult] = await pool.query(
        'SELECT AVG(rating) as average, COUNT(*) as count FROM reviews WHERE reviewed_id = ?',
        [reviewedId]
      );

      await pool.query(
        `UPDATE influencer_profiles 
         SET rating = COALESCE(?, 0), review_count = ?
         WHERE user_id = ?`,
        [avgResult[0].average, avgResult[0].count, reviewedId]
      );
    }

    res.json({
      success: true,
      message: 'Avis supprimé avec succès'
    });

  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'avis'
    });
  }
});

// GET /api/reviews/pending - Get collaborations that need to be reviewed
router.get('/pending', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let sql, params;

    if (role === 'influencer') {
      // Get completed collaborations where influencer hasn't reviewed the client yet
      sql = `
        SELECT col.id as collaboration_id, col.campaign_id,
               c.title as campaign_title,
               u.id as client_id, u.name as client_name, u.avatar as client_avatar,
               cp.company as client_company,
               col.completed_at
        FROM collaborations col
        JOIN campaigns c ON col.campaign_id = c.id
        JOIN users u ON c.client_id = u.id
        LEFT JOIN client_profiles cp ON u.id = cp.user_id
        WHERE col.influencer_id = ?
        AND col.status = 'completed'
        AND NOT EXISTS (
          SELECT 1 FROM reviews r 
          WHERE r.reviewer_id = ? 
          AND r.reviewed_id = u.id 
          AND r.campaign_id = col.campaign_id
        )
        ORDER BY col.updated_at DESC
      `;
      params = [userId, userId];
    } else if (role === 'client') {
      // Get completed collaborations where client hasn't reviewed the influencer yet
      sql = `
        SELECT col.id as collaboration_id, col.campaign_id,
               c.title as campaign_title,
               u.id as influencer_id, u.name as influencer_name, u.avatar as influencer_avatar,
               ip.rating as influencer_rating,
               col.completed_at
        FROM collaborations col
        JOIN campaigns c ON col.campaign_id = c.id
        JOIN users u ON col.influencer_id = u.id
        LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
        WHERE c.client_id = ?
        AND col.status = 'completed'
        AND NOT EXISTS (
          SELECT 1 FROM reviews r 
          WHERE r.reviewer_id = ? 
          AND r.reviewed_id = u.id 
          AND r.campaign_id = col.campaign_id
        )
        ORDER BY col.updated_at DESC
      `;
      params = [userId, userId];
    } else {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    const [rows] = await pool.query(sql, params);

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error('Get pending reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des collaborations à évaluer'
    });
  }
});

module.exports = router;
