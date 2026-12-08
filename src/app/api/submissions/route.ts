import { NextResponse } from 'next/server';
import {
  getPlatformState,
  grantRewardsToUser,
  updatePlatformState,
} from '@/lib/platform-store';
import { HomeworkSubmission, sanitizeUser } from '@/lib/platform-types';

export async function GET(request: Request) {
  const state = await getPlatformState();
  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get('studentId');

  const items = studentId
    ? state.submissions.filter((s) => s.studentId === studentId)
    : state.submissions;

  return NextResponse.json({
    ok: true,
    submissions: [...items].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? '');

    if (action === 'submit') {
      const userId = String(body.userId ?? '');
      const targetType =
        body.targetType === 'trajectory' ? 'trajectory' : 'course';
      const targetSlug = String(body.targetSlug ?? '').trim();
      const targetTitle = String(body.targetTitle ?? '').trim();
      const content = String(body.content ?? '').trim();
      const repoUrl = body.repoUrl ? String(body.repoUrl).trim() : undefined;

      if (!userId || !targetTitle || content.length < 8) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Опишите решение (минимум 8 символов) перед отправкой.',
          },
          { status: 400 }
        );
      }

      const { result } = await updatePlatformState((s) => {
        const student = s.users.find((u) => u.id === userId);
        if (!student) return { error: 'Пользователь не найден.' };

        const sub: HomeworkSubmission = {
          id: `sub-${Date.now()}`,
          studentId: student.id,
          studentName: student.name,
          targetType,
          targetSlug,
          targetTitle,
          content,
          repoUrl,
          status: 'pending',
          xpAwarded: 60,
          coinsAwarded: 25,
          createdAt: new Date().toISOString(),
        };

        s.submissions.unshift(sub);
        const reward = grantRewardsToUser(student, 60, 25);
        return { submission: sub, student, reward };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        submission: result.submission,
        user: sanitizeUser(result.student),
        xpGranted: 60,
        coinsGranted: 25 + result.reward.levelUpBonusCoins,
        leveledUp: result.reward.leveledUp,
        newLevel: result.reward.newLevel,
      });
    }

    if (action === 'review') {
      const reviewerId = String(body.reviewerId ?? '');
      const submissionId = String(body.submissionId ?? '');
      const status =
        body.status === 'revision' ? 'revision' : ('approved' as const);
      const feedback = String(
        body.feedback ?? 'Отличная работа! Практика зачтена.'
      ).trim();
      const xpBonus = Math.max(0, Number(body.xpBonus ?? 300));
      const coinsBonus = Math.max(0, Number(body.coinsBonus ?? 120));

      const { state, result } = await updatePlatformState((s) => {
        const reviewer = s.users.find((u) => u.id === reviewerId);
        if (
          !reviewer ||
          (reviewer.role !== 'mentor' && reviewer.role !== 'admin')
        ) {
          return {
            error: 'Только Ментор или Администратор может проверять задания.',
          };
        }

        const sub = s.submissions.find((item) => item.id === submissionId);
        if (!sub) return { error: 'Работа не найдена.' };

        const wasAlreadyApproved = sub.status === 'approved';
        sub.status = status;
        sub.mentorId = reviewer.id;
        sub.mentorName = reviewer.name;
        sub.mentorFeedback = feedback;
        sub.reviewedAt = new Date().toISOString();

        const student = s.users.find((u) => u.id === sub.studentId);
        if (student && status === 'approved' && !wasAlreadyApproved) {
          sub.xpAwarded += xpBonus;
          sub.coinsAwarded += coinsBonus;
          grantRewardsToUser(student, xpBonus, coinsBonus);
        }

        // Also reward mentor for reviewing!
        grantRewardsToUser(reviewer, 50, 20);

        return { submission: sub, reviewer };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        submission: result.submission,
        reviewer: sanitizeUser(result.reviewer),
        submissions: state.submissions,
      });
    }

    return NextResponse.json(
      { ok: false, error: 'Неизвестное действие.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('[API /api/submissions] Error:', err);
    return NextResponse.json(
      { ok: false, error: 'Ошибка обработки домашнего задания.' },
      { status: 500 }
    );
  }
}
