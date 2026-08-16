// ============================================================
// Supabase client — singleton for browser and server usage
// Falls back gracefully if credentials are placeholders
// ============================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

// Detect placeholder / missing config
export const isSupabaseConfigured =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  !supabaseUrl.includes('placeholder');

let _client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!_client) {
    _client = createClient(supabaseUrl, supabaseAnonKey, {
      realtime: { params: { eventsPerSecond: 10 } },
    });
  }
  return _client;
}

// Service-role client — server-side only (never sent to browser)
export function getSupabaseAdminClient(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!isSupabaseConfigured || !serviceKey || serviceKey.includes('placeholder')) return null;
  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// ---- Database schema types ------------------------------------------------

export interface DbBrand {
  id: string;
  user_id: string;
  name: string;
  industry: string;
  audience: string;
  tone: string[];
  personality: string[];
  values: string[];
  products: string[];
  services: string[];
  goals: string[];
  content_pillars: string[];
  preferred_vocabulary: string[];
  forbidden_vocabulary: string[];
  ai_summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbCampaign {
  id: string;
  brand_id: string;
  user_id: string;
  name: string;
  goal: string;
  status: 'planning' | 'active' | 'completed' | 'paused';
  platforms: string[];
  strategy: Record<string, unknown> | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

export interface DbPost {
  id: string;
  campaign_id: string;
  brand_id: string;
  platform: string;
  content: string;
  hashtags: string[];
  score: number | null;
  status: 'draft' | 'approved' | 'scheduled' | 'published' | 'failed';
  scheduled_at: string | null;
  published_at: string | null;
  platform_post_id: string | null;
  platform_url: string | null;
  metrics: Record<string, unknown> | null;
  created_at: string;
}

export interface DbComment {
  id: string;
  post_id: string;
  platform: string;
  platform_comment_id: string;
  author: string;
  content: string;
  sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
  intent: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  ai_reply: string | null;
  reply_status: 'pending' | 'approved' | 'rejected' | 'sent';
  created_at: string;
}

export interface DbAnalyticsSnapshot {
  id: string;
  brand_id: string;
  platform: string;
  date: string;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  followers: number;
  clicks: number;
  created_at: string;
}

export interface DbSocialConnection {
  id: string;
  brand_id: string;
  user_id: string;
  platform: string;
  access_token: string; // encrypted at rest
  refresh_token: string | null;
  token_expires_at: string | null;
  platform_user_id: string;
  platform_username: string;
  scopes: string[];
  is_active: boolean;
  last_synced_at: string | null;
  created_at: string;
}
