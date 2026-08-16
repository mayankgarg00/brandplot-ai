// ============================================================
// Real Social Platform Adapters
// Each adapter calls the platform's actual REST API.
// Falls back to DemoAdapter when credentials are missing.
// ============================================================

import type {
  SocialPlatformAdapter,
  GeneratedPost,
  Comment,
  AnalyticsMetrics,
  Platform,
} from '@/lib/types';
import { DEMO_POSTS, DEMO_COMMENTS, DEMO_METRICS } from '@/lib/demo/seed-data';

// ─── Demo Adapter (always works) ─────────────────────────────────────────────

export class DemoAdapter implements SocialPlatformAdapter {
  platform = 'demo' as const;
  async connect(): Promise<boolean> { return true; }
  async publishPost(post: GeneratedPost): Promise<{ id: string; url: string }> {
    await new Promise((r) => setTimeout(r, 800));
    return { id: `demo-${post.id}`, url: `https://demo.novafit.app/posts/${post.id}` };
  }
  async getPosts(limit = 10): Promise<GeneratedPost[]> { return DEMO_POSTS.slice(0, limit); }
  async getComments(_postId: string): Promise<Comment[]> { return DEMO_COMMENTS; }
  async getAnalytics(_period: 'day' | 'week' | 'month'): Promise<AnalyticsMetrics> { return DEMO_METRICS; }
}

// ─── Instagram Graph API ─────────────────────────────────────────────────────

export class InstagramAdapter implements SocialPlatformAdapter {
  platform = 'instagram' as const;
  private accessToken: string;
  private userId: string;

  constructor(accessToken: string, userId: string) {
    this.accessToken = accessToken;
    this.userId = userId;
  }

  async connect(): Promise<boolean> {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v19.0/me?fields=id,name&access_token=${this.accessToken}`
      );
      return res.ok;
    } catch {
      return false;
    }
  }

  async publishPost(post: GeneratedPost): Promise<{ id: string; url: string }> {
    const caption = `${post.caption}\n\n${post.hashtags?.map((h) => `#${h}`).join(' ') ?? ''}`.trim();

    // Step 1: Create media container
    const containerRes = await fetch(
      `https://graph.facebook.com/v19.0/${this.userId}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caption,
          access_token: this.accessToken,
          media_type: 'IMAGE', // For demo — real impl would handle video, carousel
        }),
      }
    );
    if (!containerRes.ok) throw new Error(`Instagram container creation failed: ${await containerRes.text()}`);
    const { id: containerId } = await containerRes.json() as { id: string };

    // Step 2: Publish the container
    const publishRes = await fetch(
      `https://graph.facebook.com/v19.0/${this.userId}/media_publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creation_id: containerId, access_token: this.accessToken }),
      }
    );
    if (!publishRes.ok) throw new Error(`Instagram publish failed: ${await publishRes.text()}`);
    const { id: postId } = await publishRes.json() as { id: string };

    return { id: postId, url: `https://www.instagram.com/p/${postId}/` };
  }

  async getPosts(limit = 10): Promise<GeneratedPost[]> {
    const fields = 'id,caption,timestamp,like_count,comments_count,permalink';
    const res = await fetch(
      `https://graph.facebook.com/v19.0/${this.userId}/media?fields=${fields}&limit=${limit}&access_token=${this.accessToken}`
    );
    if (!res.ok) return [];
    const data = await res.json() as { data: InstagramMediaItem[] };
    return data.data.map(mapInstagramPost);
  }

  async getComments(postId: string): Promise<Comment[]> {
    const res = await fetch(
      `https://graph.facebook.com/v19.0/${postId}/comments?fields=id,text,username,timestamp&access_token=${this.accessToken}`
    );
    if (!res.ok) return [];
    const data = await res.json() as { data: InstagramCommentItem[] };
    return data.data.map(mapInstagramComment);
  }

  async getAnalytics(period: 'day' | 'week' | 'month'): Promise<AnalyticsMetrics> {
    const periodMap = { day: 'day', week: 'week', month: 'days_28' };
    const metrics = 'reach,impressions,profile_views,follower_count';
    const res = await fetch(
      `https://graph.facebook.com/v19.0/${this.userId}/insights?metric=${metrics}&period=${periodMap[period]}&access_token=${this.accessToken}`
    );
    if (!res.ok) return DEMO_METRICS;
    const data = await res.json() as { data: InsightItem[] };
    return parseInstagramInsights(data.data);
  }
}

