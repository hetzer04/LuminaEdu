'use client';

import React from 'react';
import { ScrollReveal } from '@/components/ScrollReveal';
import { useApp } from '@/components/AppProvider';

const SWATCHES = [
  { name: 'Bg Dark', hex: '#0B0F1A', border: true },
  { name: 'Surface', hex: '#131A2B', border: true },
  { name: 'Primary', hex: '#6366F1' },
  { name: 'Violet', hex: '#8B5CF6' },
  { name: 'Cyan', hex: '#06B6D4' },
  { name: 'Emerald XP', hex: '#10B981' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Light Bg', hex: '#F8FAFC', border: true },
];

export default function UiKitPage() {
  const { toggleTheme } = useApp();

  return (
    <div style={{ padding: '44px 0 36px' }}>
      <div className="container">
        <ScrollReveal>
          <span
            className="pill-badge pill-cyan"
            style={{ marginBottom: '14px' }}
          >
            DESIGN SYSTEM • UI KIT
          </span>
          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            LuminaEdu — Визуальная система и компоненты
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '760px', marginBottom: '32px' }}
          >
            Единая палитра (Dark + Light), типографика Inter, сетка 12 колонок
            (1440 / 768 / 375 px) и переиспользуемые UI-компоненты.
          </p>
        </ScrollReveal>

        {/* ROW 1: LOGO & BREAKPOINTS */}
        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '0.9fr 1.1fr',
            gap: '24px',
            marginBottom: '36px',
          }}
        >
          <ScrollReveal>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  marginBottom: '18px',
                }}
              >
                Авторский логотип
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '20px',
                }}
              >
                <div
                  style={{
                    padding: '18px 24px',
                    borderRadius: '14px',
                    background: '#0B0F1A',
                    color: '#F8FAFC',
                    border: '1px solid rgba(148,163,184,0.18)',
                  }}
                >
                  <div className="brand-logo">
                    <span className="brand-mark">L</span>
                    <span>LuminaEdu</span>
                  </div>
                </div>

                <div
                  style={{
                    padding: '18px 28px',
                    borderRadius: '14px',
                    background: '#FFFFFF',
                    color: '#0F172A',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <div className="brand-logo">
                    <span className="brand-mark">L</span>
                    <span>LuminaEdu</span>
                  </div>
                </div>
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={80}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  marginBottom: '18px',
                }}
              >
                Адаптивные брейкпоинты (CSS Grid + Flexbox)
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '12px',
                }}
              >
                {[
                  {
                    title: 'Desktop 1440 px',
                    meta: '12 колонок • 80 px поля',
                  },
                  {
                    title: 'Tablet 768 px',
                    meta: '8 колонок • 32 px поля',
                  },
                  {
                    title: 'Mobile 375 px',
                    meta: '4 колонки • 20 px поля',
                  },
                ].map((bp) => (
                  <div
                    key={bp.title}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '13px',
                      background: 'var(--surface-card-inner)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: 'var(--cyan)',
                        marginBottom: '4px',
                      }}
                    >
                      {bp.title}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {bp.meta}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </ScrollReveal>
        </div>

        {/* COLOR PALETTE */}
        <ScrollReveal>
          <h2 className="h3-card" style={{ marginBottom: '16px' }}>
            Цветовая палитра
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
              gap: '14px',
              marginBottom: '36px',
            }}
          >
            {SWATCHES.map((sw) => (
              <div
                key={sw.hex}
                className="surface-card"
                style={{ padding: '12px', borderRadius: '16px' }}
              >
                <div
                  style={{
                    height: '64px',
                    borderRadius: '11px',
                    background: sw.hex,
                    border: sw.border
                      ? '1px solid rgba(148,163,184,0.25)'
                      : 'none',
                    marginBottom: '10px',
                  }}
                />
                <div style={{ fontSize: '13.5px', fontWeight: 700 }}>
                  {sw.name}
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {sw.hex}
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* TYPOGRAPHY & INTERACTIVE STATES */}
        <div
          className="contacts-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px',
          }}
        >
          <ScrollReveal>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  marginBottom: '18px',
                }}
              >
                Типографика — Inter
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  paddingBottom: '22px',
                  marginBottom: '22px',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 'clamp(28px, 3vw, 42px)', fontWeight: 800 }}>
                  H1 Display — 52px Bold
                </div>
                <div style={{ fontSize: '26px', fontWeight: 700 }}>
                  H2 Заголовок секции — 36px Bold
                </div>
                <div className="h3-card">
                  H3 Заголовок карточки — 20px SemiBold
                </div>
                <p className="body-regular">
                  Body Regular 16px — Основной текст описания курсов и учебных
                  модулей с комфортным межстрочным интервалом.
                </p>
                <div className="caption-meta" style={{ color: 'var(--cyan)' }}>
                  Caption 13px Medium — Метаданные, теги, длительность и XP
                </div>
              </div>

              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  marginBottom: '12px',
                }}
              >
                Анимационные эффекты (≥ 5 по заданию)
              </div>
              <ol
                style={{
                  paddingLeft: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                }}
              >
                <li>Плавное появление секций при скролле (IntersectionObserver)</li>
                <li>3D-наклон и свечение карточек курсов при наведении</li>
                <li>Анимация градиента и пульсация кнопок CTA</li>
                <li>Плавающие орбиты / анимированный фон Hero</li>
                <li>Анимация XP-шкалы и прогресс-баров траектории</li>
              </ol>
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <section className="surface-card" style={{ height: '100%' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  marginBottom: '18px',
                }}
              >
                Кнопки, бейджи и состояния полей формы
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '18px',
                }}
              >
                <button type="button" className="btn btn-primary">
                  Primary CTA
                </button>
                <button type="button" className="btn btn-secondary">
                  Secondary
                </button>
                <button
                  type="button"
                  className="btn btn-white"
                  onClick={toggleTheme}
                >
                  Light / Dark Mode
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '22px',
                }}
              >
                <span
                  className="pill-badge pill-primary"
                  style={{ textTransform: 'none' }}
                >
                  Frontend &amp; UI
                </span>
                <span
                  className="pill-badge pill-cyan"
                  style={{ textTransform: 'none' }}
                >
                  Python &amp; AI
                </span>
                <span
                  className="pill-badge pill-emerald"
                  style={{ textTransform: 'none' }}
                >
                  +250 XP
                </span>
                <span
                  className="pill-badge pill-amber"
                  style={{ textTransform: 'none' }}
                >
                  🔥 14 дней
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  marginBottom: '22px',
                }}
              >
                <input
                  type="text"
                  readOnly
                  className="form-control"
                  value=""
                  placeholder="Введите ваш email..."
                />
                <input
                  type="text"
                  readOnly
                  className="form-control is-valid"
                  value="student@tou.edu.kz   ✓ Корректный email"
                />
                <input
                  type="text"
                  readOnly
                  className="form-control is-invalid"
                  value="invalid-email   ✕ Введите корректный адрес почты"
                />
              </div>

              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: '14px',
                  background: 'var(--surface-card-inner)',
                  border: '1px solid var(--border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                  }}
                >
                  <span>Уровень 7 — Архитектор интерфейсов</span>
                  <span style={{ color: 'var(--emerald)' }}>
                    1 420 / 2 000 XP
                  </span>
                </div>
                <div className="xp-track">
                  <div className="xp-fill" style={{ width: '71%' }} />
                </div>
              </div>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
