# 🌍 Smart Shift & Fatigue Management System

## Overview

An intelligent shift scheduling and employee health monitoring system designed specifically for BPO operations with 24/7 shifts. The system automatically detects fatigue risk based on multiple factors and helps management make informed decisions about shift assignments.

---

## 🎯 Key Features

### 1. **Intelligent Fatigue Detection**
Automatically calculates fatigue risk scores (0-100) based on:
- ✅ Consecutive working days without rest
- ✅ Number of night shifts in the past week
- ✅ Total weekly working hours
- ✅ Lack of rest days
- ✅ Risky shift patterns (e.g., night followed by morning)

### 2. **Smart Shift Assignment**
- Real-time fatigue warnings when assigning shifts
- Employee workload visibility
- Prevents dangerous shift combinations
- Suggests optimal rest periods

### 3. **Visual Schedule Management**
- Weekly shift calendar view
- Color-coded shifts (Morning, Day, Night, Rest)
- High-risk employees highlighted
- Easy navigation (previous/next week)

### 4. **Fatigue Alerts Dashboard**
- Real-time alerts for high-risk employees
- Critical (≥80/100) and Warning (≥60/100) levels
- Detailed fatigue analysis
- Recommended actions

### 5. **Employee Workload Overview**
- Current shift status
- Weekly hours worked
- Consecutive working days
- Last rest day tracking
- Health status indicators

---

## 📊 Shift Types

| Shift | Time | Icon | Hours |
|-------|------|------|-------|
| **Morning** | 6:00 AM - 2:00 PM | 🌅 | 8 |
| **Day** | 2:00 PM - 10:00 PM | ☀️ | 8 |
| **Night** | 10:00 PM - 6:00 AM | 🌙 | 8 |
| **Rest** | Off Day | 🏠 | 0 |

---

## 🧮 Fatigue Score Calculation

### Scoring Factors:

```javascript
Base Score = 0

Factor 1: Consecutive Days (no rest)
  +10 points per consecutive working day

Factor 2: Night Shifts
  +15 points per night shift in last 7 days

Factor 3: Weekly Hours
  +20 points if > 48 hours (overtime)
  +20 additional if > 56 hours (severe overtime)

Factor 4: Rest Days
  +25 points if no rest days in 7 days
  +15 points if only 1 rest day

Factor 5: Risky Patterns
  +15 points for night→morning shift combinations

Total Score = Min(100, Sum of all factors)
```

### Risk Levels:

| Score | Level | Status | Action |
|-------|-------|--------|--------|
| 0-49 | ✅ Low | Healthy | Normal operations |
| 50-69 | ⚡ Moderate | Monitor | Watch workload |
| 70-100 | ⚠️ High | At Risk | Immediate action required |

---

## 🎨 Visual Interface

### Dashboard Cards:
```
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ 🌅 Morning  │ ☀️ Day      │ 🌙 Night    │ ⚠️ High Risk│
│    45       │    60       │    35       │     3       │
│ Employees   │ Employees   │ Employees   │ Employees   │
└─────────────┴─────────────┴─────────────┴─────────────┘
```

### Fatigue Alerts:
```
┌────────────────────────────────────────────────────┐
│ ⚠️ FATIGUE RISK ALERTS                            │
├────────────────────────────────────────────────────┤
│ 🔴 John Doe                           [85/100]    │
│    5 consecutive days, 3 night shifts this week    │
├────────────────────────────────────────────────────┤
│ 🟡 Sarah Smith                        [65/100]    │
│    No rest days in 7 days, 52h this week          │
└────────────────────────────────────────────────────┘
```

### Weekly Schedule:
```
┌──────────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┐
│Employee  │ Mon │ Tue │ Wed │ Thu │ Fri │ Sat │ Sun │
├──────────┼─────┼─────┼─────┼─────┼─────┼─────┼─────┤
│John Doe  │ 🌅  │ 🌅  │ 🌅  │ 🏠  │ ☀️  │ ☀️  │ 🌙  │
│          │ Mrn │ Mrn │ Mrn │ Rest│ Day │ Day │Night│
├──────────┼─────┼─────┼─────┼─────┼─────┼─────┼─────┤
│Sarah     │ 🌙  │ 🌙  │ 🌙  │ 🏠  │ 🌅  │ 🌅  │ 🏠  │
│ (⚠️ Risk)│Night│Night│Night│ Rest│ Mrn │ Mrn │Rest │
└──────────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┘
```

---

## 🔧 How to Use

### For HR & Team Leaders:

#### 1. **View Shift Dashboard**
```
1. Login to system
2. Navigate to "Shift Management" in sidebar
3. View shift statistics and fatigue alerts
```

#### 2. **Assign Shifts**
```
1. Click "Assign Shift" button
2. Select employee from dropdown
3. System shows:
   - Current workload
   - Fatigue score
   - Warning if high risk
4. Choose date and shift type
5. Add optional notes
6. Click "Assign Shift"
```

#### 3. **Monitor Fatigue Alerts**
```
Red Alerts (Critical): 
  - Fatigue score ≥ 80
  - Immediate action required
  - Consider mandatory rest day

Yellow Alerts (Warning):
  - Fatigue score 60-79
  - Monitor closely
  - Avoid consecutive night shifts
```

#### 4. **Review Weekly Schedule**
```
- Use Previous/Next buttons to navigate weeks
- High-risk employees highlighted in red
- Click on employee to see details
- Plan shifts considering rest needs
```

