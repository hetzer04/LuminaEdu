import { NextResponse } from 'next/server';
import { ensureDbSchema, fetchLeaderboardFromDb, getSql } from '@/lib/db';

export async function GET() {
  const dbReady = await ensureDbSchema();
  const sql = getSql();

  if (!dbReady || !sql) {
    return NextResponse.json({
      ok: true,
      dbConnected: false,
      profile: {
        displayName: 'Александр Самойлов',
        roleTitle: 'Frontend & UI Explorer',
        level: 7,
        xp: 1420,
        nextLevelXp: 2000,
        streakDays: 14,
        completedModules: [1, 2],
        completedDaily: ['flexbox-header'],
      },
    });
  }

  try {
    const rows = await sql`
      SELECT * FROM student_profiles WHERE user_key = 'default-student' LIMIT 1
    `;
    const row = rows[0];
    const leaderboard = await fetchLeaderboardFromDb();

    return NextResponse.json({
      ok: true,
      dbConnected: true,
      leaderboard,
      profile: row
        ? {
            displayName: String(row.display_name),
            roleTitle: String(row.role_title),
            level: Number(row.level),
            xp: Number(row.xp),
            nextLevelXp: Number(row.next_level_xp),
            streakDays: Number(row.streak_days),
            completedModules: Array.isArray(row.completed_modules)
              ? row.completed_modules
              : [1, 2],
            completedDaily: Array.isArray(row.completed_daily)
              ? row.completed_daily
              : ['flexbox-header'],
          }
        : null,
    });
  } catch {
    return NextResponse.json({ ok: false, dbConnected: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const xpDelta = Number(body.xpDelta ?? 0);
    const completedModules = Array.isArray(body.completedModules)
      ? body.completedModules
      : undefined;
    const completedDaily = Array.isArray(body.completedDaily)
      ? body.completedDaily
      : undefined;

    const dbReady = await ensureDbSchema();
    const sql = getSql();

    if (!dbReady || !sql) {
      return NextResponse.json({ ok: true, dbConnected: false });
    }

    const current = await sql`
      SELECT xp, level, next_level_xp, completed_modules, completed_daily
      FROM student_profiles
      WHERE user_key = 'default-student'
      LIMIT 1
    `;

    if (current.length > 0) {
      const newXp = Math.max(0, Number(current[0].xp) + xpDelta);
      const newLevel = Math.max(7, 7 + Math.floor(Math.max(0, newXp - 1400) / 600));
      const newNextXp = (newLevel - 6) * 600 + 1400;
      const mods = completedModules ?? current[0].completed_modules;
      const daily = completedDaily ?? current[0].completed_daily;

      await sql`
        UPDATE student_profiles
        SET
          xp = ${newXp},
          level = ${newLevel},
          next_level_xp = ${newNextXp},
          completed_modules = ${JSON.stringify(mods)}::jsonb,
          completed_daily = ${JSON.stringify(daily)}::jsonb,
          updated_at = NOW()
        WHERE user_key = 'default-student'
      `;

      const leaderboard = await fetchLeaderboardFromDb();
      return NextResponse.json({
        ok: true,
        dbConnected: true,
        xp: newXp,
        level: newLevel,
        nextLevelXp: newNextXp,
        leaderboard,
      });
    }

    return NextResponse.json({ ok: true, dbConnected: true });
  } catch (error) {
    console.error('[API /api/profile] Error:', error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
