const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leave');
const taskRoutes = require('./routes/tasks');
const shiftRoutes = require('./routes/shifts');
const reportRoutes = require('./routes/reports');
const notificationRoutes = require('./routes/notifications');

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bpo_management';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('✅ Connected to MongoDB');
    initializeDefaultData();
})
.catch(err => {
    console.log('⚠️  MongoDB connection error. Running in demo mode.');
    console.log('💡 Install MongoDB or update MONGODB_URI in .env file');
});

async function initializeDefaultData() {
    const User = require('./models/User');
    
    const defaultUsers = [
        {
            username: 'hr_admin',
            password: 'pass123',
            name: 'HR Admin',
            role: 'hr',
            email: 'hr@bpo.com'
        },
        {
            username: 'tl_john',
            password: 'pass123',
            name: 'John Team Leader',
            role: 'team_leader',
            email: 'john@bpo.com'
        },
        {
            username: 'emp_sarah',
            password: 'pass123',
            name: 'Sarah Employee',
            role: 'employee',
            email: 'sarah@bpo.com'
        },
        {
            username: 'emp_mike',
            password: 'pass123',
            name: 'Mike Johnson',
            role: 'employee',
            email: 'mike@bpo.com'
        },
        {
            username: 'emp_emily',
            password: 'pass123',
            name: 'Emily Davis',
            role: 'employee',
            email: 'emily@bpo.com'
        },
        {
            username: 'emp_david',
            password: 'pass123',
            name: 'David Wilson',
            role: 'employee',
            email: 'david@bpo.com'
        }
    ];
    
    for (const userData of defaultUsers) {
        const exists = await User.findOne({ username: userData.username });
        if (!exists) {
            const user = new User(userData);
            await user.save();
            console.log(`✅ Created user: ${userData.username}`);
        }
    }
}

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    console.log(`📍 API URL: http://localhost:${PORT}`);
    console.log(`\n📋 Demo Credentials:`);
    console.log(`   HR: hr_admin / pass123`);
    console.log(`   Team Leader: tl_john / pass123`);
    console.log(`   Employee: emp_sarah / pass123\n`);
});