// ─── LinkedIn API ─────────────────────────────────────────────────────────────

export class LinkedInAdapter implements SocialPlatformAdapter {
  platform = 'linkedin' as const;
  private accessToken: string;
  private personUrn: string; // urn:li:person:xxxxx

  constructor(accessToken: string, personUrn: string) {
    this.accessToken = accessToken;
    this.personUrn = personUrn;
  }

  private get headers() {
    return {
      Authorization: `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    };
  }

  async connect(): Promise<boolean> {
    try {
      const res = await fetch('https://api.linkedin.com/v2/me', { headers: this.headers });
      return res.ok;
    } catch {
      return false;
    }
  }

  async publishPost(post: GeneratedPost): Promise<{ id: string; url: string }> {
    const body = {
      author: this.personUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text: `${post.caption}\n\n${post.hashtags?.map((h) => `#${h}`).join(' ') ?? ''}` },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
    };

    const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`LinkedIn publish failed: ${await res.text()}`);
    const data = await res.json() as { id: string };
    return { id: data.id, url: `https://www.linkedin.com/feed/update/${data.id}/` };
  }

  async getPosts(limit = 10): Promise<GeneratedPost[]> {
    const res = await fetch(
      `https://api.linkedin.com/v2/ugcPosts?q=authors&authors=List(${encodeURIComponent(this.personUrn)})&count=${limit}`,
      { headers: this.headers }
    );
    if (!res.ok) return [];
    const data = await res.json() as { elements: LinkedInPost[] };
    return data.elements.map(mapLinkedInPost);
  }

  async getComments(postId: string): Promise<Comment[]> {
    const res = await fetch(
      `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(postId)}/comments`,
      { headers: this.headers }
    );
    if (!res.ok) return [];
    const data = await res.json() as { elements: LinkedInComment[] };
    return data.elements.map(mapLinkedInComment);
  }

  async getAnalytics(_period: 'day' | 'week' | 'month'): Promise<AnalyticsMetrics> {
    const res = await fetch(
      `https://api.linkedin.com/v2/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=${encodeURIComponent(this.personUrn)}`,
      { headers: this.headers }
    );
    if (!res.ok) return DEMO_METRICS;
    const data = await res.json() as { elements: LinkedInStats[] };
    return parseLinkedInStats(data.elements);
  }
}

// ─── X (Twitter) API v2 ──────────────────────────────────────────────────────

export class XAdapter implements SocialPlatformAdapter {
  platform = 'x' as const;
  private bearerToken: string;
  private userId: string;

  constructor(bearerToken: string, userId: string) {
    this.bearerToken = bearerToken;
    this.userId = userId;
  }

  private get headers() {
    return { Authorization: `Bearer ${this.bearerToken}`, 'Content-Type': 'application/json' };
  }

  async connect(): Promise<boolean> {
    try {
      const res = await fetch(`https://api.twitter.com/2/users/${this.userId}`, { headers: this.headers });
      return res.ok;
    } catch {
      return false;
    }
  }

  async publishPost(post: GeneratedPost): Promise<{ id: string; url: string }> {
    const text = `${post.caption}\n\n${post.hashtags?.map((h) => `#${h}`).join(' ') ?? ''}`.slice(0, 280);
    const res = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`X publish failed: ${await res.text()}`);
    const data = await res.json() as { data: { id: string } };
    return { id: data.data.id, url: `https://x.com/i/web/status/${data.data.id}` };
  }

