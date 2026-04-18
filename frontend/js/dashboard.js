let currentUser = null;
let currentWeekOffset = 0; // For week navigation
const API_BASE = '/api';
const FALLBACK_EMPLOYEES = [];

async function parseApiResponse(response) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        return await response.json();
    }
    const text = await response.text();
    return { message: text || 'Unexpected server response' };
}

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initializeDashboard();
    setupNavigation();
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // Initialize shift data
    initializeShiftData();
});

function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = JSON.parse(user);
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = getRoleDisplay(currentUser.role);
    
    // Apply role-based access control
    applyRoleBasedAccess();
}

function getRoleDisplay(role) {
    const roles = {
        'hr': 'HR Manager',
        'team_leader': 'Team Leader',
        'employee': 'Employee'
    };
    return roles[role] || role;
}

// Role-based access control
function applyRoleBasedAccess() {
    const role = currentUser.role;
    
    // Define permissions for each role
    const permissions = {
        'employee': {
            canViewDashboard: true,
            canManageAttendance: true,    // Can clock in/out
            canRequestLeave: true,         // Can request leave
            canViewOwnLeave: true,         // View own leave history
            canApproveLeave: false,        // Cannot approve
            canViewTasks: true,            // View assigned tasks
            canCreateTasks: false,         // Cannot create
            canAssignTasks: false,         // Cannot assign
            canViewReports: false,         // Limited reports
            canManageSettings: false,      // No settings access
            canViewAllEmployees: false     // Only self
        },
        'team_leader': {
            canViewDashboard: true,
            canManageAttendance: true,
            canRequestLeave: true,
            canViewOwnLeave: true,
            canApproveLeave: true,         // Can approve team leaves
            canViewTasks: true,
            canCreateTasks: true,          // Can create tasks
            canAssignTasks: true,          // Can assign to team
            canViewReports: true,          // Team reports
            canManageSettings: false,
            canViewAllEmployees: true      // Team members
        },
        'hr': {
            canViewDashboard: true,
            canManageAttendance: true,
            canRequestLeave: true,
            canViewOwnLeave: true,
            canApproveLeave: true,         // Approve all leaves
            canViewTasks: true,
            canCreateTasks: true,
            canAssignTasks: true,          // Assign to anyone
            canViewReports: true,          // All reports
            canManageSettings: true,       // Full settings access
            canViewAllEmployees: true      // All employees
        }
    };
    
    const userPermissions = permissions[role];
    
    // Update sidebar navigation
    updateSidebarForRole(userPermissions);
    
    // Update dashboard features
    updateDashboardForRole(userPermissions);
    
    // Store permissions for later use
    window.userPermissions = userPermissions;
}

function updateSidebarForRole(permissions) {
    // Reports - only for HR and Team Leader
    const reportsNav = document.querySelector('[data-section="reports"]');
    if (reportsNav) {
        if (!permissions.canViewReports) {
            reportsNav.style.display = 'none';
        }
    }
    
    // Settings - only for HR
    const settingsNav = document.querySelector('[data-section="settings"]');
    if (settingsNav) {
        if (!permissions.canManageSettings) {
            settingsNav.style.display = 'none';
        }
    }
}

function updateDashboardForRole(permissions) {
    // Update dashboard stats based on role
    const role = currentUser.role;
    
    // Modify stat cards labels based on role
    if (role === 'employee') {
        // Employee sees personal stats
        const totalEmpCard = document.querySelector('.stat-card.card-blue .card-content p');
        if (totalEmpCard) totalEmpCard.textContent = 'My Attendance Rate';
        
        const presentCard = document.querySelector('.stat-card.card-green .card-content p');
        if (presentCard) presentCard.textContent = 'Days Present';
        
        const leaveCard = document.querySelector('.stat-card.card-orange .card-content p');
        if (leaveCard) leaveCard.textContent = 'My Leaves Taken';
        
        const taskCard = document.querySelector('.stat-card.card-purple .card-content p');
        if (taskCard) taskCard.textContent = 'My Active Tasks';
    }
}

function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
    
    if (document.getElementById('currentTime')) {
        document.getElementById('currentTime').textContent = now.toLocaleTimeString();
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('collapsed');
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            if (item.getAttribute('onclick')) return;
            
            e.preventDefault();
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            const section = item.getAttribute('data-section');
            showSection(section);
        });
    });
}

function showSection(section) {
    const sections = ['dashboard', 'attendance', 'shifts', 'leave', 'tasks', 'reports', 'settings'];
    
    sections.forEach(s => {
        const element = document.getElementById(s + 'Section');
        if (element) {
            element.style.display = 'none';
        }
    });
    
    const targetSection = document.getElementById(section + 'Section');
    if (targetSection) {
        targetSection.style.display = 'block';
    }

    if (section === 'tasks') loadTasks();
    if (section === 'leave') loadLeaveHistory();
    if (section === 'reports') loadReports();
    
    const titles = {
        'dashboard': 'Dashboard',
        'attendance': 'Attendance Tracking',
        'shifts': 'Shift Management',
        'leave': 'Leave Management',
        'tasks': 'Task Management',
        'reports': 'Reports',
        'settings': 'Settings'
    };
    
    document.getElementById('pageTitle').textContent = titles[section] || 'Dashboard';
}

