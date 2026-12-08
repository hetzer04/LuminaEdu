'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ACHIEVEMENTS } from '@/lib/data';
import { DAILY_QUESTS } from '@/lib/platform-seed';
import { HomeworkSubmission } from '@/lib/platform-types';
import { useApp } from '@/components/AppProvider';
import { ScrollReveal } from '@/components/ScrollReveal';
import {
  CustomizedName,
  getBannerBackground,
  getCustomTitle,
  RoleBadge,
  UserAvatar,
} from '@/components/UserAvatar';

export default function DashboardPage() {
  const {
    user,
    xp,
    coins,
    level,
    levelStartXp,
    nextLevelXp,
    levelProgressPercent,
    rankTitle,
    streakDays,
    courses,
    trajectories,
    shopItems,
    pendingSubmissionsCount,
    dbConnected,
    openAuthModal,
    awardXp,
    updateProfileInfo,
  } = useApp();

  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editBio, setEditBio] = useState(user.bio);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setEditName(user.name);
    setEditBio(user.bio);
    fetch(`/api/submissions?studentId=${encodeURIComponent(user.id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.submissions)) {
          setSubmissions(d.submissions);
        }
      })
      .catch(() => {});
  }, [user.id, user.name, user.bio]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateProfileInfo(editName, editBio);
      if (res.ok) setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const enrolledCourseObjects = courses.filter((c) =>
    user.enrolledCourses.includes(c.slug)
  );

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
              marginBottom: '18px',
            }}
          >
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <RoleBadge role={user.role} />
              <span
                className={`pill-badge ${
                  dbConnected ? 'pill-emerald' : 'pill-cyan'
                }`}
                style={{ textTransform: 'none' }}
              >
                {dbConnected
                  ? '● Neon PostgreSQL активна'
                  : '● Серверная БД синхронизирована'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {(user.role === 'mentor' || user.role === 'admin') && (
                <Link href="/mentor" className="btn btn-primary btn-sm">
                  🎓 Панель Ментора (Ревью: {pendingSubmissionsCount})
                </Link>
              )}
              {user.role === 'admin' && (
                <Link href="/admin" className="btn btn-primary btn-sm">
                  👑 Админ-панель
                </Link>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={openAuthModal}
              >
                ⇄ Сменить аккаунт / роль
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* CUSTOMIZED PROFILE HERO BANNER */}
        <ScrollReveal delayMs={50}>
          <section
            className="surface-card"
            style={{
              background: getBannerBackground(user.customization, shopItems),
              padding: '32px',
              marginBottom: '26px',
              border: '1.5px solid var(--border-strong)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '20px',
                marginBottom: '22px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  flexWrap: 'wrap',
                }}
              >
                <UserAvatar
                  name={user.name}
                  customization={user.customization}
                  shopItems={shopItems}
                  size={78}
                />
                <div
                  style={{
                    background: 'rgba(11, 15, 26, 0.58)',
                    backdropFilter: 'blur(12px)',
                    padding: '16px 22px',
                    borderRadius: '18px',
                    border: '1px solid rgba(255,255,255,0.14)',
                    maxWidth: '580px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                      marginBottom: '4px',
                    }}
                  >
                    <CustomizedName
                      name={user.name}
                      customization={user.customization}
                      shopItems={shopItems}
                      style={{ fontSize: '23px', fontWeight: 800 }}
                    />
                    <RoleBadge role={user.role} />
                  </div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#a5f3fc',
                      marginBottom: '6px',
                    }}
                  >
                    {getCustomTitle(user.customization, shopItems)} • Уровень{' '}
                    {level} ({rankTitle})
                  </div>
                  <p style={{ fontSize: '13.5px', color: '#e2e8f0' }}>
                    {user.bio}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  alignItems: 'flex-end',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: 'rgba(11,15,26,0.7)',
                      color: '#fbbf24',
                      padding: '8px 14px',
                      borderRadius: '999px',
                      fontWeight: 800,
                      fontSize: '14px',
                      border: '1px solid rgba(251,191,36,0.45)',
                    }}
                  >
                    🪙 {coins.toLocaleString('ru-RU')} монет
                  </span>
                  <span
                    style={{
                      background: 'rgba(11,15,26,0.7)',
                      color: '#34d399',
                      padding: '8px 14px',
                      borderRadius: '999px',
                      fontWeight: 800,
                      fontSize: '14px',
                      border: '1px solid rgba(52,211,153,0.45)',
                    }}
                  >
                    🔥 {streakDays} дн. подряд
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link href="/shop" className="btn btn-white btn-sm">
                    🎨 Украсить профиль
                  </Link>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingProfile((v) => !v)}
                  >
                    ✎ Редактировать
                  </button>
                </div>
              </div>
            </div>

            {editingProfile && (
              <form
                onSubmit={handleSaveProfile}
                style={{
                  background: 'var(--surface)',
                  padding: '18px',
                  borderRadius: '16px',
                  marginBottom: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '12px',
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Отображаемое имя</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">О себе / специализация</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={savingProfile}
                  >
                    {savingProfile ? 'Сохранение...' : 'Сохранить изменения'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingProfile(false)}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            )}

            {/* LEVEL PROGRESS BAR */}
            <div
              style={{
                background: 'rgba(11, 15, 26, 0.72)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '16px',
                padding: '16px 20px',
                color: '#fff',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '9px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span>
                  Уровень {level} → Уровень {level + 1} (+75 🪙 за новый уровень)
                </span>
                <span style={{ color: '#34d399' }}>
                  {xp.toLocaleString('ru-RU')} /{' '}
                  {nextLevelXp.toLocaleString('ru-RU')} XP (от {levelStartXp} XP)
                </span>
              </div>
              <div className="xp-track">
                <div
                  className="xp-fill"
                  style={{ width: `${levelProgressPercent}%` }}
                />
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* DAILY QUESTS + ENROLLED COURSES */}
        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px',
            marginBottom: '26px',
          }}
        >
          {/* DAILY QUESTS */}
          <ScrollReveal delayMs={80}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h2 className="h3-card">⚡ Ежедневные задания (XP + 🪙)</h2>
                <span className="pill-badge pill-emerald" style={{ textTransform: 'none' }}>
                  {
                    DAILY_QUESTS.filter((q) =>
                      user.completedDaily.includes(q.id)
                    ).length
                  }
                  /{DAILY_QUESTS.length} выполнено
                </span>
              </div>

              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                {DAILY_QUESTS.map((quest) => {
                  const done = user.completedDaily.includes(quest.id);
                  return (
                    <div
                      key={quest.id}
                      style={{
                        padding: '13px 15px',
                        borderRadius: '14px',
                        background: 'var(--surface-card-inner)',
                        border: done
                          ? '1px solid rgba(16, 185, 129, 0.45)'
                          : '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700 }}>
                          {quest.icon} {quest.title}
                        </div>
                        <div
                          style={{
                            fontSize: '12.5px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {quest.description}
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--amber)',
                            marginTop: '4px',
                          }}
                        >
                          +{quest.xpReward} XP • +{quest.coinsReward} 🪙
                        </div>
                      </div>

                      {done ? (
                        <span
                          className="pill-badge pill-emerald"
                          style={{ textTransform: 'none' }}
                        >
                          ✓ Готово
                        </span>
                      ) : quest.actionHref ? (
                        <Link
                          href={quest.actionHref}
                          className="btn btn-secondary btn-sm"
                        >
                          Перейти →
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            awardXp(quest.xpReward, quest.title, {
                              coins: quest.coinsReward,
                              dailyId: quest.id,
                            })
                          }
                        >
                          Выполнить
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </ScrollReveal>

          {/* MY COURSES & PROGRESS */}
          <ScrollReveal delayMs={100}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h2 className="h3-card">
                  📚 Мои активные курсы ({enrolledCourseObjects.length})
                </h2>
                <Link href="/courses" className="btn btn-secondary btn-sm">
                  Каталог →
                </Link>
              </div>

              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                {enrolledCourseObjects.map((course) => {
                  const doneCount = course.lessons.filter((l) =>
                    user.completedLessons.includes(`${course.slug}:${l.id}`)
                  ).length;
                  const pct = course.lessons.length
                    ? Math.round((doneCount / course.lessons.length) * 100)
                    : 0;

                  return (
                    <div
                      key={course.slug}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '14px',
                        background: 'var(--surface-card-inner)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          marginBottom: '8px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '14.5px' }}>
                            {course.title}
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            Уроков пройдено: {doneCount}/{course.lessons.length} •
                            Ментор: {course.mentorName}
                          </div>
                        </div>
                        <Link
                          href={`/courses/${course.slug}`}
                          className="btn btn-primary btn-sm"
                        >
                          Учиться →
                        </Link>
                      </div>
                      <div className="xp-track" style={{ height: '7px' }}>
                        <div
                          className="xp-fill xp-fill-emerald"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: '18px',
                  paddingTop: '14px',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <span style={{ fontSize: '13.5px', fontWeight: 600 }}>
                  Пройдено узлов траекторий:{' '}
                  <strong>{user.completedTrajectoryNodes.length}</strong> (из{' '}
                  {trajectories.reduce((s, t) => s + t.modules.length, 0)})
                </span>
                <Link href="/trajectory" className="btn btn-secondary btn-sm">
                  Карты траекторий →
                </Link>
              </div>
            </section>
          </ScrollReveal>
        </div>

        {/* HOMEWORK REVIEWS & ACHIEVEMENTS */}
        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.15fr 0.85fr',
            gap: '24px',
          }}
        >
          <ScrollReveal delayMs={120}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '14px',
                }}
              >
                <h2 className="h3-card">📝 Сданные практические работы</h2>
                <Link href="/chat" className="btn btn-secondary btn-sm">
                  💬 Чаты групп →
                </Link>
              </div>

              {submissions.length === 0 ? (
                <div
                  style={{
                    padding: '24px',
                    borderRadius: '14px',
                    background: 'var(--surface-card-inner)',
                    border: '1px dashed var(--border)',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                    textAlign: 'center',
                  }}
                >
                  Вы ещё не отправляли практических работ ментору. Откройте любой{' '}
                  <Link
                    href="/courses"
                    style={{ color: 'var(--primary)', fontWeight: 700 }}
                  >
                    интерактивный курс
                  </Link>{' '}
                  и отправьте проект за +XP и монеты!
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {submissions.slice(0, 5).map((sub) => (
                    <div
                      key={sub.id}
                      style={{
                        padding: '13px 16px',
                        borderRadius: '13px',
                        background: 'var(--surface-card-inner)',
                        border:
                          sub.status === 'approved'
                            ? '1px solid rgba(16, 185, 129, 0.5)'
                            : '1px solid var(--border)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '4px',
                        }}
                      >
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>
                          {sub.targetTitle}
                        </span>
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
                              ? '↻ На доработке'
                              : '⏳ На проверке у ментора'}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '13px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {sub.content}
                      </div>
                      {sub.mentorFeedback && (
                        <div
                          style={{
                            marginTop: '7px',
                            fontSize: '12.5px',
                            color: 'var(--cyan)',
                            fontWeight: 600,
                          }}
                        >
                          Ответ ментора ({sub.mentorName}): «{sub.mentorFeedback}»
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={140}>
            <section className="surface-card" style={{ height: '100%' }}>
              <h2 className="h3-card" style={{ marginBottom: '14px' }}>
                🏅 Достижения и коллекция
              </h2>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '16px',
                }}
              >
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked =
                    user.unlockedAchievements.includes(ach.id) || ach.unlocked;
                  return (
                    <div
                      key={ach.id}
                      style={{
                        padding: '11px 14px',
                        borderRadius: '13px',
                        background: 'var(--surface-card-inner)',
                        border: unlocked
                          ? '1px solid rgba(16, 185, 129, 0.4)'
                          : '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontSize: '22px' }}>{ach.icon}</span>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
                            {ach.title}
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {ach.desc}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`pill-badge ${
                          unlocked ? 'pill-emerald' : 'pill-primary'
                        }`}
                        style={{ textTransform: 'none' }}
                      >
                        {unlocked ? 'Открыто ✓' : `+${ach.xp} XP`}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  padding: '13px 15px',
                  borderRadius: '13px',
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  fontSize: '13px',
                }}
              >
                Предметов кастомизации в коллекции:{' '}
                <strong>
                  {user.inventory.length} / {shopItems.length}
                </strong>
                .{' '}
                <Link
                  href="/shop"
                  style={{ color: 'var(--amber)', fontWeight: 700 }}
                >
                  Открыть магазин →
                </Link>
              </div>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
