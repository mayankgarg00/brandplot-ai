// ============================================================
// Instagram OAuth Callback — exchanges code for access token
// GET /api/auth/instagram/callback?code=xxx&brand_id=yyy
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase/client';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get('code');
  const brandId = searchParams.get('state') ?? searchParams.get('brand_id');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=instagram_auth_denied`);
  }

  if (!code || !brandId) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=instagram_missing_params`);
  }

  const clientId = process.env.INSTAGRAM_CLIENT_ID!;
  const clientSecret = process.env.INSTAGRAM_CLIENT_SECRET!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`;

  try {
    // Step 1: Exchange code for short-lived token
    const tokenRes = await fetch('https://graph.facebook.com/v19.0/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, code }),
    });
    if (!tokenRes.ok) throw new Error(await tokenRes.text());
    const { access_token: shortToken } = await tokenRes.json() as { access_token: string };

    // Step 2: Exchange for long-lived token (60 days)
    const longRes = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${clientId}&client_secret=${clientSecret}&fb_exchange_token=${shortToken}`
    );
    if (!longRes.ok) throw new Error(await longRes.text());
    const { access_token: longToken, expires_in } = await longRes.json() as { access_token: string; expires_in: number };

    // Step 3: Get IG Business Account ID
    const meRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?access_token=${longToken}`
    );
    const pages = await meRes.json() as { data: { id: string; name: string; instagram_business_account?: { id: string } }[] };
    const igAccountId = pages.data[0]?.instagram_business_account?.id ?? pages.data[0]?.id;
    const username = pages.data[0]?.name ?? 'instagram_user';

    // Step 4: Persist to Supabase
    const sb = getSupabaseAdminClient();
    if (sb) {
      await sb.from('social_connections').upsert({
        brand_id: brandId,
        user_id: brandId, // simplified — real app gets from session
        platform: 'instagram',
        access_token: longToken,
        token_expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
        platform_user_id: igAccountId,
        platform_username: username,
        scopes: ['instagram_basic', 'instagram_content_publish', 'instagram_manage_comments'],
        is_active: true,
        last_synced_at: new Date().toISOString(),
      }, { onConflict: 'brand_id,platform' });
    }

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?connected=instagram`);
  } catch (err) {
    console.error('[Instagram OAuth callback]', err);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=instagram_token_exchange`);
  }
}
