'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ExtendedCourse, HomeworkSubmission } from '@/lib/platform-types';
import { useApp } from './AppProvider';
import { ScrollReveal } from './ScrollReveal';

interface CoursePlayerClientProps {
  initialCourse: ExtendedCourse;
}

export function CoursePlayerClient({ initialCourse }: CoursePlayerClientProps) {
  const {
    user,
    courses,
    awardXp,
    setUserDirect,
    notifyReward,
    refreshPlatform,
  } = useApp();

  const course = useMemo(
    () => courses.find((c) => c.slug === initialCourse.slug) ?? initialCourse,
    [courses, initialCourse]
  );

  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [selectedCheckOption, setSelectedCheckOption] = useState<number | null>(
    null
  );

  // Homework state
  const [hwText, setHwText] = useState('');
  const [hwRepo, setHwRepo] = useState('');
  const [hwSending, setHwSending] = useState(false);
  const [mySubmissions, setMySubmissions] = useState<HomeworkSubmission[]>([]);

  const activeLesson = course.lessons[activeLessonIdx] ?? course.lessons[0];
  const isEnrolled = user.enrolledCourses.includes(course.slug);

  useEffect(() => {
    fetch(`/api/submissions?studentId=${encodeURIComponent(user.id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.submissions)) {
          setMySubmissions(
            d.submissions.filter((s: HomeworkSubmission) => s.targetSlug === course.slug)
          );
        }
      })
      .catch(() => {});
  }, [user.id, course.slug]);

  const completedInCourse = useMemo(() => {
    return course.lessons.filter((l) =>
      user.completedLessons.includes(`${course.slug}:${l.id}`)
    ).length;
  }, [course.lessons, course.slug, user.completedLessons]);

  const progressPct = course.lessons.length
    ? Math.round((completedInCourse / course.lessons.length) * 100)
    : 0;

  const isCurrentLessonDone = activeLesson
    ? user.completedLessons.includes(`${course.slug}:${activeLesson.id}`)
    : false;

  const handleEnrollNow = async () => {
    await awardXp(80, `Запись на курс «${course.title}»`, {
      coins: 30,
      enrollCourse: course.slug,
    });
  };

  const handleCompleteLesson = async () => {
    if (!activeLesson) return;
    if (selectedCheckOption !== activeLesson.checkCorrectIndex && !isCurrentLessonDone) {
      return;
    }

    await awardXp(
      activeLesson.xpReward,
      `Урок пройден: «${activeLesson.title}»`,
      {
        coins: activeLesson.coinsReward,
        lessonKey: `${course.slug}:${activeLesson.id}`,
        enrollCourse: course.slug,
      }
    );

    // Check if entire course lessons are now completed
    if (completedInCourse + 1 === course.lessons.length && !isCurrentLessonDone) {
      await awardXp(
        Math.round(course.xp * 0.25),
        `🏆 Все уроки курса «${course.title}» завершены!`,
        {
          coins: course.coinsReward,
          unlockAchievement: 'first-release',
        }
      );
    }
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hwText.trim().length < 8) return;
    setHwSending(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit',
          userId: user.id,
          targetType: 'course',
          targetSlug: course.slug,
          targetTitle: `${course.title} — ${course.homeworkTitle}`,
          content: hwText,
          repoUrl: hwRepo,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.user) setUserDirect(data.user);
        if (data.submission) {
          setMySubmissions((prev) => [data.submission, ...prev]);
        }
        setHwText('');
        setHwRepo('');
        notifyReward({
          xp: data.xpGranted ?? 60,
          coins: data.coinsGranted ?? 25,
          reason: 'Домашняя работа отправлена ментору на ревью!',
          leveledUp: data.leveledUp,
          newLevel: data.newLevel,
        });
        refreshPlatform();
      }
    } finally {
      setHwSending(false);
    }
  };

  return (
    <div style={{ padding: '36px 0 48px' }}>
      <div className="container">
        <ScrollReveal>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '18px',
            }}
          >
            <Link href="/courses" className="btn btn-secondary btn-sm">
              ← Ко всем курсам
            </Link>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link
                href={`/chat?room=${encodeURIComponent(course.groupId)}`}
                className="btn btn-secondary btn-sm"
              >
                💬 Чат группы курса
              </Link>
              {!isEnrolled && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleEnrollNow}
                >
                  Записаться (+80 XP • +30 🪙)
                </button>
              )}
            </div>
          </div>

          {/* COURSE HERO BANNER */}
          <div
            className="surface-card"
            style={{
              background: course.gradient,
              color: '#fff',
              padding: '28px 32px',
              marginBottom: '26px',
              border: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              <div style={{ maxWidth: '720px' }}>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    opacity: 0.92,
                    marginBottom: '8px',
                  }}
                >
                  {course.category} • Ментор: {course.mentorName} • ★{' '}
                  {course.rating.toFixed(1)}
                </div>
                <h1
                  style={{
                    fontSize: 'clamp(26px, 3vw, 38px)',
                    fontWeight: 800,
                    marginBottom: '10px',
                    lineHeight: 1.18,
                  }}
                >
                  {course.title}
                </h1>
                <p style={{ fontSize: '15px', opacity: 0.94 }}>
                  {course.shortDesc}
                </p>
              </div>

              <div
                style={{
                  background: 'rgba(11, 15, 26, 0.42)',
                  backdropFilter: 'blur(10px)',
                  padding: '16px 20px',
                  borderRadius: '16px',
                  minWidth: '220px',
                }}
              >
                <div style={{ fontSize: '12.5px', opacity: 0.9 }}>
                  Прогресс прохождения
                </div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 800,
                    margin: '4px 0 8px',
                  }}
                >
                  {progressPct}% ({completedInCourse}/{course.lessons.length})
                </div>
                <div
                  style={{
                    height: '8px',
                    borderRadius: '99px',
                    background: 'rgba(255,255,255,0.22)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${progressPct}%`,
                      background: '#34d399',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
                <div style={{ fontSize: '12px', marginTop: '8px', opacity: 0.95 }}>
                  Финальный бонус: +{course.xp} XP • +{course.coinsReward} 🪙
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* PLAYER GRID: LESSONS LIST + INTERACTIVE LESSON CONTENT */}
        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '320px minmax(0, 1fr)',
            gap: '24px',
            alignItems: 'start',
          }}
        >
          {/* SIDEBAR */}
          <aside className="surface-card" style={{ padding: '20px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px' }}>
              Уроки программы ({course.lessons.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {course.lessons.map((lesson, idx) => {
                const done = user.completedLessons.includes(
                  `${course.slug}:${lesson.id}`
                );
                const isCurrent = idx === activeLessonIdx;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      setActiveLessonIdx(idx);
                      setSelectedCheckOption(null);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '12px 14px',
                      borderRadius: '13px',
                      cursor: 'pointer',
                      background: isCurrent
                        ? 'rgba(99, 102, 241, 0.16)'
                        : 'var(--surface-card-inner)',
                      border: isCurrent
                        ? '1.5px solid var(--primary)'
                        : done
                          ? '1px solid rgba(16, 185, 129, 0.45)'
                          : '1px solid var(--border)',
                      color: 'var(--text-primary)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        marginBottom: '4px',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color: done ? 'var(--emerald)' : 'var(--text-secondary)',
                        }}
                      >
                        {done ? '✓ Пройдено' : `Урок ${idx + 1} • ${lesson.duration}`}
                      </span>
                      <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
                        +{lesson.xpReward} XP • +{lesson.coinsReward} 🪙
                      </span>
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700 }}>
                      {lesson.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* MAIN LESSON & HOMEWORK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {activeLesson && (
              <section className="surface-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '14px',
                  }}
                >
                  <span className="pill-badge pill-primary">
                    📘 Урок {activeLessonIdx + 1} • {activeLesson.duration}
                  </span>
                  <span className="coin-pill">
                    Награда: +{activeLesson.xpReward} XP и +{activeLesson.coinsReward}{' '}
                    🪙
                  </span>
                </div>

                <h2 className="h2-section" style={{ marginBottom: '14px' }}>
                  {activeLesson.title}
                </h2>

                <p
                  className="body-regular"
                  style={{ marginBottom: '18px', color: 'var(--text-primary)' }}
                >
                  {activeLesson.summary}
                </p>

                {activeLesson.codeSnippet && (
                  <pre
                    style={{
                      padding: '16px 18px',
                      borderRadius: '14px',
                      background: '#090d16',
                      color: '#e2e8f0',
                      border: '1px solid var(--border)',
                      overflowX: 'auto',
                      fontSize: '13.5px',
                      lineHeight: 1.55,
                      marginBottom: '22px',
                    }}
                  >
                    <code>{activeLesson.codeSnippet}</code>
                  </pre>
                )}

                {/* CHECKPOINT QUIZ */}
                <div
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                    marginBottom: '18px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 800,
                      color: 'var(--cyan)',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                    }}
                  >
                    ⚡ Контрольная проверка урока
                  </div>
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      marginBottom: '14px',
                    }}
                  >
                    {activeLesson.checkQuestion}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '9px',
                    }}
                  >
                    {activeLesson.checkOptions.map((opt, optIdx) => {
                      const isPicked = selectedCheckOption === optIdx;
                      const isRight = optIdx === activeLesson.checkCorrectIndex;
                      let border = '1.5px solid var(--border)';
                      if (isPicked && isRight) border = '1.5px solid var(--emerald)';
                      else if (isPicked && !isRight)
                        border = '1.5px solid var(--danger)';

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setSelectedCheckOption(optIdx)}
                          style={{
                            textAlign: 'left',
                            padding: '12px 15px',
                            borderRadius: '12px',
                            background: 'var(--surface)',
                            border,
                            color: 'var(--text-primary)',
                            fontSize: '14px',
                            fontWeight: isPicked ? 700 : 500,
                            cursor: 'pointer',
                          }}
                        >
                          {opt} {isPicked && isRight ? ' ✓' : ''}
                        </button>
                      );
                    })}
                  </div>

                  {selectedCheckOption !== null &&
                    selectedCheckOption !== activeLesson.checkCorrectIndex && (
                      <div
                        className="validation-msg invalid"
                        style={{ marginTop: '10px' }}
                      >
                        Попробуйте другой вариант ответа!
                      </div>
                    )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  {isCurrentLessonDone ? (
                    <div
                      style={{
                        padding: '11px 18px',
                        borderRadius: '12px',
                        background: 'rgba(16, 185, 129, 0.14)',
                        color: 'var(--emerald)',
                        fontWeight: 700,
                        fontSize: '14px',
                      }}
                    >
                      ✓ Урок засчитан (+{activeLesson.xpReward} XP • +
                      {activeLesson.coinsReward} 🪙 получено)
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={
                        selectedCheckOption !== activeLesson.checkCorrectIndex
                      }
                      onClick={handleCompleteLesson}
                      style={{
                        opacity:
                          selectedCheckOption === activeLesson.checkCorrectIndex
                            ? 1
                            : 0.6,
                      }}
                    >
                      Завершить урок и забрать +{activeLesson.xpReward} XP и +
                      {activeLesson.coinsReward} 🪙
                    </button>
                  )}

                  {activeLessonIdx < course.lessons.length - 1 && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setActiveLessonIdx((i) => i + 1);
                        setSelectedCheckOption(null);
                      }}
                    >
                      Следующий урок →
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* HOMEWORK SUBMISSION TO MENTOR */}
            <section className="surface-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '12px',
                }}
              >
                <span className="pill-badge pill-amber">
                  🎓 ПРАКТИКА НА ПРОВЕРКУ МЕНТОРУ
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                   Проверяет: <strong>{course.mentorName}</strong> (+360 XP и +145 🪙
                  после ревью)
                </span>
              </div>

              <h3 className="h3-card" style={{ marginBottom: '8px' }}>
                {course.homeworkTitle}
              </h3>
              <p
                style={{
                  fontSize: '14px',
                  color: 'var(--text-secondary)',
                  marginBottom: '18px',
                }}
              >
                {course.homeworkDescription}
              </p>

              <form
                onSubmit={handleSubmitHomework}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  marginBottom: mySubmissions.length > 0 ? '20px' : '0',
                }}
              >
                <input
                  type="url"
                  className="form-control"
                  value={hwRepo}
                  onChange={(e) => setHwRepo(e.target.value)}
                  placeholder="Ссылка на GitHub / Figma / Vercel (опционально)"
                />
                <textarea
                  className="form-control"
                  rows={3}
                  required
                  value={hwText}
                  onChange={(e) => setHwText(e.target.value)}
                  placeholder="Опишите выполненную практику, архитектурные решения или вставьте фрагмент кода..."
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={hwSending || hwText.trim().length < 8}
                >
                  {hwSending
                    ? 'Отправка...'
                    : 'Отправить работу ментору (+60 XP и +25 🪙 сразу)'}
                </button>
              </form>

              {mySubmissions.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 700,
                      marginBottom: '10px',
                    }}
                  >
                    Ваши отправленные решения по этому курсу:
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    {mySubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        style={{
                          padding: '13px 16px',
                          borderRadius: '13px',
                          background: 'var(--surface-card-inner)',
                          border:
                            sub.status === 'approved'
                              ? '1px solid rgba(16,185,129,0.5)'
                              : sub.status === 'revision'
                                ? '1px solid rgba(239,68,68,0.5)'
                                : '1px solid var(--border)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '8px',
                            marginBottom: '6px',
                          }}
                        >
                          <span style={{ fontWeight: 700, fontSize: '13.5px' }}>
                            {sub.status === 'approved'
                              ? '✓ Принято ментором'
                              : sub.status === 'revision'
                                ? '↻ На доработке'
                                : '⏳ Ожидает проверки ментора'}
                          </span>
                          <span
                            style={{
                              fontSize: '12.5px',
                              color: 'var(--amber)',
                              fontWeight: 700,
                            }}
                          >
                            Начислено: +{sub.xpAwarded} XP • +{sub.coinsAwarded} 🪙
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '13.5px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {sub.content}
                        </div>
                        {sub.mentorFeedback && (
                          <div
                            style={{
                              marginTop: '8px',
                              padding: '9px 12px',
                              borderRadius: '10px',
                              background: 'rgba(6, 182, 212, 0.1)',
                              fontSize: '13px',
                            }}
                          >
                            <strong>Фидбек ({sub.mentorName}):</strong>{' '}
                            {sub.mentorFeedback}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
