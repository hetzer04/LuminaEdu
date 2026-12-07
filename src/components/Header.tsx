'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppProvider';

const NAV_ITEMS = [
  { href: '/', label: 'Главная' },
  { href: '/courses', label: 'Курсы' },
  { href: '/trajectory', label: 'Траектория' },
  { href: '/mentors', label: 'Менторы' },
  { href: '/contacts', label: 'Контакты' },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme, xp, level } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">L</span>
          <span>LuminaEdu</span>
        </Link>

        <nav className="main-nav" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Переключить светлую и тёмную тему"
            title="Переключить тему (сохраняется в localStorage)"
          >
            <span style={{ fontSize: '15px' }}>
              {theme === 'dark' ? '☾' : '☀'}
            </span>
            <span className="theme-label-text">
              {theme === 'dark' ? 'Dark' : 'Light'}
            </span>
          </button>

          <Link
            href="/dashboard"
            className="btn btn-primary btn-sm desktop-cabinet-btn"
            style={{ padding: '10px 18px' }}
          >
            <span>Личный кабинет</span>
          </Link>

          <button
            type="button"
            className="burger-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Открыть меню навигации"
          >
            <span>{menuOpen ? '✕' : '☰'}</span>
            <span className="burger-label-text">Меню</span>
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                style={{
                  padding: '11px 14px',
                  borderRadius: '10px',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? 'var(--badge-surface)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-primary)',
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/ui-kit"
            onClick={() => setMenuOpen(false)}
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
            }}
          >
            UI Kit • Дизайн-система
          </Link>
          <div
            style={{
              height: '1px',
              background: 'var(--border)',
              margin: '6px 0',
            }}
          />
          <Link
            href="/dashboard"
            className="btn btn-primary"
            onClick={() => setMenuOpen(false)}
            style={{ width: '100%' }}
          >
            Личный кабинет (Ур. {level} • {xp.toLocaleString('ru-RU')} XP)
          </Link>
        </div>
      </div>
    </header>
  );
}
