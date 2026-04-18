const express = require('express');
const router = express.Router();
const { authMiddleware, roleCheck } = require('../middleware/auth');
const Shift = require('../models/Shift');

// Get all shifts
router.get('/all', authMiddleware, roleCheck(['hr', 'team_leader']), async (req, res) => {
    try {
        const shifts = await Shift.find()
            .populate('employeeId', 'name email')
            .sort({ date: -1 });
        
        res.json(shifts);
    } catch (error) {
        console.error('Get shifts error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get shifts for specific employee
router.get('/employee/:employeeId', authMiddleware, async (req, res) => {
    try {
        const shifts = await Shift.find({ employeeId: req.params.employeeId })
            .sort({ date: -1 })
            .limit(30);
        
        res.json(shifts);
    } catch (error) {
        console.error('Get employee shifts error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Assign shift
router.post('/assign', authMiddleware, roleCheck(['hr', 'team_leader']), async (req, res) => {
    try {
        const { employeeId, date, shiftType, hours, notes } = req.body;
        
        // Check if shift already exists
        let shift = await Shift.findOne({ employeeId, date });
        
        if (shift) {
            // Update existing shift
            shift.shiftType = shiftType;
            shift.hours = hours || (shiftType === 'rest' ? 0 : 8);
            shift.notes = notes;
            shift.assignedBy = req.user.userId;
        } else {
            // Create new shift
            shift = new Shift({
                employeeId,
                date,
                shiftType,
                hours: hours || (shiftType === 'rest' ? 0 : 8),
                notes,
                assignedBy: req.user.userId
            });
        }
        
        // Calculate fatigue score
        shift.fatigueScore = await Shift.calculateFatigueScore(employeeId);
        
        await shift.save();
        
        res.json({
            message: 'Shift assigned successfully',
            shift
        });
    } catch (error) {
        console.error('Assign shift error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get fatigue alerts
router.get('/fatigue-alerts', authMiddleware, roleCheck(['hr', 'team_leader']), async (req, res) => {
    try {
        // Get unique employees from recent shifts
        const recentShifts = await Shift.find({
            date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }).populate('employeeId', 'name email');
        
        const employeeMap = new Map();
        
        for (const shift of recentShifts) {
            if (!employeeMap.has(shift.employeeId._id.toString())) {
                const fatigueScore = await Shift.calculateFatigueScore(shift.employeeId._id);
                
                if (fatigueScore >= 60) {
                    employeeMap.set(shift.employeeId._id.toString(), {
                        employee: shift.employeeId,
                        fatigueScore
                    });
                }
            }
        }
        
        const alerts = Array.from(employeeMap.values())
            .sort((a, b) => b.fatigueScore - a.fatigueScore);
        
        res.json(alerts);
    } catch (error) {
        console.error('Get fatigue alerts error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get shift statistics
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayShifts = await Shift.find({
            date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
        });
        
        const stats = {
            morning: todayShifts.filter(s => s.shiftType === 'morning').length,
            day: todayShifts.filter(s => s.shiftType === 'day').length,
            night: todayShifts.filter(s => s.shiftType === 'night').length,
            highRisk: todayShifts.filter(s => s.fatigueScore >= 70).length
        };
        
        res.json(stats);
    } catch (error) {
        console.error('Get shift stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
