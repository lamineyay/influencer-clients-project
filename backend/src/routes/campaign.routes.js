const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken, requireRole, optionalAuth } = require('../middleware/auth.middleware');

// Validation rules
const campaignValidation = [
  body('title').trim().notEmpty().withMessage('Le titre est requis'),
  body('description').trim().notEmpty().withMessage('La description est requise'),
  body('budgetMin').isNumeric().withMessage('Budget minimum invalide'),
  body('budgetMax').isNumeric().withMessage('Budget maximum invalide'),
  body('platforms').isArray({ min: 1 }).withMessage('Au moins une plateforme est requise'),
  body('niches').isArray({ min: 1 }).withMessage('Au moins une niche est requise')
];

// GET /api/campaigns - Get all campaigns (with filters)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      status,
      niche,
      platform,
      minBudget,
      maxBudget,
      search,
      clientId,
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    let whereConditions = ['c.status != "draft" OR c.client_id = ?'];
    let params = [req.user?.id || ''];

    // Filter by status
    if (status) {
      whereConditions.push('c.status = ?');
      params.push(status);
    }

    // Filter by client
    if (clientId) {
      whereConditions.push('c.client_id = ?');
      params.push(clientId);
    }

    // Filter by budget
    if (minBudget) {
      whereConditions.push('c.budget_max >= ?');
      params.push(parseFloat(minBudget));
    }
    if (maxBudget) {
      whereConditions.push('c.budget_min <= ?');
      params.push(parseFloat(maxBudget));
    }

    // Search by title
    if (search) {
      whereConditions.push('c.title LIKE ?');
      params.push(`%${search}%`);
    }

    let sql = `
      SELECT c.*, u.name as client_name, u.email as client_email, u.avatar as client_avatar,
             u.created_at as client_created_at,
             cp.company as client_company, cp.industry as client_industry,
             cp.website as client_website, cp.description as client_description,
             COUNT(DISTINCT col.id) as applications_count
      FROM campaigns c
      JOIN users u ON c.client_id = u.id
      LEFT JOIN client_profiles cp ON u.id = cp.user_id
      LEFT JOIN collaborations col ON c.id = col.campaign_id
      WHERE ${whereConditions.join(' AND ')}
      GROUP BY c.id
    `;

    // Filter by niche
    if (niche) {
      sql = `
        SELECT DISTINCT c.*, u.name as client_name, u.email as client_email, u.avatar as client_avatar,
               u.created_at as client_created_at,
               cp.company as client_company, cp.industry as client_industry,
               cp.website as client_website, cp.description as client_description,
               (SELECT COUNT(*) FROM collaborations WHERE campaign_id = c.id) as applications_count
        FROM campaigns c
        JOIN users u ON c.client_id = u.id
        LEFT JOIN client_profiles cp ON u.id = cp.user_id
        JOIN campaign_niches cn ON c.id = cn.campaign_id
        WHERE ${whereConditions.join(' AND ')} AND cn.niche = ?
      `;
      params.push(niche);
    }

    // Filter by platform
    if (platform) {
      sql = `
        SELECT DISTINCT c.*, u.name as client_name, u.email as client_email, u.avatar as client_avatar,
               u.created_at as client_created_at,
               cp.company as client_company, cp.industry as client_industry,
               cp.website as client_website, cp.description as client_description,
               (SELECT COUNT(*) FROM collaborations WHERE campaign_id = c.id) as applications_count
        FROM campaigns c
        JOIN users u ON c.client_id = u.id
        LEFT JOIN client_profiles cp ON u.id = cp.user_id
        JOIN campaign_platforms cpl ON c.id = cpl.campaign_id
        WHERE ${whereConditions.join(' AND ')} AND cpl.platform = ?
      `;
      params.push(platform);
    }

    // Sorting
    const validSortFields = ['created_at', 'budget_max', 'deadline', 'applications_count'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    
    sql += ` ORDER BY c.${sortField} ${order}`;

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const [campaigns] = await pool.query(sql, params);

    // Get additional data for each campaign
    for (let campaign of campaigns) {
      // Get platforms
      const [platforms] = await pool.query(
        'SELECT platform FROM campaign_platforms WHERE campaign_id = ?',
        [campaign.id]
      );
      campaign.platforms = platforms.map(p => p.platform);

      // Get niches
      const [niches] = await pool.query(
        'SELECT niche FROM campaign_niches WHERE campaign_id = ?',
        [campaign.id]
      );
      campaign.niches = niches.map(n => n.niche);

      // Get requirements
      const [requirements] = await pool.query(
        'SELECT requirement FROM campaign_requirements WHERE campaign_id = ?',
        [campaign.id]
      );
      campaign.requirements = requirements.map(r => r.requirement);

      // Get deliverables
      const [deliverables] = await pool.query(
        'SELECT deliverable FROM campaign_deliverables WHERE campaign_id = ?',
        [campaign.id]
      );
      campaign.deliverables = deliverables.map(d => d.deliverable);

      // Format client data as nested object
      campaign.client = {
        id: campaign.client_id,
        name: campaign.client_name,
        email: campaign.client_email,
        avatar: campaign.client_avatar,
        company: campaign.client_company,
        companyName: campaign.client_company,
        companyDescription: campaign.client_description,
        industry: campaign.client_industry,
        website: campaign.client_website,
        createdAt: campaign.client_created_at
      };

      // Format budget as nested object (keep both formats for compatibility)
      campaign.budget = {
        min: campaign.budget_min,
        max: campaign.budget_max
      };

      // Clean up flat fields (keep budget_min and budget_max for compatibility)
      delete campaign.client_name;
      delete campaign.client_email;
      delete campaign.client_avatar;
      delete campaign.client_company;
      delete campaign.client_description;
      delete campaign.client_industry;
      delete campaign.client_website;
      delete campaign.client_created_at;
    }

    // Get total count
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM campaigns c WHERE c.status = 'active'`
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
    console.error('Get campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des campagnes'
    });
  }
});

// GET /api/campaigns/my - Get current user's campaigns
router.get('/my', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const { status, page = 1, limit = 10 } = req.query;

    let sql, params;

    if (role === 'client') {
      // Get campaigns created by client
      let whereConditions = ['c.client_id = ?'];
      params = [userId];

      if (status) {
        whereConditions.push('c.status = ?');
        params.push(status);
      }

      sql = `
        SELECT c.*, COUNT(DISTINCT col.id) as applications_count
        FROM campaigns c
        LEFT JOIN collaborations col ON c.id = col.campaign_id
        WHERE ${whereConditions.join(' AND ')}
        GROUP BY c.id
        ORDER BY c.created_at DESC
      `;
    } else if (role === 'influencer') {
      // Get campaigns where influencer has applied
      let whereConditions = ['col.influencer_id = ?'];
      params = [userId];

      if (status) {
        whereConditions.push('col.status = ?');
        params.push(status);
      }

      sql = `
        SELECT c.*, col.status as collaboration_status, col.proposed_price,
               u.name as client_name, u.avatar as client_avatar
        FROM campaigns c
        JOIN collaborations col ON c.id = col.campaign_id
        JOIN users u ON c.client_id = u.id
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY col.created_at DESC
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

    const [campaigns] = await pool.query(sql, params);

    // Get additional data
    for (let campaign of campaigns) {
      const [platforms] = await pool.query(
        'SELECT platform FROM campaign_platforms WHERE campaign_id = ?',
        [campaign.id]
      );
      campaign.platforms = platforms.map(p => p.platform);

      const [niches] = await pool.query(
        'SELECT niche FROM campaign_niches WHERE campaign_id = ?',
        [campaign.id]
      );
      campaign.niches = niches.map(n => n.niche);
    }

    res.json({
      success: true,
      data: campaigns
    });

  } catch (error) {
    console.error('Get my campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des campagnes'
    });
  }
});

