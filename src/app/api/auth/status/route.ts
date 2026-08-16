// GET /api/auth/status — returns which platforms are configured (credentials exist)
// Safe to call from browser — only checks if ENV vars are present, never exposes values
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    instagram: !!(process.env.INSTAGRAM_CLIENT_ID && process.env.INSTAGRAM_CLIENT_SECRET),
    linkedin: !!(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET),
    x: !!(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET),
    supabase: !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
    ),
    gemini: !!process.env.GEMINI_API_KEY,
  });
}
