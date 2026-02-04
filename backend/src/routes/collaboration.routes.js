const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { sendNewOfferEmail, sendCollaborationUpdateEmail, sendNewApplicationEmail } = require('../services/email.service');

// GET /api/collaborations - Get user's collaborations
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const { status, page = 1, limit = 10 } = req.query;

    let sql, params;

    if (role === 'influencer') {
      // Get collaborations for influencer
      let whereConditions = ['col.influencer_id = ?'];
      params = [userId];

      if (status) {
        whereConditions.push('col.status = ?');
        params.push(status);
      }

      sql = `
        SELECT col.*, c.title as campaign_title, c.description as campaign_description,
               c.id as campaign_id, c.budget_min, c.budget_max, c.deadline, c.status as campaign_status,
               u.id as client_id, u.name as client_name, u.avatar as client_avatar, u.email as client_email,
               cp.company as client_company, cp.industry as client_industry
        FROM collaborations col
        JOIN campaigns c ON col.campaign_id = c.id
        JOIN users u ON c.client_id = u.id
        LEFT JOIN client_profiles cp ON u.id = cp.user_id
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY col.updated_at DESC
      `;
    } else if (role === 'client') {
      // Get collaborations for client's campaigns
      let whereConditions = ['c.client_id = ?'];
      params = [userId];

      if (status) {
        whereConditions.push('col.status = ?');
        params.push(status);
      }

      sql = `
        SELECT col.*, c.title as campaign_title, c.description as campaign_description, c.id as campaign_id,
               c.budget_min, c.budget_max, c.deadline, c.status as campaign_status,
               u.id as influencer_id, u.name as influencer_name, u.avatar as influencer_avatar, u.email as influencer_email,
               ip.rating, ip.review_count, ip.bio
        FROM collaborations col
        JOIN campaigns c ON col.campaign_id = c.id
        JOIN users u ON col.influencer_id = u.id
        LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY col.updated_at DESC
      `;
    } else {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const [rows] = await pool.query(sql, params);

    // Format the response with nested objects
    const collaborations = rows.map(row => {
      const formatted = {
        id: row.id,
        campaignId: row.campaign_id,
        influencerId: row.influencer_id,
        status: row.status,
        proposedPrice: row.proposed_price,
        message: row.message,
        deliverables: row.deliverables,
        initiatorType: row.initiator_type,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        campaign: {
          id: row.campaign_id,
          title: row.campaign_title,
          description: row.campaign_description
        }
      };

      if (role === 'influencer') {
        // Influencer sees client info
        formatted.client = {
          id: row.client_id,
          name: row.client_name,
          avatar: row.client_avatar,
          email: row.client_email,
          company: row.client_company,
          industry: row.client_industry
        };
      } else if (role === 'client') {
        // Client sees influencer info
        formatted.influencer = {
          id: row.influencer_id,
          name: row.influencer_name,
          avatar: row.influencer_avatar,
          email: row.influencer_email,
          rating: row.rating,
          reviewCount: row.review_count,
          bio: row.bio
        };
      }

      return formatted;
    });

    res.json({
      success: true,
      data: collaborations
    });

  } catch (error) {
    console.error('Get collaborations error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des collaborations'
    });
  }
});

// GET /api/collaborations/:id - Get single collaboration
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [collaborations] = await pool.query(
      `SELECT col.*, c.title as campaign_title, c.description as campaign_description,
              c.budget_min, c.budget_max, c.deadline, c.client_id,
              u_inf.name as influencer_name, u_inf.avatar as influencer_avatar, u_inf.email as influencer_email,
              u_cli.name as client_name, u_cli.avatar as client_avatar, u_cli.email as client_email
       FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       JOIN users u_inf ON col.influencer_id = u_inf.id
       JOIN users u_cli ON c.client_id = u_cli.id
       WHERE col.id = ?`,
      [id]
    );

    if (collaborations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration non trouvée'
      });
    }

    const collaboration = collaborations[0];

    // Check access
    if (collaboration.influencer_id !== userId && collaboration.client_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    res.json({
      success: true,
      data: collaboration
    });

  } catch (error) {
    console.error('Get collaboration error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la collaboration'
    });
  }
});

