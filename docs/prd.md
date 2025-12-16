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
- Sidebar navigation menu including:
  - Dashboard
  - Present Opportunities
  - Coding Practice
  - Smart Schedule
  - Performance Analytics
  - Emails
  - Profile\n- Card-based layout with icons and smooth animations

### 2.3 Present Opportunities Module
- Display opportunities including internships, jobs, hackathons, and scholarships with automatic date-based classification
- Each opportunity contains:
  - Title
  - Organization name
  - Start Date (opportunity opening date)
  - End Date (application deadline)
  - Brief description\n  - Status badge (Open/Upcoming/Closed)
  - 'Apply Now' button\n- Automatic status determination based on current system date:\n  - **Closed**: End Date < today (not displayed in main tabs)
  - **Upcoming/Future**: Start Date > today\n  - **Open/Present**: Start Date ≤ today ≤ End Date
- Tab-based navigation:\n  - **Present/Open Tab**: Display currently open opportunities
  - **Upcoming/Future Tab**: Display future opportunities not yet started
- Sorting logic:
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
- Allow users to upload profile URLs:
  - LeetCode profile URL
  - HackerRank profile URL
- Analyze and display performance data:\n  - Total problems solved
  - Difficulty distribution (Easy/Medium/Hard)
  - Practice consistency metrics
- Generate performance insights based on analyzed data:
  - Identify strengths and weak areas\n  - Highlight improvement opportunities\n  - Track progress over time\n
### 2.5 Coding Practice Module
- Based on coding profile analysis, recommend personalized coding problems
- Each recommended problem includes:
  - Problem title
  - Platform name (LeetCode/HackerRank)
  - Difficulty level (Easy/Medium/Hard)
  - Direct problem link
- Clicking the problem link opens the problem directly on the respective platform
- Recommendations prioritize weak areas identified in performance analysis
- Display problems in organized card or list format with clear visual hierarchy

### 2.6 Smart Daily Schedule Generator
- Prompt user: 'How many hours can you study daily?'\n- Generate personalized daily schedule based on:
  - Available study hours
  - Coding performance analysis
  - Weak areas identified from profile data
  - User goals and priorities
- Schedule includes:
  - Time blocks for coding practice targeting weak areas
  - Revision sessions
  - Recommended practice exercises
- Display in timeline or calendar-style UI

### 2.7 Performance Analytics
- AI-driven analytics dashboard featuring:
  - Line graph: daily progress tracking based on coding practice
  - Bar chart: platform-wise performance comparison (LeetCode vs HackerRank)\n  - Pie chart: time usage distribution and problem difficulty breakdown
  - Progress metrics reflecting coding profile analysis data
  - AI-generated improvement suggestions based on practice patterns
- Update graphs dynamically to reflect latest coding profile analysis and practice progress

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
- Skills and preferences settings
- Profile data used for AI context and personalization

---

## 3. Design Style
\n### 3.1 Visual Design
- Modern, professional startup-level interface
- Dark and Light theme support with toggle option
- Card-based layout with clear visual hierarchy
- Professional icon set throughout the application
- Smooth animations and transitions between states

### 3.2 Color Scheme
- Primary color: Deep blue (#2563EB) for trust and professionalism
- Secondary color: Vibrant purple (#7C3AED) for AI and innovation elements
- Accent color: Emerald green (#10B981) for success states and progress indicators
- Neutral grays for backgrounds and text hierarchy
\n### 3.3 Layout and Typography
- Responsive design supporting mobile and desktop viewports
- Clean spacing with consistent padding and margins
- Professional sans-serif typography (Inter or similar)
- Clear visual separation between content sections
- IIT/hackathon-quality visual presentation

### 3.4 Interactive Elements
- Smooth hover effects on buttons and cards
- Loading states with elegant animations
- Micro-interactions for user feedback
- Clear visual indicators for clickable problem links

---
\n## 4. Technical Requirements\n
### 4.1 Architecture
- Modular and scalable code structure
- API-ready backend architecture
- Context-driven AI response system
- Clean and maintainable codebase
- Integration with coding platform APIs or data simulation for profile analysis\n- Date-based opportunity classification logic with automatic status updates

### 4.2 Security
- Secure authentication and session management
- Protected API endpoints
- Data encryption for sensitive user information
- Safe handling of external profile URLs

### 4.3 Integration\n- Coding platform profile analysis (LeetCode, HackerRank)
- Direct linking to external opportunity websites and coding problems
- Performance data processing and visualization
- Real-time date comparison for opportunity status determination

---
\n## 5. User Experience Flow

1. User registers/logs in via authentication page
2. Redirected to personalized Dashboard
3. Navigate to Present Opportunities module\n4. View opportunities organized in tabs (Present/Open and Upcoming/Future)
5. See opportunities sorted by closest deadline and relevance
6. Identify new opportunities via 'New' badge
7. Click 'Apply Now' to directly open official opportunity link
8. Upload coding profile URLs in Coding Profile Analysis section
9. View performance insights and identified weak areas
10. Navigate to Coding Practice module to view personalized problem recommendations
11. Click problem links to practice directly on coding platforms
12. Input daily available hours in Smart Schedule module
13. Generate personalized schedule targeting weak areas\n14. Track progress in Performance Analytics with updated graphs
15. Manage opportunity-related emails in Email Management
16. Update profile and preferences as needed

---\n
## 6. Application Goal

Create a production-ready platform that feels like 'A personal AI mentor that helps users discover opportunities, apply confidently, practice coding, manage time, and track performance' with realistic data placeholders, clear user flow, and impressive UX quality suitable for demonstration and judging.