'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ACHIEVEMENTS, Course, TESTIMONIALS } from '@/lib/data';
import { useApp } from './AppProvider';
import { CourseCard } from './CourseCard';
import { ScrollReveal } from './ScrollReveal';
import { CustomizedName, RoleBadge, UserAvatar } from './UserAvatar';

interface HomeClientProps {
  popularCourses: Course[];
  totalCoursesCount: number;
}

export function HomeClient({ popularCourses }: HomeClientProps) {
  const {
    theme,
    user,
    xp,
    coins,
    level,
    nextLevelXp,
    levelProgressPercent,
    streakDays,
    completedDaily,
    shopItems,
    awardXp,
    openAuthModal,
  } = useApp();

  const [lessonStarted, setLessonStarted] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([
    'first-anim',
    'responsive-master',
    'streak-14',
  ]);
  const [slidePage, setSlidePage] = useState(0);
  const [promoClaimed, setPromoClaimed] = useState(false);

  const xpPercent = levelProgressPercent;
  const isDomQuizDone = completedDaily.includes('js-dom-mini');

  const totalSlides = 3;
  const visibleTestimonials = [
    TESTIMONIALS[slidePage % TESTIMONIALS.length],
    TESTIMONIALS[(slidePage + 1) % TESTIMONIALS.length],
    TESTIMONIALS[(slidePage + 2) % TESTIMONIALS.length],
  ];

  const handleStartAiLesson = () => {
    if (!lessonStarted) {
      setLessonStarted(true);
      awardXp(120, 'Урок от Lumina AI: 3D-анимация карточек');
    }
  };

  const handleDailyDomTask = () => {
    if (!isDomQuizDone) {
      awardXp(150, 'Ежедневное задание: Мини-тест по JS DOM', {
        dailyId: 'js-dom-mini',
      });
    }
  };

  const handleUnlockAchievement = (id: string, title: string, reward: number) => {
    if (unlockedAchievements.includes(id)) return;
    setUnlockedAchievements((prev) => [...prev, id]);
    awardXp(reward, `Открыто достижение «${title}»`);
  };

  return (
    <>
      {/* HERO SECTION WITH FLOATING ORBITS (ANIMATION #4) */}
      <section className="hero-section">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="hero-orbit-ring" aria-hidden="true" />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
            className="hero-layout"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.08fr 0.92fr',
              gap: '40px',
              alignItems: 'center',
            }}
          >
            {/* LEFT HERO CONTENT */}
            <ScrollReveal>
              <div style={{ marginBottom: '18px' }}>
                {theme === 'light' ? (
                  <span className="pill-badge pill-primary">
                    ☀ LIGHT MODE • ПЕРЕКЛЮЧЕНИЕ ТЕМЫ
                  </span>
                ) : (
                  <span className="pill-badge pill-cyan">
                    ✦ НОВЫЕ ПОТОКИ 2026 • ИИ-МЕНТОР
                  </span>
                )}
              </div>

              <h1 className="h1-display" style={{ marginBottom: '20px' }}>
                Освой IT-профессию через практику и геймификацию
              </h1>

              <p
                className="body-regular"
                style={{ maxWidth: '560px', marginBottom: '28px' }}
              >
                {theme === 'light'
                  ? 'Полная поддержка светлой и тёмной темы оформления с сохранением выбора пользователя в localStorage и синхронизацией прогресса с Neon DB.'
                  : 'Интерактивные курсы по веб-разработке, дизайну и искусственному интеллекту. Собирай XP, открывай уровни на карте навыков и получай обратную связь от практиков.'}
              </p>

              <div
                className="hero-cta-group"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '14px',
                  marginBottom: '38px',
                }}
              >
                <Link href="/courses" className="btn btn-primary">
                  Подобрать курс →
                </Link>
                <Link href="/trajectory" className="btn btn-secondary">
                  Траектории навыков
                </Link>
                <Link href="/chat" className="btn btn-secondary">
                  💬 Чаты и группы
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '34px',
                }}
              >
                <div>
                  <div style={{ fontSize: '28px', fontWeight: 800 }}>
                    18 400+
                  </div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    Активных студентов
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '28px', fontWeight: 800 }}>
                    42 курса
                  </div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    С реальными проектами
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '28px', fontWeight: 800 }}>94%</div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    Доходят до диплома
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* RIGHT INTERACTIVE STUDENT PANEL */}
            <ScrollReveal delayMs={120}>
              <div className="surface-card" style={{ padding: '24px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '18px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <UserAvatar
                      name={user.name}
                      customization={user.customization}
                      shopItems={shopItems}
                      size={38}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CustomizedName
                          name={user.name}
                          customization={user.customization}
                          shopItems={shopItems}
                          style={{ fontSize: '15px' }}
                        />
                        <RoleBadge role={user.role} />
                      </div>
                      <button
                        type="button"
                        onClick={openAuthModal}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--primary)',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Сменить роль (Студент / Ментор / Админ) →
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <Link href="/shop" className="coin-pill">
                      🪙 {coins}
                    </Link>
                    <span
                      className="pill-badge pill-amber"
                      style={{ textTransform: 'none', fontSize: '12.5px' }}
                    >
                      🔥 {streakDays} дн.
                    </span>
                  </div>
                </div>

                {/* XP LEVEL BOX */}
                <div
                  style={{
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                    borderRadius: '16px',
                    padding: '16px 18px',
                    marginBottom: '16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: 700 }}>
                      Уровень {level} • Frontend &amp; UI Explorer
                    </span>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: 'var(--emerald)',
                      }}
                    >
                      {xp.toLocaleString('ru-RU')} /{' '}
                      {nextLevelXp.toLocaleString('ru-RU')} XP
                    </span>
                  </div>

                  <div className="xp-track" style={{ marginBottom: '10px' }}>
                    <div
                      className="xp-fill"
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>

                  <div
                    style={{
                      fontSize: '12.5px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    До следующего ранга осталось{' '}
                    {Math.max(1, Math.ceil((nextLevelXp - xp) / 300))}{' '}
                    практических задания
                  </div>
                </div>

                {/* LUMINA AI ASSISTANT */}
                <div
                  style={{
                    background: 'var(--surface-card-inner)',
                    border: '1.5px solid rgba(99, 102, 241, 0.45)',
                    borderRadius: '16px',
                    padding: '18px',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ marginBottom: '10px' }}>
                    <span
                      className="pill-badge pill-primary"
                      style={{ textTransform: 'none', fontSize: '12px' }}
                    >
                      🤖 Lumina AI Помощник
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: '14px',
                      lineHeight: 1.55,
                      marginBottom: '14px',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {theme === 'light'
                      ? '«Светлая тема активирована! Комфортная контрастность WCAG AA соблюдена для всех текстов и кнопок.»'
                      : lessonStarted
                        ? '«Отлично! +120 XP зачислены в профиль. Теперь попробуй пройти мини-квиз на странице Траектории!»'
                        : '«Привет! Ты отлично справился с CSS Grid. Готов перейти к анимации карточек и получить +120 XP?»'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleStartAiLesson}
                    >
                      {lessonStarted ? '✓ Урок пройден (+120 XP)' : 'Начать урок'}
                    </button>
                    <Link
                      href="/trajectory#quiz"
                      className="btn btn-secondary btn-sm"
                    >
                      Пройти квиз
                    </Link>
                  </div>
                </div>

                {/* DAILY QUESTS */}
                <div>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      marginBottom: '10px',
                    }}
                  >
                    Ежедневные задания
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '13px',
                        background: 'rgba(16, 185, 129, 0.08)',
                        border: '1px solid rgba(16, 185, 129, 0.35)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: 'var(--emerald)',
                          marginBottom: '3px',
                        }}
                      >
                        ✓ Собрать Flexbox-шапку
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Выполнено • +80 XP
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleDailyDomTask}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: '13px',
                        cursor: isDomQuizDone ? 'default' : 'pointer',
                        background: isDomQuizDone
                          ? 'rgba(16, 185, 129, 0.08)'
                          : 'var(--surface-card-inner)',
                        border: isDomQuizDone
                          ? '1px solid rgba(16, 185, 129, 0.35)'
                          : '1px solid var(--border)',
                        transition: 'border-color 0.2s ease, transform 0.2s ease',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: isDomQuizDone
                            ? 'var(--emerald)'
                            : 'var(--amber)',
                          marginBottom: '3px',
                        }}
                      >
                        {isDomQuizDone
                          ? '✓ Мини-тест по JS DOM'
                          : '◎ Мини-тест по JS DOM'}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {isDomQuizDone
                          ? 'Выполнено • +150 XP'
                          : 'Кликни: 3 мин • +150 XP'}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* POPULAR COURSES SECTION */}
      <section style={{ padding: '36px 0 64px' }}>
        <div className="container">
          <ScrollReveal>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '28px',
              }}
            >
              <div>
                <h2 className="h2-section" style={{ marginBottom: '8px' }}>
                  Популярные направления
                </h2>
                <p className="body-regular">
                  Программы, созданные совместно с ведущими инженерами и
                  дизайнерами.
                </p>
              </div>
              <Link href="/courses" className="btn btn-secondary btn-sm">
                Все курсы (42) →
              </Link>
            </div>
          </ScrollReveal>

          <div className="courses-grid">
            {popularCourses.map((course, idx) => (
              <ScrollReveal key={course.id} delayMs={idx * 90}>
                <CourseCard course={course} variant="home" />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* AUTHORIAL FEATURE: GAMIFICATION */}
      <section style={{ padding: '16px 0 64px' }}>
        <div className="container">
          <ScrollReveal>
            <div className="surface-card" style={{ padding: '36px' }}>
              <div
                className="gamification-layout"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.05fr 0.95fr',
                  gap: '36px',
                  alignItems: 'center',
                }}
              >
                <div>
                  <span
                    className="pill-badge pill-amber"
                    style={{ marginBottom: '16px' }}
                  >
                    ★ АВТОРСКАЯ ФИШКА • ГЕЙМИФИКАЦИЯ
                  </span>
                  <h2 className="h2-section" style={{ marginBottom: '16px' }}>
                    Обучение, которое увлекает как любимая игра
                  </h2>
                  <p
                    className="body-regular"
                    style={{ marginBottom: '26px', maxWidth: '500px' }}
                  >
                    За каждый урок, мини-тест и код-ревью вы получаете баллы XP,
                    открываете редкие достижения и продвигаетесь по
                    интерактивной карте навыков.
                  </p>
                  <Link href="/trajectory" className="btn btn-primary">
                    Исследовать карту →
                  </Link>
                </div>

                <div
                  className="achievements-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '16px',
                  }}
                >
                  {ACHIEVEMENTS.map((ach) => {
                    const isUnlocked = unlockedAchievements.includes(ach.id);
                    const badgeClass =
                      ach.color === 'cyan'
                        ? 'pill-cyan'
                        : ach.color === 'amber'
                          ? 'pill-amber'
                          : ach.color === 'emerald'
                            ? 'pill-emerald'
                            : 'pill-primary';

                    return (
                      <button
                        key={ach.id}
                        type="button"
                        onClick={() =>
                          handleUnlockAchievement(ach.id, ach.title, ach.xp)
                        }
                        style={{
                          textAlign: 'left',
                          background: 'var(--surface-card-inner)',
                          border: isUnlocked
                            ? '1px solid var(--border-strong)'
                            : '1px dashed var(--border)',
                          borderRadius: '16px',
                          padding: '18px',
                          cursor: isUnlocked ? 'default' : 'pointer',
                          transition: 'transform 0.2s ease, border-color 0.2s ease',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '15.5px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginBottom: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '7px',
                          }}
                        >
                          <span>{ach.icon}</span>
                          <span>{ach.title}</span>
                        </div>
                        <div
                          style={{
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            marginBottom: '14px',
                          }}
                        >
                          {ach.desc}
                        </div>
                        <span
                          className={`pill-badge ${badgeClass}`}
                          style={{ textTransform: 'none' }}
                        >
                          +{ach.xp} XP {isUnlocked ? '✓' : '• Открыть'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* GRADUATE STORIES INTERACTIVE SLIDER */}
      <section style={{ padding: '12px 0 64px' }}>
        <div className="container">
          <ScrollReveal>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '26px',
                flexWrap: 'wrap',
              }}
            >
              <h2 className="h2-section">Истории выпускников</h2>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setSlidePage(
                      (prev) => (prev - 1 + totalSlides) % totalSlides
                    )
                  }
                  aria-label="Предыдущий слайд отзывов"
                >
                  ←
                </button>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {slidePage + 1} / {totalSlides}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSlidePage((prev) => (prev + 1) % totalSlides)}
                  aria-label="Следующий слайд отзывов"
                >
                  →
                </button>
              </div>
            </div>

            <div className="courses-grid">
              {visibleTestimonials.map((item) => (
                <article
                  key={`${slidePage}-${item.id}`}
                  className="surface-card"
                  style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '22px',
                  }}
                >
                  <p
                    style={{
                      fontSize: '14.5px',
                      lineHeight: 1.65,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {item.quote}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: item.avatarGradient,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '15px',
                        flexShrink: 0,
                      }}
                    >
                      {item.initial}
                    </div>
                    <div>
                      <div style={{ fontSize: '14.5px', fontWeight: 700 }}>
                        {item.author}
                      </div>
                      <div
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {item.role}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* BOTTOM GRADIENT CTA BANNER */}
      <section style={{ padding: '0 0 20px' }}>
        <div className="container">
          <ScrollReveal>
            <div
              className="cta-banner-inner"
              style={{
                background:
                  'linear-gradient(120deg, #4F46E5 0%, #6366F1 48%, #8B5CF6 100%)',
                borderRadius: '24px',
                padding: '36px 40px',
                color: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '24px',
                boxShadow: '0 20px 50px -12px rgba(99, 102, 241, 0.5)',
              }}
            >
              <div>
                <h2
                  style={{
                    fontSize: 'clamp(22px, 2.4vw, 30px)',
                    fontWeight: 800,
                    marginBottom: '8px',
                  }}
                >
                  Готов начать свой путь в IT уже сегодня?
                </h2>
                <p style={{ fontSize: '15px', opacity: 0.92 }}>
                  Пройди бесплатный вводный урок и получи +200 XP на стартовый
                  профиль.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-white"
                onClick={() => {
                  if (!promoClaimed) {
                    setPromoClaimed(true);
                    awardXp(200, 'Стартовый бонус за бесплатный вводный урок!');
                  }
                }}
              >
                {promoClaimed
                  ? '✓ +200 XP начислено в профиль!'
                  : 'Попробовать бесплатно'}
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
