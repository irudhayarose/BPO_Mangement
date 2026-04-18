const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Notification = require('../models/Notification');

router.post('/clock-in', authMiddleware, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const existingRecord = await Attendance.findOne({
            userId: req.user.userId,
            date: { $gte: today }
        });
        
        if (existingRecord && existingRecord.clockIn) {
            return res.status(400).json({ message: 'Already clocked in today' });
        }
        
        const attendance = new Attendance({
            userId: req.user.userId,
            date: new Date(),
            clockIn: new Date(),
            status: 'present'
        });
        
        await attendance.save();
        
        res.json({
            message: 'Clocked in successfully',
            attendance
        });
    } catch (error) {
        console.error('Clock in error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/clock-out', authMiddleware, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const attendance = await Attendance.findOne({
            userId: req.user.userId,
            date: { $gte: today },
            clockOut: null
        });
        
        if (!attendance) {
            return res.status(400).json({ message: 'No active clock in record found' });
        }
        
        attendance.clockOut = new Date();
        const hours = (attendance.clockOut - attendance.clockIn) / (1000 * 60 * 60);
        attendance.workingHours = hours;
        
        await attendance.save();

        if (hours < 9) {
            const employee = await User.findById(req.user.userId);
            const hrUsers = await User.find({ role: 'hr' });

            if (employee && hrUsers.length > 0) {
                await Notification.insertMany(
                    hrUsers.map(hr => ({
                        recipient: hr._id,
                        type: 'attendance_alert',
                        title: 'Attendance Working Hours Alert',
                        message: `${employee.name} worked ${hours.toFixed(2)} hours (less than required 9 hours).`,
                        metadata: {
                            employeeId: employee._id,
                            attendanceId: attendance._id,
                            workedHours: hours
                        }
                    }))
                );
            }
        }
        
        res.json({
            message: hours < 9 ? 'Clocked out. HR has been alerted for less than 9 hours.' : 'Clocked out successfully',
            attendance
        });
    } catch (error) {
        console.error('Clock out error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/history', authMiddleware, async (req, res) => {
    try {
        const attendance = await Attendance.find({
            userId: req.user.userId
        })
        .sort({ date: -1 })
        .limit(30);
        
        res.json(attendance);
    } catch (error) {
        console.error('Attendance history error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
