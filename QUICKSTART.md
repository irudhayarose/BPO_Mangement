# 🚀 Quick Start Guide - BPO Management System

## Prerequisites Check

Before starting, make sure you have:
- ✅ Node.js installed (version 14 or higher)
- ✅ MongoDB installed and running
- ✅ A modern web browser (Chrome, Firefox, Edge)

## Step-by-Step Setup

### 1️⃣ Install MongoDB (if not already installed)

**Windows:**
- Download from: https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### 2️⃣ Start the Backend Server

```bash
cd backend
npm install
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 3000
📍 API URL: http://localhost:3000

📋 Demo Credentials:
   HR: hr_admin / pass123
   Team Leader: tl_john / pass123
   Employee: emp_sarah / pass123
```

### 3️⃣ Open the Frontend

**Option A: Direct File Access**
1. Navigate to the `frontend` folder
2. Double-click `login.html`
3. Login with demo credentials

**Option B: Using Local Server (Recommended)**
```bash
cd frontend
npx http-server -p 8080
```
Then open: http://localhost:8080/login.html

## 🎯 Testing the Application

### 1. Login as HR Manager
- Username: `hr_admin`
- Password: `pass123`
- You'll have full access to all features

### 2. Try Different Roles
- **Team Leader**: `tl_john / pass123`
- **Employee**: `emp_sarah / pass123`

### 3. Test Features
- ✅ Clock In/Out in Attendance section
- ✅ Request leave in Leave Management
- ✅ Create and assign tasks (HR/Team Leader only)
- ✅ View dashboard statistics
- ✅ Check activity feed

## 🎨 UI Preview

The system includes:
- **Login Page**: Professional gradient design with role selection
- **Dashboard**: Clean layout with stat cards, charts, and activity feed
- **Attendance**: Clock in/out with real-time tracking
- **Leave Management**: Request and approval workflow
- **Task Board**: Kanban-style task management

## 🔧 Troubleshooting

### Backend won't start?
- Make sure MongoDB is running
- Check if port 3000 is available
- Verify Node.js version: `node --version`

### Can't login?
- Ensure backend server is running
- Check browser console for errors
- Verify API URL in `frontend/js/login.js` (should be `http://localhost:3000`)

### Database connection error?
- Start MongoDB service
- Check MONGODB_URI in `.env` file
- Default: `mongodb://localhost:27017/bpo_management`

## 📱 Screenshots

The system features:
- Modern, clean white/blue theme
- Smooth animations and hover effects
- Professional card-based layout
- Interactive charts (Chart.js)
- Responsive design

## 🔐 Default Users Created

When you start the server, these users are automatically created:

| Role | Username | Password | Email |
|------|----------|----------|-------|
| HR | hr_admin | pass123 | hr@bpo.com |
| Team Leader | tl_john | pass123 | john@bpo.com |
| Employee | emp_sarah | pass123 | sarah@bpo.com |

## 🌐 Production Deployment

### Environment Variables
Update `.env` file for production:
```
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=change_this_to_strong_random_string
PORT=3000
```

### Security Checklist
- ✅ Change JWT_SECRET to a strong random string
- ✅ Use environment variables for sensitive data
- ✅ Enable HTTPS
- ✅ Add rate limiting
- ✅ Implement CORS restrictions
- ✅ Add input validation

## 📞 Support

For issues or questions:
1. Check the README.md file
2. Review API documentation
3. Check browser console for errors
4. Verify MongoDB is running

## 🎉 Enjoy!

Your BPO Management System is now ready to use!

Login and explore all the features:
- Dashboard with real-time statistics
- Attendance tracking with clock in/out
- Leave management system
- Task assignment and tracking
- Activity monitoring
- Role-based access control

Happy managing! 🚀
