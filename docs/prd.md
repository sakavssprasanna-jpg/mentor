# Personal AI Mentor Web Application Requirements Document

## 1. Application Overview

### 1.1 Application Name
Personal AI Mentor Platform

### 1.2 Application Description
An AI-powered full-stack web application designed to serve as a personal mentor for students and job seekers, helping them discover opportunities, practice coding, manage schedules, and track performance progress.

### 1.3 Target Users
Students and job seekers looking for internships, jobs, hackathons, and scholarships while improving their coding skills and productivity.
\n---

## 2. Core Functional Modules\n
### 2.1 Authentication System
- Secure user registration and login using email and password
- Clean, minimal, and professional authentication UI
- Automatic redirect to Dashboard after successful login
- Secure session management and user state persistence

### 2.2 Dashboard
- Personalized welcome message displaying user name\n- Today's focus summary section\n- Performance snapshot overview
- Daily progress tracker showing solved problems vs daily target
- Sidebar navigation menu including:
  - Dashboard
  - Present Opportunities
  - Coding Practice
  - Smart Schedule
  - Performance Analytics
  - Emails
  - Profile
- Card-based layout with icons and smooth animations\n
### 2.3 Present Opportunities Module
- Display opportunities including internships, jobs, hackathons, and scholarships with automatic date-based classification
- Each opportunity contains:
  - Title
  - Organization name
  - Start Date (opportunity opening date)
  - End Date (application deadline)
  - Brief description\n  - Status badge (Open/Upcoming/Closed)
  - 'Apply Now' button\n- Automatic status determination based on current system date:
  - **Closed**: End Date < today (not displayed in main tabs)
  - **Upcoming/Future**: Start Date > today
  - **Open/Present**: Start Date ≤ today ≤ End Date
- Tab-based navigation:
  - **Present/Open Tab**: Display currently open opportunities
  - **Upcoming/Future Tab**: Display future opportunities not yet started\n- Sorting logic:
  - Primary: Closest deadline (End Date ascending)
  - Secondary: Relevance score based on user profile
- Visual indicators:
  - 'New' badge for opportunities added within the last 7 days
  - Color-coded status badges (green for Open, blue for Upcoming)
  - Deadline urgency indicator (e.g., 'Ends in 3 days')
- When user clicks 'Apply Now' button, directly open the official opportunity link in a new tab
- Dynamic updates to ensure users always see current and upcoming 2025 opportunities
- Maintain smooth and professional user experience with appropriate loading states and transitions

### 2.4 Coding Profile Analysis
- Allow users to input profile URLs:
  - LeetCode profile URL
  - HackerRank profile URL
- Fetch real performance data from platforms:
  - Total problems solved correctly
  - Difficulty-wise breakdown (Easy/Medium/Hard)
  - Exclude wrong attempts and unsolved problems from analysis
  - Practice consistency metrics
- Analyze and display performance insights:
  - Identify weak areas based on difficulty distribution and topic coverage
  - Highlight strengths and areas of proficiency
  - Calculate problem-solving patterns and consistency
  - Track progress over time
- Store fetched data for daily recommendation generation

### 2.5 Coding Practice Module\n- Fetch and analyze real user data from provided profile URLs (LeetCode and HackerRank)
- Generate personalized daily problem recommendations based on:
  - User's daily target hours input
  - Identified weak areas from performance analysis
  - Current skill level and difficulty progression
  - Problems not yet solved by the user
- Each recommended problem includes:
  - Problem title
  - Platform name (LeetCode/HackerRank)
  - Difficulty level with color-coded badge (Easy: green, Medium: orange, Hard: red)
  - Direct clickable link to problem on respective platform
  - Solved/Unsolved status indicator
- Problem filtering logic:
  - Exclude all problems already solved correctly by the user
  - Prioritize problems targeting identified weak areas
  - Balance difficulty appropriate to user's current level
- Display problems in organized card layout:\n  - Clear visual hierarchy with card-based design
  - Solved problems marked with checkmark icon
  - Unsolved problems highlighted for focus
  - Hover effects and smooth transitions
- Daily dashboard update:
  - Show number of problems solved today vs daily target
  - Progress bar indicating daily completion percentage
  - Streak tracking for consecutive days of practice
- Clicking any problem card opens the problem directly on the respective coding platform in a new tab
- Refresh recommendations daily based on updated profile data and newly solved problems

### 2.6 Smart Daily Schedule Generator\n- Prompt user: 'How many hours can you study daily?'
- Generate personalized daily schedule based on:
  - Available study hours
  - Coding performance analysis from real profile data
  - Weak areas identified from fetched performance metrics
  - Daily problem recommendations\n  - User goals and priorities
- Schedule includes:\n  - Time blocks for coding practice targeting weak areas
  - Specific recommended problems to solve during each block
  - Revision sessions\n  - Break intervals for optimal productivity
- Display in timeline or calendar-style UI

### 2.7 Performance Analytics\n- AI-driven analytics dashboard featuring:
  - Line graph: daily progress tracking based on real coding practice data
  - Bar chart: platform-wise performance comparison (LeetCode vs HackerRank)
  - Pie chart: difficulty distribution of solved problems and time usage breakdown
  - Progress metrics reflecting real coding profile data and daily targets
  - Weak area identification with improvement trends
  - AI-generated improvement suggestions based on actual practice patterns
- Update graphs dynamically to reflect latest fetched profile data and daily solved problems
- Show daily target achievement rate and consistency streaks

### 2.8 Email Management Module
- Pre-uploaded emails in the system
- Automatic email categorization:
  - Opportunities
  - Coding platforms
  - Notifications
  - General
- Filter, search, and priority tagging functionality

### 2.9 User Profile
- User information management
- Coding profile URLs storage and management
- Skills and preferences settings\n- Daily target hours configuration
- Profile data used for AI context and personalization

---
\n## 3. Design Style\n
### 3.1 Visual Design
- Modern, professional startup-level interface
- Dark and Light theme support with toggle option
- Card-based layout with clear visual hierarchy
- Professional icon set throughout the application
- Smooth animations and transitions between states
- Color-coded difficulty badges for instant recognition

### 3.2 Color Scheme
- Primary color: Deep blue (#2563EB) for trust and professionalism
- Secondary color: Vibrant purple (#7C3AED) for AI and innovation elements\n- Accent color: Emerald green (#10B981) for success states and progress indicators
- Difficulty colors: Green (#10B981) for Easy, Orange (#F59E0B) for Medium, Red (#EF4444) for Hard
- Neutral grays for backgrounds and text hierarchy
\n### 3.3 Layout and Typography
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
\n## 4. Technical Requirements\n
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
- Protected API endpoints
- Data encryption for sensitive user information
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

1. User registers/logs in via authentication page\n2. Redirected to personalized Dashboard showing daily progress vs target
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
15. Input daily available hours in Smart Schedule module\n16. Generate personalized schedule targeting weak areas with specific problem recommendations
17. Track progress in Performance Analytics with updated graphs reflecting real data
18. Monitor daily streaks and consistency metrics
19. Manage opportunity-related emails in Email Management\n20. Update profile, preferences, and daily targets as needed\n
---

## 6. Application Goal

Create a production-ready platform that feels like 'A personal AI mentor that helps users discover opportunities, apply confidently, practice coding with real data-driven recommendations, manage time, and track performance' with actual fetched data from coding platforms, intelligent problem filtering, clear user flow, and impressive UX quality suitable for demonstration and judging.