  async getPosts(limit = 10): Promise<GeneratedPost[]> {
    const fields = 'created_at,public_metrics,text';
    const res = await fetch(
      `https://api.twitter.com/2/users/${this.userId}/tweets?max_results=${limit}&tweet.fields=${fields}`,
      { headers: this.headers }
    );
    if (!res.ok) return [];
    const data = await res.json() as { data: XTweet[] };
    return (data.data ?? []).map(mapXPost);
  }

  async getComments(postId: string): Promise<Comment[]> {
    // Search for replies to a specific tweet
    const res = await fetch(
      `https://api.twitter.com/2/tweets/search/recent?query=conversation_id:${postId}&tweet.fields=author_id,created_at,public_metrics`,
      { headers: this.headers }
    );
    if (!res.ok) return [];
    const data = await res.json() as { data: XTweet[] };
    return (data.data ?? []).map(mapXComment);
  }

  async getAnalytics(_period: 'day' | 'week' | 'month'): Promise<AnalyticsMetrics> {
    const res = await fetch(
      `https://api.twitter.com/2/users/${this.userId}?user.fields=public_metrics`,
      { headers: this.headers }
    );
    if (!res.ok) return DEMO_METRICS;
    const data = await res.json() as { data: { public_metrics: XUserMetrics } };
    return parseXMetrics(data.data.public_metrics);
  }
}

// ─── Factory — picks the right adapter with real credentials ─────────────────

export async function getAdapter(
  platform: string,
  brandId?: string
): Promise<SocialPlatformAdapter> {
  // If no brandId or running on client, fall back to demo
  if (!brandId || typeof window !== 'undefined') return new DemoAdapter();

  try {
    // Dynamically load credentials from DB (server-side only)
    const { getSupabaseAdminClient } = await import('@/lib/supabase/client');
    const sb = getSupabaseAdminClient();
    if (!sb) return new DemoAdapter();

    const { data } = await sb
      .from('social_connections')
      .select('*')
      .eq('brand_id', brandId)
      .eq('platform', platform)
      .eq('is_active', true)
      .single();

    if (!data) return new DemoAdapter();

    switch (platform as Platform) {
      case 'instagram':
        return new InstagramAdapter(data.access_token, data.platform_user_id);
      case 'linkedin':
        return new LinkedInAdapter(data.access_token, data.platform_user_id);
      case 'x':
        return new XAdapter(data.access_token, data.platform_user_id);
      default:
        return new DemoAdapter();
    }
  } catch {
    return new DemoAdapter();
  }
}

// ─── Type helpers & mappers ───────────────────────────────────────────────────

const EMPTY_SCORE = { overall: 0, brand_alignment: 0, audience_relevance: 0, hook_strength: 0, platform_fit: 0, cta_quality: 0, engagement_potential: 0, improvements: [] };

interface InstagramMediaItem { id: string; caption?: string; timestamp: string; like_count?: number; comments_count?: number; permalink?: string; }
interface InstagramCommentItem { id: string; text: string; username: string; timestamp: string; }
interface InsightItem { name: string; values: { value: number }[]; }
interface LinkedInPost { id: string; specificContent?: { 'com.linkedin.ugc.ShareContent'?: { shareCommentary?: { text: string } } }; created?: { time: number }; }
interface LinkedInComment { id: string; actor: string; message: { text: string }; created: { time: number }; }
interface LinkedInStats { totalShareStatistics?: { impressionCount?: number; clickCount?: number; likeCount?: number; commentCount?: number; shareCount?: number; }; }
interface XTweet { id: string; text: string; created_at?: string; public_metrics?: { like_count: number; retweet_count: number; reply_count: number; impression_count: number; }; author_id?: string; }
interface XUserMetrics { followers_count: number; following_count: number; tweet_count: number; listed_count: number; }

