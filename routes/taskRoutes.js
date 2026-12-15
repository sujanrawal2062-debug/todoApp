const express = require('express');
const mongoose = require('mongoose');
const Task = require('../model/task');

const router = express.Router();

// Get all tasks, optionally filtered by completion status
router.get('/', async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.completed !== undefined) {
            if (!['true', 'false'].includes(req.query.completed)) {
                return res.status(400).json({
                    message: 'Completed must be true or false'
                });
            }

            filter.isCompleted = req.query.completed === 'true';
        }

        const tasks = await Task.find(filter);
        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
});

// Create one task
router.post('/', async (req, res, next) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                message: 'Send one task object per request'
            });
        }

        if (typeof req.body.title !== 'string' || !req.body.title.trim()) {
            return res.status(400).json({
                message: 'Task title is required'
            });
        }

        const task = await Task.create(req.body);
        res.status(201).json(task);
    } catch (error) {
        next(error);
    }
});

// Find a task by ID
router.get('/:id', async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
});

// Update a task
router.put('/:id', async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const allowedFields = ['title', 'description', 'isCompleted', 'dueDate'];
        const fields = Object.keys(req.body || {});

        if (fields.length === 0) {
            return res.status(400).json({
                message: 'Please provide task details to update'
            });
        }

        const invalidFields = fields.filter(field => !allowedFields.includes(field));
        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: 'Invalid task fields',
                invalidFields
            });
        }

        const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
});

// Delete a task
router.delete('/:id', async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
