import { NextResponse } from 'next/server';
import { fetchCoursesFromDb, getDatabaseUrl } from '@/lib/db';

export async function GET() {
  const courses = await fetchCoursesFromDb();
  return NextResponse.json({
    ok: true,
    dbConnected: Boolean(getDatabaseUrl()),
    courses,
  });
}
