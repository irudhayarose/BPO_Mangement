# 🔐 Role-Based Access Control - Implementation Guide

## Overview

The BPO Management System now has **complete role-based access control (RBAC)**, where each user type has specific permissions and sees only relevant features.

---

## 👥 User Roles & Permissions

### 1. 🟢 **EMPLOYEE** (Most Restricted)

#### What Employees CAN Do:
✅ **Dashboard**
- View personal statistics only
- See "My Attendance Rate", "Days Present", "My Leaves Taken", "My Active Tasks"

✅ **Attendance**
- Clock in/out
- View own attendance history
- See own working hours

✅ **Leave Management**
- Request new leave
- View own leave history
- Cancel pending leave requests
- See leave balance

✅ **Task Management**
- View assigned tasks only
- Update task status (Start, Complete)
- See task details and due dates

#### What Employees CANNOT Do:
❌ Create or assign tasks
❌ Approve/reject leave requests
❌ View other employees' data
❌ Access reports section
❌ Access settings

---

### 2. 🟡 **TEAM LEADER** (Moderate Access)

#### What Team Leaders CAN Do:
✅ **Dashboard**
- View team statistics
- Monitor team performance

✅ **Attendance**
- Clock in/out (own)
- View team attendance
- Monitor team working hours

✅ **Leave Management**
- Request own leave
- **✨ APPROVE/REJECT team leave requests**
- View team leave history
- See pending approvals with action buttons

✅ **Task Management**
- View all team tasks
- **✨ CREATE new tasks**
- **✨ ASSIGN tasks to team members**
- Update task status
- Monitor task progress

✅ **Reports**
- View team reports
- Generate team analytics

#### What Team Leaders CANNOT Do:
❌ Access all company data (only team)
❌ Manage system settings
❌ View/manage employees from other teams

---

### 3. 🔴 **HR MANAGER** (Full Access)

#### What HR CAN Do:
✅ **Dashboard**
- View company-wide statistics
- All employees data
- Complete overview

✅ **Attendance**
- View all employee attendance
- Generate attendance reports
- Monitor company attendance

✅ **Leave Management**
- Request own leave
- **✨ APPROVE/REJECT ALL leave requests**
- View all employee leaves
- See pending approvals from all departments
- Manage leave policies

✅ **Task Management**
- View all tasks across company
- **✨ CREATE tasks**
- **✨ ASSIGN to ANY employee**
- Monitor all task progress
- Task analytics

✅ **Reports**
- Generate all reports
- Export data
- Company-wide analytics

✅ **Settings**
- Manage system settings
- Configure policies
- User management

---

## 🎯 Feature Comparison Matrix

| Feature | Employee | Team Leader | HR |
|---------|----------|-------------|-----|
| **Dashboard** |
| View Own Stats | ✅ | ✅ | ✅ |
| View Team Stats | ❌ | ✅ | ✅ |
| View Company Stats | ❌ | ❌ | ✅ |
| **Attendance** |
| Clock In/Out | ✅ | ✅ | ✅ |
| View Own History | ✅ | ✅ | ✅ |
| View Team Attendance | ❌ | ✅ | ✅ |
| View All Attendance | ❌ | ❌ | ✅ |
| **Leave Management** |
| Request Leave | ✅ | ✅ | ✅ |
| Cancel Own Request | ✅ | ✅ | ✅ |
| Approve Team Leaves | ❌ | ✅ | ✅ |
| Approve All Leaves | ❌ | ❌ | ✅ |
| **Task Management** |
| View Assigned Tasks | ✅ | ✅ | ✅ |
| View Team Tasks | ❌ | ✅ | ✅ |
| View All Tasks | ❌ | ❌ | ✅ |
| Create Tasks | ❌ | ✅ | ✅ |
| Assign Tasks | ❌ | ✅ (team) | ✅ (all) |
| Update Status | ✅ (own) | ✅ | ✅ |
| **Reports** |
| Access Reports | ❌ | ✅ (team) | ✅ (all) |
| **Settings** |
| System Settings | ❌ | ❌ | ✅ |

---

## 📊 Visual Differences by Role

### Employee Dashboard:
```
┌─────────────────────────────────────────┐
│  MY DASHBOARD                           │
├─────────────────────────────────────────┤
│  📊 My Attendance Rate    95%          │
│  ✓  Days Present          18           │
│  🏖️ My Leaves Taken       2            │
│  ✅  My Active Tasks      5            │
└─────────────────────────────────────────┘

Sidebar shows:
- Dashboard
- Attendance
- Leave Management  
- Task Management
- [No Reports]
- [No Settings]
```

