
const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const requireAdmin = require('../middleware/adminMiddleware');

// Admin dashboard
router.get('/', requireAdmin, adminController.getDashboard);

// Approve or decline lost and found reports
router.post(
    '/update-report-status',
    requireAdmin,
    adminController.updateReportStatus
);

// Match an approved lost report with an approved found item
router.post(
    '/match',
    requireAdmin,
    adminController.postMatch
);

// Update found item status
router.post(
    '/update-status',
    requireAdmin,
    adminController.updateItemStatus
);

// Complete physical verification and confirm item return
router.post(
    '/complete-match',
    requireAdmin,
    adminController.completeMatch
);

module.exports = router;
