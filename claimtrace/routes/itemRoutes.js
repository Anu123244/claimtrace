
const express = require('express');
const router = express.Router();

const itemController = require('../controllers/itemController');
const upload = require('../config/upload');

// ==========================================
// PUBLIC ITEM FEED
// ==========================================
router.get('/', itemController.getFeed);

// ==========================================
// REPORT FOUND ITEM
// ==========================================
router.get('/report', itemController.getReportForm);

router.post(
    '/report',
    upload.single('image'),
    itemController.postReport
);

// ==========================================
// REPORT LOST ITEM
// ==========================================
router.get('/report-lost', itemController.getLostReportForm);

router.post(
    '/report-lost',
    upload.single('image'),
    itemController.postLostReport
);

module.exports = router;
