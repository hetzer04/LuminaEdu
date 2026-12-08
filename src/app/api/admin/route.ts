import { NextResponse } from 'next/server';
import {
  getPlatformState,
  grantRewardsToUser,
  updatePlatformState,
} from '@/lib/platform-store';
import {
  ExtendedCourse,
  ItemRarity,
  sanitizeUser,
  ShopCategory,
  ShopItem,
  TrajectoryTrack,
  UserRole,
} from '@/lib/platform-types';

export async function GET(request: Request) {
  const state = await getPlatformState();
  const { searchParams } = new URL(request.url);
  const actorId = searchParams.get('actorId') || '';
  const actor = state.users.find((u) => u.id === actorId);

  if (!actor || (actor.role !== 'admin' && actor.role !== 'mentor')) {
    return NextResponse.json(
      { ok: false, error: 'Доступ разрешён только Менторам и Администраторам.' },
      { status: 403 }
    );
  }

  return NextResponse.json({
    ok: true,
    users: state.users.map(sanitizeUser),
    courses: state.courses,
    trajectories: state.trajectories,
    shopItems: state.shopItems,
    submissions: state.submissions,
    chatRooms: state.chatRooms,
    stats: {
      totalUsers: state.users.length,
      studentsCount: state.users.filter((u) => u.role === 'student').length,
      mentorsCount: state.users.filter((u) => u.role === 'mentor').length,
      adminsCount: state.users.filter((u) => u.role === 'admin').length,
      coursesCount: state.courses.length,
      trajectoriesCount: state.trajectories.length,
      pendingSubmissions: state.submissions.filter(
        (s) => s.status === 'pending'
      ).length,
      messagesCount: state.chatMessages.length,
      totalCoinsCirculation: state.users.reduce((acc, u) => acc + u.coins, 0),
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? '');
    const actorId = String(body.actorId ?? '');

    if (action === 'change_user_role') {
      const targetUserId = String(body.targetUserId ?? '');
      const newRole = String(body.newRole ?? 'student') as UserRole;
      if (!['student', 'mentor', 'admin'].includes(newRole)) {
        return NextResponse.json(
          { ok: false, error: 'Некорректная роль.' },
          { status: 400 }
        );
      }

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || actor.role !== 'admin') {
          return { error: 'Только Администратор может изменять роли пользователей.' };
        }
        const target = s.users.find((u) => u.id === targetUserId);
        if (!target) return { error: 'Пользователь не найден.' };
        target.role = newRole;
        return { target };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        users: state.users.map(sanitizeUser),
      });
    }

    if (action === 'grant_user_bonus') {
      const targetUserId = String(body.targetUserId ?? '');
      const xpDelta = Number(body.xpDelta ?? 0);
      const coinsDelta = Number(body.coinsDelta ?? 0);

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || (actor.role !== 'admin' && actor.role !== 'mentor')) {
          return { error: 'Недостаточно прав для начисления бонусов.' };
        }
        const target = s.users.find((u) => u.id === targetUserId);
        if (!target) return { error: 'Пользователь не найден.' };
        grantRewardsToUser(target, xpDelta, coinsDelta);
        return { target };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        users: state.users.map(sanitizeUser),
      });
    }

    if (action === 'create_course') {
      const title = String(body.title ?? '').trim();
      const categorySlug = (body.categorySlug ?? 'dev') as
        | 'dev'
        | 'design'
        | 'ai'
        | 'security';
      const shortDesc = String(body.shortDesc ?? '').trim();
      const duration = String(body.duration ?? '3 мес').trim();
      const level = String(body.level ?? 'С нуля').trim();
      const xp = Math.max(200, Number(body.xp ?? 2200));
      const coinsReward = Math.max(50, Number(body.coinsReward ?? 500));
      const price = Math.max(0, Number(body.price ?? 45000));
      const tagsRaw = String(body.tags ?? 'Next.js, TypeScript, CSS Motion');
      const syllabusRaw = String(
        body.syllabus ??
          'Модуль 1: Основы и архитектура\nМодуль 2: Интерактивная практика\nМодуль 3: Итоговый проект'
      );

      if (title.length < 3 || shortDesc.length < 8) {
        return NextResponse.json(
          { ok: false, error: 'Заполните название и описание курса.' },
          { status: 400 }
        );
      }

      const catNames: Record<string, { label: string; gradient: string; banner: string }> = {
        dev: {
          label: 'Разработка',
          gradient: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 50%, #06B6D4 100%)',
          banner: '</> Dev Pro',
        },
        design: {
          label: 'Дизайн',
          gradient: 'linear-gradient(135deg, #7C3AED 0%, #DB2777 55%, #F43F5E 100%)',
          banner: '✦ UI Design',
        },
        ai: {
          label: 'Data & AI',
          gradient: 'linear-gradient(135deg, #0891B2 0%, #0D9488 55%, #10B981 100%)',
          banner: '⚡ AI Lab',
        },
        security: {
          label: 'Кибербезопасность',
          gradient: 'linear-gradient(135deg, #059669 0%, #0D9488 55%, #134E4A 100%)',
          banner: '🛡 SecOps',
        },
      };

      const meta = catNames[categorySlug] ?? catNames.dev;

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || (actor.role !== 'admin' && actor.role !== 'mentor')) {
          return { error: 'Создавать курсы могут только Менторы и Администраторы.' };
        }

        const slug = `course-${Date.now().toString(36)}`;
        const syllabus = syllabusRaw
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        const tags = tagsRaw
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

        const nextId =
          s.courses.reduce((max, c) => Math.max(max, c.id), 0) + 1;

        const newCourse: ExtendedCourse = {
          id: nextId,
          slug,
          category: meta.label,
          categoryBadge: meta.label,
          categorySlug,
          rating: 5.0,
          bannerCode: String(body.bannerCode || meta.banner),
          homeBannerCode: String(body.bannerCode || meta.banner),
          gradient: meta.gradient,
          lightColor: '#6366F1',
          title,
          shortDesc,
          catalogDesc: shortDesc,
          duration,
          level,
          xp,
          coinsReward,
          price,
          popular: true,
          tags: tags.length ? tags : ['LuminaEdu', 'Практика'],
          syllabus: syllabus.length ? syllabus : ['Модуль 1: Введение и практика'],
          mentorId: actor.id,
          mentorName: actor.name,
          groupId: 'group-fe-26',
          homeworkTitle: `Итоговая практика по курсу «${title}»`,
          homeworkDescription:
            'Пришлите ссылку на выполненный проект или описание ключевых решений на ревью ментору.',
          lessons: (syllabus.length ? syllabus : ['Вводный урок']).map(
            (mod, idx) => ({
              id: `${slug}-l${idx + 1}`,
              title: mod,
              duration: '20 мин',
              xpReward: 140,
              coinsReward: 50,
              summary: `Авторский интерактивный урок от ${actor.name} по теме «${mod}».`,
              codeSnippet: `// ${title} — ${mod}\nconsole.log('LuminaEdu practice ready!');`,
              checkQuestion: `Готовы применить знания модуля «${mod}» на практике?`,
              checkOptions: [
                'Да, архитектурный принцип понятен и проверен на практике!',
                'Пропустить практику без чтения',
              ],
              checkCorrectIndex: 0,
            })
          ),
        };

        s.courses.unshift(newCourse);
        return { course: newCourse };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        course: result.course,
        courses: state.courses,
      });
    }

    if (action === 'delete_course') {
      const slug = String(body.slug ?? '');
      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || actor.role !== 'admin') {
          return { error: 'Удалять курсы может только Администратор.' };
        }
        s.courses = s.courses.filter((c) => c.slug !== slug);
        return { ok: true };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({ ok: true, courses: state.courses });
    }

    if (action === 'add_lesson') {
      const courseSlug = String(body.courseSlug ?? '');
      const lessonTitle = String(body.title ?? '').trim();
      const summary = String(body.summary ?? '').trim();
      const codeSnippet = body.codeSnippet
        ? String(body.codeSnippet).trim()
        : undefined;
      const xpReward = Math.max(50, Number(body.xpReward ?? 150));
      const coinsReward = Math.max(20, Number(body.coinsReward ?? 55));

      if (!courseSlug || lessonTitle.length < 3) {
        return NextResponse.json(
          { ok: false, error: 'Укажите курс и название нового урока.' },
          { status: 400 }
        );
      }

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || (actor.role !== 'admin' && actor.role !== 'mentor')) {
          return { error: 'Добавлять уроки могут Менторы и Администраторы.' };
        }
        const course = s.courses.find((c) => c.slug === courseSlug);
        if (!course) return { error: 'Курс не найден.' };

        const lessonId = `${course.slug}-l${course.lessons.length + 1}-${Date.now()
          .toString(36)
          .slice(-3)}`;
        course.lessons.push({
          id: lessonId,
          title: lessonTitle,
          duration: '24 мин',
          xpReward,
          coinsReward,
          summary:
            summary ||
            `Практический урок по теме «${lessonTitle}» от ментора ${actor.name}.`,
          codeSnippet,
          checkQuestion: `Вы изучили материалы урока «${lessonTitle}»?`,
          checkOptions: [
            'Да, конспект и пример кода разобраны!',
            'Ещё в процессе чтения',
          ],
          checkCorrectIndex: 0,
        });
        course.syllabus.push(lessonTitle);
        return { course };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        courses: state.courses,
      });
    }

    if (action === 'create_trajectory') {
      const title = String(body.title ?? '').trim();
      const subtitle = String(body.subtitle ?? '').trim();
      const category = String(body.category ?? 'Fullstack').trim();
      const modulesRaw = String(body.modules ?? '').trim();

      if (title.length < 3 || !modulesRaw) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Укажите название траектории и список модулей (по одному в строке).',
          },
          { status: 400 }
        );
      }

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || (actor.role !== 'admin' && actor.role !== 'mentor')) {
          return { error: 'Создавать траектории могут только Менторы и Админы.' };
        }

        const lines = modulesRaw
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        const slug = `track-${Date.now().toString(36)}`;
        const modules = lines.map((line, i) => ({
          id: i + 1,
          stepNumber: String(i + 1).padStart(2, '0'),
          title: line,
          xp: 450 + i * 100,
          coins: 140 + i * 30,
          status: (i === 0 ? 'in_progress' : i === 1 ? 'next' : 'locked') as
            | 'in_progress'
            | 'next'
            | 'locked',
          progress: i === 0 ? 25 : 0,
          statusLabel:
            i === 0
              ? 'Доступно к старту'
              : i === 1
                ? 'Следующий этап'
                : 'Заблокировано 🔒',
          row: (i % 2 === 0 ? 'top' : 'bottom') as 'top' | 'bottom',
          description: `Практический этап «${line}» карьерной траектории «${title}».`,
          lessons: [
            `Архитектура и ключевые концепции: ${line}`,
            `Практическая реализация и оптимизация`,
            `Код-ревью и тестирование модуля`,
          ],
          practiceTask: `Выполнить практический мини-проект по модулю «${line}»`,
        }));

        const totalXp = modules.reduce((sum, m) => sum + m.xp, 0);
        const totalCoins = modules.reduce((sum, m) => sum + m.coins, 0);

        const track: TrajectoryTrack = {
          slug,
          title,
          subtitle:
            subtitle ||
            `Авторская карьерная траектория (${category}) с пошаговой картой навыков.`,
          badge: `🚀 ${category} • ${modules.length} мод.`,
          gradient: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)',
          category,
          totalXp,
          totalCoins,
          mentorName: actor.name,
          modules,
          quiz: [
            {
              id: Date.now(),
              question: `Какой подход обеспечивает лучший результат при прохождении траектории «${title}»?`,
              options: [
                {
                  key: 'A',
                  text: 'Последовательная практика по каждому модулю и сдача проектов ментору',
                },
                { key: 'B', text: 'Пропуск всех практических заданий' },
              ],
              correctKey: 'A',
              explanation:
                'Верно! Регулярная практика и обратная связь дают максимальный рост навыков.',
              xpReward: 150,
              coinsReward: 45,
            },
          ],
        };

        s.trajectories.push(track);
        return { track };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        trajectories: state.trajectories,
      });
    }

    if (action === 'create_shop_item') {
      const name = String(body.name ?? '').trim();
      const description = String(body.description ?? '').trim();
      const category = (body.category ?? 'title') as ShopCategory;
      const rarity = (body.rarity ?? 'epic') as ItemRarity;
      const price = Math.max(0, Number(body.price ?? 250));
      const previewValue = String(body.previewValue ?? '✦ Мастер Lumina').trim();

      if (name.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Укажите название предмета кастомизации.' },
          { status: 400 }
        );
      }

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === actorId);
        if (!actor || actor.role !== 'admin') {
          return { error: 'Добавлять товары в магазин может только Администратор.' };
        }
        const item: ShopItem = {
          id: `${category}-${Date.now().toString(36)}`,
          category,
          name,
          description: description || `Эксклюзивный предмет коллекции LuminaEdu.`,
          price,
          rarity,
          previewValue,
        };
        s.shopItems.push(item);
        return { item };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        shopItems: state.shopItems,
      });
    }

    return NextResponse.json(
      { ok: false, error: 'Неизвестное административное действие.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('[API /api/admin] Error:', err);
    return NextResponse.json(
      { ok: false, error: 'Ошибка сервера управления.' },
      { status: 500 }
    );
  }
}
