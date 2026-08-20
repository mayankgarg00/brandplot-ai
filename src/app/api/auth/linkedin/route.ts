// ============================================================
// LinkedIn OAuth — Initiate
// GET /api/auth/linkedin
// ============================================================
import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/linkedin/callback`;
  if (!clientId) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/settings?error=linkedin_not_configured`
    );
  }

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'openid profile email w_member_social',
    state: crypto.randomUUID(),
  });
  return NextResponse.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`);
}
