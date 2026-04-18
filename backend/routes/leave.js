const express = require('express');
const router = express.Router();
const { authMiddleware, roleCheck } = require('../middleware/auth');
const Leave = require('../models/Leave');
const User = require('../models/User');
const Notification = require('../models/Notification');

router.post('/request', authMiddleware, async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        if (days <= 0) {
            return res.status(400).json({ message: 'Invalid date range' });
        }
        
        const leave = new Leave({
            userId: req.user.userId,
            leaveType,
            startDate: start,
            endDate: end,
            days,
            reason
        });
        
        await leave.save();

        const employee = await User.findById(req.user.userId);
        const hrUsers = await User.find({ role: 'hr' });

        if (employee && hrUsers.length > 0) {
            await Notification.insertMany(
                hrUsers.map(hr => ({
                    recipient: hr._id,
                    type: 'leave_request',
                    title: 'New Leave Request',
                    message: `${employee.name} requested ${days} day(s) of ${leaveType} leave.`,
                    metadata: {
                        leaveId: leave._id,
                        employeeId: employee._id
                    }
                }))
            );
        }
        
        res.status(201).json({
            message: 'Leave request submitted successfully',
            leave
        });
    } catch (error) {
        console.error('Leave request error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/my-leaves', authMiddleware, async (req, res) => {
    try {
        const leaves = await Leave.find({
            userId: req.user.userId
        })
        .sort({ createdAt: -1 });
        
        res.json(leaves);
    } catch (error) {
        console.error('Get leaves error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/pending', authMiddleware, roleCheck(['hr']), async (req, res) => {
    try {
        const leaves = await Leave.find({
            status: 'pending'
        })
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
        
        res.json(leaves);
    } catch (error) {
        console.error('Get pending leaves error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/:id/approve', authMiddleware, roleCheck(['hr']), async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id);
        
        if (!leave) {
            return res.status(404).json({ message: 'Leave request not found' });
        }
        
        if (leave.status !== 'pending') {
            return res.status(400).json({ message: 'Leave request already processed' });
        }

        const employee = await User.findById(leave.userId);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        if (employee.leaveBalance.remaining < leave.days) {
            return res.status(400).json({ message: 'Insufficient leave balance for this employee' });
        }

        leave.status = 'approved';
        leave.approvedBy = req.user.userId;

        employee.leaveBalance.used += leave.days;
        employee.leaveBalance.remaining = Math.max(0, employee.leaveBalance.total - employee.leaveBalance.used);

        await employee.save();
        await leave.save();

        await Notification.create({
            recipient: employee._id,
            type: 'leave_decision',
            title: 'Leave Request Approved',
            message: `Your leave request for ${leave.days} day(s) has been approved by HR.`,
            metadata: { leaveId: leave._id, status: 'approved' }
        });
        
        res.json({
            message: 'Leave approved successfully',
            leave
        });
    } catch (error) {
        console.error('Approve leave error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/:id/reject', authMiddleware, roleCheck(['hr']), async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id);
        
        if (!leave) {
            return res.status(404).json({ message: 'Leave request not found' });
        }
        
        if (leave.status !== 'pending') {
            return res.status(400).json({ message: 'Leave request already processed' });
        }

        leave.status = 'rejected';
        leave.approvedBy = req.user.userId;

        await leave.save();

        const employee = await User.findById(leave.userId);
        if (employee) {
            await Notification.create({
                recipient: employee._id,
                type: 'leave_decision',
                title: 'Leave Request Rejected',
                message: `Your leave request for ${leave.days} day(s) has been rejected by HR.`,
                metadata: { leaveId: leave._id, status: 'rejected' }
            });
        }
        
        res.json({
            message: 'Leave rejected',
            leave
        });
    } catch (error) {
        console.error('Reject leave error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
