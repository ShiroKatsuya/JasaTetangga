const express = require('express');
const { sendMessage, getMessages, getConversations } = require('../controllers/messageController');
const { authenticateToken } = require('../controllers/authController'); // Reuse auth middleware logic if possible, or extract it

const router = express.Router();

// Middleware to extract user from token (assuming it's not globally applied yet)
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    const jwt = require('jsonwebtoken');
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

router.use(authMiddleware);

router.post('/', sendMessage);
router.get('/conversations', getConversations);
router.get('/:otherUserId', getMessages);

module.exports = router;
