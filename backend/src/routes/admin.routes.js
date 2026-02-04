const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');

// All routes require admin role
router.use(verifyToken, requireRole('admin'));

// GET /api/admin/dashboard - Get admin dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    // Get user counts
    const [userCounts] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN role = 'client' THEN 1 ELSE 0 END) as clients,
        SUM(CASE WHEN role = 'influencer' THEN 1 ELSE 0 END) as influencers,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END) as inactive
      FROM users
    `);

    // Get campaign counts
    const [campaignCounts] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
      FROM campaigns
    `);

    // Get collaboration counts
    const [collaborationCounts] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM collaborations
    `);

    // Get report counts
    const [reportCounts] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
      FROM reports
    `);

    // Get recent activity
    const [recentUsers] = await pool.query(`
      SELECT id, name, email, role, created_at 
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    const [recentCampaigns] = await pool.query(`
      SELECT c.id, c.title, c.status, c.created_at, u.name as client_name
      FROM campaigns c
      JOIN users u ON c.client_id = u.id
      ORDER BY c.created_at DESC 
      LIMIT 5
    `);

    // Get monthly stats
    const [monthlyUsers] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY month
      ORDER BY month
    `);

    res.json({
      success: true,
      data: {
        users: userCounts[0],
        campaigns: campaignCounts[0],
        collaborations: collaborationCounts[0],
        reports: reportCounts[0],
        recentUsers,
        recentCampaigns,
        monthlyUsers
      }
    });

  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
});

// GET /api/admin/users - Get all users
router.get('/users', async (req, res) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;

    let whereConditions = [];
    let params = [];

    if (role) {
      whereConditions.push('role = ?');
      params.push(role);
    }

    if (status === 'active') {
      whereConditions.push('is_active = TRUE');
    } else if (status === 'inactive') {
      whereConditions.push('is_active = FALSE');
    }

    if (search) {
      whereConditions.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [users] = await pool.query(
      `SELECT id, email, name, role, avatar, is_active, email_verified, created_at
       FROM users
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    );

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get admin users error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs'
    });
  }
});

// GET /api/admin/users/:id - Get user details
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    const user = users[0];
    delete user.password;

    // Get profile based on role
    if (user.role === 'client') {
      const [profiles] = await pool.query(
        'SELECT * FROM client_profiles WHERE user_id = ?',
        [id]
      );
      if (profiles.length > 0) {
        user.profile = profiles[0];
      }
    } else if (user.role === 'influencer') {
      const [profiles] = await pool.query(
        'SELECT * FROM influencer_profiles WHERE user_id = ?',
        [id]
      );
      if (profiles.length > 0) {
        user.profile = profiles[0];
      }
    }

    // Get activity stats
    const [campaigns] = await pool.query(
      'SELECT COUNT(*) as count FROM campaigns WHERE client_id = ?',
      [id]
    );
    const [collaborations] = await pool.query(
      'SELECT COUNT(*) as count FROM collaborations WHERE influencer_id = ?',
      [id]
    );
    const [reviews] = await pool.query(
      'SELECT COUNT(*) as count, AVG(rating) as avg FROM reviews WHERE reviewed_id = ?',
      [id]
    );

    user.stats = {
      campaigns: campaigns[0].count,
      collaborations: collaborations[0].count,
      reviews: reviews[0].count,
      avgRating: reviews[0].avg
    };

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get admin user error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'utilisateur'
    });
  }
});

// PUT /api/admin/users/:id - Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, isActive, emailVerified } = req.body;

    // Check if user exists
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Update user
    await pool.query(
      `UPDATE users 
       SET name = COALESCE(?, name),
           email = COALESCE(?, email),
           role = COALESCE(?, role),
           is_active = COALESCE(?, is_active),
           email_verified = COALESCE(?, email_verified)
       WHERE id = ?`,
      [name, email, role, isActive, emailVerified, id]
    );

    res.json({
      success: true,
      message: 'Utilisateur mis à jour avec succès'
    });

  } catch (error) {
    console.error('Update admin user error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'utilisateur'
    });
  }
});

// PUT /api/admin/users/:id/toggle-status - Toggle user active status
router.put('/users/:id/toggle-status', async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deactivating yourself
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas désactiver votre propre compte'
      });
    }

    const [result] = await pool.query(
      'UPDATE users SET is_active = NOT is_active WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Statut de l\'utilisateur modifié'
    });

  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification du statut'
    });
  }
});

// DELETE /api/admin/users/:id - Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deleting yourself
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer votre propre compte'
      });
    }

    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'utilisateur'
    });
  }
});

// GET /api/admin/campaigns - Get all campaigns
router.get('/campaigns', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;

    let whereConditions = [];
    let params = [];

    if (status) {
      whereConditions.push('c.status = ?');
      params.push(status);
    }

    if (search) {
      whereConditions.push('c.title LIKE ?');
      params.push(`%${search}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [campaigns] = await pool.query(
      `SELECT c.*, u.name as client_name, u.email as client_email
       FROM campaigns c
       JOIN users u ON c.client_id = u.id
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM campaigns c ${whereClause}`,
      params
    );

    res.json({
      success: true,
      data: {
        campaigns,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get admin campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des campagnes'
    });
  }
});

// PUT /api/admin/campaigns/:id/status - Update campaign status
router.put('/campaigns/:id/status', [
  body('status').isIn(['draft', 'active', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const [result] = await pool.query(
      'UPDATE campaigns SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Statut de la campagne mis à jour'
    });

  } catch (error) {
    console.error('Update campaign status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut'
    });
  }
});

