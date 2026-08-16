// GET /api/schema — serves the Supabase schema SQL file as plain text
import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function GET() {
  try {
    const sql = readFileSync(join(process.cwd(), 'src/lib/supabase/schema.sql'), 'utf-8');
    return new NextResponse(sql, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch {
    return NextResponse.json({ error: 'Schema not found' }, { status: 404 });
  }
}
