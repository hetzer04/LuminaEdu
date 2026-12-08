'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { HomeworkSubmission } from '@/lib/platform-types';
import { useApp } from '@/components/AppProvider';
import { ScrollReveal } from '@/components/ScrollReveal';
import { RoleBadge } from '@/components/UserAvatar';

export default function MentorPanelPage() {
  const {
    user,
    courses,
    switchDemoRole,
    refreshPlatform,
    notifyReward,
  } = useApp();

  const [tab, setTab] = useState<'reviews' | 'lessons' | 'trajectories'>(
    'reviews'
  );
  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const [filterPending, setFilterPending] = useState(false);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [bonusXpMap, setBonusXpMap] = useState<Record<string, number>>({});
  const [bonusCoinsMap, setBonusCoinsMap] = useState<Record<string, number>>(
    {}
  );
  const [busySubId, setBusySubId] = useState<string | null>(null);

  // Add lesson form
  const [targetCourseSlug, setTargetCourseSlug] = useState(
    courses[0]?.slug ?? 'frontend-web-animation'
  );
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonCode, setLessonCode] = useState('');
  const [lessonXp, setLessonXp] = useState(160);
  const [lessonCoins, setLessonCoins] = useState(60);
  const [lessonSavedMsg, setLessonSavedMsg] = useState('');

  // Create trajectory form
  const [trackTitle, setTrackTitle] = useState('');
  const [trackCategory, setTrackCategory] = useState('Fullstack & Cloud');
  const [trackSubtitle, setTrackSubtitle] = useState('');
  const [trackModules, setTrackModules] = useState(
    'Архитектура TypeScript & Next.js\nСерверные API и PostgreSQL\nРеалтайм-чаты и WebSockets\nДеплой и масштабирование'
  );
  const [trackSavedMsg, setTrackSavedMsg] = useState('');

  const hasAccess = user.role === 'mentor' || user.role === 'admin';

  const loadSubmissions = useCallback(async () => {
    try {
      const res = await fetch('/api/submissions', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.submissions)) {
        setSubmissions(data.submissions);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  if (!hasAccess) {
    return (
      <div className="container" style={{ padding: '64px 0' }}>
        <div
          className="surface-card"
          style={{ maxWidth: '620px', margin: '0 auto', textAlign: 'center' }}
        >
          <span className="pill-badge pill-cyan" style={{ marginBottom: '12px' }}>
            🎓 ДОСТУП ДЛЯ МЕНТОРОВ И АДМИНИСТРАТОРОВ
          </span>
          <h1 className="h2-section" style={{ marginBottom: '12px' }}>
            Рабочий кабинет Ментора
          </h1>
          <p className="body-regular" style={{ marginBottom: '22px' }}>
            Сейчас вы авторизованы как <strong>{user.name}</strong> (роль:{' '}
            <strong>Студент</strong>). Переключитесь на демо-аккаунт Ментора в
            один клик, чтобы проверять домашки студентов, начислять XP и монеты,
            добавлять уроки и создавать траектории!
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => switchDemoRole('mentor-timur')}
            >
              🎓 Войти как Ментор (Тимур Ахметов)
            </button>
            <Link href="/dashboard" className="btn btn-secondary">
              В личный кабинет
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleReview = async (
    sub: HomeworkSubmission,
    status: 'approved' | 'revision'
  ) => {
    setBusySubId(sub.id);
    try {
      const feedback =
        feedbackMap[sub.id]?.trim() ||
        (status === 'approved'
          ? 'Отличное практическое решение! Код чистый, требования полностью выполнены.'
          : 'Хорошее начало, но пожалуйста, доработайте адаптивность и проверьте граничные случаи.');
      const xpBonus = bonusXpMap[sub.id] ?? 300;
      const coinsBonus = bonusCoinsMap[sub.id] ?? 120;

      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'review',
          reviewerId: user.id,
          submissionId: sub.id,
          status,
          feedback,
          xpBonus,
          coinsBonus,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (Array.isArray(data.submissions)) setSubmissions(data.submissions);
        else await loadSubmissions();
        await refreshPlatform();
        notifyReward({
          xp: 50,
          coins: 20,
          reason:
            status === 'approved'
              ? `Работа принята! Студенту начислено +${xpBonus} XP и +${coinsBonus} 🪙`
              : 'Отправлен развёрнутый фидбек студенту',
        });
      }
    } finally {
      setBusySubId(null);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setLessonSavedMsg('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_lesson',
        actorId: user.id,
        courseSlug: targetCourseSlug,
        title: lessonTitle,
        summary: lessonSummary,
        codeSnippet: lessonCode,
        xpReward: lessonXp,
        coinsReward: lessonCoins,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      setLessonTitle('');
      setLessonSummary('');
      setLessonCode('');
      setLessonSavedMsg('✓ Новый интерактивный урок успешно добавлен в курс!');
      await refreshPlatform();
    }
  };

  const handleCreateTrajectory = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackSavedMsg('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_trajectory',
        actorId: user.id,
        title: trackTitle,
        category: trackCategory,
        subtitle: trackSubtitle,
        modules: trackModules,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      setTrackTitle('');
      setTrackSubtitle('');
      setTrackSavedMsg(
        '✓ Новая карьерная траектория опубликована! Она уже доступна в разделе «Траектории».'
      );
      await refreshPlatform();
    }
  };

  const displayedSubmissions = filterPending
    ? submissions.filter((s) => s.status === 'pending')
    : submissions;

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;

  return (
    <div style={{ padding: '44px 0 48px' }}>
      <div className="container">
        <ScrollReveal>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <RoleBadge role={user.role} />
              <span className="pill-badge pill-cyan">
                РАБОЧИЙ КАБИНЕТ НАСТАВНИКА
              </span>
            </div>

            <Link href="/chat" className="btn btn-secondary btn-sm">
              💬 Перейти в групповые чаты потоков →
            </Link>
          </div>

          <h1 className="h1-display" style={{ marginBottom: '10px' }}>
            Панель Ментора: {user.name}
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '760px', marginBottom: '26px' }}
          >
            Проверяйте практические проекты студентов с начислением XP и монет
            🪙, дополняйте курсы новыми интерактивными уроками и проектируйте
            карьерные траектории.
          </p>
        </ScrollReveal>

        {/* TABS */}
        <div
          className="surface-card"
          style={{
            padding: '14px 18px',
            borderRadius: '16px',
            marginBottom: '26px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={
              tab === 'reviews'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
          >
            📝 Код-ревью домашних работ ({pendingCount} ожидают)
          </button>
          <button
            type="button"
            onClick={() => setTab('lessons')}
            className={
              tab === 'lessons'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
          >
            📘 Добавить урок в курс
          </button>
          <button
            type="button"
            onClick={() => setTab('trajectories')}
            className={
              tab === 'trajectories'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
          >
            🗺 Конструктор траекторий
          </button>
        </div>

        {/* TAB 1: HOMEWORK REVIEWS */}
        {tab === 'reviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <h2 className="h3-card">
                Работы студентов ({displayedSubmissions.length})
              </h2>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={filterPending}
                  onChange={(e) => setFilterPending(e.target.checked)}
                />
                Показать только ожидающие проверки ({pendingCount})
              </label>
            </div>

            {displayedSubmissions.map((sub) => (
              <section key={sub.id} className="surface-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                        marginBottom: '4px',
                      }}
                    >
                      Студент: <strong>{sub.studentName}</strong> •{' '}
                      {new Date(sub.createdAt).toLocaleString('ru-RU')}
                    </div>
                    <h3 className="h3-card">{sub.targetTitle}</h3>
                  </div>

                  <span
                    className={`pill-badge ${
                      sub.status === 'approved'
                        ? 'pill-emerald'
                        : sub.status === 'revision'
                          ? 'pill-amber'
                          : 'pill-primary'
                    }`}
                    style={{ textTransform: 'none' }}
                  >
                    {sub.status === 'approved'
                      ? `✓ Принято (+${sub.xpAwarded} XP • +${sub.coinsAwarded} 🪙)`
                      : sub.status === 'revision'
                        ? '↻ Отправлено на доработку'
                        : '⏳ Ожидает вашего ревью'}
                  </span>
                </div>

                <p
                  style={{
                    padding: '14px 16px',
                    borderRadius: '13px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                    fontSize: '14.5px',
                    marginBottom: '12px',
                  }}
                >
                  {sub.content}
                </p>

                {sub.repoUrl && (
                  <div style={{ marginBottom: '14px', fontSize: '13.5px' }}>
                    🔗 Ссылка на проект:{' '}
                    <a
                      href={sub.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: 'var(--cyan)',
                        textDecoration: 'underline',
                        fontWeight: 600,
                      }}
                    >
                      {sub.repoUrl}
                    </a>
                  </div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 130px 130px',
                    gap: '10px',
                    marginBottom: '12px',
                  }}
                  className="contacts-layout"
                >
                  <input
                    type="text"
                    className="form-control"
                    value={feedbackMap[sub.id] ?? sub.mentorFeedback ?? ''}
                    onChange={(e) =>
                      setFeedbackMap((prev) => ({
                        ...prev,
                        [sub.id]: e.target.value,
                      }))
                    }
                    placeholder="Напишите развёрнутый комментарий код-ревью для студента..."
                  />
                  <div>
                    <input
                      type="number"
                      className="form-control"
                      value={bonusXpMap[sub.id] ?? 300}
                      min={50}
                      max={1500}
                      onChange={(e) =>
                        setBonusXpMap((prev) => ({
                          ...prev,
                          [sub.id]: Number(e.target.value),
                        }))
                      }
                      title="Награда XP студенту"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      className="form-control"
                      value={bonusCoinsMap[sub.id] ?? 120}
                      min={20}
                      max={1000}
                      onChange={(e) =>
                        setBonusCoinsMap((prev) => ({
                          ...prev,
                          [sub.id]: Number(e.target.value),
                        }))
                      }
                      title="Награда Монет 🪙 студенту"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={busySubId === sub.id}
                    onClick={() => handleReview(sub, 'approved')}
                  >
                    ✓ Принять и начислить +{bonusXpMap[sub.id] ?? 300} XP и +
                    {bonusCoinsMap[sub.id] ?? 120} 🪙
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={busySubId === sub.id}
                    onClick={() => handleReview(sub, 'revision')}
                  >
                    ↻ Отправить на доработку
                  </button>
                </div>
              </section>
            ))}
          </div>
        )}

        {/* TAB 2: ADD INTERACTIVE LESSON */}
        {tab === 'lessons' && (
          <section className="surface-card" style={{ maxWidth: '720px' }}>
            <h2 className="h3-card" style={{ marginBottom: '16px' }}>
              📘 Добавить интерактивный урок в курс
            </h2>
            <form
              onSubmit={handleAddLesson}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div className="form-group">
                <label className="form-label">Выберите курс</label>
                <select
                  className="form-control"
                  value={targetCourseSlug}
                  onChange={(e) => setTargetCourseSlug(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.title} ({c.lessons.length} уроков)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Название нового урока</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Модуль 5: Оптимизация FPS и View Transitions API"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Теоретический конспект</label>
                <textarea
                  className="form-control"
                  rows={3}
                  required
                  value={lessonSummary}
                  onChange={(e) => setLessonSummary(e.target.value)}
                  placeholder="Ключевые принципы, практические советы и разбор паттерна..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Пример кода (опционально)
                </label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={lessonCode}
                  onChange={(e) => setLessonCode(e.target.value)}
                  placeholder="document.startViewTransition(() => updateDom());"
                  style={{ fontFamily: 'monospace', fontSize: '13.5px' }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <div className="form-group">
                  <label className="form-label">Награда XP</label>
                  <input
                    type="number"
                    className="form-control"
                    value={lessonXp}
                    onChange={(e) => setLessonXp(Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Награда в монетах 🪙</label>
                  <input
                    type="number"
                    className="form-control"
                    value={lessonCoins}
                    onChange={(e) => setLessonCoins(Number(e.target.value))}
                  />
                </div>
              </div>

              {lessonSavedMsg && (
                <div className="validation-msg valid">{lessonSavedMsg}</div>
              )}

              <button type="submit" className="btn btn-primary">
                Опубликовать урок в программе курса
              </button>
            </form>
          </section>
        )}

        {/* TAB 3: CREATE CAREER TRAJECTORY */}
        {tab === 'trajectories' && (
          <section className="surface-card" style={{ maxWidth: '720px' }}>
            <h2 className="h3-card" style={{ marginBottom: '16px' }}>
              🗺 Создать новую карьерную траекторию
            </h2>
            <form
              onSubmit={handleCreateTrajectory}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.4fr 1fr',
                  gap: '12px',
                }}
              >
                <div className="form-group">
                  <label className="form-label">Название траектории</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={trackTitle}
                    onChange={(e) => setTrackTitle(e.target.value)}
                    placeholder="Fullstack Next.js & Архитектура БД"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Направление</label>
                  <input
                    type="text"
                    className="form-control"
                    value={trackCategory}
                    onChange={(e) => setTrackCategory(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Краткое описание трека</label>
                <input
                  type="text"
                  className="form-control"
                  value={trackSubtitle}
                  onChange={(e) => setTrackSubtitle(e.target.value)}
                  placeholder="Пошаговый путь от клиентских компонентов до серверной архитектуры и реалтайм-чатов."
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Узлы/модули карты навыков (каждый модуль с новой строки)
                </label>
                <textarea
                  className="form-control"
                  rows={5}
                  required
                  value={trackModules}
                  onChange={(e) => setTrackModules(e.target.value)}
                />
              </div>

              {trackSavedMsg && (
                <div className="validation-msg valid">{trackSavedMsg}</div>
              )}

              <button type="submit" className="btn btn-primary">
                Создать интерактивную карту траектории
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
