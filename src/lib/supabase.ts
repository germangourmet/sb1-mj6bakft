import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      businesses: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          industry: string;
          timezone: string;
          country: string;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['businesses']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['businesses']['Insert']>;
      };
      queues: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          description: string;
          max_capacity: number;
          estimated_wait_time: number;
          is_active: boolean;
          color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['queues']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['queues']['Insert']>;
      };
      queue_customers: {
        Row: {
          id: string;
          queue_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          position: number;
          status: 'waiting' | 'serving' | 'completed' | 'cancelled';
          priority: 'normal' | 'high' | 'urgent';
          notes: string;
          joined_at: string;
          served_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['queue_customers']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['queue_customers']['Insert']>;
      };
      queue_analytics: {
        Row: {
          id: string;
          queue_id: string;
          date: string;
          total_customers: number;
          avg_wait_time: number;
          avg_service_time: number;
          peak_hour: number;
          customer_satisfaction: number;
          created_at: string;
        };
      };
      business_members: {
        Row: {
          id: string;
          business_id: string;
          user_id: string;
          role: 'owner' | 'admin' | 'staff';
          created_at: string;
        };
      };
    };
  };
};
