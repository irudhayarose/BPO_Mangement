const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    shiftType: {
        type: String,
        enum: ['morning', 'day', 'night', 'rest'],
        required: true
    },
    hours: {
        type: Number,
        default: 8
    },
    fatigueScore: {
        type: Number,
        default: 0
    },
    notes: {
        type: String
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
shiftSchema.index({ employeeId: 1, date: 1 });
shiftSchema.index({ date: 1, shiftType: 1 });

// Method to calculate fatigue score
shiftSchema.statics.calculateFatigueScore = async function(employeeId) {
    const shifts = await this.find({ employeeId })
        .sort({ date: -1 })
        .limit(7);
    
    let score = 0;
    const nightShifts = shifts.filter(s => s.shiftType === 'night').length;
    const restDays = shifts.filter(s => s.shiftType === 'rest').length;
    const totalHours = shifts.reduce((sum, s) => sum + s.hours, 0);
    
    // Calculate consecutive working days
    let consecutive = 0;
    for (let i = 0; i < shifts.length; i++) {
        if (shifts[i].shiftType !== 'rest') {
            consecutive++;
        } else {
            break;
        }
    }
    
    // Scoring factors
    score += consecutive * 10;  // 10 points per consecutive day
    score += nightShifts * 15;  // 15 points per night shift
    if (totalHours > 48) score += 20;
    if (totalHours > 56) score += 20;
    if (restDays === 0) score += 25;
    
    return Math.min(100, Math.max(0, score));
};

module.exports = mongoose.model('Shift', shiftSchema);
