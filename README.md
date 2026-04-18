# BPO Management System

A comprehensive web-based Business Process Outsourcing (BPO) Management System with role-based access control, attendance tracking, leave management, and task assignment features.

## 🚀 Features

### Authentication & Authorization
- Role-based login system (HR, Team Leader, Employee)
- Secure JWT authentication
- Session management

### Dashboard
- Real-time statistics and KPIs
- Attendance overview charts
- Activity feed
- Pending actions notifications

### Attendance Management
- Clock in/out functionality
- Real-time working hours tracking
- Attendance history
- Shift distribution analytics

### Leave Management
- Leave request submission
- Approval workflow
- Leave balance tracking
- Leave history

### Task Management
- Task creation and assignment
- Kanban-style task board
- Priority and status tracking
- Task completion monitoring

### Role-Based Access Control
- **HR Manager**: Full access to all features
- **Team Leader**: Task assignment, team monitoring, leave approval
- **Employee**: View-only access, attendance marking, leave requests

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3, JavaScript
- Bootstrap 5.3
- Font Awesome Icons
- Chart.js for data visualization

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose ODM)
- JWT for authentication
- bcryptjs for password hashing

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```
MONGODB_URI=mongodb://localhost:27017/bpo_management
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

Start the backend server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

### Frontend Setup

Simply open the `frontend/login.html` file in your browser, or serve it using a local server:

```bash
cd frontend
npx http-server -p 8080
```

Then navigate to `http://localhost:8080/login.html`

## 👥 Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| HR Manager | hr_admin | pass123 |
| Team Leader | tl_john | pass123 |
| Employee | emp_sarah | pass123 |

## 📁 Project Structure

```
bpo_management/
├── frontend/
│   ├── css/
│   │   ├── login.css
│   │   └── dashboard.css
│   ├── js/
│   │   ├── login.js
│   │   └── dashboard.js
│   ├── login.html
│   └── dashboard.html
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Attendance.js
│   │   ├── Leave.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── attendance.js
│   │   ├── leave.js
│   │   └── tasks.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Role-based access control
- Secure HTTP headers
- Input validation and sanitization

## 🎨 Design Features

- Modern, clean UI with light professional theme
- Smooth animations and transitions
- Responsive design
- Card-based layout
- Interactive charts and visualizations
- Collapsible sidebar navigation
- Professional color palette

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/activities` - Get recent activities

### Attendance
- `POST /api/attendance/clock-in` - Clock in
- `POST /api/attendance/clock-out` - Clock out
- `GET /api/attendance/history` - Get attendance history

### Leave Management
- `POST /api/leave/request` - Submit leave request
- `GET /api/leave/my-leaves` - Get user's leaves
- `GET /api/leave/pending` - Get pending leaves (HR/TL only)
- `PUT /api/leave/:id/approve` - Approve leave (HR/TL only)
- `PUT /api/leave/:id/reject` - Reject leave (HR/TL only)

### Task Management
- `POST /api/tasks/create` - Create task (HR/TL only)
- `GET /api/tasks/my-tasks` - Get assigned tasks
- `GET /api/tasks/all` - Get all tasks (HR/TL only)
- `PUT /api/tasks/:id/status` - Update task status
- `DELETE /api/tasks/:id` - Delete task (HR/TL only)

## 🚀 Deployment

### Backend Deployment (Example: Heroku)
```bash
cd backend
heroku create your-app-name
git push heroku main
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret_key
```

### Frontend Deployment
Deploy the frontend folder to any static hosting service like:
- Netlify
- Vercel
- GitHub Pages
- AWS S3

## 📝 License

MIT License

## 👨‍💻 Author

Created for BPO Management Solutions

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ⭐ Support

Give a ⭐️ if this project helped you!
