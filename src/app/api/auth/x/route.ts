// ============================================================
// X (Twitter) OAuth 2.0 PKCE — Initiate
// GET /api/auth/x
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

function generateCodeVerifier() {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Buffer.from(arr).toString('base64url');
}

async function generateCodeChallenge(verifier: string) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Buffer.from(digest).toString('base64url');
}

export async function GET(req: NextRequest) {
  const clientId = process.env.X_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/x/callback`;
  if (!clientId) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/settings?error=x_not_configured`
    );
  }

  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = crypto.randomUUID();

  const cookieStore = await cookies();
  cookieStore.set('x_code_verifier', codeVerifier, { httpOnly: true, secure: true, maxAge: 600 });
  cookieStore.set('x_oauth_state', state, { httpOnly: true, secure: true, maxAge: 600 });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'tweet.read tweet.write users.read offline.access',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  return NextResponse.redirect(`https://twitter.com/i/oauth2/authorize?${params}`);
}
