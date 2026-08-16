// ============================================================
// Instagram OAuth — Step 1: Redirect to Instagram auth
// GET /api/auth/instagram
// ============================================================

import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.INSTAGRAM_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/instagram/callback`;

  if (!clientId) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/settings?error=instagram_not_configured`
    );
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'instagram_basic,instagram_content_publish,instagram_manage_comments,instagram_manage_insights,pages_show_list,pages_read_engagement',
    response_type: 'code',
  });

  const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?${params}`;
  return NextResponse.redirect(authUrl);
}
