const express = require('express');
const Todo = require('../models/Todo');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all todos for user
router.get('/', auth, async (req, res) => {
    try {
        const todos = await Todo.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']]
        });
        res.json(todos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create todo
router.post('/', auth, async (req, res) => {
    try {
        const { title } = req.body;
        if (!title) return res.status(400).json({ error: 'Title is required' });

        const todo = await Todo.create({
            title,
            userId: req.user.id
        });
        res.status(201).json(todo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update todo (toggle status)
router.patch('/:id', auth, async (req, res) => {
    try {
        const { is_completed } = req.body;
        const todo = await Todo.findOne({ where: { id: req.params.id, userId: req.user.id } });

        if (!todo) return res.status(404).json({ error: 'Todo not found' });

        if (is_completed !== undefined) {
            todo.is_completed = is_completed;
        }

        await todo.save();
        res.json(todo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete todo
router.delete('/:id', auth, async (req, res) => {
    try {
        const result = await Todo.destroy({ where: { id: req.params.id, userId: req.user.id } });
        if (!result) return res.status(404).json({ error: 'Todo not found' });
        res.json({ message: 'Todo deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
