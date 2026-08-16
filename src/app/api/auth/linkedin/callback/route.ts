// ============================================================
// LinkedIn OAuth Callback
// GET /api/auth/linkedin/callback
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase/client';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get('code');
  const brandId = searchParams.get('state');

  if (!code) return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=linkedin_denied`);

  const clientId = process.env.LINKEDIN_CLIENT_ID!;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/linkedin/callback`;

  try {
    // Exchange code for token
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, client_id: clientId, client_secret: clientSecret }),
    });
    if (!tokenRes.ok) throw new Error(await tokenRes.text());
    const { access_token, expires_in } = await tokenRes.json() as { access_token: string; expires_in: number };

    // Get profile info
    const profileRes = await fetch('https://api.linkedin.com/v2/me?projection=(id,localizedFirstName,localizedLastName)', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    const profile = await profileRes.json() as { id: string; localizedFirstName: string; localizedLastName: string };
    const personUrn = `urn:li:person:${profile.id}`;
    const username = `${profile.localizedFirstName} ${profile.localizedLastName}`;

    const sb = getSupabaseAdminClient();
    if (sb && brandId) {
      await sb.from('social_connections').upsert({
        brand_id: brandId, user_id: brandId, platform: 'linkedin',
        access_token, token_expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
        platform_user_id: personUrn, platform_username: username,
        scopes: ['r_liteprofile', 'w_member_social'], is_active: true, last_synced_at: new Date().toISOString(),
      }, { onConflict: 'brand_id,platform' });
    }

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?connected=linkedin`);
  } catch (err) {
    console.error('[LinkedIn OAuth]', err);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/settings?error=linkedin_token`);
  }
}
