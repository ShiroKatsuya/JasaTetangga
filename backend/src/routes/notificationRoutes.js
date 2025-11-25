const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authenticateToken = require('../middleware/auth');

router.post('/subscribe', authenticateToken, notificationController.subscribe);

module.exports = router;
