'use client';

import React, { useRef, useState } from 'react';
import { Course } from '@/lib/data';
import { useApp } from './AppProvider';

interface CourseCardProps {
  course: Course;
  variant?: 'home' | 'catalog';
}

export function CourseCard({ course, variant = 'catalog' }: CourseCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { awardXp, addLocalBooking } = useApp();
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [studentName, setStudentName] = useState('Александр Самойлов');
  const [studentEmail, setStudentEmail] = useState('student@tou.edu.kz');
  const [enrolling, setEnrolling] = useState(false);
  const [enrolledSuccess, setEnrolledSuccess] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -5.5;
    const rotateY = ((x - centerX) / centerX) * 5.5;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`,
      ['--mouse-x' as string]: `${x}px`,
      ['--mouse-y' as string]: `${y}px`,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
    });
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrolling(true);
    try {
      await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'course',
          studentName,
          studentEmail,
          courseTitle: course.title,
          hoursPerWeek: 8,
          format: 'mentor',
          promoCode: 'TOU2026',
          monthlyPrice: Math.round(course.price * 0.85),
          monthsDuration: 3.5,
        }),
      });
      addLocalBooking({
        title: `Запись на курс: ${course.title}`,
        subtitle: `${course.duration} • +${course.xp} XP • ${course.price.toLocaleString('ru-RU')} ₸/мес`,
      });
      awardXp(100, `Запись на вводный модуль «${course.title}»`);
      setEnrolledSuccess(true);
    } finally {
      setEnrolling(false);
    }
  };

  const bannerLabel =
    variant === 'home' && course.homeBannerCode
      ? course.homeBannerCode
      : course.bannerCode;

  return (
    <>
      <article
        ref={cardRef}
        className="course-card-3d"
        style={tiltStyle}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            className="course-banner"
            style={{ background: course.gradient }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(8px)',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {course.categoryBadge}
              </span>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                ★ {course.rating.toFixed(1)}
              </span>
            </div>

            <div
              style={{
                fontSize: '23px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
              }}
            >
              {bannerLabel}
            </div>
          </div>

          <h3 className="h3-card" style={{ marginBottom: '10px' }}>
            {course.title}
          </h3>

          <p
            style={{
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
              marginBottom: '16px',
              minHeight: '44px',
            }}
          >
            {variant === 'home' ? course.shortDesc : course.catalogDesc}
          </p>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            className="caption-meta"
            style={{
              color: 'var(--cyan)',
              marginBottom: '16px',
              paddingBottom: '14px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            {course.duration} • {course.level} • +{course.xp} XP
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '19px', fontWeight: 800 }}>
              {course.price.toLocaleString('ru-RU')} ₸
              {variant === 'home' && (
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                  }}
                >
                  /мес
                </span>
              )}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setEnrolledSuccess(false);
                setModalOpen(true);
              }}
            >
              Подробнее
            </button>
          </div>
        </div>
      </article>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={course.title}
        >
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: course.gradient,
                borderRadius: '14px',
                padding: '20px',
                color: '#fff',
                marginBottom: '20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    opacity: 0.9,
                    marginBottom: '6px',
                  }}
                >
                  {course.category} • ★ {course.rating.toFixed(1)}
                </div>
                <h3 style={{ fontSize: '24px', fontWeight: 800 }}>
                  {course.title}
                </h3>
                <div style={{ fontSize: '13.5px', opacity: 0.92, marginTop: '4px' }}>
                  {course.duration} • Уровень: {course.level} • Награда: +{course.xp} XP
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  background: 'rgba(0,0,0,0.28)',
                  color: '#fff',
                  border: 'none',
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '16px',
                }}
                aria-label="Закрыть окно"
              >
                ✕
              </button>
            </div>

            <p
              style={{
                fontSize: '15px',
                color: 'var(--text-secondary)',
                marginBottom: '16px',
              }}
            >
              {course.shortDesc}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '20px',
              }}
            >
              {course.tags.map((tag) => (
                <span key={tag} className="pill-badge pill-primary" style={{ textTransform: 'none' }}>
                  {tag}
                </span>
              ))}
            </div>

            <div style={{ marginBottom: '22px' }}>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  marginBottom: '10px',
                }}
              >
                Программа обучения:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {course.syllabus.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '11px',
                      background: 'var(--surface-card-inner)',
                      border: '1px solid var(--border)',
                      fontSize: '13.5px',
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {enrolledSuccess ? (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid var(--emerald)',
                  color: 'var(--emerald)',
                  fontWeight: 600,
                  fontSize: '14.5px',
                }}
              >
                ✓ Вы успешно записаны на бесплатный вводный урок! Заявка сохранена, на ваш профиль начислено +100 XP.
              </div>
            ) : (
              <form
                onSubmit={handleEnroll}
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '10px',
                  }}
                >
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Ваше имя"
                  />
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="Ваш email"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={enrolling}
                  style={{ width: '100%' }}
                >
                  {enrolling
                    ? 'Отправка...'
                    : `Начать вводный урок бесплатно (+100 XP)`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
