// ============================================================
// X (Twitter) OAuth 2.0 PKCE Callback
// GET /api/auth/x/callback
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSupabaseAdminClient } from '@/lib/supabase/client';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const brandId = searchParams.get('brand_id');

  const cookieStore = await cookies();
  const savedState = cookieStore.get('x_oauth_state')?.value;
  const codeVerifier = cookieStore.get('x_code_verifier')?.value;

  if (!code || state !== savedState || !codeVerifier) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=x_invalid_state`);
  }

  const clientId = process.env.X_CLIENT_ID!;
  const clientSecret = process.env.X_CLIENT_SECRET!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/x/callback`;

  try {
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenRes = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${credentials}` },
      body: new URLSearchParams({ code, grant_type: 'authorization_code', redirect_uri: redirectUri, code_verifier: codeVerifier }),
    });
    if (!tokenRes.ok) throw new Error(await tokenRes.text());
    const { access_token, refresh_token, expires_in } = await tokenRes.json() as { access_token: string; refresh_token: string; expires_in: number };

    // Get user info
    const userRes = await fetch('https://api.twitter.com/2/users/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    const userData = await userRes.json() as { data: { id: string; username: string } };

    const sb = getSupabaseAdminClient();
    if (sb && brandId) {
      await sb.from('social_connections').upsert({
        brand_id: brandId, user_id: brandId, platform: 'x',
        access_token, refresh_token,
        token_expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
        platform_user_id: userData.data.id, platform_username: userData.data.username,
        scopes: ['tweet.read', 'tweet.write', 'users.read'], is_active: true, last_synced_at: new Date().toISOString(),
      }, { onConflict: 'brand_id,platform' });
    }

    // Clean up cookies
    cookieStore.delete('x_code_verifier');
    cookieStore.delete('x_oauth_state');

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?connected=x`);
  } catch (err) {
    console.error('[X OAuth]', err);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=x_token`);
  }
}
