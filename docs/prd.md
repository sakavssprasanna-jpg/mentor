# Personal AI Mentor Web Application Requirements Document

## 1. Application Overview

### 1.1 Application Name
Personal AI Mentor Platform
\n### 1.2 Application Description
An AI-powered full-stack web application designed to serve as a personal mentor for students and job seekers, helping them discover opportunities, practice coding, manage schedules, and track performance progress.

### 1.3 Target Users\nStudents and job seekers looking for internships, jobs, hackathons, and scholarships while improving their coding skills and productivity.

---

## 2. Core Functional Modules

### 2.1 Authentication System
- Secure user registration and login using email and password\n- Clean, minimal, and professional authentication UI
- Automatic redirect to Dashboard after successful login
- Secure session management and user state persistence

### 2.2 Dashboard
- Personalized welcome message displaying user name
- Today's focus summary section
- Performance snapshot overview
- Daily progress tracker showing solved problems vs daily target
- Sidebar navigation menu including:
  - Dashboard
  - Present Opportunities
  - Coding Practice
  - Smart Schedule
  - Performance Analytics\n  - Emails
  - Profile
- Card-based layout with icons and smooth animations

### 2.3 Present Opportunities Module
- Display opportunities including internships, jobs, hackathons, and scholarships with automatic date-based classification
- Each opportunity contains:
  - Title\n  - Organization name
  - Start Date (opportunity opening date)\n  - End Date (application deadline)
  - Brief description
  - Status badge (Open/Upcoming/Closed)
  - 'Apply Now' button
- Automatic status determination based on current system date:
  - **Closed**: End Date < today (not displayed in main tabs)
  - **Upcoming/Future**: Start Date > today
  - **Open/Present**: Start Date ≤ today ≤ End Date
- Tab-based navigation:\n  - **Present/Open Tab**: Display currently open opportunities
  - **Upcoming/Future Tab**: Display future opportunities not yet started
- Sorting logic:
  - Primary: Closest deadline (End Date ascending)
  - Secondary: Relevance score based on user profile\n- Visual indicators:
  - 'New' badge for opportunities added within the last 7 days\n  - Color-coded status badges (green for Open, blue for Upcoming)
  - Deadline urgency indicator (e.g., 'Ends in 3 days')
- When user clicks 'Apply Now' button, directly open the official opportunity link in a new tab
- Dynamic updates to ensure users always see current and upcoming 2025 opportunities
- Maintain smooth and professional user experience with appropriate loading states and transitions

### 2.4 Coding Profile Analysis
- Allow users to input profile URLs:
  - LeetCode profile URL
  - HackerRank profile URL
- Fetch real performance data from platforms:\n  - Total problems solved correctly\n  - Difficulty-wise breakdown (Easy/Medium/Hard)
  - Exclude wrong attempts and unsolved problems from analysis
  - Practice consistency metrics
- Analyze and display performance insights:
  - Identify weak areas based on difficulty distribution and topic coverage
  - Highlight strengths and areas of proficiency
  - Calculate problem-solving patterns and consistency
  - Track progress over time
- Store fetched data for daily recommendation generation

### 2.5 Coding Practice Module
- Fetch and analyze real user data from provided profile URLs (LeetCode and HackerRank)
- Generate personalized daily problem recommendations based on:\n  - User's daily target hours input
  - Identified weak areas from performance analysis
  - Current skill level and difficulty progression
  - Problems not yet solved by the user
- Each recommended problem includes:
  - Problem title
  - Platform name (LeetCode/HackerRank)
  - Difficulty level with color-coded badge (Easy: green, Medium: orange, Hard: red)
  - Direct clickable link to problem on respective platform
  - Solved/Unsolved status indicator\n- Problem filtering logic:
  - Exclude all problems already solved correctly by the user
  - Prioritize problems targeting identified weak areas\n  - Balance difficulty appropriate to user's current level
- Display problems in organized card layout:
  - Clear visual hierarchy with card-based design
  - Solved problems marked with checkmark icon
  - Unsolved problems highlighted for focus\n  - Hover effects and smooth transitions
- Daily dashboard update:\n  - Show number of problems solved today vs daily target
  - Progress bar indicating daily completion percentage
  - Streak tracking for consecutive days of practice
- Clicking any problem card opens the problem directly on the respective coding platform in a new tab\n- Refresh recommendations daily based on updated profile data and newly solved problems\n
### 2.6 Smart Daily Schedule Generator
- **User Input Collection**:
  - Prompt user: 'How many hours can you study daily?'\n  - Request coding profile URLs (LeetCode and HackerRank) if not already provided