// POST /api/collaborations/apply - Apply to a campaign (influencer)
router.post('/apply', verifyToken, requireRole('influencer'), [
  body('campaignId').notEmpty().withMessage('ID de campagne requis'),
  body('proposedPrice').isNumeric().withMessage('Prix proposé invalide'),
  body('message').trim().notEmpty().withMessage('Message requis')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const influencerId = req.user.id;
    const { campaignId, proposedPrice, message } = req.body;

    // Check if campaign exists and is active
    const [campaigns] = await pool.query(
      `SELECT c.*, u.name as client_name, u.email as client_email
       FROM campaigns c
       JOIN users u ON c.client_id = u.id
       WHERE c.id = ? AND c.status = 'active'`,
      [campaignId]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée ou non active'
      });
    }

    const campaign = campaigns[0];

    // Check if already applied
    const [existingApplications] = await pool.query(
      'SELECT id FROM collaborations WHERE campaign_id = ? AND influencer_id = ?',
      [campaignId, influencerId]
    );

    if (existingApplications.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà postulé à cette campagne'
      });
    }

    // Create collaboration
    const collaborationId = uuidv4();
    await pool.query(
      `INSERT INTO collaborations (id, campaign_id, influencer_id, proposed_price, message, status, initiator_type)
       VALUES (?, ?, ?, ?, ?, 'pending', 'influencer')`,
      [collaborationId, campaignId, influencerId, proposedPrice, message]
    );

    // Update applications count
    await pool.query(
      'UPDATE campaigns SET applications_count = applications_count + 1 WHERE id = ?',
      [campaignId]
    );

    // Create notification for client
    await pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, related_id)
       VALUES (?, ?, 'offer', ?, ?, ?)`,
      [
        uuidv4(),
        campaign.client_id,
        'Nouvelle candidature',
        `${req.user.name} a postulé à votre campagne "${campaign.title}"`,
        collaborationId
      ]
    );

    // Send email to client
    sendNewApplicationEmail(
      campaign.client_email,
      campaign.client_name,
      req.user.name,
      campaign.title,
      proposedPrice
    ).catch(err => console.error('Failed to send application email:', err));

    res.status(201).json({
      success: true,
      message: 'Candidature envoyée avec succès',
      data: { id: collaborationId }
    });

  } catch (error) {
    console.error('Apply to campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi de la candidature'
    });
  }
});

// POST /api/collaborations/offer - Send offer to influencer (client)
router.post('/offer', verifyToken, requireRole('client'), [
  body('campaignId').notEmpty().withMessage('ID de campagne requis'),
  body('influencerId').notEmpty().withMessage('ID d\'influenceur requis'),
  body('proposedPrice').isNumeric().withMessage('Prix proposé invalide'),
  body('message').trim().notEmpty().withMessage('Message requis')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const clientId = req.user.id;
    const { campaignId, influencerId, proposedPrice, message } = req.body;

    // Check if campaign belongs to client
    const [campaigns] = await pool.query(
      'SELECT * FROM campaigns WHERE id = ? AND client_id = ?',
      [campaignId, clientId]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée ou accès non autorisé'
      });
    }

    const campaign = campaigns[0];

    // Check if influencer exists
    const [influencers] = await pool.query(
      'SELECT * FROM users WHERE id = ? AND role = "influencer" AND is_active = TRUE',
      [influencerId]
    );

    if (influencers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Influenceur non trouvé'
      });
    }

    const influencer = influencers[0];

    // Check if collaboration already exists
    const [existing] = await pool.query(
      'SELECT id, status FROM collaborations WHERE campaign_id = ? AND influencer_id = ?',
      [campaignId, influencerId]
    );

    if (existing.length > 0) {
      const existingCollab = existing[0];
      
      // If collaboration exists and is NOT completed, return error
      if (existingCollab.status === 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Une invitation est déjà en attente pour cet influenceur sur cette campagne'
        });
      }
      
      if (existingCollab.status === 'accepted') {
        return res.status(400).json({
          success: false,
          message: 'Une collaboration est déjà en cours avec cet influenceur pour cette campagne'
        });
      }
      
      if (existingCollab.status === 'rejected') {
        return res.status(400).json({
          success: false,
          message: 'Une collaboration a déjà été refusée pour cette campagne par cet influenceur.'
        });
      }
      
      // If status is 'completed', we allow creating a new collaboration (it will continue below)
    }

    // Create collaboration
    const collaborationId = uuidv4();
    await pool.query(
      `INSERT INTO collaborations (id, campaign_id, influencer_id, proposed_price, message, status, initiator_type)
       VALUES (?, ?, ?, ?, ?, 'pending', 'client')`,
      [collaborationId, campaignId, influencerId, proposedPrice, message]
    );

    // Create notification for influencer
    await pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, related_id)
       VALUES (?, ?, 'offer', ?, ?, ?)`,
      [
        uuidv4(),
        influencerId,
        'Nouvelle offre de collaboration',
        `${req.user.name} vous propose une collaboration pour "${campaign.title}"`,
        collaborationId
      ]
    );

    // Send email to influencer
    sendNewOfferEmail(
      influencer.email,
      influencer.name,
      req.user.name,
      campaign.title,
      proposedPrice
    ).catch(err => console.error('Failed to send offer email:', err));

    res.status(201).json({
      success: true,
      message: 'Offre envoyée avec succès',
      data: { id: collaborationId }
    });

  } catch (error) {
    console.error('Send offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi de l\'offre'
    });
  }
});

