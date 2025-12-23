const express = require('express');
const router = express.Router();
const MemoryScore = require('../models/MemoryScore');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Middleware to verify token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: 'No token provided' });

    jwt.verify(token.split(' ')[1], process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(500).json({ error: 'Failed to authenticate token' });
        req.userId = decoded.id;
        req.userEmail = decoded.username; // Fallback if email not in token, but we should fetch user
        next();
    });
};

// Post Score
router.post('/score', verifyToken, async (req, res) => {
    try {
        const { timeInSeconds, tileCount } = req.body;

        // Fetch user to get current email
        const user = await User.findByPk(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const score = await MemoryScore.create({
            userId: req.userId,
            email: user.email || user.username, // Fallback to username if email is missing (legacy users)
            timeInSeconds,
            tileCount,
            completedAt: new Date()
        });

        res.status(201).json(score);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Leaderboard
router.get('/leaderboard', async (req, res) => {
    try {
        const { tileCount } = req.query;
        const whereClause = tileCount ? { tileCount } : {};

        const scores = await MemoryScore.findAll({
            where: whereClause,
            order: [
                ['timeInSeconds', 'ASC'],
                ['completedAt', 'DESC']
            ],
            limit: 10,
            include: [{ model: User, attributes: ['username'] }]
        });

        res.json(scores);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
