const express = require('express');
const User = require('../models/User');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Middleware to verify token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: 'No token provided' });

    jwt.verify(token.split(' ')[1], process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(500).json({ error: 'Failed to authenticate token' });
        req.userId = decoded.id;
        next();
    });
};

router.use(verifyToken);

// Get User Profile
router.get('/profile', async (req, res) => {
    try {
        const user = await User.findByPk(req.userId, {
            attributes: ['id', 'username', 'email', 'name', 'dob']
        });
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update User Profile
router.put('/profile', async (req, res) => {
    try {
        const { email, name, dob } = req.body;
        const user = await User.findByPk(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        if (email) user.email = email;
        if (name) user.name = name;
        if (dob) user.dob = dob;

        await user.save();
        res.json({ message: 'Profile updated', user: { id: user.id, username: user.username, email: user.email, name: user.name, dob: user.dob } });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'Email already in use' });
        }
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