// GET /api/campaigns/:id - Get single campaign
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const [campaigns] = await pool.query(
      `SELECT c.*, u.name as client_name, u.avatar as client_avatar,
              cp.company as client_company, cp.industry as client_industry,
              cp.website as client_website
       FROM campaigns c
       JOIN users u ON c.client_id = u.id
       LEFT JOIN client_profiles cp ON u.id = cp.user_id
       WHERE c.id = ?`,
      [id]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    const campaign = campaigns[0];

    // Check access for draft campaigns
    if (campaign.status === 'draft' && campaign.client_id !== req.user?.id) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      });
    }

    // Get platforms
    const [platforms] = await pool.query(
      'SELECT platform FROM campaign_platforms WHERE campaign_id = ?',
      [id]
    );
    campaign.platforms = platforms.map(p => p.platform);

    // Get niches
    const [niches] = await pool.query(
      'SELECT niche FROM campaign_niches WHERE campaign_id = ?',
      [id]
    );
    campaign.niches = niches.map(n => n.niche);

    // Get requirements
    const [requirements] = await pool.query(
      'SELECT requirement FROM campaign_requirements WHERE campaign_id = ?',
      [id]
    );
    campaign.requirements = requirements.map(r => r.requirement);

    // Get deliverables
    const [deliverables] = await pool.query(
      'SELECT deliverable FROM campaign_deliverables WHERE campaign_id = ?',
      [id]
    );
    campaign.deliverables = deliverables.map(d => d.deliverable);

    // Get collaborations if owner
    if (req.user?.id === campaign.client_id) {
      const [collaborations] = await pool.query(
        `SELECT col.*, u.name as influencer_name, u.avatar as influencer_avatar,
                ip.rating, ip.review_count
         FROM collaborations col
         JOIN users u ON col.influencer_id = u.id
         LEFT JOIN influencer_profiles ip ON u.id = ip.user_id
         WHERE col.campaign_id = ?
         ORDER BY col.created_at DESC`,
        [id]
      );
      campaign.collaborations = collaborations;
    }

    // Check if current user has applied (for influencers)
    if (req.user?.role === 'influencer') {
      const [applications] = await pool.query(
        'SELECT * FROM collaborations WHERE campaign_id = ? AND influencer_id = ?',
        [id, req.user.id]
      );
      campaign.hasApplied = applications.length > 0;
      if (applications.length > 0) {
        campaign.application = applications[0];
      }
    }

    // Format client data as nested object
    campaign.client = {
      id: campaign.client_id,
      name: campaign.client_name,
      avatar: campaign.client_avatar,
      company: campaign.client_company,
      industry: campaign.client_industry,
      website: campaign.client_website
    };

    // Format budget as nested object
    campaign.budget = {
      min: campaign.budget_min,
      max: campaign.budget_max
    };

    // Clean up flat fields
    delete campaign.client_name;
    delete campaign.client_avatar;
    delete campaign.client_company;
    delete campaign.client_industry;
    delete campaign.client_website;
    delete campaign.budget_min;
    delete campaign.budget_max;

    res.json({
      success: true,
      data: campaign
    });

  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la campagne'
    });
  }
});

