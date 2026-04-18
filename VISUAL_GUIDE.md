# 📸 Visual Guide - BPO Management System

## Login Page Preview

### Layout Description
```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  ┌─────────────────────────┬──────────────────────────────────┐   │
│  │                         │                                  │   │
│  │  🏢 [Icon in glass box] │         Welcome Back! 👋         │   │
│  │                         │    Please login to your account  │   │
│  │  BPO Management System  │                                  │   │
│  │                         │   [Select Role ▼]               │   │
│  │  Streamline your business│   👤 HR Manager                 │   │
│  │  process operations...  │   👥 Team Leader                │   │
│  │                         │   💼 Employee                   │   │
│  │  Features:              │                                  │   │
│  │  ✅ Attendance Tracking │   [Username ____________________] │   │
│  │  ✅ Leave Management    │                                  │   │
│  │  ✅ Task Assignment     │   [Password ____________________👁]│   │
│  │  ✅ Real-time Reports   │                                  │   │
│  │                         │   ☐ Remember me  Forgot Password?│   │
│  │                         │                                  │   │
│  │  [Gradient Background]  │   [     Login →     ]           │   │
│  │  Purple to Blue         │                                  │   │
│  │  with subtle office     │   Demo Credentials:              │   │
│  │  image overlay          │   HR: hr_admin / pass123        │   │
│  │                         │   TL: tl_john / pass123         │   │
│  │                         │   Emp: emp_sarah / pass123      │   │
│  └─────────────────────────┴──────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Key Features
✨ Split-screen design (50/50)
✨ Left: Gradient purple/blue background with branding
✨ Right: Clean white login form
✨ Smooth hover effects on all elements
✨ Password visibility toggle
✨ Auto-fill demo credentials on role selection

---

## Dashboard Page Preview

### Full Layout
```
┌─────────────────────────────────────────────────────────────────────┐
│ [SIDEBAR]           │  [MAIN CONTENT AREA]                         │
│                     │                                               │
│ 🏢 BPO System [≡]  │  Dashboard    📅 April 8, 2026  🔔3  👤Admin │
│ ─────────────────   │  Home / Dashboard                            │
│                     │  ─────────────────────────────────────────── │
│ 📊 Dashboard        │                                               │
│ 📅 Attendance       │  ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│ 🏖️ Leave Management │  │👥  150   │ │✓   142   │ │🏖️  8    │     │
│ ✅ Task Management  │  │Total Emp │ │Present   │ │On Leave │     │
│ 📊 Reports          │  │+5 month  │ │95% att   │ │3 pending│     │
│ ⚙️ Settings         │  └──────────┘ └──────────┘ └──────────┘     │
│                     │  ┌──────────┐                                │
│ ─────────────────   │  │📋  24    │  Attendance Overview          │
│ 🚪 Logout           │  │Tasks     │  ┌─────────────────────────┐  │
│                     │  │12 done   │  │                         │  │
│                     │  └──────────┘  │   [Line Chart]          │  │
│                     │                │   Present vs Absent     │  │
│                     │  Shift Stats   │                         │  │
│                     │  ━━━━━━━ 45%   │                         │  │
│                     │  🌅 Morning    │                         │  │
│                     │  ━━━━━━━━━ 60% └─────────────────────────┘  │
│                     │  ☀️ Day                                      │
│                     │  ━━━━━ 35%     Recent Activity              │
│                     │  🌙 Night      ┌─────────────────────────┐  │
│                     │                │🕐 John clocked in       │  │
│                     │                │  2 mins ago             │  │
│                     │                ├─────────────────────────┤  │
│                     │                │🏖️ Sarah applied leave  │  │
│                     │                │  15 mins ago            │  │
│                     │                └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### Stat Cards Design
```
┌───────────────────────────┐
│ ┃ [Icon in circle]        │  ← Colored left border
│ ┃                         │
│ ┃ 150                     │  ← Large number
│ ┃ Total Employees         │  ← Description
│ ┃ +5 this month          │  ← Badge/indicator
│ ┃                         │
└───────────────────────────┘
```

Colors:
- Card 1 (Blue): #3b82f6 - Total Employees
- Card 2 (Green): #22c55e - Present Today
- Card 3 (Orange): #f59e0b - On Leave
- Card 4 (Purple): #a855f7 - Active Tasks

---

## Attendance Section

