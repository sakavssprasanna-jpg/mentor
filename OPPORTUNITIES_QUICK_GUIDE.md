# Opportunities Module - Quick Reference Guide

## What's New? 🎉

The Opportunities module now automatically classifies opportunities based on their application dates, making it easier to find relevant opportunities at the right time.

---

## Key Features

### 1. **Status-Based Tabs** 📑
- **Open Tab**: Shows opportunities currently accepting applications
- **Upcoming Tab**: Shows opportunities that will open soon

### 2. **Automatic Classification** 🤖
The system automatically determines each opportunity's status:
- **Open**: Start date ≤ today ≤ End date
- **Upcoming**: Start date > today
- **Closed**: End date < today (automatically hidden)

### 3. **"New" Badge** ✨
- Appears on opportunities added within the last 7 days
- Helps you discover fresh opportunities quickly
- Purple badge with sparkles icon

### 4. **Smart Sorting** 📊
- Opportunities sorted by closest deadline
- Most urgent opportunities appear first
- Never miss an important deadline

### 5. **Time Indicators** ⏰

**For Open Opportunities:**
- "15 days left" - Normal status
- "3 days left" - Warning (red text)
- "Last day!" - Urgent (red text)

**For Upcoming Opportunities:**
- "Opens in 25 days" - Shows when applications will open

### 6. **Status Badges** 🏷️
- **Open** (Green): Currently accepting applications
- **Closing Soon** (Red): Less than 3 days remaining
- **Upcoming** (Gray): Not yet open for applications

---

## How to Use

### Viewing Open Opportunities
1. Navigate to the Opportunities page
2. The "Open" tab is selected by default
3. Browse currently available opportunities
4. Click "Apply Now" to open the application in a new tab

### Planning Ahead
1. Click the "Upcoming" tab
2. See opportunities that will open soon
3. Note the opening dates
4. Prepare your applications in advance
5. "Apply Now" button will be disabled until the start date

### Finding New Opportunities
1. Look for the purple "New" badge
2. These opportunities were added within the last week
3. Check them first for the latest options

---

## Current Opportunities (as of Dec 16, 2025)

### Open Now (6 opportunities):
1. **Meta - Data Science Intern**
   - Closes: Jan 15, 2026
   - Type: Internship

2. **Google - Software Engineering Intern**
   - Closes: Jan 20, 2026
   - Type: Internship

3. **Microsoft - Full Stack Developer**
   - Closes: Jan 31, 2026
   - Type: Job

4. **Apple - Spring 2025 Software Engineering Internship**
   - Closes: Feb 15, 2026
   - Type: Internship

5. **Amazon - DevOps Engineer**
   - Closes: Feb 28, 2026
   - Type: Job

6. **OpenAI - AI/ML Research Internship**
   - Closes: Mar 1, 2026
   - Type: Internship

### Coming Soon (6 opportunities):
1. **MLH - Global Hackathon 2025**
   - Opens: Jan 15, 2026
   - Type: Hackathon

2. **OpenAI - AI Innovation Challenge**
   - Opens: Jan 20, 2026
   - Type: Hackathon

3. **Google - Women in Tech Scholarship**
   - Opens: Jan 1, 2026
   - Type: Scholarship

4. **HackerEarth - Global Hackathon 2025**
   - Opens: Feb 1, 2026
   - Type: Hackathon

5. **Stanford - Merit Scholarship Program**
   - Opens: Feb 1, 2026
   - Type: Scholarship

6. **Grace Hopper Foundation - Women in Tech Scholarship**
   - Opens: Mar 1, 2026
   - Type: Scholarship

---

## Visual Guide

### Open Opportunity Card Example:
```
┌─────────────────────────────────────────┐
│ [✨ New]                  [internship]  │
│                           [Open]        │
│ Apple Spring 2025 Internship            │
│ 🏢 Apple Inc.                           │
│                                         │
│ Join Apple's world-class engineering... │
│                                         │
│ 📅 Application Period                   │
│    12/1/2025 - 2/15/2026               │
│                                         │
│ 🕐 61 days left                         │
│                                         │
│ Requirements:                           │
│ [Computer Science] [Swift]              │
│                                         │
│ [Apply Now →]                           │
└─────────────────────────────────────────┘
```

### Upcoming Opportunity Card Example:
```
┌─────────────────────────────────────────┐
│ [✨ New]                  [hackathon]   │
│                           [Upcoming]    │
│ MLH Global Hackathon 2025               │
│ 🏢 Major League Hacking                 │
│                                         │
│ 48-hour global hackathon with prizes... │
│                                         │
│ 📅 Application Period                   │
│    1/15/2026 - 3/15/2026               │
│                                         │
│ 🕐 Opens in 30 days                     │
│                                         │
│ Requirements:                           │
│ [Team of 2-4] [Any Tech Stack]         │
│                                         │
│ [Not Open Yet] (disabled)               │
└─────────────────────────────────────────┘
```

---

## Tips for Success 💡

### 1. Check Daily
- New opportunities are added regularly
- Deadlines change as time passes
- Stay updated with the latest options

### 2. Act on "Closing Soon" Badges
- Red badges mean less than 3 days left
- Prioritize these applications
- Don't miss important deadlines

### 3. Prepare for Upcoming Opportunities
- Review requirements in advance
- Prepare your resume and materials
- Be ready when applications open

### 4. Look for "New" Badges
- Fresh opportunities often have less competition
- Early applications can stand out
- Check new additions first

### 5. Sort by Urgency
- Opportunities are automatically sorted by deadline
- Top cards have the closest deadlines
- Work through them in order

---

## FAQ

**Q: Why can't I apply to upcoming opportunities?**
A: The application period hasn't started yet. The button will be enabled on the start date.

**Q: Where did closed opportunities go?**
A: They're automatically hidden to keep the list clean and relevant.

**Q: How often is the status updated?**
A: Status is calculated in real-time based on the current date every time you visit the page.

**Q: What does the "New" badge mean?**
A: The opportunity was added within the last 7 days.

**Q: How are opportunities sorted?**
A: By closest deadline first, so you see the most urgent ones at the top.

**Q: Can I filter by type (internship/job/etc.)?**
A: Currently, opportunities are organized by status (Open/Upcoming). Type badges help you identify each opportunity's category.

---

## Technical Details

### Date Logic:
- All dates are compared at midnight (00:00:00)
- Status updates automatically based on current date
- No manual intervention required

### Status Calculation:
```
if (end_date < today) → closed (hidden)
else if (start_date > today) → upcoming
else → open
```

### "New" Badge Logic:
```
if (created_at >= today - 7 days) → show "New" badge
```

### Sorting Logic:
```
Sort by: (end_date - today) ascending
Result: Closest deadlines first
```

---

## What's Different from Before?

### Before:
- ❌ Type-based tabs (All, Internships, Jobs, etc.)
- ❌ Static deadline display
- ❌ No time awareness
- ❌ Manual categorization needed

### Now:
- ✅ Status-based tabs (Open, Upcoming)
- ✅ Dynamic time indicators
- ✅ Automatic classification
- ✅ "New" badge for recent additions
- ✅ Smart sorting by urgency
- ✅ Clear application periods
- ✅ Disabled buttons for upcoming opportunities

---

## Summary

The updated Opportunities module provides a **time-aware, intelligent system** that:
- Automatically shows you relevant opportunities
- Highlights urgent deadlines
- Helps you plan ahead
- Keeps the interface clean and focused
- Adapts to the current date dynamically

**No more manual searching through closed opportunities or missing deadlines!** 🎯

---

**Last Updated**: December 16, 2025
**Version**: 1.2.0
