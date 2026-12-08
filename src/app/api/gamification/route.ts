import { NextResponse } from 'next/server';
import {
  grantRewardsToUser,
  updatePlatformState,
} from '@/lib/platform-store';
import {
  calculateLevelInfo,
  PlatformUser,
  sanitizeUser,
  ShopCategory,
} from '@/lib/platform-types';

function buildLeaderboard(users: PlatformUser[], currentUserId?: string) {
  return [...users]
    .sort((a, b) => b.xp - a.xp)
    .map((u, idx) => ({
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

const CATEGORY_TO_FIELD: Record<
  ShopCategory,
  keyof PlatformUser['customization']
> = {
  frame: 'frameId',
  banner: 'bannerId',
  title: 'titleId',
  nameColor: 'nameColorId',
  avatar: 'avatarId',
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? '');
    const userId = String(body.userId ?? 'student-alex');

    if (action === 'award') {
      const xpDelta = Math.max(0, Number(body.xpDelta ?? 0));
      const coinsDelta = Math.max(0, Number(body.coinsDelta ?? 0));
      const completedLesson = body.completedLesson
        ? String(body.completedLesson)
        : undefined;
      const completedTrajectoryNode = body.completedTrajectoryNode
        ? String(body.completedTrajectoryNode)
        : undefined;
      const completedQuiz = body.completedQuiz
        ? String(body.completedQuiz)
        : undefined;
      const completedDaily = body.completedDaily
        ? String(body.completedDaily)
        : undefined;
      const enrollCourse = body.enrollCourse
        ? String(body.enrollCourse)
        : undefined;
      const unlockAchievement = body.unlockAchievement
        ? String(body.unlockAchievement)
        : undefined;

      const { state, result } = await updatePlatformState((s) => {
        const user = s.users.find((u) => u.id === userId);
        if (!user) return { error: 'Пользователь не найден.' };

        let alreadyClaimed = false;

        if (completedLesson) {
          if (user.completedLessons.includes(completedLesson)) {
            alreadyClaimed = true;
          } else {
            user.completedLessons.push(completedLesson);
            if (!user.completedDaily.includes('daily-lesson-check')) {
              user.completedDaily.push('daily-lesson-check');
            }
          }
        }

        if (completedTrajectoryNode) {
          if (user.completedTrajectoryNodes.includes(completedTrajectoryNode)) {
            alreadyClaimed = true;
          } else {
            user.completedTrajectoryNodes.push(completedTrajectoryNode);
          }
        }

        if (completedQuiz) {
          if (user.completedQuizzes.includes(completedQuiz)) {
            alreadyClaimed = true;
          } else {
            user.completedQuizzes.push(completedQuiz);
            if (!user.completedDaily.includes('daily-quiz-sprint')) {
              user.completedDaily.push('daily-quiz-sprint');
            }
          }
        }

        if (completedDaily) {
          if (user.completedDaily.includes(completedDaily)) {
            alreadyClaimed = true;
          } else {
            user.completedDaily.push(completedDaily);
          }
        }

        if (unlockAchievement) {
          if (user.unlockedAchievements.includes(unlockAchievement)) {
            alreadyClaimed = true;
          } else {
            user.unlockedAchievements.push(unlockAchievement);
          }
        }

        if (enrollCourse && !user.enrolledCourses.includes(enrollCourse)) {
          user.enrolledCourses.push(enrollCourse);
          const linkedCourse = s.courses.find((c) => c.slug === enrollCourse);
          if (linkedCourse?.groupId) {
            if (!user.groupIds.includes(linkedCourse.groupId)) {
              user.groupIds.push(linkedCourse.groupId);
            }
            const groupRoom = s.chatRooms.find(
              (r) => r.id === linkedCourse.groupId
            );
            if (groupRoom && !groupRoom.memberIds.includes(user.id)) {
              groupRoom.memberIds.push(user.id);
            }
          }
        }

        const effectiveXp = alreadyClaimed ? 0 : xpDelta;
        const effectiveCoins = alreadyClaimed ? 0 : coinsDelta;
        const rewardMeta = grantRewardsToUser(user, effectiveXp, effectiveCoins);

        return {
          user,
          alreadyClaimed,
          ...rewardMeta,
          xpGranted: effectiveXp,
          coinsGranted: effectiveCoins + rewardMeta.levelUpBonusCoins,
        };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        user: sanitizeUser(result.user),
        alreadyClaimed: result.alreadyClaimed,
        leveledUp: result.leveledUp,
        newLevel: result.newLevel,
        levelUpBonusCoins: result.levelUpBonusCoins,
        xpGranted: result.xpGranted,
        coinsGranted: result.coinsGranted,
        leaderboard: buildLeaderboard(state.users, result.user.id),
      });
    }

    if (action === 'buy_item') {
      const itemId = String(body.itemId ?? '');
      const equipNow = body.equipNow !== false;

      const { state, result } = await updatePlatformState((s) => {
        const user = s.users.find((u) => u.id === userId);
        const item = s.shopItems.find((i) => i.id === itemId);
        if (!user || !item) {
          return { error: 'Предмет или пользователь не найден.' };
        }
        if (user.inventory.includes(item.id)) {
          return { error: 'Этот предмет уже куплен в вашу коллекцию.' };
        }
        if (user.coins < item.price) {
          return {
            error: `Недостаточно монет: нужно ${item.price} 🪙, у вас ${user.coins} 🪙.`,
          };
        }

        user.coins -= item.price;
        user.inventory.push(item.id);

        if (equipNow) {
          const field = CATEGORY_TO_FIELD[item.category];
          user.customization[field] = item.id;
        }

        return { user, item };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        user: sanitizeUser(result.user),
        item: result.item,
        leaderboard: buildLeaderboard(state.users, result.user.id),
      });
    }

    if (action === 'equip_item') {
      const itemId = String(body.itemId ?? '');

      const { state, result } = await updatePlatformState((s) => {
        const user = s.users.find((u) => u.id === userId);
        const item = s.shopItems.find((i) => i.id === itemId);
        if (!user || !item) {
          return { error: 'Предмет не найден.' };
        }
        if (!user.inventory.includes(item.id) && item.price > 0) {
          return { error: 'Сначала приобретите этот предмет за монеты.' };
        }
        if (!user.inventory.includes(item.id)) {
          user.inventory.push(item.id);
        }

        const field = CATEGORY_TO_FIELD[item.category];
        user.customization[field] = item.id;
        return { user };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        user: sanitizeUser(result.user),
        leaderboard: buildLeaderboard(state.users, result.user.id),
      });
    }

    return NextResponse.json(
      { ok: false, error: 'Неизвестная операция.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('[API /api/gamification] Error:', err);
    return NextResponse.json(
      { ok: false, error: 'Ошибка сервера геймификации.' },
      { status: 500 }
    );
  }
}