// POST /api/campaigns - Create new campaign
router.post('/', verifyToken, requireRole('client'), campaignValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const clientId = req.user.id;
    const {
      title,
      description,
      budgetMin,
      budgetMax,
      deadline,
      platforms,
      niches,
      requirements,
      deliverables,
      status = 'draft'
    } = req.body;

    const campaignId = uuidv4();

    // Create campaign
    await pool.query(
      `INSERT INTO campaigns (id, client_id, title, description, budget_min, budget_max, deadline, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [campaignId, clientId, title, description, budgetMin, budgetMax, deadline, status]
    );

    // Add platforms
    for (const platform of platforms) {
      await pool.query(
        'INSERT INTO campaign_platforms (id, campaign_id, platform) VALUES (?, ?, ?)',
        [uuidv4(), campaignId, platform]
      );
    }

    // Add niches
    for (const niche of niches) {
      await pool.query(
        'INSERT INTO campaign_niches (id, campaign_id, niche) VALUES (?, ?, ?)',
        [uuidv4(), campaignId, niche]
      );
    }

    // Add requirements
    if (requirements && Array.isArray(requirements)) {
      for (const requirement of requirements) {
        await pool.query(
          'INSERT INTO campaign_requirements (id, campaign_id, requirement) VALUES (?, ?, ?)',
          [uuidv4(), campaignId, requirement]
        );
      }
    }

    // Add deliverables
    if (deliverables && Array.isArray(deliverables)) {
      for (const deliverable of deliverables) {
        await pool.query(
          'INSERT INTO campaign_deliverables (id, campaign_id, deliverable) VALUES (?, ?, ?)',
          [uuidv4(), campaignId, deliverable]
        );
      }
    }

    res.status(201).json({
      success: true,
      message: 'Campagne créée avec succès',
      data: { id: campaignId }
    });

  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la campagne'
    });
  }
});

// PUT /api/campaigns/:id - Update campaign
router.put('/:id', verifyToken, requireRole('client'), async (req, res) => {
  try {
    const { id } = req.params;
    const clientId = req.user.id;

    // Check ownership
    const [campaigns] = await pool.query(
      'SELECT * FROM campaigns WHERE id = ? AND client_id = ?',
      [id, clientId]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée ou accès non autorisé'
      });
    }

    const {
      title,
      description,
      budgetMin,
      budgetMax,
      deadline,
      platforms,
      niches,
      requirements,
      deliverables,
      status
    } = req.body;

    // Update campaign
    await pool.query(
      `UPDATE campaigns 
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           budget_min = COALESCE(?, budget_min),
           budget_max = COALESCE(?, budget_max),
           deadline = COALESCE(?, deadline),
           status = COALESCE(?, status)
       WHERE id = ?`,
      [title, description, budgetMin, budgetMax, deadline, status, id]
    );

    // Update platforms
    if (platforms && Array.isArray(platforms)) {
      await pool.query('DELETE FROM campaign_platforms WHERE campaign_id = ?', [id]);
      for (const platform of platforms) {
        await pool.query(
          'INSERT INTO campaign_platforms (id, campaign_id, platform) VALUES (?, ?, ?)',
          [uuidv4(), id, platform]
        );
      }
    }

    // Update niches
    if (niches && Array.isArray(niches)) {
      await pool.query('DELETE FROM campaign_niches WHERE campaign_id = ?', [id]);
      for (const niche of niches) {
        await pool.query(
          'INSERT INTO campaign_niches (id, campaign_id, niche) VALUES (?, ?, ?)',
          [uuidv4(), id, niche]
        );
      }
    }

    // Update requirements
    if (requirements && Array.isArray(requirements)) {
      await pool.query('DELETE FROM campaign_requirements WHERE campaign_id = ?', [id]);
      for (const requirement of requirements) {
        await pool.query(
          'INSERT INTO campaign_requirements (id, campaign_id, requirement) VALUES (?, ?, ?)',
          [uuidv4(), id, requirement]
        );
      }
    }

    // Update deliverables
    if (deliverables && Array.isArray(deliverables)) {
      await pool.query('DELETE FROM campaign_deliverables WHERE campaign_id = ?', [id]);
      for (const deliverable of deliverables) {
        await pool.query(
          'INSERT INTO campaign_deliverables (id, campaign_id, deliverable) VALUES (?, ?, ?)',
          [uuidv4(), id, deliverable]
        );
      }
    }

    res.json({
      success: true,
      message: 'Campagne mise à jour avec succès'
    });

  } catch (error) {
    console.error('Update campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la campagne'
    });
  }
});

// PUT /api/campaigns/:id/activate - Activate a draft campaign
router.put('/:id/activate', verifyToken, requireRole('client'), async (req, res) => {
  try {
    const { id } = req.params;
    const clientId = req.user.id;

    // Check ownership
    const [campaigns] = await pool.query(
      'SELECT * FROM campaigns WHERE id = ? AND client_id = ?',
      [id, clientId]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée ou accès non autorisé'
      });
    }

    const campaign = campaigns[0];

    if (campaign.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Seules les campagnes en brouillon peuvent être activées'
      });
    }

    // Activate campaign
    await pool.query(
      'UPDATE campaigns SET status = "active" WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Campagne activée avec succès'
    });

  } catch (error) {
    console.error('Activate campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'activation de la campagne'
    });
  }
});

// PUT /api/campaigns/:id/reactivate - Reactivate a completed campaign
router.put('/:id/reactivate', verifyToken, requireRole('client'), async (req, res) => {
  try {
    const { id } = req.params;
    const clientId = req.user.id;

    // Check ownership
    const [campaigns] = await pool.query(
      'SELECT * FROM campaigns WHERE id = ? AND client_id = ?',
      [id, clientId]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée ou accès non autorisé'
      });
    }

    const campaign = campaigns[0];

    if (campaign.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Seules les campagnes terminées peuvent être réactivées'
      });
    }

    // Reactivate campaign
    await pool.query(
      'UPDATE campaigns SET status = "active" WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Campagne réactivée avec succès'
    });

  } catch (error) {
    console.error('Reactivate campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la réactivation de la campagne'
    });
  }
});

// PUT /api/campaigns/:id/deactivate - Deactivate an active campaign
router.put('/:id/deactivate', verifyToken, requireRole('client'), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if campaign exists and belongs to user
    const [campaigns] = await pool.query(
      'SELECT * FROM campaigns WHERE id = ? AND client_id = ?',
      [id, userId]
    );

    if (campaigns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée ou accès non autorisé'
      });
    }

    const campaign = campaigns[0];

    // Check if campaign is active
    if (campaign.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Seules les campagnes actives peuvent être désactivées'
      });
    }

    // Update campaign status to paused
    await pool.query(
      'UPDATE campaigns SET status = ?, updated_at = NOW() WHERE id = ?',
      ['paused', id]
    );

    res.json({
      success: true,
      message: 'Campagne désactivée avec succès'
    });

  } catch (error) {
    console.error('Deactivate campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la désactivation de la campagne'
    });
  }
});

// DELETE /api/campaigns/:id - Delete campaign
router.delete('/:id', verifyToken, requireRole('client', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Check ownership (unless admin)
    if (!isAdmin) {
      const [campaigns] = await pool.query(
        'SELECT * FROM campaigns WHERE id = ? AND client_id = ?',
        [id, userId]
      );

      if (campaigns.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Campagne non trouvée ou accès non autorisé'
        });
      }
    }

    // Delete campaign (cascades to related tables)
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

module.exports = router;
