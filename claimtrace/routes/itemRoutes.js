const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const upload = require('../config/upload');

router.get('/', itemController.getFeed);
router.get('/report', itemController.getReportForm);
router.post('/report', upload.single('image'), itemController.postReport);

module.exports = router;