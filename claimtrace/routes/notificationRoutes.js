
const express = require('express');
const router = express.Router();

const notificationController = require('../controllers/notificationController');

// Display all notifications
router.get('/', notificationController.getNotifications);

// Mark a notification as read
router.post('/:id/read', notificationController.markAsRead);

module.exports = router;
