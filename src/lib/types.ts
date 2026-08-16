// ============================================================
// BrandPilot AI — Shared TypeScript Types
// ============================================================

export type Platform = 'instagram' | 'linkedin' | 'x' | 'demo';
export type ContentType = 'reel' | 'carousel' | 'image' | 'story' | 'text' | 'article' | 'thread';
export type Sentiment = 'positive' | 'neutral' | 'negative';
export type Intent = 'question' | 'praise' | 'complaint' | 'purchase' | 'feedback' | 'spam' | 'other';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type CampaignStatus = 'draft' | 'strategy' | 'content' | 'scheduled' | 'active' | 'completed' | 'paused';
export type PostStatus = 'draft' | 'approved' | 'scheduled' | 'published' | 'failed';
export type AgentStage =
  | 'idle'
  | 'understand_goal'
  | 'load_brand'
  | 'analyze_performance'
  | 'create_strategy'
  | 'generate_content'
  | 'score_content'
  | 'optimize_schedule'
  | 'human_review'
  | 'publishing'
  | 'monitoring'
  | 'analyzing'
  | 'learning'
  | 'optimizing'
  | 'complete'
  | 'error';

// ---- Brand Brain ----

export interface BrandBrain {
  id: string;
  user_id: string;
  name: string;
  industry: string;
  description: string;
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
  ai_summary?: string;
  created_at: string;
  updated_at: string;
}

// ---- Campaigns ----

export interface Campaign {
  id: string;
  user_id: string;
  brand_id: string;
  name: string;
  goal: string;
  status: CampaignStatus;
  strategy?: CampaignStrategy;
  platforms: Platform[];
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CampaignStrategy {
  objective: string;
  audience: string;
  content_pillars: string[];
  platform_strategy: Record<Platform, PlatformStrategy>;
  posting_frequency: Record<Platform, string>;
  content_mix: ContentMixItem[];
  cta_strategy: string;
  rationale: string;
}

export interface PlatformStrategy {
  primary_format: ContentType;
  secondary_formats: ContentType[];
  tone: string;
  posting_times: string[];
}

export interface ContentMixItem {
  type: string;
  percentage: number;
  reason: string;
}

// ---- Posts / Content ----

export interface GeneratedPost {
  id: string;
  campaign_id: string;
  platform: Platform;
  content_type: ContentType;
  hook: string;
  caption: string;
  hashtags: string[];
  cta: string;
  creative_concept: string;
  recommended_time: string;
  recommended_time_reason: string;
  score: ContentScore;
  status: PostStatus;
  published_at?: string;
  created_at: string;
}

export interface ContentScore {
  overall: number;
  brand_alignment: number;
  audience_relevance: number;
  hook_strength: number;
  platform_fit: number;
  cta_quality: number;
  engagement_potential: number;
  improvements: string[];
}

// ---- Scheduling ----

export interface ScheduleRecommendation {
  platform: Platform;
  recommended_time: string;
  day_of_week: string;
  hour: number;
  confidence: number;
  reason: string;
}

// ---- Comments / Engagement ----

export interface Comment {
  id: string;
  post_id: string;
  platform: Platform;
  author: string;
  author_avatar?: string;
  content: string;
  sentiment: Sentiment;
  intent: Intent;
  priority: Priority;
  suggested_reply?: string;
  approved_reply?: string;
  reply_status: 'pending' | 'draft' | 'approved' | 'rejected' | 'published';
  created_at: string;
}

// ---- Analytics ----

export interface AnalyticsMetrics {
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  clicks: number;
  engagement_rate: number;
  followers: number;
  follower_growth: number;
  conversion_rate: number;
  period: 'day' | 'week' | 'month';
  platform: Platform | 'all';
  is_demo: boolean;
}

export interface AnalyticsInsight {
  id: string;
  type: 'opportunity' | 'warning' | 'achievement';
  title: string;
  description: string;
  metric?: string;
  change?: number;
  recommendation?: string;
}

export interface DailyMetric {
  date: string;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  engagement_rate: number;
}

// ---- Learning ----

export interface LearningInsight {
  id: string;
  content_type: ContentType | string;
  metric: string;
  performance: number;
  benchmark: number;
  delta: number;
  recommendation: string;
  confidence: number;
}

export interface LearningReport {
  period: string;
  insights: LearningInsight[];
  strategy_adjustment: StrategyAdjustment;
  generated_at: string;
  is_demo: boolean;
}

export interface StrategyAdjustment {
  increase: { type: string; by: number; reason: string }[];
  decrease: { type: string; by: number; reason: string }[];
  new_content: { type: string; reason: string }[];
}

// ---- Agent Events ----

export interface AgentEvent {
  id: string;
  campaign_id?: string;
  stage: AgentStage;
  agent: string;
  message: string;
  data?: Record<string, unknown>;
  created_at: string;
}

export interface OrchestratorState {
  campaign_id: string;
  stage: AgentStage;
  goal: string;
  events: AgentEvent[];
  brand?: BrandBrain;
  strategy?: CampaignStrategy;
  posts?: GeneratedPost[];
  schedule?: ScheduleRecommendation[];
  error?: string;
}

// ---- Demo / Adapters ----

export interface SocialPlatformAdapter {
  platform: Platform;
  connect(): Promise<boolean>;
  publishPost(post: GeneratedPost): Promise<{ id: string; url: string }>;
  getPosts(limit?: number): Promise<GeneratedPost[]>;
  getComments(postId: string): Promise<Comment[]>;
  getAnalytics(period: 'day' | 'week' | 'month'): Promise<AnalyticsMetrics>;
}