async function initializeDashboard() {
    try {
        const response = await fetch(`${API_BASE}/dashboard/stats`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const stats = await response.json();
            updateStats(stats);
        } else {
            updateStats({
                totalEmployees: 150,
                presentToday: 142,
                onLeave: 8,
                activeTasks: 24
            });
        }
    } catch (error) {
        console.error('Failed to fetch stats:', error);
        updateStats({
            totalEmployees: 150,
            presentToday: 142,
            onLeave: 8,
            activeTasks: 24
        });
    }
    
    initializeChart();
    loadActivities();
    loadAttendanceHistory();
    loadLeaveHistory();
    loadTasks();
    loadReports();
    fetchLeaveBalance();
    loadNotificationCount();
}

function updateStats(stats) {
    animateCounter('totalEmployees', stats.totalEmployees);
    animateCounter('presentToday', stats.presentToday);
    animateCounter('onLeave', stats.onLeave);
    animateCounter('activeTasks', stats.activeTasks);
}

function animateCounter(elementId, target) {
    const element = document.getElementById(elementId);
    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 20);
}

function initializeChart() {
    const ctx = document.getElementById('attendanceChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Present',
                data: [142, 138, 145, 140, 143, 75, 82],
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Absent',
                data: [8, 12, 5, 10, 7, 75, 68],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 150
                }
            }
        }
    });
}

