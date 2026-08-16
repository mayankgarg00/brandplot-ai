// ============================================================
// Instagram Webhook Receiver
// POST /api/webhooks/instagram
// GET  /api/webhooks/instagram  (hub verification)
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase/client';
import crypto from 'crypto';

// Verify Instagram webhook signature
function verifySignature(body: string, signature: string): boolean {
  const secret = process.env.INSTAGRAM_WEBHOOK_SECRET ?? '';
  const expected = `sha256=${crypto.createHmac('sha256', secret).update(body).digest('hex')}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

// GET: Hub verification challenge
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: 'Invalid verification' }, { status: 403 });
}

// POST: Receive real-time events
export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('x-hub-signature-256') ?? '';

  if (!verifySignature(body, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const payload = JSON.parse(body) as InstagramWebhookPayload;
  const sb = getSupabaseAdminClient();
  if (!sb) return NextResponse.json({ ok: true });

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field === 'comments' && change.value) {
        const comment = change.value;

        // Upsert comment into DB
        await sb.from('comments').upsert({
          id: crypto.randomUUID(),
          platform: 'instagram',
          platform_comment_id: comment.id,
          post_id: comment.media?.id ?? '',
          author: comment.from?.username ?? 'unknown',
          content: comment.text ?? '',
          sentiment: 'neutral', // will be classified by AI in next step
          intent: 'unknown',
          priority: 'medium',
          ai_reply: null,
          reply_status: 'pending',
          created_at: new Date().toISOString(),
        }, { onConflict: 'platform_comment_id' });

        // Trigger AI classification via background task
        await triggerCommentClassification(comment.id ?? '', comment.text ?? '');
      }

      if (change.field === 'mentions' && change.value?.comment_id) {
        // Brand was mentioned in a comment — high priority
        await sb.from('comments').upsert({
          id: crypto.randomUUID(),
          platform: 'instagram',
          platform_comment_id: change.value.comment_id,
          post_id: change.value.media_id ?? '',
          author: 'mention',
          content: change.value.text ?? '',
          sentiment: 'neutral',
          intent: 'mention',
          priority: 'high',
          reply_status: 'pending',
          created_at: new Date().toISOString(),
        }, { onConflict: 'platform_comment_id' });
      }
    }
  }

  return NextResponse.json({ ok: true });
}

async function triggerCommentClassification(commentId: string, text: string) {
  // Fire-and-forget: classify via Gemini
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Classify this social media comment. Return JSON only:
{"sentiment":"positive|negative|neutral|mixed","intent":"praise|complaint|question|purchase|mention|spam|unknown","priority":"low|medium|high|critical"}

Comment: "${text}"`
            }]
          }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) return;
    const data = await res.json() as { candidates: [{ content: { parts: [{ text: string }] } }] };
    const parsed = JSON.parse(data.candidates[0].content.parts[0].text) as { sentiment: string; intent: string; priority: string };

    const sb = getSupabaseAdminClient();
    if (sb) {
      await sb.from('comments')
        .update({ sentiment: parsed.sentiment, intent: parsed.intent, priority: parsed.priority })
        .eq('platform_comment_id', commentId);
    }
  } catch (err) {
    console.error('[Comment classification]', err);
  }
}

interface InstagramWebhookPayload {
  entry?: { id: string; changes?: { field: string; value: { id?: string; text?: string; from?: { username: string }; media?: { id: string }; comment_id?: string; media_id?: string } }[] }[];
}
