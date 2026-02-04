const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');
const { verifyToken } = require('../middleware/auth.middleware');
const { sendWarningEmail } = require('../services/email.service');

// GET /api/notifications - Get user's notifications
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { unreadOnly, type, page = 1, limit = 20 } = req.query;

    let whereConditions = ['user_id = ?'];
    let params = [userId];

    if (unreadOnly === 'true') {
      whereConditions.push('is_read = FALSE');
    }

    if (type) {
      whereConditions.push('type = ?');
      params.push(type);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [notifications] = await pool.query(
      `SELECT * FROM notifications
       WHERE ${whereConditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    // Get unread count
    const [unreadCount] = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );

    // Get total count
    const [totalCount] = await pool.query(
      `SELECT COUNT(*) as count FROM notifications WHERE ${whereConditions.join(' AND ')}`,
      params
    );

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount: unreadCount[0].count,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount[0].count,
          totalPages: Math.ceil(totalCount[0].count / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications'
    });
  }
});

// POST /api/notifications - Create a notification (admin only)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { userId, type, title, message } = req.body;

    if (!userId || !type || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis (userId, type, title, message)'
      });
    }

    const notificationId = uuidv4();
    
    await pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [notificationId, userId, type, title, message]
    );

    // Get user email for sending warning email
    const [users] = await pool.query(
      'SELECT email, name FROM users WHERE id = ?',
      [userId]
    );

    if (users.length > 0 && type === 'system') {
      // Send warning email
      await sendWarningEmail(users[0].email, users[0].name, title, message);
    }

    res.json({
      success: true,
      message: 'Notification créée avec succès',
      data: { id: notificationId }
    });

  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la notification'
    });
  }
});

// GET /api/notifications/unread-count - Get unread notification count
router.get('/unread-count', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [result] = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );

    res.json({
      success: true,
      data: { count: result[0].count }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du compteur'
    });
  }
});

// PUT /api/notifications/:id/read - Mark notification as read
router.put('/:id/read', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [result] = await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Notification marquée comme lue'
    });

  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la notification'
    });
  }
});

// PUT /api/notifications/read-all - Mark all notifications as read
router.put('/read-all', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );

    res.json({
      success: true,
      message: 'Toutes les notifications ont été marquées comme lues'
    });

  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des notifications'
    });
  }
});

// DELETE /api/notifications/:id - Delete a notification
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [result] = await pool.query(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Notification supprimée'
    });

  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la notification'
    });
  }
});

// DELETE /api/notifications - Delete all notifications
router.delete('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    await pool.query(
      'DELETE FROM notifications WHERE user_id = ?',
      [userId]
    );

    res.json({
      success: true,
      message: 'Toutes les notifications ont été supprimées'
    });

  } catch (error) {
    console.error('Delete all notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression des notifications'
    });
  }
});

module.exports = router;