// PUT /api/collaborations/:id/status - Update collaboration status
router.put('/:id/status', verifyToken, [
  body('status').isIn(['accepted', 'rejected', 'completed']).withMessage('Statut invalide')
], async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Get collaboration with related data
    const [collaborations] = await pool.query(
      `SELECT col.*, c.client_id, c.title as campaign_title,
              u_inf.name as influencer_name, u_inf.email as influencer_email,
              u_cli.name as client_name, u_cli.email as client_email
       FROM collaborations col
       JOIN campaigns c ON col.campaign_id = c.id
       JOIN users u_inf ON col.influencer_id = u_inf.id
       JOIN users u_cli ON c.client_id = u_cli.id
       WHERE col.id = ?`,
      [id]
    );

    if (collaborations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration non trouvée'
      });
    }

    const collaboration = collaborations[0];

    // Check permissions
    const isInfluencer = collaboration.influencer_id === userId;
    const isClient = collaboration.client_id === userId;

    if (!isInfluencer && !isClient && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    // Validate status transitions
    if (collaboration.status === 'completed' || collaboration.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'Cette collaboration ne peut plus être modifiée'
      });
    }

    // Update status (and set completed_at if status is completed)
    if (status === 'completed') {
      await pool.query(
        'UPDATE collaborations SET status = ?, completed_at = NOW() WHERE id = ?',
        [status, id]
      );

      // Auto-complete the campaign when collaboration is marked as completed
      await pool.query(
        'UPDATE campaigns SET status = "completed" WHERE id = ?',
        [collaboration.campaign_id]
      );
    } else {
      await pool.query(
        'UPDATE collaborations SET status = ? WHERE id = ?',
        [status, id]
      );
    }

    // Create notification
    const notifyUserId = isInfluencer ? collaboration.client_id : collaboration.influencer_id;
    const notifyUserName = isInfluencer ? collaboration.influencer_name : collaboration.client_name;
    
    await pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, related_id)
       VALUES (?, ?, 'collaboration', ?, ?, ?)`,
      [
        uuidv4(),
        notifyUserId,
        `Collaboration ${status === 'accepted' ? 'acceptée' : status === 'rejected' ? 'refusée' : 'terminée'}`,
        `${notifyUserName} a ${status === 'accepted' ? 'accepté' : status === 'rejected' ? 'refusé' : 'terminé'} la collaboration pour "${collaboration.campaign_title}"`,
        id
      ]
    );

    // Send email notification
    const emailTo = isInfluencer ? collaboration.client_email : collaboration.influencer_email;
    const emailName = isInfluencer ? collaboration.client_name : collaboration.influencer_name;
    
    sendCollaborationUpdateEmail(
      emailTo,
      emailName,
      collaboration.campaign_title,
      status,
      !isInfluencer
    ).catch(err => console.error('Failed to send collaboration update email:', err));

    res.json({
      success: true,
      message: `Collaboration ${status === 'accepted' ? 'acceptée' : status === 'rejected' ? 'refusée' : 'terminée'} avec succès`
    });

  } catch (error) {
    console.error('Update collaboration status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut'
    });
  }
});

module.exports = router;