function mapInstagramPost(item: InstagramMediaItem): GeneratedPost {
  return { id: item.id, campaign_id: '', platform: 'instagram', content_type: 'image', hook: '', caption: item.caption ?? '', hashtags: [], cta: '', creative_concept: '', recommended_time: '', recommended_time_reason: '', score: EMPTY_SCORE, status: 'published', published_at: item.timestamp, created_at: item.timestamp };
}
function mapInstagramComment(item: InstagramCommentItem): Comment {
  return { id: item.id, post_id: '', platform: 'instagram', author: item.username, content: item.text, sentiment: 'neutral', intent: 'other', priority: 'medium', reply_status: 'pending', created_at: item.timestamp };
}
function parseInstagramInsights(items: InsightItem[]): AnalyticsMetrics {
  const get = (name: string) => items.find((i) => i.name === name)?.values[0]?.value ?? 0;
  return { reach: get('reach'), impressions: get('impressions'), likes: 0, comments: 0, shares: 0, saves: 0, followers: get('follower_count'), clicks: get('profile_views'), engagement_rate: 0, follower_growth: 0, conversion_rate: 0, period: 'day', platform: 'instagram', is_demo: false };
}
function mapLinkedInPost(item: LinkedInPost): GeneratedPost {
  const text = item.specificContent?.['com.linkedin.ugc.ShareContent']?.shareCommentary?.text ?? '';
  const ts = item.created ? new Date(item.created.time).toISOString() : new Date().toISOString();
  return { id: item.id, campaign_id: '', platform: 'linkedin', content_type: 'article', hook: '', caption: text, hashtags: [], cta: '', creative_concept: '', recommended_time: '', recommended_time_reason: '', score: EMPTY_SCORE, status: 'published', published_at: ts, created_at: ts };
}
function mapLinkedInComment(item: LinkedInComment): Comment {
  return { id: item.id, post_id: '', platform: 'linkedin', author: item.actor, content: item.message.text, sentiment: 'neutral', intent: 'other', priority: 'medium', reply_status: 'pending', created_at: new Date(item.created.time).toISOString() };
}
function parseLinkedInStats(items: LinkedInStats[]): AnalyticsMetrics {
  const totals = items.reduce((acc, item) => {
    const s = item.totalShareStatistics ?? {};
    return { impressions: acc.impressions + (s.impressionCount ?? 0), clicks: acc.clicks + (s.clickCount ?? 0), likes: acc.likes + (s.likeCount ?? 0), comments: acc.comments + (s.commentCount ?? 0), shares: acc.shares + (s.shareCount ?? 0) };
  }, { impressions: 0, clicks: 0, likes: 0, comments: 0, shares: 0 });
  return { reach: totals.impressions, followers: 0, saves: 0, engagement_rate: 0, follower_growth: 0, conversion_rate: 0, period: 'day', platform: 'linkedin', is_demo: false, ...totals };
}
function mapXPost(item: XTweet): GeneratedPost {
  const ts = item.created_at ?? new Date().toISOString();
  return { id: item.id, campaign_id: '', platform: 'x', content_type: 'thread', hook: '', caption: item.text, hashtags: [], cta: '', creative_concept: '', recommended_time: '', recommended_time_reason: '', score: EMPTY_SCORE, status: 'published', published_at: ts, created_at: ts };
}
function mapXComment(item: XTweet): Comment {
  const ts = item.created_at ?? new Date().toISOString();
  return { id: item.id, post_id: '', platform: 'x', author: item.author_id ?? 'unknown', content: item.text, sentiment: 'neutral', intent: 'other', priority: 'low', reply_status: 'pending', created_at: ts };
}
function parseXMetrics(m: XUserMetrics): AnalyticsMetrics {
  return { reach: 0, impressions: 0, likes: 0, comments: 0, shares: 0, saves: 0, clicks: 0, engagement_rate: 0, followers: m.followers_count, follower_growth: 0, conversion_rate: 0, period: 'day', platform: 'x', is_demo: false };
}
