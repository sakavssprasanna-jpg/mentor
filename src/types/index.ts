export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export type UserRole = 'user' | 'admin';
export type OpportunityType = 'internship' | 'job' | 'hackathon' | 'scholarship';
export type OpportunityStatus = 'open' | 'upcoming' | 'closed';
export type EmailCategory = 'opportunities' | 'coding_platforms' | 'notifications' | 'general';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  skills: string[] | null;
  preferences: Record<string, any>;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  description: string | null;
  deadline: string;
  start_date: string;
  end_date: string;
  application_url: string | null;
  requirements: string[] | null;
  created_at: string;
}

export interface SolvedProblem {
  title: string;
  titleSlug?: string;
  platform: string;
  url: string;
  timestamp?: string;
  difficulty?: string;
  topics?: string[];
}

export interface CodingProfile {
  id: string;
  user_id: string;
  platform: string;
  profile_url: string;
  total_solved: number;
  easy_solved: number;
  medium_solved: number;
  hard_solved: number;
  strengths: string[] | null;
  weaknesses: string[] | null;
  solved_problems: SolvedProblem[] | null;
  sync_status: string | null;
  last_synced: string | null;
  created_at: string;
}

export interface ScheduleProblem {
  title: string;
  platform: string;
  difficulty: string;
  url: string;
  topic: string;
  completed?: boolean;
}

export interface ScheduleBlock {
  start_time: string;
  end_time: string;
  task_type: 'coding' | 'revision' | 'new_topics' | 'break';
  topic?: string;
  problems?: ScheduleProblem[];
  completed?: boolean;
  description?: string;
}

export interface Schedule {
  id: string;
  user_id: string;
  date: string;
  daily_hours: number;
  schedule_blocks: ScheduleBlock[];
  target_problems: number;
  completed_problems: number;
  last_generated: string | null;
  preferences: Record<string, any> | null;
  created_at: string;
}

export type EmailProvider = 'gmail' | 'outlook';

export interface EmailConnection {
  id: string;
  user_id: string;
  provider: EmailProvider;
  email_address: string;
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string;
  is_active: boolean;
  last_synced: string | null;
  created_at: string;
  updated_at: string;
}

export interface Email {
  id: string;
  user_id: string;
  subject: string;
  sender: string;
  category: EmailCategory | null;
  content: string | null;
  is_read: boolean;
  priority: string | null;
  received_at: string;
  connection_id: string | null;
  created_at: string;
}

export interface PerformanceAnalytics {
  id: string;
  user_id: string;
  date: string;
  coding_time: number;
  problems_solved: number;
  study_time: number;
  applications_submitted: number;
  metrics: Record<string, any>;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface OpportunityContext {
  title: string;
  organization: string;
  deadline: string;
  description: string;
  requirements: string[];
  userSkills: string[];
  userProfile: string;
}
