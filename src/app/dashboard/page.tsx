'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ACHIEVEMENTS, INITIAL_TRAJECTORY_MODULES } from '@/lib/data';
import { useApp } from '@/components/AppProvider';
import { ScrollReveal } from '@/components/ScrollReveal';

interface DbCourseBooking {
  id: number;
  course_title: string;
  hours_per_week: number;
  format: string;
  monthly_price: number;
  months_duration: string;
  created_at: string;
}

interface DbMentorBooking {
  id: number;
  mentor_name: string;
  preferred_slot: string;
  topic: string;
  created_at: string;
}

interface DbContactItem {
  id: number;
  name: string;
  email: string;
  direction: string;
  created_at: string;
}

export default function DashboardPage() {
  const {
    xp,
    level,
    nextLevelXp,
    streakDays,
    completedModules,
    dbConnected,
    recentBookings,
  } = useApp();

  const [courseBookings, setCourseBookings] = useState<DbCourseBooking[]>([]);
  const [mentorBookings, setMentorBookings] = useState<DbMentorBooking[]>([]);
  const [contactItems, setContactItems] = useState<DbContactItem[]>([]);

  useEffect(() => {
    fetch('/api/bookings')
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.dbConnected) {
          setCourseBookings(d.courseBookings ?? []);
          setMentorBookings(d.mentorBookings ?? []);
        }
      })
      .catch(() => {});

    fetch('/api/contact')
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.dbConnected) {
          setContactItems(d.items ?? []);
        }
      })
      .catch(() => {});
  }, []);

  const xpPercent = Math.min(100, Math.round((xp / nextLevelXp) * 100));

  return (
    <div style={{ padding: '44px 0 36px' }}>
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
            <span className="pill-badge pill-primary">
              👤 ЛИЧНЫЙ КАБИНЕТ СТУДЕНТА
            </span>
            <span
              className={`pill-badge ${
                dbConnected ? 'pill-emerald' : 'pill-cyan'
              }`}
              style={{ textTransform: 'none' }}
            >
              {dbConnected
                ? '● Neon PostgreSQL подключена'
                : '● Локальная синхронизация (готово к DATABASE_URL)'}
            </span>
          </div>

          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            Привет, Александр!
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '720px', marginBottom: '30px' }}
          >
            Отслеживайте накопленный опыт XP, открытые достижения, пройденные
            модули траектории и активные заявки.
          </p>
        </ScrollReveal>

        {/* PROFILE OVERVIEW CARD */}
        <ScrollReveal delayMs={60}>
          <section
            className="surface-card"
            style={{ padding: '30px', marginBottom: '28px' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '18px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div
                  style={{
                    width: '58px',
                    height: '58px',
                    borderRadius: '16px',
                    background:
                      'linear-gradient(135deg, #6366F1 0%, #8B5CF6 55%, #06B6D4 100%)',
                    color: '#fff',
                    fontSize: '22px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  АС
                </div>
                <div>
                  <div style={{ fontSize: '20px', fontWeight: 800 }}>
                    Александр Самойлов
                  </div>
                  <div
                    style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}
                  >
                    Уровень {level} — Архитектор интерфейсов • Toraighyrov University
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <span
                  className="pill-badge pill-amber"
                  style={{ textTransform: 'none', fontSize: '13px' }}
                >
                  🔥 Серия {streakDays} дней
                </span>
                <span
                  className="pill-badge pill-emerald"
                  style={{ textTransform: 'none', fontSize: '13px' }}
                >
                  ⚡ {xp.toLocaleString('ru-RU')} XP
                </span>
              </div>
            </div>

            <div
              style={{
                background: 'var(--surface-card-inner)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '18px 20px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                  fontSize: '14px',
                  fontWeight: 700,
                }}
              >
                <span>Уровень {level} — Архитектор интерфейсов</span>
                <span style={{ color: 'var(--emerald)' }}>
                  {xp.toLocaleString('ru-RU')} /{' '}
                  {nextLevelXp.toLocaleString('ru-RU')} XP
                </span>
              </div>
              <div className="xp-track">
                <div
                  className="xp-fill"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* MODULES & ACHIEVEMENTS GRID */}
        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px',
            marginBottom: '28px',
          }}
        >
          <ScrollReveal delayMs={90}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h2 className="h3-card">Модули траектории</h2>
                <Link href="/trajectory" className="btn btn-secondary btn-sm">
                  Открыть карту →
                </Link>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                {INITIAL_TRAJECTORY_MODULES.map((m) => {
                  const done = completedModules.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'var(--surface-card-inner)',
                        border: done
                          ? '1px solid rgba(16, 185, 129, 0.45)'
                          : '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700 }}>
                          {m.stepNumber}. {m.title}
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Награда: +{m.xp} XP
                        </div>
                      </div>
                      <span
                        className={`pill-badge ${
                          done ? 'pill-emerald' : 'pill-primary'
                        }`}
                        style={{ textTransform: 'none' }}
                      >
                        {done ? 'Пройдено ✓' : 'В плане'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={120}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <h2 className="h3-card">Ваши заявки и бронирования</h2>
                <Link href="/courses" className="btn btn-secondary btn-sm">
                  К курсам →
                </Link>
              </div>

              {dbConnected &&
              (courseBookings.length > 0 ||
                mentorBookings.length > 0 ||
                contactItems.length > 0) ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {courseBookings.slice(0, 4).map((b) => (
                    <div
                      key={`c-${b.id}`}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'var(--surface-card-inner)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ fontSize: '14px', fontWeight: 700 }}>
                        📚 Курс: {b.course_title}
                      </div>
                      <div
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {b.hours_per_week} ч/нед • {b.months_duration} мес •{' '}
                        {Number(b.monthly_price).toLocaleString('ru-RU')} ₸/мес
                      </div>
                    </div>
                  ))}
                  {mentorBookings.slice(0, 3).map((m) => (
                    <div
                      key={`m-${m.id}`}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'var(--surface-card-inner)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ fontSize: '14px', fontWeight: 700 }}>
                        👩‍💻 1-на-1: {m.mentor_name}
                      </div>
                      <div
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {m.preferred_slot} • {m.topic}
                      </div>
                    </div>
                  ))}
                  {contactItems.slice(0, 3).map((c) => (
                    <div
                      key={`f-${c.id}`}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'var(--surface-card-inner)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ fontSize: '14px', fontWeight: 700 }}>
                        ✉ Обращение: {c.direction}
                      </div>
                      <div
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {c.name} ({c.email})
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentBookings.length > 0 ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {recentBookings.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'var(--surface-card-inner)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ fontSize: '14px', fontWeight: 700 }}>
                        {item.title}
                      </div>
                      <div
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    padding: '24px',
                    borderRadius: '14px',
                    background: 'var(--surface-card-inner)',
                    border: '1px dashed var(--border)',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                  }}
                >
                  У вас пока нет активных бронирований. Рассчитайте план в{' '}
                  <Link
                    href="/courses"
                    style={{ color: 'var(--primary)', fontWeight: 600 }}
                  >
                    калькуляторе курсов
                  </Link>{' '}
                  или запишитесь к{' '}
                  <Link
                    href="/mentors"
                    style={{ color: 'var(--primary)', fontWeight: 600 }}
                  >
                    ментору 1-на-1
                  </Link>
                  !
                </div>
              )}

              <div
                style={{
                  marginTop: '18px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                {ACHIEVEMENTS.map((a) => (
                  <span
                    key={a.id}
                    className="pill-badge pill-primary"
                    style={{ textTransform: 'none' }}
                  >
                    {a.icon} {a.title}
                  </span>
                ))}
              </div>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
