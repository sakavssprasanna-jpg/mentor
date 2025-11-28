# Personal AI Mentor Web Application Requirements Document

## 1. Application Overview

### 1.1 Application Name
Personal AI Mentor Platform

### 1.2 Application Description
An AI-powered full-stack web application designed to serve as a personal mentor for students and job seekers, helping them discover opportunities, practice coding, manage schedules, and track performance progress.

### 1.3 Target Users
Students and job seekers looking for internships, jobs, hackathons, and scholarships while improving their coding skills and productivity.

---

## 2. Core Functional Modules

### 2.1 Authentication System
- Secure user registration and login using email and password
- Clean, minimal, and professional authentication UI
- Automatic redirect to Dashboard after successful login
- Secure session management and user state persistence

### 2.2 Dashboard
- Personalized welcome message displaying user name
- Today's focus summary section
- Performance snapshot overview
- Sidebar navigation menu including:\n  - Dashboard
  - Present Opportunities
  - Coding Practice
  - Smart Schedule
  - Performance Analytics
  - Emails
  - Profile
- Card-based layout with icons and smooth animations

### 2.3 Present Opportunities Module\n- Display current opportunities including internships, jobs, hackathons, and scholarships
- Each opportunity card contains:
  - Title
  - Organization name
  - Application deadline
  - Brief description
  - 'Apply Now' button
\n#### 2.3.1 Split-Screen Apply Experience (Core Feature)
When user clicks 'Apply Now' button:
- Screen smoothly splits into two sections with animation
- Left section (60% width): Load official application website via secure iframe/webview
- Right section (40% width): Open custom AI chatbot interface
- Resizable divider between sections
- Premium smooth transition animations

### 2.4 AI Chatbot (ChatGPT-Powered)
- Custom-built chatbot UI integrated within the platform
- Powered by ChatGPT API (not external chatgpt.com link)
- Context-aware system automatically receives:
  - Current opportunity title
  - Organization name
  - Application deadline
  - Opportunity description
  - User profile and skills data
- Chatbot capabilities:\n  - Eligibility verification
  - Step-by-step application guidance
  - Resume improvement suggestions
  - Common mistakes alerts
  - Frequently asked questions support
- Mentor-like conversational tone

### 2.5 Coding Practice Module
- Allow users to upload profile links:\n  - LeetCode profile\n  - HackerRank profile
- Analyze and display:
  - Total problems solved
  - Difficulty distribution (Easy/Medium/Hard)
  - Practice consistency metrics
- Identify strengths and weak areas
- AI-powered improvement suggestions based on performance data

### 2.6 Smart Daily Schedule Generator\n- Prompt user: 'How many hours can you study daily?'
- Generate personalized daily schedule based on:
  - Available study hours
  - Coding performance analysis
  - User goals and priorities
- Schedule includes:
  - Time blocks for coding practice
  - Revision sessions\n  - Practice exercises
- Display in timeline or calendar-style UI

### 2.7 Performance Analytics
- AI-driven analytics dashboard featuring:
  - Line graph: daily progress tracking
  - Bar chart: platform-wise performance comparison
  - Pie chart: time usage distribution
  - AI-generated improvement suggestions

### 2.8 Email Management Module
- Pre-uploaded emails in the system
- Automatic email categorization:
  - Opportunities\n  - Coding platforms
  - Notifications
  - General
- Filter, search, and priority tagging functionality

### 2.9 User Profile\n- User information management\n- Skills and preferences settings
- Profile data used for AI context and personalization

---

## 3. Design Style\n
### 3.1 Visual Design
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

### 3.3 Layout and Typography
- Responsive design supporting mobile and desktop viewports
- Clean spacing with consistent padding and margins
- Professional sans-serif typography (Inter or similar)
- Clear visual separation between content sections
- IIT/hackathon-quality visual presentation

### 3.4 Interactive Elements
- Smooth hover effects on buttons and cards
- Loading states with elegant animations
- Micro-interactions for user feedback
- Resizable split-screen divider with visual indicators

---
\n## 4. Technical Requirements

### 4.1 Architecture
- Modular and scalable code structure
- API-ready backend architecture
- Secure iframe sandboxing for external websites
- Context-driven AI response system
- Clean and maintainable codebase

### 4.2 Security\n- Secure authentication and session management
- Protected API endpoints\n- Safe iframe implementation with proper sandboxing
- Data encryption for sensitive user information
\n### 4.3 Integration
- ChatGPT API integration for AI chatbot
- Coding platform profile analysis (LeetCode, HackerRank)
- External application website embedding via iframe
\n---

## 5. User Experience Flow

1. User registers/logs in via authentication page
2. Redirected to personalized Dashboard
3. Navigate to Present Opportunities to browse available options
4. Click 'Apply Now' to trigger split-screen experience
5. Complete application on left side while receiving AI guidance on right side
6. Upload coding profiles in Coding Practice module
7. Generate personalized schedule in Smart Schedule module
8. Track progress in Performance Analytics\n9. Manage opportunity-related emails in Email Management\n10. Update profile and preferences as needed

---

## 6. Application Goal

Create a production-ready platform that feels like 'A personal AI mentor that helps users discover opportunities, apply confidently, practice coding, manage time, and track performance' with realistic data placeholders, clear user flow, and impressive UX quality suitable for demonstration and judging.