### Team Leader Dashboard:
```
┌─────────────────────────────────────────┐
│  TEAM DASHBOARD                         │
├─────────────────────────────────────────┤
│  👥 Team Members         12            │
│  ✓  Present Today        11            │
│  🏖️ Pending Leaves       3 [APPROVE]  │
│  ✅  Team Tasks          24            │
└─────────────────────────────────────────┘

Sidebar shows:
- Dashboard
- Attendance
- Leave Management (with approvals)
- Task Management (can create)
- Reports (team only)
- [No Settings]
```

### HR Dashboard:
```
┌─────────────────────────────────────────┐
│  COMPANY DASHBOARD                      │
├─────────────────────────────────────────┤
│  👥 Total Employees      150           │
│  ✓  Present Today        142           │
│  🏖️ Pending Leaves       8 [APPROVE]  │
│  ✅  Active Tasks        45            │
└─────────────────────────────────────────┘

Sidebar shows:
- Dashboard
- Attendance
- Leave Management (all approvals)
- Task Management (full control)
- Reports (company-wide)
- Settings (full access)
```

---

## 🔒 Permission Implementation

### JavaScript Permission Object:
```javascript
const permissions = {
    'employee': {
        canViewDashboard: true,
        canManageAttendance: true,
        canRequestLeave: true,
        canViewOwnLeave: true,
        canApproveLeave: false,     // ❌
        canViewTasks: true,
        canCreateTasks: false,       // ❌
        canAssignTasks: false,       // ❌
        canViewReports: false,       // ❌
        canManageSettings: false,    // ❌
        canViewAllEmployees: false   // ❌
    },
    'team_leader': {
        canViewDashboard: true,
        canManageAttendance: true,
        canRequestLeave: true,
        canViewOwnLeave: true,
        canApproveLeave: true,       // ✅ Team only
        canViewTasks: true,
        canCreateTasks: true,        // ✅
        canAssignTasks: true,        // ✅ Team only
        canViewReports: true,        // ✅ Team only
        canManageSettings: false,
        canViewAllEmployees: true    // Team only
    },
    'hr': {
        canViewDashboard: true,
        canManageAttendance: true,
        canRequestLeave: true,
        canViewOwnLeave: true,
        canApproveLeave: true,       // ✅ All
        canViewTasks: true,
        canCreateTasks: true,        // ✅
        canAssignTasks: true,        // ✅ All
        canViewReports: true,        // ✅ All
        canManageSettings: true,     // ✅
        canViewAllEmployees: true    // All
    }
};
```

---

## 🎬 User Experience Examples

### Example 1: Employee Trying to Create Task
```
User clicks "+ Create Task"
    ↓
System checks: userPermissions.canCreateTasks
    ↓
Result: false (Employee)
    ↓
Action: Show error notification
    ↓
Message: "You do not have permission to create tasks"
    ↓
Button is hidden from UI
```

### Example 2: Team Leader Approving Leave
```
Team Leader views Leave Management
    ↓
Sees team member's pending leave
    ↓
Action buttons visible: [✓ Approve] [✗ Reject]
    ↓
Clicks "✓ Approve"
    ↓
Confirmation: "Leave approved for John Doe"
    ↓
Leave status updates to "Approved"
```

### Example 3: HR Viewing All Leaves
```
HR opens Leave Management
    ↓
Table shows column: "Employee"
    ↓
Lists ALL employees' leave requests
    ↓
Can approve/reject any pending leave
    ↓
Has full overview of company leaves
```

---

## 📝 Leave Management Details

### Employee View:
```
MY LEAVE REQUESTS

Employee | Type    | From      | To        | Status   | Action
---------|---------|-----------|-----------|----------|--------
(hidden) | Casual  | 04/15/26  | 04/16/26  | Pending  | [Cancel]
(hidden) | Sick    | 04/01/26  | 04/02/26  | Approved | -
```

### Team Leader View:
```
TEAM LEAVE REQUESTS

Employee    | Type    | From      | To        | Status   | Action
------------|---------|-----------|-----------|----------|------------------
John Doe    | Casual  | 04/15/26  | 04/16/26  | Pending  | [✓Approve][✗Reject]
Sarah Smith | Sick    | 04/10/26  | 04/10/26  | Pending  | [✓Approve][✗Reject]
Mike Johnson| Annual  | 04/01/26  | 04/02/26  | Approved | -
```