### For Employees:

#### View Your Schedule
```
1. Navigate to "Shift Management"
2. See your assigned shifts in calendar
3. View your fatigue score
4. Check upcoming shifts
```

---

## ⚠️ Fatigue Warning Examples

### When Assigning Shift:

**Critical Warning:**
```
┌───────────────────────────────────────────────┐
│ 🚨 CRITICAL FATIGUE RISK                      │
│                                               │
│ Employee: John Doe                            │
│ Fatigue Score: 85/100                         │
│                                               │
│ Issues:                                       │
│ • 6 consecutive days without rest             │
│ • 4 night shifts this week                    │
│ • Total: 56 hours worked                      │
│                                               │
│ ⚠️ RECOMMENDATION:                            │
│ Assign REST day or light shift only           │
└───────────────────────────────────────────────┘
```

**Moderate Warning:**
```
┌───────────────────────────────────────────────┐
│ ⚡ MODERATE FATIGUE WARNING                   │
│                                               │
│ Employee: Sarah Smith                         │
│ Fatigue Score: 65/100                         │
│                                               │
│ Issues:                                       │
│ • 2 night shifts this week                    │
│ • 48 hours worked                             │
│                                               │
│ ⚠️ RECOMMENDATION:                            │
│ Monitor workload, avoid night shifts          │
└───────────────────────────────────────────────┘
```

---

## 📈 Health Benefits

### For Employees:
✅ Reduced burnout and fatigue
✅ Better work-life balance
✅ Improved health outcomes
✅ Fair workload distribution
✅ Adequate rest periods

### For Company:
✅ Reduced errors and mistakes
✅ Better productivity
✅ Lower absenteeism
✅ Improved employee retention
✅ Compliance with labor laws
✅ Better team morale

---

## 🎯 Best Practices

### 1. **Shift Rotation**
```
✅ DO: Rotate shifts gradually (Morning → Day → Night)
❌ DON'T: Switch directly from night to morning
```

### 2. **Rest Days**
```
✅ DO: Ensure at least 1 rest day per week
✅ DO: Give 2 rest days after 3+ night shifts
❌ DON'T: Schedule 7+ consecutive working days
```

### 3. **Night Shifts**
```
✅ DO: Limit to 3 night shifts per week
✅ DO: Follow with adequate rest
❌ DON'T: Schedule back-to-back night shifts for extended periods
```

### 4. **Workload**
```
✅ DO: Keep weekly hours under 48
✅ DO: Monitor overtime closely
❌ DON'T: Exceed 56 hours per week regularly
```

### 5. **Fatigue Monitoring**
```
✅ DO: Check fatigue scores before assigning
✅ DO: Act on critical alerts immediately
✅ DO: Review workload trends weekly
❌ DON'T: Ignore warning signs
```

---

## 🔄 Workflow Example

### Scenario: Assigning Monday Shift

```
Manager selects: "John Doe" for Monday night shift

System checks:
  ├─ Last 7 days shifts
  ├─ Night shift count: 2
  ├─ Consecutive days: 4
  ├─ Weekly hours: 40h
  └─ Last rest day: 5 days ago

Fatigue Score: 65/100 (Moderate)

System displays:
  ⚡ Moderate Warning
  "John has worked 4 consecutive days and had 2 night 
   shifts. Consider assigning rest day or day shift."

Manager options:
  1. Proceed anyway (with warning acknowledgment)
  2. Assign different shift (day/morning)
  3. Assign rest day
  4. Select different employee

Recommended: Assign rest day or select different employee
```

---

## 📊 Reports & Analytics

### Available Metrics:
- Average fatigue scores per team
- Night shift distribution
- Rest day compliance
- Weekly hours trends
- High-risk employee tracking
- Shift type balance

---

## 🚀 Technical Details

### Data Structure:
```javascript
Shift {
  employeeId: String,
  employeeName: String,
  date: Date,
  shiftType: 'morning' | 'day' | 'night' | 'rest',
  hours: Number,
  fatigueScore: Number (0-100),
  notes: String
}
```

### API Endpoints:
```
POST   /api/shifts/assign       - Assign shift to employee
GET    /api/shifts/all          - Get all shifts (HR/TL only)
GET    /api/shifts/employee/:id - Get employee shifts
GET    /api/shifts/fatigue-alerts - Get high-risk employees
GET    /api/shifts/stats        - Get shift statistics
```

### Storage:
- **localStorage**: Offline/demo mode
- **MongoDB**: Production with backend

---

## ✅ Implementation Checklist

- ✅ Shift type management (Morning, Day, Night, Rest)
- ✅ Fatigue score calculation algorithm
- ✅ Real-time fatigue alerts
- ✅ Visual weekly schedule
- ✅ Employee workload tracking
- ✅ Smart assignment warnings
- ✅ Consecutive day tracking
- ✅ Night shift monitoring
- ✅ Rest day enforcement
- ✅ Role-based access (HR/TL can assign)
- ✅ Employee view (read-only)
- ✅ Color-coded risk indicators
- ✅ Backend API integration
- ✅ Database models
- ✅ Responsive design

---

## 🎉 Result

The system now provides **intelligent shift management** that:
- ✅ Protects employee health
- ✅ Maintains productivity
- ✅ Prevents burnout
- ✅ Ensures compliance
- ✅ Improves work-life balance

**Status: Fully Operational! 🚀**

Access via: Dashboard → Shift Management
