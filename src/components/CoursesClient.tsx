'use client';

import React, { useMemo, useState } from 'react';
import { Course } from '@/lib/data';
import { CourseCard } from './CourseCard';
import { ScrollReveal } from './ScrollReveal';
import { useApp } from './AppProvider';

interface CoursesClientProps {
  courses: Course[];
}

const CATEGORIES = [
  { id: 'all', label: 'Все курсы' },
  { id: 'dev', label: 'Разработка' },
  { id: 'design', label: 'Дизайн' },
  { id: 'ai', label: 'Data & AI' },
  { id: 'security', label: 'Кибербезопасность' },
] as const;

export function CoursesClient({ courses: initialCourses }: CoursesClientProps) {
  const { courses: ctxCourses, awardXp, addLocalBooking } = useApp();
  const courses = ctxCourses.length > 0 ? ctxCourses : initialCourses;

  // Filter & Search state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Interactive Calculator state (defaults match Page 3 prototype: 8h/week, mentor, TOU2026 -> 3.5 мес, +2 400 XP, 41 650 ₸/мес)
  const [selectedCalcCourseId, setSelectedCalcCourseId] = useState<number>(
    courses[0]?.id ?? 1
  );
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(8);
  const [studyFormat, setStudyFormat] = useState<'self' | 'mentor'>('mentor');
  const [promoActive, setPromoActive] = useState<boolean>(true);

  // Booking Modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [studentName, setStudentName] = useState('Александр Самойлов');
  const [studentEmail, setStudentEmail] = useState('student@tou.edu.kz');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesCat =
        selectedCategory === 'all' || course.categorySlug === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCat;

      const haystack = [
        course.title,
        course.catalogDesc,
        course.category,
        course.level,
        ...course.tags,
      ]
        .join(' ')
        .toLowerCase();

      return matchesCat && haystack.includes(q);
    });
  }, [courses, selectedCategory, searchQuery]);

  const calcCourse =
    courses.find((c) => c.id === selectedCalcCourseId) ?? courses[0];

  // Base workload = 112 hours for standard 4-month course (at 8h/week => 112 / (8 * 4) = 3.5 months!)
  const totalCourseHours = Math.round((calcCourse?.xp ?? 2400) / 21.43);
  const monthsDuration = Number(
    Math.max(1.5, totalCourseHours / (hoursPerWeek * 4)).toFixed(1)
  );

  const baseMonthlyPrice =
    studyFormat === 'mentor'
      ? calcCourse?.price ?? 49000
      : Math.round((calcCourse?.price ?? 49000) * 0.74);

  const finalMonthlyPrice = promoActive
    ? Math.round(baseMonthlyPrice * 0.85)
    : baseMonthlyPrice;

  const sliderPercent = Math.round(((hoursPerWeek - 4) / (20 - 4)) * 100);

  const handleBookPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingLoading(true);
    try {
      await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'course',
          studentName,
          studentEmail,
          courseTitle: calcCourse.title,
          hoursPerWeek,
          format: studyFormat,
          promoCode: promoActive ? 'TOU2026' : '',
          monthlyPrice: finalMonthlyPrice,
          monthsDuration,
        }),
      });

      addLocalBooking({
        title: `План обучения: ${calcCourse.title}`,
        subtitle: `${hoursPerWeek} ч/нед • ${monthsDuration} мес • ${finalMonthlyPrice.toLocaleString('ru-RU')} ₸/мес`,
      });
      awardXp(150, 'Персональный план обучения забронирован');
      setBookingDone(true);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div style={{ padding: '44px 0 36px' }}>
      <div className="container">
        {/* HEADER */}
        <ScrollReveal>
          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            Каталог интерактивных курсов
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '720px', marginBottom: '28px' }}
          >
            Используйте фильтры по направлению, уровню и калькулятор
            интенсивности для выбора идеальной программы.
          </p>

          {/* FILTER & SEARCH BAR */}
          <div
            className="surface-card"
            style={{
              padding: '14px 18px',
              borderRadius: '16px',
              marginBottom: '30px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                const label =
                  cat.id === 'all'
                    ? `${cat.label} (${courses.length})`
                    : cat.label;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={
                      isActive ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'
                    }
                    style={{
                      animation: isActive ? undefined : 'none',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div style={{ flex: '1 1 250px', maxWidth: '340px' }}>
              <input
                type="search"
                className="form-control"
                style={{ padding: '10px 14px', fontSize: '13.5px' }}
                placeholder="🔍 Поиск курса или технологии..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Поиск курса или технологии"
              />
            </div>
          </div>
        </ScrollReveal>

        {/* COURSES GRID */}
        {filteredCourses.length === 0 ? (
          <div
            className="surface-card"
            style={{ textAlign: 'center', padding: '48px 24px', marginBottom: '48px' }}
          >
            <div style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
              По вашему запросу курсы не найдены
            </div>
            <p className="body-regular" style={{ marginBottom: '18px' }}>
              Попробуйте сбросить фильтр или изменить поисковый запрос.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            >
              Показать все курсы ({courses.length})
            </button>
          </div>
        ) : (
          <div className="courses-grid" style={{ marginBottom: '56px' }}>
            {filteredCourses.map((course, idx) => (
              <ScrollReveal key={course.id} delayMs={idx * 70}>
                <CourseCard course={course} variant="catalog" />
              </ScrollReveal>
            ))}
          </div>
        )}

        {/* INTERACTIVE CALCULATOR */}
        <ScrollReveal>
          <section className="surface-card" style={{ padding: '36px' }}>
            <span
              className="pill-badge pill-cyan"
              style={{ marginBottom: '14px' }}
            >
              ⚙ ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР
            </span>
            <h2 className="h2-section" style={{ marginBottom: '8px' }}>
              Рассчитай темп и стоимость обучения
            </h2>
            <p
              className="body-regular"
              style={{ maxWidth: '680px', marginBottom: '28px' }}
            >
              Настрой количество часов в неделю и формат поддержки — калькулятор
              сразу покажет срок до диплома и цену.
            </p>

            <div
              className="calculator-layout"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.15fr 0.85fr',
                gap: '32px',
                alignItems: 'center',
              }}
            >
              {/* CALCULATOR CONTROLS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div>
                  <label
                    htmlFor="calc-course-select"
                    className="form-label"
                    style={{ display: 'block', marginBottom: '8px' }}
                  >
                    Выбранная программа
                  </label>
                  <select
                    id="calc-course-select"
                    className="form-control"
                    value={selectedCalcCourseId}
                    onChange={(e) => setSelectedCalcCourseId(Number(e.target.value))}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.price.toLocaleString('ru-RU')} ₸/мес • +{c.xp} XP)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '12px',
                      fontWeight: 600,
                      fontSize: '15px',
                    }}
                  >
                    <span>Интенсивность занятий: {hoursPerWeek} часов / неделю</span>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      4 – 20 ч/нед
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    step={1}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                    className="range-slider"
                    style={
                      {
                        ['--range-pct' as string]: `${sliderPercent}%`,
                      } as React.CSSProperties
                    }
                    aria-label="Интенсивность занятий часов в неделю"
                  />
                </div>

                <div>
                  <div
                    className="form-label"
                    style={{ marginBottom: '10px' }}
                  >
                    Формат обучения
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '14px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setStudyFormat('self')}
                      style={{
                        textAlign: 'left',
                        padding: '16px',
                        borderRadius: '14px',
                        cursor: 'pointer',
                        background: 'var(--surface-card-inner)',
                        border:
                          studyFormat === 'self'
                            ? '1.5px solid var(--primary)'
                            : '1.5px solid var(--border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>
                        Самостоятельный {studyFormat === 'self' ? '✓' : ''}
                      </div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Доступ к урокам + ИИ-помощник
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStudyFormat('mentor')}
                      style={{
                        textAlign: 'left',
                        padding: '16px',
                        borderRadius: '14px',
                        cursor: 'pointer',
                        background:
                          studyFormat === 'mentor'
                            ? 'var(--badge-surface)'
                            : 'var(--surface-card-inner)',
                        border:
                          studyFormat === 'mentor'
                            ? '1.5px solid var(--primary)'
                            : '1.5px solid var(--border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>
                        С личным ментором {studyFormat === 'mentor' ? '✓' : ''}
                      </div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Код-ревью + созвоны 1-на-1
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setPromoActive((prev) => !prev)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: promoActive ? 'var(--emerald)' : 'var(--text-secondary)',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>{promoActive ? '✓' : '○'}</span>
                    <span>Промокод студента (-15%): TOU2026</span>
                  </button>
                </div>
              </div>

              {/* PERSONAL PLAN RESULT CARD */}
              <div
                style={{
                  background: 'var(--surface-card-inner)',
                  border: '1.5px solid var(--border-strong)',
                  borderRadius: '20px',
                  padding: '26px',
                }}
              >
                <div
                  style={{
                    fontSize: '17px',
                    fontWeight: 700,
                    marginBottom: '20px',
                  }}
                >
                  Твой персональный план
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    paddingBottom: '20px',
                    marginBottom: '20px',
                    borderBottom: '1px solid var(--border)',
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
                      Срок обучения
                    </div>
                    <div
                      style={{
                        fontSize: '24px',
                        fontWeight: 800,
                        color: 'var(--cyan)',
                      }}
                    >
                      {monthsDuration} месяца
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                        marginBottom: '4px',
                      }}
                    >
                      Награда за курс
                    </div>
                    <div
                      style={{
                        fontSize: '24px',
                        fontWeight: 800,
                        color: 'var(--emerald)',
                      }}
                    >
                      +{(calcCourse?.xp ?? 2400).toLocaleString('ru-RU')} XP
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <div
                    style={{
                      fontSize: '12.5px',
                      color: 'var(--text-secondary)',
                      marginBottom: '4px',
                    }}
                  >
                    Итоговая стоимость{' '}
                    {promoActive ? '(со скидкой 15%)' : '(без скидки)'}
                  </div>
                  <div style={{ fontSize: '30px', fontWeight: 800 }}>
                    {finalMonthlyPrice.toLocaleString('ru-RU')} ₸ / мес
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setBookingDone(false);
                    setBookingModalOpen(true);
                  }}
                >
                  Забронировать место по этой цене
                </button>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </div>

      {/* BOOKING MODAL */}
      {bookingModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setBookingModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h3 className="h3-card">Бронирование персонального плана</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setBookingModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: 'var(--surface-card-inner)',
                border: '1px solid var(--border)',
                marginBottom: '18px',
                fontSize: '14px',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                {calcCourse.title}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                Темп: {hoursPerWeek} ч/нед ({monthsDuration} мес) • Формат:{' '}
                {studyFormat === 'mentor' ? 'С ментором' : 'Самостоятельный'} •{' '}
                <strong style={{ color: 'var(--emerald)' }}>
                  {finalMonthlyPrice.toLocaleString('ru-RU')} ₸/мес
                </strong>
              </div>
            </div>

            {bookingDone ? (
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
                ✓ Место успешно забронировано в Neon DB! Скидка по промокоду
                закреплена за вашим email, начислено +150 XP.
              </div>
            ) : (
              <form
                onSubmit={handleBookPlan}
                style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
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
                  <label className="form-label">Email студента *</label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={bookingLoading}
                >
                  {bookingLoading
                    ? 'Сохранение в базу данных...'
                    : 'Подтвердить бронь (+150 XP)'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