// DELETE /api/admin/campaigns/:id - Delete campaign
router.delete('/campaigns/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if campaign exists
    const [campaigns] = await pool.query('SELECT id, title FROM campaigns WHERE id = ?', [id]);
    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    // Delete campaign (cascading deletes will handle related records)
    await pool.query('DELETE FROM campaigns WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Campagne supprimée avec succès'
    });

  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la campagne'
    });
  }
});

// GET /api/admin/analytics - Get platform analytics
router.get('/analytics', async (req, res) => {
  try {
    // Get total counts
    const [userCounts] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN role = 'influencer' THEN 1 ELSE 0 END) as totalInfluencers,
        SUM(CASE WHEN role = 'client' THEN 1 ELSE 0 END) as totalClients
      FROM users WHERE is_active = TRUE
    `);

    // Get active campaigns count
    const [campaignCounts] = await pool.query(`
      SELECT COUNT(*) as activeCampaigns
      FROM campaigns 
      WHERE status = 'active'
    `);

    // Get all collaborations (not just completed)
    const [collaborationCounts] = await pool.query(`
      SELECT COUNT(*) as completedCollaborations
      FROM collaborations
    `);

    // Get revenue (sum of completed collaboration budgets)
    const [revenue] = await pool.query(`
      SELECT CAST(COALESCE(SUM(proposed_price), 0) AS DECIMAL(10,2)) as totalRevenue
      FROM collaborations 
      WHERE status = 'completed'
    `);

    // Get total volume (sum of all campaign budgets)
    const [volume] = await pool.query(`
      SELECT CAST(COALESCE(SUM(budget_max), 0) AS DECIMAL(10,2)) as totalVolume
      FROM campaigns
    `);

    // Users by month
    const [usersByMonth] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        role,
        COUNT(*) as count
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY month, role
      ORDER BY month
    `);

    // Top influencers with niches
    const [topInfluencers] = await pool.query(`
      SELECT u.id, u.name, u.avatar, ip.rating, ip.review_count,
             COUNT(DISTINCT col.id) as collaboration_count,
             GROUP_CONCAT(DISTINCT infl_n.niche) as niches
      FROM users u
      JOIN influencer_profiles ip ON u.id = ip.user_id
      LEFT JOIN collaborations col ON u.id = col.influencer_id AND col.status = 'completed'
      LEFT JOIN influencer_niches infl_n ON ip.id = infl_n.influencer_id
      WHERE u.role = 'influencer' AND u.is_active = TRUE
      GROUP BY u.id, u.name, u.avatar, ip.rating, ip.review_count
      ORDER BY collaboration_count DESC, ip.rating DESC
      LIMIT 10
    `);

    // Format top influencers with niches array
    const formattedInfluencers = topInfluencers.map(inf => ({
      ...inf,
      niches: inf.niches ? inf.niches.split(',') : []
    }));

    // Calculate monthly users for chart
    const monthlyUsers = usersByMonth.reduce((acc, row) => {
      const existing = acc.find(item => item.month === row.month);
      if (existing) {
        existing[row.role] = row.count;
      } else {
        acc.push({
          month: row.month,
          [row.role]: row.count
        });
      }
      return acc;
    }, []);

    res.json({
      success: true,
      data: {
        totalUsers: userCounts[0].total,
        totalInfluencers: userCounts[0].totalInfluencers,
        totalClients: userCounts[0].totalClients,
        usersChange: 0, // Can be calculated by comparing with previous month
        activeCampaigns: campaignCounts[0].activeCampaigns,
        campaignsChange: 0,
        totalVolume: parseFloat(volume[0].totalVolume) || 0,
        volumeChange: 0,
        totalRevenue: parseFloat(revenue[0].totalRevenue) || 0,
        revenueChange: 0,
        completedCollaborations: collaborationCounts[0].completedCollaborations,
        collaborationsChange: 0,
        monthlyUsers,
        topInfluencers: formattedInfluencers
      }
    });

  } catch (error) {
    console.error('Get admin analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des analytics'
    });
  }
});

module.exports = router;
