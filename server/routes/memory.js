const express = require('express');
const router = express.Router();
const MemoryScore = require('../models/MemoryScore');
const User = require('../models/User');
const verifyToken = require('../middleware/verify');


// Post Score
router.post('/score', verifyToken, async (req, res) => {
    try {
        const { timeInSeconds, tileCount } = req.body;

        // Fetch user to get current email
        const user = await User.findByPk(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const score = await MemoryScore.create({
            userId: req.userId,
            email: user.email,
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
            include: [{ model: User, attributes: ['email'] }]
        });

        res.json(scores);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
