'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mentor } from '@/lib/data';
import { ScrollReveal } from './ScrollReveal';
import { useApp } from './AppProvider';

interface MentorsClientProps {
  mentors: Mentor[];
}

const LEARNING_STEPS = [
  {
    num: '01',
    title: 'Интерактивный урок',
    desc: 'Короткие видео по 10 минут и живой тренажёр прямо в браузере.',
  },
  {
    num: '02',
    title: 'Практика + XP',
    desc: 'Реальные брифы с автопроверкой и начислением баллов прогресса.',
  },
  {
    num: '03',
    title: 'Ревью от ментора',
    desc: 'Подробный разбор вашего кода или Figma-макета за 24 часа.',
  },
  {
    num: '04',
    title: 'Релиз в портфолио',
    desc: 'Публикация проекта в интернете и защита на демо-дне.',
  },
];

export function MentorsClient({ mentors }: MentorsClientProps) {
  const { awardXp, addLocalBooking } = useApp();
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [studentName, setStudentName] = useState('Александр Самойлов');
  const [studentEmail, setStudentEmail] = useState('student@tou.edu.kz');
  const [slot, setSlot] = useState('');
  const [topic, setTopic] = useState(
    'Ревью архитектуры проекта и подготовка портфолио'
  );
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  const openMentorBooking = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setSlot(mentor.slots[0] ?? 'Ср, 19:00 (Астана)');
    setBooked(false);
  };

  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;
    setSubmitting(true);
    try {
      await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'mentor',
          mentorName: selectedMentor.name,
          studentName,
          studentEmail,
          preferredSlot: slot,
          topic,
        }),
      });
      addLocalBooking({
        title: `1-на-1 с ментором: ${selectedMentor.name}`,
        subtitle: `${slot} • ${topic}`,
      });
      awardXp(120, `Запись на 1-на-1 сессию с ${selectedMentor.name}`);
      setBooked(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '44px 0 36px' }}>
      <div className="container">
        {/* HEADER */}
        <ScrollReveal>
          <span
            className="pill-badge pill-cyan"
            style={{ marginBottom: '14px' }}
          >
            👩‍💻 КОМАНДА ПРАКТИКОВ
          </span>
          <h1
            className="h1-display"
            style={{ maxWidth: '820px', marginBottom: '14px' }}
          >
            Учись у действующих инженеров и продуктовых дизайнеров
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '680px', marginBottom: '34px' }}
          >
            Каждый ментор проходит отбор, проверяет домашние проекты вручную и
            помогает довести портфолио до уровня коммерческого найма.
          </p>
        </ScrollReveal>

        {/* MENTORS 4-COLUMN GRID */}
        <div className="mentors-grid" style={{ marginBottom: '64px' }}>
          {mentors.map((mentor, idx) => (
            <ScrollReveal key={mentor.id} delayMs={idx * 80}>
              <article
                className="course-card-3d"
                style={{ padding: '16px', height: '100%' }}
              >
                <div>
                  <div
                    style={{
                      height: '164px',
                      borderRadius: '14px',
                      background: mentor.gradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '18px',
                    }}
                  >
                    <div
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '50%',
                        background: '#ffffff',
                        color: '#1e1b4b',
                        fontSize: '24px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.25)',
                      }}
                    >
                      {mentor.initial}
                    </div>
                  </div>

                  <h3 className="h3-card" style={{ marginBottom: '4px' }}>
                    {mentor.name}
                  </h3>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: mentor.roleColor,
                      marginBottom: '10px',
                    }}
                  >
                    {mentor.role}
                  </div>
                  <div
                    style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      marginBottom: '18px',
                    }}
                  >
                    {mentor.experience} • {mentor.skills}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => openMentorBooking(mentor)}
                >
                  Записаться на 1-на-1
                </button>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {/* HOW LEARNING WORKS */}
        <ScrollReveal>
          <h2 className="h2-section" style={{ marginBottom: '24px' }}>
            Как устроено обучение на LuminaEdu
          </h2>
          <div className="steps-grid" style={{ marginBottom: '64px' }}>
            {LEARNING_STEPS.map((step) => (
              <div
                key={step.num}
                className="surface-card"
                style={{ padding: '24px' }}
              >
                <span
                  className="pill-badge pill-primary"
                  style={{ marginBottom: '14px' }}
                >
                  {step.num}
                </span>
                <h3
                  style={{
                    fontSize: '17px',
                    fontWeight: 700,
                    marginBottom: '8px',
                  }}
                >
                  {step.title}
                </h3>
                <p
                  style={{
                    fontSize: '13.5px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                  }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* ABOUT PLATFORM */}
        <ScrollReveal>
          <section className="surface-card" style={{ padding: '38px' }}>
            <div
              className="about-layout"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.08fr 0.92fr',
                gap: '36px',
                alignItems: 'center',
              }}
            >
              <div>
                <h2 className="h2-section" style={{ marginBottom: '16px' }}>
                  О платформе LuminaEdu
                </h2>
                <p
                  className="body-regular"
                  style={{ marginBottom: '26px', maxWidth: '530px' }}
                >
                  Мы создали LuminaEdu в 2026 году, чтобы объединить
                  академическую системность с практикой современной
                  IT-индустрии. Вместо скучных длинных лекций — визуальные
                  траектории, геймификация, светлая/тёмная тема и живая
                  поддержка менторов.
                </p>
                <Link href="/contacts" className="btn btn-primary">
                  Связаться с нами →
                </Link>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    padding: '22px',
                    borderRadius: '16px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '30px',
                      fontWeight: 800,
                      color: 'var(--cyan)',
                      marginBottom: '6px',
                    }}
                  >
                    98%
                  </div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    Удовлетворённость курсами
                  </div>
                </div>

                <div
                  style={{
                    padding: '22px',
                    borderRadius: '16px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '30px',
                      fontWeight: 800,
                      color: '#818cf8',
                      marginBottom: '6px',
                    }}
                  >
                    120+
                  </div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    Партнёров-работодателей
                  </div>
                </div>

                <div
                  style={{
                    padding: '22px',
                    borderRadius: '16px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '30px',
                      fontWeight: 800,
                      color: 'var(--cyan)',
                      marginBottom: '6px',
                    }}
                  >
                    24/7
                  </div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    ИИ-помощник и комьюнити
                  </div>
                </div>

                <div
                  style={{
                    padding: '22px',
                    borderRadius: '16px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '30px',
                      fontWeight: 800,
                      color: '#818cf8',
                      marginBottom: '6px',
                    }}
                  >
                    4.9 ★
                  </div>
                  <div
                    style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
                  >
                    Средний рейтинг платформы
                  </div>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </div>

      {/* 1-ON-1 MENTOR BOOKING MODAL */}
      {selectedMentor && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedMentor(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '14px',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: selectedMentor.roleColor,
                    marginBottom: '4px',
                  }}
                >
                  {selectedMentor.role}
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800 }}>
                  Сессия 1-на-1: {selectedMentor.name}
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedMentor(null)}
              >
                ✕
              </button>
            </div>

            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                marginBottom: '18px',
              }}
            >
              {selectedMentor.bio}
            </p>

            {booked ? (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid var(--emerald)',
                  color: 'var(--emerald)',
                  fontWeight: 600,
                }}
              >
                ✓ Вы записаны к ментору {selectedMentor.name} на слот «{slot}»!
                Данные сохранены в базе Neon PostgreSQL (+120 XP).
              </div>
            ) : (
              <form
                onSubmit={handleBookSession}
                style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div className="form-group">
                  <label className="form-label">Выберите удобный слот *</label>
                  <select
                    className="form-control"
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                  >
                    {selectedMentor.slots.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Ваше имя *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ваш email *</label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Тема встречи</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Бронирование...'
                    : 'Подтвердить запись 1-на-1 (+120 XP)'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
