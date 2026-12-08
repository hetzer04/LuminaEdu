'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Course } from '@/lib/data';
import { ExtendedCourse } from '@/lib/platform-types';
import { useApp } from './AppProvider';

interface CourseCardProps {
  course: Course | ExtendedCourse;
  variant?: 'home' | 'catalog';
}

export function CourseCard({ course, variant = 'catalog' }: CourseCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { user, awardXp } = useApp();
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [modalOpen, setModalOpen] = useState(false);

  const extCourse = course as ExtendedCourse;
  const coinsReward = extCourse.coinsReward ?? Math.round(course.xp * 0.22);
  const isEnrolled = user.enrolledCourses.includes(course.slug);

  const completedCount = (extCourse.lessons ?? []).filter((l) =>
    user.completedLessons.includes(`${course.slug}:${l.id}`)
  ).length;
  const totalLessons = extCourse.lessons?.length || course.syllabus.length || 4;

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

  const handleQuickEnroll = async () => {
    if (!isEnrolled) {
      await awardXp(80, `Вы записались на курс «${course.title}»`, {
        coins: 30,
        enrollCourse: course.slug,
      });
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
                  gap: '6px',
                }}
              >
                {isEnrolled && (
                  <span
                    style={{
                      background: 'rgba(16, 185, 129, 0.85)',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontSize: '11px',
                    }}
                  >
                    ✓ На курсе ({completedCount}/{totalLessons})
                  </span>
                )}
                <span>★ {course.rating.toFixed(1)}</span>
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
              marginBottom: '14px',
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
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
              color: 'var(--cyan)',
              marginBottom: '15px',
              paddingBottom: '13px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <span>
              {course.duration} • {course.level} • +{course.xp} XP
            </span>
            <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
              +{coinsReward} 🪙
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setModalOpen(true)}
            >
              Программа
            </button>

            <Link
              href={`/courses/${course.slug}`}
              onClick={handleQuickEnroll}
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              {isEnrolled ? 'Учиться →' : 'Начать курс →'}
            </Link>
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
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                background: course.gradient,
                borderRadius: '14px',
                padding: '20px',
                color: '#fff',
                marginBottom: '18px',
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
                <h3 style={{ fontSize: '23px', fontWeight: 800 }}>
                  {course.title}
                </h3>
                <div
                  style={{ fontSize: '13.5px', opacity: 0.94, marginTop: '4px' }}
                >
                  {course.duration} • {course.level} • Награда: +{course.xp} XP и +
                  {coinsReward} 🪙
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
                fontSize: '14.5px',
                color: 'var(--text-secondary)',
                marginBottom: '14px',
              }}
            >
              {course.shortDesc}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '18px',
              }}
            >
              {course.tags.map((tag) => (
                <span
                  key={tag}
                  className="pill-badge pill-primary"
                  style={{ textTransform: 'none' }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  marginBottom: '10px',
                }}
              >
                Интерактивные уроки курса ({course.syllabus.length}):
              </div>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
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

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link
                href={`/courses/${course.slug}`}
                onClick={() => {
                  handleQuickEnroll();
                  setModalOpen(false);
                }}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                Перейти к интерактивным урокам (+XP и 🪙)
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