### HR View:
```
ALL LEAVE REQUESTS

Employee     | Type    | From      | To        | Status   | Action
-------------|---------|-----------|-----------|----------|------------------
John Doe     | Casual  | 04/15/26  | 04/16/26  | Pending  | [✓Approve][✗Reject]
Sarah Smith  | Sick    | 04/10/26  | 04/10/26  | Pending  | [✓Approve][✗Reject]
Emily Davis  | Annual  | 04/08/26  | 04/09/26  | Pending  | [✓Approve][✗Reject]
Mike Johnson | Sick    | 04/01/26  | 04/02/26  | Approved | -
David Wilson | Casual  | 03/28/26  | 03/28/26  | Rejected | -
```

---

## 🎯 Task Management Details

### Employee View:
```
MY TASKS

Only tasks assigned to logged-in employee
[No "Create Task" button visible]

To Do:
- Review Client Reports (assigned to me)

In Progress:
- Update Database Schema (assigned to me)

Completed:
- Prepare Presentation (assigned to me)
```

### Team Leader View:
```
TEAM TASKS

[+ Create Task] button visible

All team tasks visible
Can assign to team members

To Do:
- Review Client Reports (John Doe)
- Data Analysis (Sarah Smith)

In Progress:
- Update Database Schema (John Doe)

Completed:
- Prepare Presentation (Mike Johnson)
```

### HR View:
```
ALL TASKS

[+ Create Task] button visible

All company tasks visible
Can assign to any employee

To Do:
- Review Client Reports (John Doe)
- Data Analysis (Sarah Smith)
- HR Policy Update (Emily Davis)

In Progress:
- Update Database Schema (John Doe)
- Recruitment Drive (David Wilson)

Completed:
- Prepare Presentation (Mike Johnson)
```

---

## 🔄 How to Test Each Role

### Testing Employee Role:
```bash
1. Login: emp_sarah / pass123
2. Check Dashboard:
   - Should see "My" statistics
   - No "Total Employees"
3. Check Sidebar:
   - No "Reports" menu
   - No "Settings" menu
4. Check Leave Management:
   - Can request leave
   - See only own leaves
   - Can cancel pending requests
   - Cannot see approve buttons
5. Check Task Management:
   - No "Create Task" button
   - See only assigned tasks
   - Can update status
```

### Testing Team Leader Role:
```bash
1. Login: tl_john / pass123
2. Check Dashboard:
   - Should see team statistics
3. Check Sidebar:
   - "Reports" menu visible
   - No "Settings" menu
4. Check Leave Management:
   - Can request leave
   - See team leaves
   - Can approve/reject team requests
5. Check Task Management:
   - "Create Task" button visible
   - See all team tasks
   - Can assign to team members
```

### Testing HR Role:
```bash
1. Login: hr_admin / pass123
2. Check Dashboard:
   - Should see company statistics
3. Check Sidebar:
   - "Reports" menu visible
   - "Settings" menu visible
4. Check Leave Management:
   - Can request leave
   - See ALL leaves
   - Can approve/reject any request
5. Check Task Management:
   - "Create Task" button visible
   - See ALL tasks
   - Can assign to anyone
```

---

## 🎨 UI Changes by Role

### Dynamic Elements:

1. **Sidebar Navigation**
   - Reports: Hidden for Employees
   - Settings: Only visible for HR

2. **Dashboard Cards**
   - Employee: "My Attendance", "My Tasks"
   - Team Leader: "Team Members", "Team Tasks"
   - HR: "Total Employees", "Company Stats"

3. **Action Buttons**
   - Create Task: Hidden for Employees
   - Approve/Reject: Only for Team Leader & HR
   - Cancel Request: Only for own pending requests

4. **Table Columns**
   - Employee column: Hidden for Employees (they know it's their own data)
   - Visible for Team Leader & HR to show employee names

---

## ✅ Implementation Checklist

- ✅ Permission object defined for each role
- ✅ Sidebar updated based on permissions
- ✅ Dashboard stats customized per role
- ✅ Leave approval buttons for TL & HR only
- ✅ Task creation button hidden for Employees
- ✅ Task filtering (Employees see only their tasks)
- ✅ Leave filtering (Employees see only their leaves)
- ✅ Error notifications for unauthorized actions
- ✅ Reports hidden for Employees
- ✅ Settings hidden for Employees & Team Leaders

---

## 🚀 Result

Now each user role has a **tailored experience** with appropriate access levels:
- **Employees** can manage their own work
- **Team Leaders** can manage their teams
- **HR** has full system control

This provides proper security and a clean, relevant UI for each user type! 🎉
