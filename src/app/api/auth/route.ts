import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDatabaseUrl } from '@/lib/db';
import { DEFAULT_CUSTOMIZATION } from '@/lib/platform-seed';
import { getPlatformState, updatePlatformState } from '@/lib/platform-store';
import {
  calculateLevelInfo,
  PlatformUser,
  sanitizeUser,
  UserRole,
} from '@/lib/platform-types';

function buildLeaderboard(users: PlatformUser[], currentUserId?: string) {
  const sorted = [...users].sort((a, b) => b.xp - a.xp);
  return sorted.map((u, idx) => ({
    id: u.id,
    rank: idx + 1,
    name: u.name,
    role: u.role,
    xp: u.xp,
    coins: u.coins,
    level: calculateLevelInfo(u.xp).level,
    streakDays: u.streakDays,
    customization: u.customization,
    isCurrentUser: u.id === currentUserId,
  }));
}

export async function GET(request: Request) {
  const state = await getPlatformState();
  const { searchParams } = new URL(request.url);
  const cookieStore = await cookies();

  const requestedId =
    searchParams.get('userId') ||
    cookieStore.get('lumina_uid')?.value ||
    'student-alex';

  const currentUser =
    state.users.find((u) => u.id === requestedId) ?? state.users[0];

  const demoAccounts = [
    'student-alex',
    'mentor-timur',
    'admin-aigerim',
    'student-amir',
    'student-ekaterina',
  ]
    .map((id) => state.users.find((u) => u.id === id))
    .filter((u): u is PlatformUser => Boolean(u))
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      level: calculateLevelInfo(u.xp).level,
      xp: u.xp,
      coins: u.coins,
      customization: u.customization,
    }));

  return NextResponse.json({
    ok: true,
    dbConnected: Boolean(getDatabaseUrl()),
    user: sanitizeUser(currentUser),
    demoAccounts,
    leaderboard: buildLeaderboard(state.users, currentUser.id),
    shopItems: state.shopItems,
    courses: state.courses,
    trajectories: state.trajectories,
    pendingSubmissionsCount: state.submissions.filter(
      (s) => s.status === 'pending'
    ).length,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? '');

    if (action === 'switch_role_demo') {
      const targetId = String(body.userId ?? '');
      const state = await getPlatformState();
      const target = state.users.find((u) => u.id === targetId);
      if (!target) {
        return NextResponse.json(
          { ok: false, error: 'Аккаунт не найден.' },
          { status: 404 }
        );
      }

      const res = NextResponse.json({
        ok: true,
        user: sanitizeUser(target),
        leaderboard: buildLeaderboard(state.users, target.id),
      });
      res.cookies.set('lumina_uid', target.id, {
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }

    if (action === 'login') {
      const email = String(body.email ?? '')
        .trim()
        .toLowerCase();
      const password = String(body.password ?? '').trim();
      const state = await getPlatformState();
      const found = state.users.find(
        (u) => u.email.toLowerCase() === email && u.password === password
      );

      if (!found) {
        return NextResponse.json(
          { ok: false, error: 'Неверный email или пароль.' },
          { status: 401 }
        );
      }

      const res = NextResponse.json({
        ok: true,
        user: sanitizeUser(found),
        leaderboard: buildLeaderboard(state.users, found.id),
      });
      res.cookies.set('lumina_uid', found.id, {
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }

    if (action === 'register') {
      const name = String(body.name ?? '').trim();
      const email = String(body.email ?? '')
        .trim()
        .toLowerCase();
      const password = String(body.password ?? '').trim();
      const requestedRole = String(body.role ?? 'student') as UserRole;
      const role: UserRole =
        requestedRole === 'mentor' || requestedRole === 'admin'
          ? requestedRole
          : 'student';

      if (name.length < 2 || !email.includes('@') || password.length < 4) {
        return NextResponse.json(
          {
            ok: false,
            error:
              'Укажите имя (от 2 символов), корректный email и пароль (от 4 символов).',
          },
          { status: 400 }
        );
      }

      const { state, result } = await updatePlatformState((s) => {
        if (s.users.some((u) => u.email.toLowerCase() === email)) {
          return { error: 'Пользователь с таким email уже зарегистрирован.' };
        }

        const newUser: PlatformUser = {
          id: `user-${Date.now()}`,
          email,
          password,
          name,
          role,
          bio:
            role === 'mentor'
              ? 'Ментор образовательной платформы LuminaEdu.'
              : role === 'admin'
                ? 'Администратор платформы LuminaEdu.'
                : 'Новый участник LuminaEdu. Готов покорять IT-траектории!',
          xp: 250,
          coins: 250,
          streakDays: 1,
          enrolledCourses: ['frontend-web-animation'],
          completedLessons: [],
          completedTrajectoryNodes: [],
          completedQuizzes: [],
          completedDaily: [],
          unlockedAchievements: [],
          inventory: [
            'frame-default',
            'banner-default',
            'title-explorer',
            'name-default',
            'avatar-initials',
          ],
          customization: { ...DEFAULT_CUSTOMIZATION },
          groupIds: ['group-fe-26'],
          createdAt: new Date().toISOString(),
        };

        s.users.push(newUser);
        const feGroup = s.chatRooms.find((r) => r.id === 'group-fe-26');
        if (feGroup && !feGroup.memberIds.includes(newUser.id)) {
          feGroup.memberIds.push(newUser.id);
        }
        return { user: newUser };
      });

      if ('error' in result && result.error) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 400 }
        );
      }

      const created = result.user!;
      const res = NextResponse.json({
        ok: true,
        user: sanitizeUser(created),
        leaderboard: buildLeaderboard(state.users, created.id),
      });
      res.cookies.set('lumina_uid', created.id, {
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }

    if (action === 'update_profile') {
      const userId = String(body.userId ?? '');
      const name = String(body.name ?? '').trim();
      const bio = String(body.bio ?? '').trim();

      const { state, result } = await updatePlatformState((s) => {
        const u = s.users.find((item) => item.id === userId);
        if (!u) return null;
        if (name.length >= 2) u.name = name;
        u.bio = bio.slice(0, 280);
        return u;
      });

      if (!result) {
        return NextResponse.json(
          { ok: false, error: 'Пользователь не найден.' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        user: sanitizeUser(result),
        leaderboard: buildLeaderboard(state.users, result.id),
      });
    }

    return NextResponse.json(
      { ok: false, error: 'Неизвестное действие.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[API /api/auth] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Ошибка сервера авторизации.' },
      { status: 500 }
    );
  }
}