- **Fetch Coding Performance Data**:
  - Retrieve weak topics and areas needing improvement
  - Identify strength areas and proficiency levels
  - Determine daily target problems based on available hours\n- **AI-Driven Schedule Generation**:
  - Divide available hours into time blocks:
    - **Coding Practice**: Focus on solving unsolved problems targeting weak topics\n    - **Revision**: Review previously solved problems and strengthen concepts
    - **New Topics**: Explore new problem categories or advanced topics
  - Prioritization logic:
    - Weak topics and unsolved problems first
    - Balance difficulty progression throughout the day
    - Include direct clickable links to daily recommended problems within each time block
  - Automatically insert short breaks (5-10 minutes) between study blocks for optimal productivity
- **Dynamic Schedule Updates**:
  - Adjust schedule based on previous day's progress:
    - Compare target vs completed problems
    - Increase or decrease problem difficulty if user consistently exceeds or falls short of targets
  - Refresh schedule daily to reflect updated profile data and newly solved problems
  - Adapt time allocation based on user's performance trends and consistency
- **UI Display**:
  - Timeline or card-based layout showing daily schedule
  - Each time block displays:
    - Start and End time
    - Task type (Coding Practice / Revision / New Topics / Break)
    - Specific problem links for practice blocks\n    - Color-coded by task type (e.g., blue for Coding Practice, green for Revision, purple for New Topics, gray for Breaks)
  - Optional checkbox for users to mark completed tasks
  - Visual progress indicator showing completed vs pending blocks
- **Design Consistency**:
  - Maintain clean, professional design aligned with existing dashboard aesthetics
  - Smooth animations and transitions
  - Responsive layout for mobile and desktop

### 2.7 Performance Analytics
- **User Profile Input**:
  - User provides LeetCode profile URL
  - User provides HackerRank profile URL
- **Data Fetching and Processing**:
  - Fetch or simulate real performance data from provided profile URLs:\n    - Total problems solved correctly (excluding wrong attempts and unsolved problems)
    - Difficulty-wise breakdown: Easy, Medium, Hard solved counts
    - Weak topics identified from problems attempted but answered incorrectly
    - Strong topics based on consistently correct submissions
    - Daily and weekly submission patterns
    - Consistency metrics and streak tracking
- **Performance Metrics Display**:
  - **Line Graph**: Daily problems solved over time and streak visualization
  - **Bar Chart**: Difficulty-wise problem count comparison (Easy vs Medium vs Hard)
  - **Pie Chart**: Weak topics vs strong topics distribution and time usage breakdown
  - **Target vs Completed**: Visual comparison of daily target problems vs actual completed problems
  - **Consistency Indicators**: Streak count, submission frequency, and practice regularity
- **AI-Driven Insights**:
  - Identify weak areas requiring focused practice based on incorrect attempts and topic gaps
  - Highlight top-performing topics and strength areas
  - Show performance trends and improvement trajectories over time
  - Generate personalized improvement suggestions based on actual practice patterns
  - Recommend specific topics and difficulty levels for next practice sessions
- **UI/UX Design**:
  - Clean, professional dashboard-style card layout
  - Color-coded charts for instant visual recognition (green for strengths, red for weak areas, blue for neutral metrics)
  - Interactive graphs with hover tooltips showing detailed data points
  - Responsive design supporting mobile and desktop views
  - Smooth animations during data loading and chart rendering
- **Dynamic Updates**:
  - Automatically refresh performance data when new problems are solved
  - Update graphs and metrics to reflect latest fetched profile data
  - Show real-time progress towards daily and weekly targets
  - Maintain historical data for trend analysis and long-term tracking
- **Seamless Integration**:
  - Integrate smoothly with existing dashboard navigation and layout
  - Consistent design language with other modules
  - Quick access from sidebar menu
  - Performance snapshot visible on main Dashboard for at-a-glance monitoring

### 2.8 Email Management Module
- Pre-uploaded emails in the system\n- Automatic email categorization:\n  - Opportunities\n  - Coding platforms
  - Notifications
  - General\n- Filter, search, and priority tagging functionality
\n### 2.9 User Profile\n- User information management\n- Coding profile URLs storage and management
- Skills and preferences settings
- Daily target hours configuration
- Profile data used for AI context and personalization