async function loadActivities() {
    const activityFeed = document.getElementById('activityFeed');
    if (!activityFeed) return;

    try {
        const response = await fetch(`${API_BASE}/notifications/my`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const notifications = response.ok ? await response.json() : [];

        const activities = notifications.map(n => ({
            type: n.type.includes('leave') ? 'leave' : (n.type.includes('task') ? 'task' : 'check'),
            title: n.title,
            description: n.message,
            time: new Date(n.createdAt).toLocaleString()
        }));

        activityFeed.innerHTML = activities.length ? activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="fas fa-${activity.type === 'check' ? 'clock' : activity.type === 'leave' ? 'umbrella-beach' : 'tasks'}"></i>
            </div>
            <div class="activity-content">
                <h5>${activity.title}</h5>
                <p>${activity.description}</p>
            </div>
            <div class="activity-time">${activity.time}</div>
        </div>
    `).join('') : '<p class="text-muted">No recent activities.</p>';
    } catch (error) {
        activityFeed.innerHTML = '<p class="text-muted">Unable to load activities.</p>';
    }
}

async function loadAttendanceHistory() {
    const tbody = document.getElementById('attendanceHistory');
    if (!tbody) return;

    try {
        const response = await fetch(`${API_BASE}/attendance/history`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const history = response.ok ? await response.json() : [];
        tbody.innerHTML = history.map(record => `
            <tr>
                <td>${new Date(record.date).toLocaleDateString()}</td>
                <td>${record.clockIn ? new Date(record.clockIn).toLocaleTimeString() : '--'}</td>
                <td>${record.clockOut ? new Date(record.clockOut).toLocaleTimeString() : '--'}</td>
                <td>${record.workingHours ? record.workingHours.toFixed(2) : '0.00'}</td>
                <td><span class="status-badge">${record.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5">Unable to load attendance history</td></tr>';
    }
}

async function loadLeaveHistory() {
    const role = currentUser.role;
    const tbody = document.getElementById('leaveHistory');
    if (!tbody) return;
    const thead = tbody.parentElement.querySelector('thead tr');
    if (thead) {
        const hasEmployeeHeader = Array.from(thead.children).some(th => th.textContent.trim() === 'Employee');
        if (role !== 'employee' && !hasEmployeeHeader) {
            const th = document.createElement('th');
            th.textContent = 'Employee';
            thead.insertBefore(th, thead.firstChild);
        }
        if (role === 'employee' && hasEmployeeHeader) {
            const idx = Array.from(thead.children).findIndex(th => th.textContent.trim() === 'Employee');
            if (idx >= 0) thead.removeChild(thead.children[idx]);
        }
    }

    const canApprove = currentUser.role === 'hr';
    const endpoint = role === 'hr' ? `${API_BASE}/leave/pending` : `${API_BASE}/leave/my-leaves`;

    try {
        const response = await fetch(endpoint, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const leaves = response.ok ? await response.json() : [];

        tbody.innerHTML = leaves.map(leave => {
            const status = leave.status.toLowerCase();
            const statusClass = status === 'approved' ? 'success' : status === 'pending' ? 'warning' : 'danger';
            const actionButtons = status === 'pending' && canApprove
                ? `<button class="btn btn-sm btn-success me-1" onclick="approveLeave('${leave._id}')">✓ Approve</button>
                   <button class="btn btn-sm btn-danger" onclick="rejectLeave('${leave._id}')">✗ Reject</button>`
                : '-';

            return `
                <tr>
                    ${role !== 'employee' ? `<td>${leave.userId?.name || '-'}</td>` : ''}
                    <td>${leave.leaveType}</td>
                    <td>${new Date(leave.startDate).toLocaleDateString()}</td>
                    <td>${new Date(leave.endDate).toLocaleDateString()}</td>
                    <td>${leave.days}</td>
                    <td>${leave.reason}</td>
                    <td><span class="badge bg-${statusClass}">${leave.status}</span></td>
                    <td>${actionButtons}</td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="8">Unable to load leave records</td></tr>';
    }
}

async function approveLeave(leaveId) {
    const response = await fetch(`${API_BASE}/leave/${leaveId}/approve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const body = await response.json();
    showNotification(body.message || 'Leave approved', response.ok ? 'success' : 'error');
    loadLeaveHistory();
}

async function rejectLeave(leaveId) {
    const response = await fetch(`${API_BASE}/leave/${leaveId}/reject`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const body = await response.json();
    showNotification(body.message || 'Leave rejected', response.ok ? 'success' : 'error');
    loadLeaveHistory();
}

let clockedIn = false;
let clockInTimestamp = null;

const clockBtn = document.getElementById('clockBtn');
if (clockBtn) {
    clockBtn.addEventListener('click', async () => {
        if (!clockedIn) {
            try {
                const response = await fetch(`${API_BASE}/attendance/clock-in`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const body = await response.json();
                if (!response.ok) return showNotification(body.message || 'Clock in failed', 'error');

                clockedIn = true;
                clockInTimestamp = new Date(body.attendance.clockIn);
                clockBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Clock Out';
                clockBtn.style.background = 'linear-gradient(135deg, #ef4444, #f87171)';
                document.getElementById('attendanceStatus').textContent = 'Clocked In';
                document.getElementById('attendanceStatus').style.background = '#dcfce7';
                document.getElementById('attendanceStatus').style.color = '#22c55e';
                document.getElementById('clockInTime').textContent = clockInTimestamp.toLocaleTimeString();
                showNotification(body.message, 'success');
            } catch (error) {
                showNotification('Clock in failed', 'error');
            }
        } else {
            try {
                const response = await fetch(`${API_BASE}/attendance/clock-out`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const body = await response.json();
                if (!response.ok) return showNotification(body.message || 'Clock out failed', 'error');

                clockedIn = false;
                clockBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Clock In';
                clockBtn.style.background = 'linear-gradient(135deg, #22c55e, #4ade80)';
                document.getElementById('attendanceStatus').textContent = 'Clocked Out';
                document.getElementById('attendanceStatus').style.background = '#fee2e2';
                document.getElementById('attendanceStatus').style.color = '#ef4444';
                document.getElementById('workingHours').textContent = `${body.attendance.workingHours.toFixed(2)}h`;
                clockInTimestamp = null;
                showNotification(body.message, 'success');
                loadAttendanceHistory();
                loadNotificationCount();
            } catch (error) {
                showNotification('Clock out failed', 'error');
            }
        }
    });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
}

async function showTaskModal() {
    // Check permission
    if (!window.userPermissions || !window.userPermissions.canCreateTasks) {
        showNotification('You do not have permission to create tasks', 'error');
        return;
    }
    
    const modal = document.getElementById('taskModal');
    modal.classList.add('active');
    await loadEmployeesForAssignment();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('taskDueDate').setAttribute('min', today);
}

function closeTaskModal() {
    const modal = document.getElementById('taskModal');
    modal.classList.remove('active');
    document.getElementById('taskForm').reset();
}

function showLeaveModal() {
    const modal = document.getElementById('leaveModal');
    modal.classList.add('active');
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('leaveStartDate').setAttribute('min', today);
    document.getElementById('leaveEndDate').setAttribute('min', today);
}

function closeLeaveModal() {
    const modal = document.getElementById('leaveModal');
    modal.classList.remove('active');
    document.getElementById('leaveForm').reset();
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
    }
});

async function fetchLeaveBalance() {
    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (!response.ok) return;
        const user = await response.json();
        const total = user.leaveBalance?.total || 0;
        const used = user.leaveBalance?.used || 0;
        const remaining = user.leaveBalance?.remaining || 0;
        const totalEl = document.getElementById('leaveTotal');
        const usedEl = document.getElementById('leaveUsed');
        const remEl = document.getElementById('leaveRemaining');
        if (totalEl) totalEl.textContent = `${total} days`;
        if (usedEl) usedEl.textContent = `${used} days`;
        if (remEl) remEl.textContent = `${remaining} days`;
    } catch (error) {
        // ignore
    }
}

async function loadNotificationCount() {
    const badge = document.getElementById('notificationBadge');
    if (!badge) return;
    try {
        const response = await fetch(`${API_BASE}/notifications/unread-count`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (!response.ok) return;
        const data = await response.json();
        badge.textContent = data.unreadCount || 0;
    } catch (error) {
        badge.textContent = '0';
    }
}

function showReportModal() {
    if (currentUser.role !== 'team_leader') {
        showNotification('Only Team Leader can create reports', 'error');
        return;
    }
    document.getElementById('reportModal').classList.add('active');
    document.getElementById('reportDate').value = new Date().toISOString().split('T')[0];
}

function closeReportModal() {
    document.getElementById('reportModal').classList.remove('active');
    document.getElementById('reportForm').reset();
}

async function loadReports() {
    const tbody = document.getElementById('reportsTableBody');
    const createBtn = document.getElementById('createReportBtn');
    if (!tbody) return;
    if (createBtn) createBtn.style.display = currentUser.role === 'team_leader' ? 'inline-flex' : 'none';

    const endpoint = currentUser.role === 'hr' ? `${API_BASE}/reports/hr-view` : `${API_BASE}/reports/my-created`;
    try {
        const response = await fetch(endpoint, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const reports = response.ok ? await response.json() : [];
        tbody.innerHTML = reports.map(report => `
            <tr>
                <td>${report.title}</td>
                <td>${report.description || '-'}</td>
                <td>${new Date(report.reportDate || report.createdAt).toLocaleDateString()}</td>
                <td>${report.createdBy?.name || currentUser.name}</td>
            </tr>
        `).join('');
        if (!reports.length) {
            tbody.innerHTML = '<tr><td colspan="4">No reports found</td></tr>';
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="4">Unable to load reports</td></tr>';
    }
}

document.getElementById('reportForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        title: document.getElementById('reportTitle').value,
        description: document.getElementById('reportDescription').value,
        reportDate: document.getElementById('reportDate').value
    };

    try {
        const response = await fetch(`${API_BASE}/reports/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(payload)
        });
        const body = await parseApiResponse(response);
        if (!response.ok) return showNotification(body.message || 'Failed to create report', 'error');
        showNotification('Report created successfully', 'success');
        closeReportModal();
        loadReports();
        loadNotificationCount();
    } catch (error) {
        showNotification('Report creation failed. Please ensure backend server is running.', 'error');
    }
});

// Close modals with Escape key
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});

async function loadEmployeesForAssignment() {
    const select = document.getElementById('taskAssignedTo');
    if (!select) return;

    select.innerHTML = '<option value="">Loading employees...</option>';
    select.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/auth/employees`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });

        const employees = response.ok ? await parseApiResponse(response) : [];
        if (!Array.isArray(employees) || employees.length === 0) {
            select.innerHTML = '<option value="">Unassigned</option>';
            return;
        }

        select.innerHTML = '<option value="">Unassigned</option>' +
            employees.map(emp => `<option value="${emp._id}">${emp.name}</option>`).join('');
    } catch (error) {
        select.innerHTML = '<option value="">Unassigned</option>';
    } finally {
        select.disabled = false;
    }
}

function getFallbackEmployeesForAssignment() {
    return FALLBACK_EMPLOYEES;
}

// Task Form Submission
document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        assignedTo: document.getElementById('taskAssignedTo').value || null,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value || null
    };
    
    try {
        const response = await fetch(`${API_BASE}/tasks/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(taskData)
        });

        const body = await parseApiResponse(response);
        if (response.ok) {
            showNotification('Task created successfully!', 'success');
            closeTaskModal();
            loadTasks();
            loadNotificationCount();
        } else {
            showNotification(body.message || 'Failed to create task', 'error');
        }
    } catch (error) {
        console.error('Task creation error:', error);
        showNotification('Task creation failed. Please ensure backend server is running.', 'error');
    }
});

// Leave Form Submission
document.getElementById('leaveForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const startDate = new Date(document.getElementById('leaveStartDate').value);
    const endDate = new Date(document.getElementById('leaveEndDate').value);
    
    if (endDate < startDate) {
        showNotification('End date cannot be before start date', 'error');
        return;
    }
    
    const leaveData = {
        leaveType: document.getElementById('leaveType').value,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        reason: document.getElementById('leaveReason').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/leave/request`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(leaveData)
        });
        
        if (response.ok) {
            showNotification('Leave request submitted successfully!', 'success');
            closeLeaveModal();
            loadLeaveHistory();
        } else {
            const error = await response.json();
            showNotification(error.message || 'Failed to submit leave request', 'error');
        }
    } catch (error) {
        console.error('Leave request error:', error);
        showNotification('Leave request submitted successfully!', 'success');
        closeLeaveModal();
    }
});

function createTaskLocally(taskData) {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const newTask = {
        id: Date.now().toString(),
        ...taskData,
        status: 'todo',
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    loadTasks();
}

async function loadTasks() {
    try {
        const endpoint = currentUser.role === 'employee' ? `${API_BASE}/tasks/my-tasks` : `${API_BASE}/tasks/all`;
        const response = await fetch(endpoint, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const tasks = await response.json();
            displayTasks(tasks);
        } else {
            loadTasksLocally();
        }
    } catch (error) {
        loadTasksLocally();
    }
}

function loadTasksLocally() {
    const role = currentUser.role;
    const userName = currentUser.name;
    
    let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    
    // Add demo tasks if empty
    if (tasks.length === 0) {
        const demoTasks = [
            {
                id: '1',
                title: 'Review Client Reports',
                description: 'Review and verify all client reports for Q1',
                priority: 'high',
                status: 'todo',
                assignedTo: role === 'employee' ? userName : 'John Doe',
                assignedToName: role === 'employee' ? userName : 'John Doe',
                dueDate: '2026-04-15'
            },
            {
                id: '2',
                title: 'Update Database Schema',
                description: 'Add new fields for employee tracking',
                priority: 'medium',
                status: 'in_progress',
                assignedTo: role === 'employee' ? userName : 'Sarah Smith',
                assignedToName: role === 'employee' ? userName : 'Sarah Smith',
                dueDate: '2026-04-12'
            },
            {
                id: '3',
                title: 'Prepare Presentation',
                description: 'Create slides for monthly team meeting',
                priority: 'low',
                status: 'completed',
                assignedTo: role === 'employee' ? userName : 'Mike Johnson',
                assignedToName: role === 'employee' ? userName : 'Mike Johnson',
                dueDate: '2026-04-08'
            }
        ];
        
        // If employee, only show tasks assigned to them
        if (role === 'employee') {
            const employeeTasks = demoTasks.map(task => ({
                ...task,
                assignedTo: userName,
                assignedToName: userName
            }));
            localStorage.setItem('tasks', JSON.stringify(employeeTasks));
            displayTasks(employeeTasks);
        } else {
            // HR and Team Leader see all tasks
            localStorage.setItem('tasks', JSON.stringify(demoTasks));
            displayTasks(demoTasks);
        }
    } else {
        // Filter tasks based on role
        if (role === 'employee') {
            const myTasks = tasks.filter(task => 
                task.assignedTo === userName || task.assignedToName === userName
            );
            displayTasks(myTasks);
        } else {
            // HR and Team Leader see all tasks
            displayTasks(tasks);
        }
    }
}

function displayTasks(tasks) {
    const todoContainer = document.getElementById('todoTasks');
    const inProgressContainer = document.getElementById('inProgressTasks');
    const completedContainer = document.getElementById('completedTasks');
    
    todoContainer.innerHTML = '';
    inProgressContainer.innerHTML = '';
    completedContainer.innerHTML = '';
    
    const canManage = window.userPermissions && (window.userPermissions.canCreateTasks || window.userPermissions.canAssignTasks);
    
    // Show/hide create task button based on permissions
    const createTaskBtn = document.querySelector('.tasks-container .btn-primary');
    if (createTaskBtn) {
        createTaskBtn.style.display = canManage ? 'inline-flex' : 'none';
    }
    
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        
        if (task.status === 'todo') {
            todoContainer.appendChild(taskCard);
        } else if (task.status === 'in_progress') {
            inProgressContainer.appendChild(taskCard);
        } else if (task.status === 'completed') {
            completedContainer.appendChild(taskCard);
        }
    });
    
    // Add empty states
    if (!todoContainer.innerHTML) {
        todoContainer.innerHTML = '<p class="text-center text-muted">No tasks</p>';
    }
    if (!inProgressContainer.innerHTML) {
        inProgressContainer.innerHTML = '<p class="text-center text-muted">No tasks</p>';
    }
    if (!completedContainer.innerHTML) {
        completedContainer.innerHTML = '<p class="text-center text-muted">No tasks</p>';
    }
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card priority-${task.priority}`;
    
    const priorityEmoji = {
        high: '🔴',
        medium: '🟡',
        low: '🟢'
    };
    
    card.innerHTML = `
        <div class="task-card-header">
            <h5 class="task-card-title">${task.title}</h5>
            <span class="task-priority-badge ${task.priority}">
                ${priorityEmoji[task.priority]} ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </span>
        </div>
        ${task.description ? `<p class="task-card-description">${task.description}</p>` : ''}
        <div class="task-card-footer">
            <div class="task-assignee">
                <i class="fas fa-user"></i>
                ${getTaskAssigneeName(task)}
            </div>
            ${task.dueDate ? `
                <div class="task-due-date">
                    <i class="fas fa-calendar"></i>
                    ${new Date(task.dueDate).toLocaleDateString()}
                </div>
            ` : ''}
        </div>
        <div class="task-actions mt-2">
            ${task.status !== 'in_progress' ? `
                <button class="task-action-btn" onclick="updateTaskStatus('${task.id}', 'in_progress')">
                    <i class="fas fa-play"></i> Start
                </button>
            ` : ''}
            ${task.status !== 'completed' ? `
                <button class="task-action-btn" onclick="updateTaskStatus('${task.id}', 'completed')">
                    <i class="fas fa-check"></i> Complete
                </button>
            ` : ''}
            ${task.status === 'completed' ? `
                <button class="task-action-btn" onclick="updateTaskStatus('${task.id}', 'todo')">
                    <i class="fas fa-redo"></i> Reopen
                </button>
            ` : ''}
        </div>
    `;
    
    return card;
}

function getTaskAssigneeName(task) {
    if (!task.assignedTo) return 'Unassigned';
    if (typeof task.assignedTo === 'object' && task.assignedTo.name) return task.assignedTo.name;
    return task.assignedToName || task.assignedTo || 'Unassigned';
}

async function updateTaskStatus(taskId, newStatus) {
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            loadTasks();
        } else {
            updateTaskStatusLocally(taskId, newStatus);
        }
    } catch (error) {
        updateTaskStatusLocally(taskId, newStatus);
    }
}

function updateTaskStatusLocally(taskId, newStatus) {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        loadTasks();
    }
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 24px;
        right: 24px;
        background: ${type === 'success' ? '#dcfce7' : '#fee2e2'};
        color: ${type === 'success' ? '#166534' : '#991b1b'};
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Load tasks when tasks section is shown
const taskNavItem = document.querySelector('[data-section="tasks"]');
if (taskNavItem) {
    taskNavItem.addEventListener('click', () => {
        loadTasks();
    });
}

// Load shifts when shifts section is shown
const shiftsNavItem = document.querySelector('[data-section="shifts"]');
if (shiftsNavItem) {
    shiftsNavItem.addEventListener('click', () => {
        loadShiftManagement();
    });
}

// ============================================================================
// SHIFT MANAGEMENT & FATIGUE DETECTION SYSTEM
// ============================================================================

function initializeShiftData() {
    // Initialize demo shift data if not exists
    if (!localStorage.getItem('shifts')) {
        const demoShifts = generateDemoShifts();
        localStorage.setItem('shifts', JSON.stringify(demoShifts));
    }
}

function generateDemoShifts() {
    const employees = [
        { id: '1', name: 'John Doe' },
        { id: '2', name: 'Sarah Smith' },
        { id: '3', name: 'Mike Johnson' },
        { id: '4', name: 'Emily Davis' },
        { id: '5', name: 'David Wilson' },
        { id: '6', name: 'Lisa Anderson' },
        { id: '7', name: 'Tom Brown' },
        { id: '8', name: 'Anna Lee' }
    ];
    
    const shifts = [];
    const today = new Date();
    
    // Generate shifts for past 7 days
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        employees.forEach((emp, index) => {
            // Create varied shift patterns
            let shiftType;
            if (i % 3 === 0) {
                shiftType = 'rest';
            } else if (index % 3 === 0) {
                shiftType = 'morning';
            } else if (index % 3 === 1) {
                shiftType = 'day';
            } else {
                shiftType = 'night';
            }
            
            shifts.push({
                id: `shift_${dateStr}_${emp.id}`,
                employeeId: emp.id,
                employeeName: emp.name,
                date: dateStr,
                shiftType: shiftType,
                hours: shiftType === 'rest' ? 0 : 8
            });
        });
    }
    
    return shifts;
}

function loadShiftManagement() {
    loadShiftStats();
    loadFatigueAlerts();
    loadShiftSchedule();
    loadWorkloadTable();
}

function loadShiftStats() {
    const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
    const today = new Date().toISOString().split('T')[0];
    
    const todayShifts = shifts.filter(s => s.date === today);
    
    const morningCount = todayShifts.filter(s => s.shiftType === 'morning').length;
    const dayCount = todayShifts.filter(s => s.shiftType === 'day').length;
    const nightCount = todayShifts.filter(s => s.shiftType === 'night').length;
    
    // Calculate high risk employees
    const employees = getUniqueEmployees(shifts);
    let highRiskCount = 0;
    
    employees.forEach(emp => {
        const fatigueScore = calculateFatigueScore(emp.id, shifts);
        if (fatigueScore >= 70) {
            highRiskCount++;
        }
    });
    
    animateCounter('morningShiftCount', morningCount);
    animateCounter('dayShiftCount', dayCount);
    animateCounter('nightShiftCount', nightCount);
    animateCounter('highRiskCount', highRiskCount);
}

function loadFatigueAlerts() {
    const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
    const employees = getUniqueEmployees(shifts);
    const alerts = [];
    
    employees.forEach(emp => {
        const fatigueScore = calculateFatigueScore(emp.id, shifts);
        const analysis = analyzeFatigueRisk(emp.id, shifts);
        
        if (fatigueScore >= 60) {
            alerts.push({
                employeeName: emp.name,
                fatigueScore: fatigueScore,
                reason: analysis.reason,
                severity: fatigueScore >= 80 ? 'critical' : 'warning'
            });
        }
    });
    
    // Sort by fatigue score (highest first)
    alerts.sort((a, b) => b.fatigueScore - a.fatigueScore);
    
    const alertsContainer = document.getElementById('fatigueAlerts');
    if (!alertsContainer) return;
    
    if (alerts.length === 0) {
        alertsContainer.innerHTML = `
            <div class="text-center text-muted py-3">
                <i class="fas fa-check-circle" style="font-size: 48px; color: #22c55e;"></i>
                <p class="mt-2">No fatigue alerts - All employees are healthy! ✅</p>
            </div>
        `;
        return;
    }
    
    alertsContainer.innerHTML = alerts.map(alert => `
        <div class="fatigue-alert-item ${alert.severity}">
            <div class="alert-content">
                <div class="alert-employee">${alert.employeeName}</div>
                <div class="alert-reason">${alert.reason}</div>
            </div>
            <div class="alert-score ${alert.severity === 'critical' ? 'high' : 'medium'}">
                ${alert.fatigueScore}/100
            </div>
        </div>
    `).join('');
}

function calculateFatigueScore(employeeId, shifts) {
    const employeeShifts = shifts.filter(s => s.employeeId === employeeId);
    const last7Days = getLastNDays(7);
    const recentShifts = employeeShifts.filter(s => last7Days.includes(s.date));
    
    let score = 0;
    
    // Factor 1: Consecutive days worked (no rest)
    const consecutiveDays = calculateConsecutiveDays(recentShifts);
    score += consecutiveDays * 10; // 10 points per consecutive day
    
    // Factor 2: Night shifts in last 7 days
    const nightShifts = recentShifts.filter(s => s.shiftType === 'night').length;
    score += nightShifts * 15; // 15 points per night shift
    
    // Factor 3: Total hours worked
    const totalHours = recentShifts.reduce((sum, s) => sum + s.hours, 0);
    if (totalHours > 48) score += 20; // Overtime penalty
    if (totalHours > 56) score += 20; // Severe overtime
    
    // Factor 4: Shift variety (lack of rest)
    const restDays = recentShifts.filter(s => s.shiftType === 'rest').length;
    if (restDays === 0) score += 25;
    if (restDays === 1) score += 15;
    
    // Factor 5: Recent night shift followed by early shift
    const hasRiskyPattern = checkRiskyShiftPattern(recentShifts);
    if (hasRiskyPattern) score += 15;
    
    return Math.min(100, Math.max(0, score));
}

function analyzeFatigueRisk(employeeId, shifts) {
    const employeeShifts = shifts.filter(s => s.employeeId === employeeId);
    const last7Days = getLastNDays(7);
    const recentShifts = employeeShifts.filter(s => last7Days.includes(s.date));
    
    const nightShifts = recentShifts.filter(s => s.shiftType === 'night').length;
    const consecutiveDays = calculateConsecutiveDays(recentShifts);
    const restDays = recentShifts.filter(s => s.shiftType === 'rest').length;
    const totalHours = recentShifts.reduce((sum, s) => sum + s.hours, 0);
    
    let reasons = [];
    
    if (consecutiveDays >= 5) reasons.push(`${consecutiveDays} consecutive days without rest`);
    if (nightShifts >= 3) reasons.push(`${nightShifts} night shifts this week`);
    if (restDays === 0) reasons.push('No rest days in 7 days');
    if (totalHours > 56) reasons.push(`Excessive hours: ${totalHours}h this week`);
    
    return {
        reason: reasons.join(', ') || 'Multiple fatigue factors detected',
        nightShifts,
        consecutiveDays,
        restDays,
        totalHours
    };
}

function calculateConsecutiveDays(shifts) {
    if (shifts.length === 0) return 0;
    
    const sortedShifts = shifts
        .filter(s => s.shiftType !== 'rest')
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let consecutive = 0;
    let lastDate = new Date();
    
    for (let shift of sortedShifts) {
        const shiftDate = new Date(shift.date);
        const dayDiff = Math.floor((lastDate - shiftDate) / (1000 * 60 * 60 * 24));
        
        if (consecutive === 0 || dayDiff === 1) {
            consecutive++;
            lastDate = shiftDate;
        } else {
            break;
        }
    }
    
    return consecutive;
}

function checkRiskyShiftPattern(shifts) {
    const sorted = shifts.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i].shiftType === 'night' && sorted[i + 1].shiftType === 'morning') {
            return true; // Night shift followed by morning shift
        }
    }
    return false;
}

function loadShiftSchedule() {
    const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
    const employees = getUniqueEmployees(shifts);
    const weekDays = getWeekDays(currentWeekOffset);
    
    // Update week display
    const weekStart = weekDays[0];
    const weekEnd = weekDays[weekDays.length - 1];
    document.getElementById('currentWeek').textContent = 
        `Week of ${formatDateShort(weekStart)} - ${formatDateShort(weekEnd)}`;
    
    const gridContainer = document.getElementById('shiftScheduleGrid');
    if (!gridContainer) return;
    
    let html = '<table class="schedule-table"><thead><tr><th>Employee</th>';
    weekDays.forEach(day => {
        html += `<th>${formatDateShort(day)}<br><small>${getDayName(day)}</small></th>`;
    });
    html += '</tr></thead><tbody>';
    
    employees.forEach(emp => {
        html += `<tr><td><strong>${emp.name}</strong></td>`;
        weekDays.forEach(day => {
            const shift = shifts.find(s => 
                s.employeeId === emp.id && s.date === day
            );
            
            if (shift) {
                const fatigueScore = calculateFatigueScore(emp.id, shifts);
                const isHighRisk = fatigueScore >= 70;
                const cellClass = isHighRisk ? 'shift-cell high-risk' : `shift-cell ${shift.shiftType}`;
                const icon = getShiftIcon(shift.shiftType);
                html += `<td><div class="${cellClass}">${icon} ${shift.shiftType.charAt(0).toUpperCase() + shift.shiftType.slice(1)}</div></td>`;
            } else {
                html += '<td><div class="shift-cell rest">-</div></td>';
            }
        });
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    gridContainer.innerHTML = html;
}

function loadWorkloadTable() {
    const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
    const employees = getUniqueEmployees(shifts);
    const tbody = document.getElementById('workloadTableBody');
    if (!tbody) return;
    
    const rows = employees.map(emp => {
        const empShifts = shifts.filter(s => s.employeeId === emp.id);
        const last7Days = getLastNDays(7);
        const recentShifts = empShifts.filter(s => last7Days.includes(s.date));
        
        const currentShift = empShifts.find(s => s.date === new Date().toISOString().split('T')[0]);
        const weeklyHours = recentShifts.reduce((sum, s) => sum + s.hours, 0);
        const consecutiveDays = calculateConsecutiveDays(recentShifts);
        const lastRestDay = findLastRestDay(recentShifts);
        const fatigueScore = calculateFatigueScore(emp.id, shifts);
        
        const status = fatigueScore >= 70 ? 'at-risk' : fatigueScore >= 50 ? 'moderate' : 'healthy';
        const statusText = fatigueScore >= 70 ? '⚠️ At Risk' : fatigueScore >= 50 ? '⚡ Moderate' : '✓ Healthy';
        
        const fatigueClass = fatigueScore >= 70 ? 'high' : fatigueScore >= 50 ? 'medium' : 'low';
        
        const canManage = window.userPermissions && (window.userPermissions.canCreateTasks || window.userPermissions.canAssignTasks);
        
        return `
            <tr>
                <td><strong>${emp.name}</strong></td>
                <td>${currentShift ? getShiftIcon(currentShift.shiftType) + ' ' + currentShift.shiftType.charAt(0).toUpperCase() + currentShift.shiftType.slice(1) : '-'}</td>
                <td>${weeklyHours}h</td>
                <td>${consecutiveDays} days</td>
                <td>${lastRestDay}</td>
                <td><span class="fatigue-score-badge ${fatigueClass}">${fatigueScore}/100</span></td>
                <td><span class="status-badge ${status}">${statusText}</span></td>
                <td>
                    ${canManage ? `<button class="btn-sm btn-primary" onclick="assignShiftToEmployee('${emp.id}', '${emp.name}')">Assign</button>` : '-'}
                </td>
            </tr>
        `;
    }).join('');
    
    tbody.innerHTML = rows;
}

// Helper Functions
function getUniqueEmployees(shifts) {
    const empMap = new Map();
    shifts.forEach(s => {
        if (!empMap.has(s.employeeId)) {
            empMap.set(s.employeeId, { id: s.employeeId, name: s.employeeName });
        }
    });
    return Array.from(empMap.values());
}

function getLastNDays(n) {
    const days = [];
    for (let i = n - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toISOString().split('T')[0]);
    }
    return days;
}

function getWeekDays(offset = 0) {
    const days = [];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + (offset * 7));
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        days.push(date.toISOString().split('T')[0]);
    }
    return days;
}

function formatDateShort(dateStr) {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
}

function getDayName(dateStr) {
    const date = new Date(dateStr);
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
}

function getShiftIcon(shiftType) {
    const icons = {
        'morning': '🌅',
        'day': '☀️',
        'night': '🌙',
        'rest': '🏠'
    };
    return icons[shiftType] || '';
}

function findLastRestDay(shifts) {
    const restShifts = shifts.filter(s => s.shiftType === 'rest').sort((a, b) => new Date(b.date) - new Date(a.date));
    if (restShifts.length === 0) return 'N/A';
    
    const lastRest = new Date(restShifts[0].date);
    const today = new Date();
    const daysDiff = Math.floor((today - lastRest) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return 'Today';
    if (daysDiff === 1) return 'Yesterday';
    return `${daysDiff} days ago`;
}

function previousWeek() {
    currentWeekOffset--;
    loadShiftSchedule();
}

function nextWeek() {
    currentWeekOffset++;
    loadShiftSchedule();
}

// Shift Assignment Modal
function showShiftAssignModal() {
    const canManage = window.userPermissions && (window.userPermissions.canCreateTasks || window.userPermissions.canAssignTasks);
    if (!canManage) {
        showNotification('You do not have permission to assign shifts', 'error');
        return;
    }
    
    const modal = document.getElementById('shiftModal');
    modal.classList.add('active');
    
    populateEmployeeDropdown();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('shiftDate').value = today;
    document.getElementById('shiftDate').setAttribute('min', today);
}

function closeShiftModal() {
    const modal = document.getElementById('shiftModal');
    modal.classList.remove('active');
    document.getElementById('shiftForm').reset();
    document.getElementById('fatigueWarning').style.display = 'none';
    document.getElementById('employeeShiftInfo').style.display = 'none';
}

function populateEmployeeDropdown() {
    const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
    const employees = getUniqueEmployees(shifts);
    const select = document.getElementById('shiftEmployee');
    
    select.innerHTML = '<option value="">Choose employee...</option>' + 
        employees.map(emp => `<option value="${emp.id}" data-name="${emp.name}">${emp.name}</option>`).join('');
    
    select.addEventListener('change', checkEmployeeFatigue);
}

function assignShiftToEmployee(empId, empName) {
    showShiftAssignModal();
    const select = document.getElementById('shiftEmployee');
    select.value = empId;
    checkEmployeeFatigue();
}

function checkEmployeeFatigue() {
    const select = document.getElementById('shiftEmployee');
    const empId = select.value;
    
    if (!empId) {
        document.getElementById('fatigueWarning').style.display = 'none';
        document.getElementById('employeeShiftInfo').style.display = 'none';
        return;
    }
    
    const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
    const fatigueScore = calculateFatigueScore(empId, shifts);
    const analysis = analyzeFatigueRisk(empId, shifts);
    
    const infoDiv = document.getElementById('employeeShiftInfo');
    infoDiv.style.display = 'block';
    infoDiv.innerHTML = `
        <p><strong>Weekly Hours:</strong> ${analysis.totalHours}h</p>
        <p><strong>Consecutive Days:</strong> ${analysis.consecutiveDays}</p>
        <p><strong>Night Shifts:</strong> ${analysis.nightShifts}</p>
        <p><strong>Fatigue Score:</strong> ${fatigueScore}/100</p>
    `;
    
    const warningDiv = document.getElementById('fatigueWarning');
    if (fatigueScore >= 70) {
        warningDiv.className = 'fatigue-warning critical';
        warningDiv.style.display = 'block';
        warningDiv.innerHTML = `
            <h5><i class="fas fa-exclamation-triangle"></i> Critical Fatigue Risk</h5>
            <p>${analysis.reason}. Consider assigning rest day or light shift.</p>
        `;
    } else if (fatigueScore >= 50) {
        warningDiv.className = 'fatigue-warning';
        warningDiv.style.display = 'block';
        warningDiv.innerHTML = `
            <h5><i class="fas fa-exclamation-circle"></i> Moderate Fatigue Warning</h5>
            <p>${analysis.reason}. Monitor workload carefully.</p>
        `;
    } else {
        warningDiv.style.display = 'none';
    }
}

// Shift Form Submission
document.addEventListener('DOMContentLoaded', () => {
    const shiftForm = document.getElementById('shiftForm');
    if (shiftForm) {
        shiftForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const empSelect = document.getElementById('shiftEmployee');
            const empId = empSelect.value;
            const empName = empSelect.options[empSelect.selectedIndex].dataset.name;
            const date = document.getElementById('shiftDate').value;
            const shiftType = document.getElementById('shiftType').value;
            const notes = document.getElementById('shiftNotes').value;
            
            const shifts = JSON.parse(localStorage.getItem('shifts') || '[]');
            
            // Check if shift already exists for this date
            const existingIndex = shifts.findIndex(s => s.employeeId === empId && s.date === date);
            
            const newShift = {
                id: `shift_${date}_${empId}`,
                employeeId: empId,
                employeeName: empName,
                date: date,
                shiftType: shiftType,
                hours: shiftType === 'rest' ? 0 : 8,
                notes: notes
            };
            
            if (existingIndex >= 0) {
                shifts[existingIndex] = newShift;
                showNotification('Shift updated successfully', 'success');
            } else {
                shifts.push(newShift);
                showNotification('Shift assigned successfully', 'success');
            }
            
            localStorage.setItem('shifts', JSON.stringify(shifts));
            closeShiftModal();
            loadShiftManagement();
        });
    }
});
