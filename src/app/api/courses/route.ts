import { NextResponse } from 'next/server';
import { getDatabaseUrl } from '@/lib/db';
import { getPlatformState } from '@/lib/platform-store';

export async function GET() {
  const state = await getPlatformState();
  return NextResponse.json({
    ok: true,
    dbConnected: Boolean(getDatabaseUrl()),
    courses: state.courses,
  });
}
