const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { verifyToken, optionalAuth } = require('../middleware/auth.middleware');

// GET /api/stats/client - Get client dashboard stats
router.get('/client', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Accès réservé aux clients'
      });
    }

    // Active campaigns count
    const [activeCampaigns] = await pool.query(
      'SELECT COUNT(*) as count FROM campaigns WHERE client_id = ? AND status = "active"',
      [userId]
    );

    // Total budget
    const [totalBudget] = await pool.query(
      'SELECT CAST(COALESCE(SUM(budget_max), 0) AS DECIMAL(10,2)) as total FROM campaigns WHERE client_id = ?',
      [userId]
    );

    // Total applications received
    const [totalApplications] = await pool.query(
      `SELECT COUNT(*) as count FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       WHERE c.client_id = ?`,
      [userId]
    );

    // Pending applications
    const [pendingApplications] = await pool.query(
      `SELECT COUNT(*) as count FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       WHERE c.client_id = ? AND col.status = 'pending'`,
      [userId]
    );

    // Completed collaborations
    const [completedCollaborations] = await pool.query(
      `SELECT COUNT(*) as count FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       WHERE c.client_id = ? AND col.status = 'completed'`,
      [userId]
    );

    // Recent campaigns
    const [recentCampaigns] = await pool.query(
      `SELECT c.id, c.title, c.status, c.budget_min, c.budget_max, c.created_at,
              COUNT(DISTINCT col.id) as applications_count
       FROM campaigns c
       LEFT JOIN collaborations col ON c.id = col.campaign_id
       WHERE c.client_id = ?
       GROUP BY c.id, c.title, c.status, c.budget_min, c.budget_max, c.created_at
       ORDER BY c.created_at DESC
       LIMIT 5`,
      [userId]
    );

    const budgetValue = parseFloat(totalBudget[0].total) || 0;
    console.log('=== BUDGET DEBUG ===');
    console.log('Raw value:', totalBudget[0].total);
    console.log('Type:', typeof totalBudget[0].total);
    console.log('Parsed value:', budgetValue);
    console.log('Type after parse:', typeof budgetValue);
    console.log('===================');

    res.json({
      success: true,
      data: {
        activeCampaigns: activeCampaigns[0].count,
        totalBudget: budgetValue,
        totalApplications: totalApplications[0].count,
        pendingApplications: pendingApplications[0].count,
        completedCollaborations: completedCollaborations[0].count,
        recentCampaigns
      }
    });

  } catch (error) {
    console.error('Get client stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
});

