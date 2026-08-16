// ============================================================
// Analytics Sync — pulls data from all connected platforms
// POST /api/sync/analytics  { brandId }
// Called on-demand and could be scheduled via cron
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase/client';
import { getAdapter } from '@/lib/adapters';

export async function POST(req: NextRequest) {
  const { brandId } = await req.json() as { brandId: string };
  if (!brandId) return NextResponse.json({ error: 'brandId required' }, { status: 400 });

  const sb = getSupabaseAdminClient();
  if (!sb) {
    return NextResponse.json({ ok: true, mode: 'demo', message: 'Supabase not configured — showing demo data' });
  }

  // Get all active connections for this brand
  const { data: connections } = await sb
    .from('social_connections')
    .select('platform')
    .eq('brand_id', brandId)
    .eq('is_active', true);

  if (!connections?.length) {
    return NextResponse.json({ ok: true, synced: 0, message: 'No active platform connections' });
  }

  const today = new Date().toISOString().split('T')[0];
  const results: { platform: string; ok: boolean; error?: string }[] = [];

  for (const conn of connections) {
    try {
      const adapter = await getAdapter(conn.platform, brandId);
      const metrics = await adapter.getAnalytics('day');

      await sb.from('analytics_snapshots').upsert({
        brand_id: brandId,
        platform: conn.platform,
        date: today,
        reach: metrics.reach ?? 0,
        impressions: metrics.impressions ?? 0,
        likes: metrics.likes ?? 0,
        comments: metrics.comments ?? 0,
        shares: metrics.shares ?? 0,
        saves: metrics.saves ?? 0,
        followers: metrics.followers ?? 0,
        clicks: metrics.clicks ?? 0,
      }, { onConflict: 'brand_id,platform,date' });

      // Also update last_synced_at on the connection
      await sb.from('social_connections')
        .update({ last_synced_at: new Date().toISOString() })
        .eq('brand_id', brandId)
        .eq('platform', conn.platform);

      results.push({ platform: conn.platform, ok: true });
    } catch (err) {
      results.push({ platform: conn.platform, ok: false, error: String(err) });
    }
  }

  return NextResponse.json({ ok: true, synced: results.filter((r) => r.ok).length, results });
}

// Also pull new comments from all connected platforms
export async function GET(req: NextRequest) {
  const brandId = req.nextUrl.searchParams.get('brandId');
  if (!brandId) return NextResponse.json({ error: 'brandId required' }, { status: 400 });

  const sb = getSupabaseAdminClient();
  if (!sb) return NextResponse.json({ ok: true, mode: 'demo' });

  const { data: connections } = await sb
    .from('social_connections')
    .select('platform')
    .eq('brand_id', brandId)
    .eq('is_active', true);

  if (!connections?.length) return NextResponse.json({ synced: 0 });

  // Get recent posts to fetch comments for
  const { data: posts } = await sb
    .from('posts')
    .select('id,platform,platform_post_id')
    .eq('brand_id', brandId)
    .eq('status', 'published')
    .not('platform_post_id', 'is', null)
    .order('published_at', { ascending: false })
    .limit(20);

  let totalComments = 0;

  for (const post of posts ?? []) {
    try {
      const adapter = await getAdapter(post.platform, brandId);
      const comments = await adapter.getComments(post.platform_post_id!);

      for (const comment of comments) {
        await sb.from('comments').upsert({
          id: comment.id,
          post_id: post.id,
          platform: post.platform,
          platform_comment_id: comment.id, // use id as platform_comment_id
          author: comment.author,
          content: comment.content,
          sentiment: comment.sentiment,
          intent: comment.intent,
          priority: comment.priority,
          ai_reply: comment.suggested_reply ?? null,
          reply_status: comment.reply_status,
          created_at: comment.created_at,
        }, { onConflict: 'platform_comment_id' });
        totalComments++;
      }
    } catch (err) {
      console.error(`[Comment sync] ${post.platform}`, err);
    }
  }

  return NextResponse.json({ ok: true, synced: totalComments });
}
