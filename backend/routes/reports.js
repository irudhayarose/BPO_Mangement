const express = require('express');
const router = express.Router();
const { authMiddleware, roleCheck } = require('../middleware/auth');
const Report = require('../models/Report');
const User = require('../models/User');
const Notification = require('../models/Notification');

router.post('/create', authMiddleware, roleCheck(['team_leader']), async (req, res) => {
    try {
        const { title, description, reportDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Report title is required' });
        }

        const parsedDate = reportDate ? new Date(reportDate) : new Date();
        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({ message: 'Invalid report date' });
        }

        const report = new Report({
            title: title.trim(),
            description,
            reportDate: parsedDate,
            createdBy: req.user.userId
        });

        await report.save();

        const creator = await User.findById(req.user.userId).select('name');
        const hrUsers = await User.find({ role: 'hr' }).select('_id');

        if (hrUsers.length > 0) {
            try {
                await Notification.insertMany(
                    hrUsers.map(hr => ({
                        recipient: hr._id,
                        type: 'report_created',
                        title: 'New Team Report Submitted',
                        message: `${creator ? creator.name : 'Team Leader'} created report "${title}".`,
                        metadata: { reportId: report._id }
                    }))
                );
            } catch (notificationError) {
                console.error('Report notification error:', notificationError);
            }
        }

        await report.populate('createdBy', 'name email');

        res.status(201).json({ message: 'Report created successfully', report });
    } catch (error) {
        console.error('Create report error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/my-created', authMiddleware, roleCheck(['team_leader']), async (req, res) => {
    try {
        const reports = await Report.find({ createdBy: req.user.userId })
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (error) {
        console.error('Get my reports error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/hr-view', authMiddleware, roleCheck(['hr']), async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (error) {
        console.error('Get hr reports error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
