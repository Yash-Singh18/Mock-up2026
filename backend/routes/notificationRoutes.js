const express = require('express');
const router = express.Router();
const { getNotifications, markAllRead, getUnreadCount } = require('../controllers/notificationController');

// IMPORTANT: specific sub-routes must come BEFORE the wildcard /:armsoryID

// GET /api/notifications/:armsoryID/unread-count — unread badge count
router.get('/:armsoryID/unread-count', getUnreadCount);

// PUT /api/notifications/:armsoryID/read-all — mark all as read
router.put('/:armsoryID/read-all', markAllRead);

// GET /api/notifications/:armsoryID — get all notifications for user
router.get('/:armsoryID', getNotifications);

module.exports = router;