// GET /api/stats/influencer - Get influencer dashboard stats
router.get('/influencer', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    if (req.user.role !== 'influencer') {
      return res.status(403).json({
        success: false,
        message: 'Accès réservé aux influenceurs'
      });
    }

    // Pending offers
    const [pendingOffers] = await pool.query(
      'SELECT COUNT(*) as count FROM collaborations WHERE influencer_id = ? AND status = "pending"',
      [userId]
    );

    // Active collaborations
    const [activeCollaborations] = await pool.query(
      'SELECT COUNT(*) as count FROM collaborations WHERE influencer_id = ? AND status = "accepted"',
      [userId]
    );

    // Completed collaborations
    const [completedCollaborations] = await pool.query(
      'SELECT COUNT(*) as count FROM collaborations WHERE influencer_id = ? AND status = "completed"',
      [userId]
    );

    // Total earnings (from completed collaborations)
    const [totalEarnings] = await pool.query(
      'SELECT CAST(COALESCE(SUM(proposed_price), 0) AS DECIMAL(10,2)) as total FROM collaborations WHERE influencer_id = ? AND status = "completed"',
      [userId]
    );

    // Monthly earnings
    const [monthlyEarnings] = await pool.query(
      `SELECT CAST(COALESCE(SUM(proposed_price), 0) AS DECIMAL(10,2)) as total FROM collaborations 
       WHERE influencer_id = ? AND status = "completed"
       AND updated_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`,
      [userId]
    );

    // Get profile stats
    const [profile] = await pool.query(
      'SELECT rating, review_count FROM influencer_profiles WHERE user_id = ?',
      [userId]
    );

    // Get total followers
    const [followers] = await pool.query(
      `SELECT SUM(followers) as total FROM social_accounts sa
       JOIN influencer_profiles ip ON sa.influencer_id = ip.id
       WHERE ip.user_id = ?`,
      [userId]
    );

    // Recent collaborations
    const [recentCollaborations] = await pool.query(
      `SELECT col.*, c.title as campaign_title, u.name as client_name
       FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       JOIN users u ON c.client_id = u.id
       WHERE col.influencer_id = ?
       ORDER BY col.updated_at DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        pendingOffers: pendingOffers[0].count,
        activeCollaborations: activeCollaborations[0].count,
        completedCollaborations: completedCollaborations[0].count,
        totalEarnings: parseFloat(totalEarnings[0].total) || 0,
        monthlyEarnings: parseFloat(monthlyEarnings[0].total) || 0,
        rating: profile[0]?.rating || 0,
        reviewCount: profile[0]?.review_count || 0,
        totalFollowers: parseInt(followers[0]?.total) || 0,
        recentCollaborations
      }
    });

  } catch (error) {
    console.error('Get influencer stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
});

// GET /api/stats/influencer/earnings - Get detailed earnings
router.get('/influencer/earnings', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    if (req.user.role !== 'influencer') {
      return res.status(403).json({
        success: false,
        message: 'Accès réservé aux influenceurs'
      });
    }

    // Earnings by month
    const [earningsByMonth] = await pool.query(
      `SELECT 
        DATE_FORMAT(updated_at, '%Y-%m') as month,
        SUM(proposed_price) as total,
        COUNT(*) as count
       FROM collaborations 
       WHERE influencer_id = ? AND status = 'completed'
       AND updated_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY month
       ORDER BY month`,
      [userId]
    );

    // Earnings by client
    const [earningsByClient] = await pool.query(
      `SELECT u.name as client_name, u.avatar as client_avatar,
              SUM(col.proposed_price) as total, COUNT(*) as count
       FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       JOIN users u ON c.client_id = u.id
       WHERE col.influencer_id = ? AND col.status = 'completed'
       GROUP BY c.client_id
       ORDER BY total DESC
       LIMIT 10`,
      [userId]
    );

    // Completed collaborations with details
    const [completedCollaborations] = await pool.query(
      `SELECT col.*, c.title as campaign_title, u.name as client_name, u.avatar as client_avatar
       FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       JOIN users u ON c.client_id = u.id
       WHERE col.influencer_id = ? AND col.status = 'completed'
       ORDER BY col.updated_at DESC
       LIMIT 20`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        earningsByMonth,
        earningsByClient,
        completedCollaborations
      }
    });

  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des gains'
    });
  }
});

// GET /api/stats/platform - Get public platform stats
router.get('/platform', optionalAuth, async (req, res) => {
  try {
    const [userCounts] = await pool.query(`
      SELECT 
        SUM(CASE WHEN role = 'influencer' THEN 1 ELSE 0 END) as influencers,
        SUM(CASE WHEN role = 'client' THEN 1 ELSE 0 END) as clients
      FROM users
      WHERE is_active = TRUE
    `);

    const [campaignCounts] = await pool.query(`
      SELECT COUNT(*) as active FROM campaigns WHERE status = 'active'
    `);

    const [collaborationCounts] = await pool.query(`
      SELECT COUNT(*) as completed FROM collaborations WHERE status = 'completed'
    `);

    res.json({
      success: true,
      data: {
        influencers: userCounts[0].influencers || 0,
        clients: userCounts[0].clients || 0,
        activeCampaigns: campaignCounts[0].active || 0,
        completedCollaborations: collaborationCounts[0].completed || 0
      }
    });

  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
});

// GET /api/stats/niches - Get available niches
router.get('/niches', async (req, res) => {
  try {
    const niches = [
      'Beauté', 'Mode', 'Lifestyle', 'Technologie', 'Gaming',
      'Fitness', 'Nutrition', 'Voyage', 'Cuisine', 'DIY',
      'Parentalité', 'Business', 'Éducation', 'Art', 'Musique',
      'Sport', 'Automobile', 'Immobilier', 'Finance'
    ];

    res.json({
      success: true,
      data: niches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des niches'
    });
  }
});

// GET /api/stats/industries - Get available industries
router.get('/industries', async (req, res) => {
  try {
    const industries = [
      'Cosmétiques', 'Mode', 'Technologie', 'Alimentation', 'Santé',
      'Voyage', 'Automobile', 'Immobilier', 'Finance', 'Éducation',
      'Sport', 'Divertissement', 'E-commerce', 'Services'
    ];

    res.json({
      success: true,
      data: industries
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des industries'
    });
  }
});

module.exports = router;
