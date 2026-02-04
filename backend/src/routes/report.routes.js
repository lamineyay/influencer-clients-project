const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');

// GET /api/reports - Get all reports (admin only)
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;

    let whereConditions = [];
    let params = [];

    if (status) {
      whereConditions.push('r.status = ?');
      params.push(status);
    }

    if (type) {
      whereConditions.push('r.type = ?');
      params.push(type);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [reports] = await pool.query(
      `SELECT r.*, 
              u_reporter.name as reporter_name, u_reporter.email as reporter_email, u_reporter.avatar as reporter_avatar,
              u_reported.name as reported_name, u_reported.email as reported_email, u_reported.avatar as reported_avatar, u_reported.role as reported_role
       FROM reports r
       JOIN users u_reporter ON r.reporter_id = u_reporter.id
       JOIN users u_reported ON r.reported_id = u_reported.id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM reports r ${whereClause}`,
      params
    );

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des signalements'
    });
  }
});

// GET /api/reports/my - Get current user's submitted reports
router.get('/my', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [reports] = await pool.query(
      `SELECT r.*, u.name as reported_name, u.avatar as reported_avatar
       FROM reports r
       JOIN users u ON r.reported_id = u.id
       WHERE r.reporter_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), offset]
    );

    res.json({
      success: true,
      data: reports
    });

  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des signalements'
    });
  }
});

// POST /api/reports - Create a report
router.post('/', verifyToken, [
  body('type').isIn(['profile', 'campaign', 'message']).withMessage('Type invalide'),
  body('reason').trim().notEmpty().withMessage('Raison requise')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const reporterId = req.user.id;
    const { reportedId, campaignId, type, reason, description } = req.body;
    let finalReportedId = reportedId;

    // For campaign reports, get the campaign owner
    if (type === 'campaign') {
      if (!campaignId) {
        return res.status(400).json({
          success: false,
          message: 'ID de campagne requis pour ce type de signalement'
        });
      }

      const [campaigns] = await pool.query(
        'SELECT client_id FROM campaigns WHERE id = ?',
        [campaignId]
      );

      if (campaigns.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Campagne non trouvée'
        });
      }

      finalReportedId = campaigns[0].client_id;
    } else {
      // For profile/message reports, reportedId is required
      if (!reportedId) {
        return res.status(400).json({
          success: false,
          message: 'ID de l\'utilisateur signalé requis'
        });
      }

      // Can't report yourself
      if (reporterId === reportedId) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez pas vous signaler vous-même'
        });
      }

      // Check if reported user exists
      const [users] = await pool.query(
        'SELECT id FROM users WHERE id = ?',
        [reportedId]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }
    }

    // Check for duplicate recent report
    const [existingReports] = await pool.query(
      `SELECT id FROM reports 
       WHERE reporter_id = ? AND reported_id = ? AND type = ? 
       AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)`,
      [reporterId, finalReportedId, type]
    );

    if (existingReports.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà signalé cet élément récemment'
      });
    }

    // Create report
    const reportId = uuidv4();
    await pool.query(
      `INSERT INTO reports (id, reporter_id, reported_id, type, reason, description, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [reportId, reporterId, finalReportedId, type, reason, description || null]
    );

    // Notify admins
    const [admins] = await pool.query(
      'SELECT id FROM users WHERE role = "admin" AND is_active = TRUE'
    );

    for (const admin of admins) {
      await pool.query(
        `INSERT INTO notifications (id, user_id, type, title, message, related_id)
         VALUES (?, ?, 'system', ?, ?, ?)`,
        [
          uuidv4(),
          admin.id,
          'Nouveau signalement',
          `Un nouveau signalement de type "${type}" a été soumis`,
          reportId
        ]
      );
    }

    res.status(201).json({
      success: true,
      message: 'Signalement envoyé avec succès',
      data: { id: reportId }
    });

  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du signalement'
    });
  }
});

// PUT /api/reports/:id/status - Update report status (admin only)
router.put('/:id/status', verifyToken, requireRole('admin'), [
  body('status').isIn(['reviewed', 'resolved', 'dismissed']).withMessage('Statut invalide')
], async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    const [reports] = await pool.query(
      'SELECT * FROM reports WHERE id = ?',
      [id]
    );

    if (reports.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Signalement non trouvé'
      });
    }

    // Update status
    await pool.query(
      'UPDATE reports SET status = ? WHERE id = ?',
      [status, id]
    );

    // If resolved, optionally deactivate reported user
    if (status === 'resolved' && req.body.deactivateUser) {
      await pool.query(
        'UPDATE users SET is_active = FALSE WHERE id = ?',
        [reports[0].reported_id]
      );
    }

    // Notify reporter
    await pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, related_id)
       VALUES (?, ?, 'system', ?, ?, ?)`,
      [
        uuidv4(),
        reports[0].reporter_id,
        'Signalement traité',
        `Votre signalement a été ${status === 'resolved' ? 'résolu' : status === 'dismissed' ? 'rejeté' : 'examiné'}`,
        id
      ]
    );

    res.json({
      success: true,
      message: 'Statut du signalement mis à jour'
    });

  } catch (error) {
    console.error('Update report status error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du signalement'
    });
  }
});

module.exports = router;