---

## 3. Design Style\n
### 3.1 Visual Design
- Modern, professional startup-level interface
- Dark and Light theme support with toggle option
- Card-based layout with clear visual hierarchy
- Professional icon set throughout the application
- Smooth animations and transitions between states
- Color-coded difficulty badges for instant recognition

### 3.2 Color Scheme
- Primary color: Deep blue (#2563EB) for trust and professionalism
- Secondary color: Vibrant purple (#7C3AED) for AI and innovation elements
- Accent color: Emerald green (#10B981) for success states and progress indicators
- Difficulty colors: Green (#10B981) for Easy, Orange (#F59E0B) for Medium, Red (#EF4444) for Hard\n- Neutral grays for backgrounds and text hierarchy

### 3.3 Layout and Typography
- Responsive design supporting mobile and desktop viewports
- Clean spacing with consistent padding and margins
- Professional sans-serif typography (Inter or similar)
- Clear visual separation between content sections
- IIT/hackathon-quality visual presentation

### 3.4 Interactive Elements
- Smooth hover effects on buttons and cards
- Loading states with elegant animations during data fetching
- Micro-interactions for user feedback
- Clear visual indicators for clickable problem links
- Solved/unsolved status marks with icon animations

---
\n## 4. Technical Requirements

### 4.1 Architecture
- Modular and scalable code structure
- API-ready backend architecture
- Integration with LeetCode and HackerRank APIs or web scraping for real profile data fetching
- Context-driven AI response system
- Clean and maintainable codebase
- Date-based opportunity classification logic with automatic status updates
- Daily data refresh mechanism for coding profiles

### 4.2 Security
- Secure authentication and session management
- Protected API endpoints\n- Data encryption for sensitive user information
- Safe handling of external profile URLs and fetched data
- Rate limiting for API calls to coding platforms

### 4.3 Integration
- Real-time data fetching from LeetCode and HackerRank profiles
- Parsing and analysis of fetched performance data
- Filtering logic to exclude unsolved and incorrectly solved problems
- Direct linking to external opportunity websites and coding problems
- Performance data processing and visualization
- Real-time date comparison for opportunity status determination
- Daily recommendation engine based on fetched profile data

---

## 5. User Experience Flow

1. User registers/logs in via authentication page
2. Redirected to personalized Dashboard showing daily progress vs target
3. Navigate to Present Opportunities module
4. View opportunities organized in tabs (Present/Open and Upcoming/Future)
5. See opportunities sorted by closest deadline and relevance
6. Identify new opportunities via 'New' badge
7. Click 'Apply Now' to directly open official opportunity link
8. Input coding profile URLs (LeetCode and HackerRank) in Coding Profile Analysis section
9. System fetches real performance data and analyzes solved problems
10. View performance insights showing strengths and identified weak areas
11. Navigate to Coding Practice module to view personalized daily problem recommendations
12. See problems filtered to exclude already solved ones, with difficulty color codes
13. Click problem cards to practice directly on coding platforms
14. Track daily progress with solved/unsolved indicators and target achievement
15. Input daily available hours in Smart Schedule module
16. System fetches coding performance data (weak topics, strengths, daily targets)
17. Generate AI-driven personalized schedule with time blocks for Coding Practice, Revision, and New Topics
18. View schedule in timeline/card layout with start-end times, task types, and direct problem links
19. Schedule prioritizes weak topics and unsolved problems, with automatic breaks included
20. Mark completed tasks with optional checkboxes
21. Schedule dynamically updates next day based on previous day's progress and target achievement
22. Navigate to Performance Analytics module\n23. View comprehensive performance dashboard with line graphs, bar charts, and pie charts based on fetched profile data
24. Review AI-driven insights identifying weak areas, strengths, and improvement suggestions
25. Monitor daily streaks, consistency metrics, and target vs completed problems
26. Track performance trends and long-term progress with dynamically updated graphs
27. Manage opportunity-related emails in Email Management\n28. Update profile, preferences, and daily targets as needed
\n---

## 6. Application Goal

Create a production-ready platform that feels like 'A personal AI mentor that helps users discover opportunities, apply confidently, practice coding with real data-driven recommendations, manage time with intelligent scheduling, and track performance' with actual fetched data from coding platforms, intelligent problem filtering, dynamic schedule adaptation, comprehensive performance analytics with AI-driven insights, clear user flow, and impressive UX quality suitable for demonstration and judging.