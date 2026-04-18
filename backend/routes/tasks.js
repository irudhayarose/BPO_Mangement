const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { authMiddleware, roleCheck } = require('../middleware/auth');
const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');

router.post('/create', authMiddleware, roleCheck(['team_leader']), async (req, res) => {
    try {
        const { title, description, assignedTo, priority, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Task title is required' });
        }

        let normalizedAssignedTo = null;
        if (assignedTo) {
            if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
                return res.status(400).json({ message: 'Please select a valid employee from database list' });
            }

            const employee = await User.findOne({ _id: assignedTo, role: 'employee' }).select('_id');
            if (!employee) {
                return res.status(400).json({ message: 'Selected assignee is not a valid employee' });
            }

            normalizedAssignedTo = employee._id;
        }
        
        const task = new Task({
            title: title.trim(),
            description,
            assignedTo: normalizedAssignedTo,
            assignedBy: req.user.userId,
            priority,
            dueDate
        });
        
        await task.save();

        if (normalizedAssignedTo) {
            const creator = await User.findById(req.user.userId);
            await Notification.create({
                recipient: normalizedAssignedTo,
                type: 'task_assigned',
                title: 'New Task Assigned',
                message: `A new task "${title}" was assigned by ${creator ? creator.name : 'Team Leader'}.`,
                metadata: { taskId: task._id }
            });
        }
        
        res.status(201).json({
            message: 'Task created successfully',
            task
        });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/my-tasks', authMiddleware, async (req, res) => {
    try {
        const tasks = await Task.find({
            assignedTo: req.user.userId
        })
        .populate('assignedBy', 'name')
        .sort({ createdAt: -1 });
        
        res.json(tasks);
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/all', authMiddleware, roleCheck(['hr', 'team_leader']), async (req, res) => {
    try {
        const tasks = await Task.find()
        .populate('assignedTo', 'name email')
        .populate('assignedBy', 'name')
        .sort({ createdAt: -1 });
        
        res.json(tasks);
    } catch (error) {
        console.error('Get all tasks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/:id/status', authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        
        const task = await Task.findById(req.params.id);
        
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        
        task.status = status;
        await task.save();
        
        res.json({
            message: 'Task status updated',
            task
        });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/:id', authMiddleware, roleCheck(['hr', 'team_leader']), async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