```
┌─────────────────────────────────────────────────────┐
│  Clock In/Out                                       │
│  ─────────────────────────────────────────────────  │
│                                                     │
│              15:27:13                              │
│                                                     │
│         [  ➜ Clock In  ]                           │
│                                                     │
│  Status: Not Clocked In                            │
│  Clock In Time: --:--                              │
│  Working Hours: 0h 0m                              │
│                                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  Attendance History                                 │
│  ─────────────────────────────────────────────────  │
│                                                     │
│  Date       Clock In  Clock Out  Hours   Status    │
│  ────────────────────────────────────────────────  │
│  04/08/26   09:00 AM  06:00 PM   9.0    Present   │
│  04/07/26   08:55 AM  05:55 PM   9.0    Present   │
│  04/06/26   09:10 AM  06:15 PM   9.1    Present   │
│  04/05/26   --        --         --     Weekend    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Leave Management Section

```
┌───────────────────────────────────────────────────────────┐
│  [+ Request Leave]                                        │
│                                                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐         │
│  │ Total: 15  │  │ Used: 5    │  │ Left: 10   │         │
│  └────────────┘  └────────────┘  └────────────┘         │
│                                                           │
│  Leave Requests                                          │
│  ──────────────────────────────────────────────────────  │
│  Type    From     To       Days  Reason  Status  Action  │
│  ──────────────────────────────────────────────────────  │
│  Casual  04/15   04/16    2     Personal [Pending] [X]  │
│  Sick    04/01   04/02    2     Fever    [Approved] -   │
│  Annual  03/20   03/25    5     Vacation [Approved] -   │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

## Task Management (Kanban Board)

```
┌─────────────────────────────────────────────────────────────┐
│  [+ Create Task]                                            │
│                                                             │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────┐        │
│  │ To Do    │  │ In Progress  │  │ Completed     │        │
│  │ ─────────│  │ ─────────────│  │ ──────────────│        │
│  │          │  │              │  │               │        │
│  │ [Task 1] │  │  [Task 2]    │  │   [Task 3]    │        │
│  │  High    │  │   Medium     │  │    Low        │        │
│  │          │  │              │  │               │        │
│  │ [Task 4] │  │  [Task 5]    │  │   [Task 6]    │        │
│  │  Medium  │  │   High       │  │    Medium     │        │
│  │          │  │              │  │               │        │
│  └──────────┘  └──────────────┘  └───────────────┘        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Color & Animation Guide

### Hover Effects

**Cards:**
```
Normal:    box-shadow: 0 2px 8px rgba(0,0,0,0.05)
Hover:     box-shadow: 0 8px 24px rgba(0,0,0,0.1)
           transform: translateY(-5px)
```

**Buttons:**
```
Normal:    background: linear-gradient(135deg, #667eea, #764ba2)
Hover:     transform: translateY(-2px)
           box-shadow: 0 8px 20px rgba(102,126,234,0.4)
```

**Nav Items:**
```
Normal:    color: rgba(255,255,255,0.7)
Hover:     color: white
           background: rgba(96,165,250,0.1)
           left-border: 4px solid #60a5fa
```

### Animations

**Counter Animation:**
```javascript
0 → 150 (animated over 1 second)
Smooth number increment
```

**Page Transitions:**
```
Fade in: opacity 0 → 1
Duration: 0.3s ease
```

**Chart Animation:**
```
Line draws from left to right
Duration: 1.5s
Easing: cubic-bezier
```

---

## Typography

**Headings:**
- H1: 28px, font-weight: 700
- H2: 24px, font-weight: 700
- H3: 20px, font-weight: 600
- H4: 18px, font-weight: 600

**Body:**
- Regular: 15px
- Small: 13px
- Tiny: 12px

**Font Family:**
'Segoe UI', Tahoma, Geneva, Verdana, sans-serif

---

## Spacing System

**Padding:**
- Small: 12px
- Medium: 20px
- Large: 32px

**Gaps:**
- Card grid: 24px
- Elements: 16px
- Inline: 8px

**Border Radius:**
- Cards: 16px
- Buttons: 12px
- Small elements: 8px

---

## Responsive Breakpoints

```
Desktop:  > 1024px   (Full layout)
Tablet:   768-1024px (Stacked cards)
Mobile:   < 768px    (Mobile menu, single column)
```

---

## Icons Used

**Font Awesome:**
- fa-building (Logo)
- fa-th-large (Dashboard)
- fa-calendar-check (Attendance)
- fa-umbrella-beach (Leave)
- fa-tasks (Tasks)
- fa-chart-bar (Reports)
- fa-cog (Settings)
- fa-bell (Notifications)
- fa-user (Profile)
- fa-clock (Time)

**Emojis:**
- 🌅 Morning Shift
- ☀️ Day Shift
- 🌙 Night Shift
- 👋 Welcome
- 👤 HR
- 👥 Team Leader
- 💼 Employee

---

This visual guide helps understand the complete UI/UX design of the BPO Management System! 🎨✨
