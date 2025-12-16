import { supabase } from './supabase';
import type {
  Profile,
  Opportunity,
  CodingProfile,
  Schedule,
  Email,
  EmailConnection,
  PerformanceAnalytics,
} from '@/types';

export const profilesApi = {
  getProfile: async (userId: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  updateProfile: async (userId: string, updates: Partial<Profile>): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};

export const opportunitiesApi = {
  getAll: async (): Promise<Opportunity[]> => {
    const { data, error } = await supabase
      .from('opportunities')
      .select('*')
      .order('deadline', { ascending: true });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  getById: async (id: string): Promise<Opportunity | null> => {
    const { data, error } = await supabase
      .from('opportunities')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  getByType: async (type: string): Promise<Opportunity[]> => {
    const { data, error } = await supabase
      .from('opportunities')
      .select('*')
      .eq('type', type)
      .order('deadline', { ascending: true });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },
};

export const codingProfilesApi = {
  getByUserId: async (userId: string): Promise<CodingProfile[]> => {
    const { data, error } = await supabase
      .from('coding_profiles')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  create: async (profile: Omit<CodingProfile, 'id' | 'created_at'>): Promise<CodingProfile | null> => {
    const { data, error } = await supabase
      .from('coding_profiles')
      .insert(profile)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  update: async (id: string, updates: Partial<CodingProfile>): Promise<CodingProfile | null> => {
    const { data, error } = await supabase
      .from('coding_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from('coding_profiles')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
};

export const schedulesApi = {
  getByUserId: async (userId: string, limit = 30): Promise<Schedule[]> => {
    const { data, error } = await supabase
      .from('schedules')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  getByDate: async (userId: string, date: string): Promise<Schedule | null> => {
    const { data, error } = await supabase
      .from('schedules')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  create: async (schedule: Omit<Schedule, 'id' | 'created_at'>): Promise<Schedule | null> => {
    const { data, error } = await supabase
      .from('schedules')
      .insert(schedule)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  update: async (id: string, updates: Partial<Schedule>): Promise<Schedule | null> => {
    const { data, error } = await supabase
      .from('schedules')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};

export const emailsApi = {
  getByUserId: async (userId: string, limit = 50): Promise<Email[]> => {
    const { data, error } = await supabase
      .from('emails')
      .select('*')
      .eq('user_id', userId)
      .order('received_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  getByCategory: async (userId: string, category: string): Promise<Email[]> => {
    const { data, error } = await supabase
      .from('emails')
      .select('*')
      .eq('user_id', userId)
      .eq('category', category)
      .order('received_at', { ascending: false });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  markAsRead: async (id: string): Promise<Email | null> => {
    const { data, error } = await supabase
      .from('emails')
      .update({ is_read: true })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  create: async (email: Omit<Email, 'id' | 'created_at'>): Promise<Email | null> => {
    const { data, error } = await supabase
      .from('emails')
      .insert(email)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};

export const performanceApi = {
  getByUserId: async (userId: string, limit = 30): Promise<PerformanceAnalytics[]> => {
    const { data, error } = await supabase
      .from('performance_analytics')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  getByDateRange: async (userId: string, startDate: string, endDate: string): Promise<PerformanceAnalytics[]> => {
    const { data, error } = await supabase
      .from('performance_analytics')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  create: async (analytics: Omit<PerformanceAnalytics, 'id' | 'created_at'>): Promise<PerformanceAnalytics | null> => {
    const { data, error } = await supabase
      .from('performance_analytics')
      .insert(analytics)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  update: async (id: string, updates: Partial<PerformanceAnalytics>): Promise<PerformanceAnalytics | null> => {
    const { data, error } = await supabase
      .from('performance_analytics')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};

export const emailConnectionsApi = {
  getByUserId: async (userId: string): Promise<EmailConnection[]> => {
    const { data, error } = await supabase
      .from('email_connections')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  getActiveByUserId: async (userId: string): Promise<EmailConnection[]> => {
    const { data, error } = await supabase
      .from('email_connections')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  getById: async (id: string): Promise<EmailConnection | null> => {
    const { data, error } = await supabase
      .from('email_connections')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  create: async (connection: Omit<EmailConnection, 'id' | 'created_at' | 'updated_at'>): Promise<EmailConnection | null> => {
    const { data, error } = await supabase
      .from('email_connections')
      .insert(connection)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  update: async (id: string, updates: Partial<EmailConnection>): Promise<EmailConnection | null> => {
    const { data, error } = await supabase
      .from('email_connections')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  updateLastSynced: async (id: string): Promise<EmailConnection | null> => {
    const { data, error } = await supabase
      .from('email_connections')
      .update({ last_synced: new Date().toISOString() })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  deactivate: async (id: string): Promise<EmailConnection | null> => {
    const { data, error } = await supabase
      .from('email_connections')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from('email_connections')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
};
