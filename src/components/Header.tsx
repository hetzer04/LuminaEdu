'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppProvider';
import { RoleBadge, UserAvatar } from './UserAvatar';

export function Header() {
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    user,
    xp,
    coins,
    level,
    shopItems,
    pendingSubmissionsCount,
    openAuthModal,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Главная' },
    { href: '/courses', label: 'Курсы' },
    { href: '/trajectory', label: 'Траектории' },
    { href: '/shop', label: 'Магазин 🪙' },
    { href: '/chat', label: 'Чаты и группы' },
  ];

  if (user.role === 'mentor' || user.role === 'admin') {
    navItems.push({
      href: '/mentor',
      label:
        pendingSubmissionsCount > 0
          ? `Ревью (${pendingSubmissionsCount})`
          : 'Панель ментора',
    });
  }

  if (user.role === 'admin') {
    navItems.push({
      href: '/admin',
      label: 'Админ',
    });
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">L</span>
          <span>LuminaEdu</span>
        </Link>

        <nav
          className="main-nav"
          aria-label="Основная навигация"
          style={{ gap: '20px' }}
        >
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive ? 'active' : ''}`}
                style={{ whiteSpace: 'nowrap' }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions" style={{ gap: '9px' }}>
          <Link
            href="/shop"
            className="coin-pill desktop-cabinet-btn"
            title="Баланс монет для кастомизации профиля"
          >
            <span>🪙</span>
            <span>{coins.toLocaleString('ru-RU')}</span>
          </Link>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Переключить светлую и тёмную тему"
            title="Переключить тему"
          >
            <span style={{ fontSize: '15px' }}>
              {theme === 'dark' ? '☾' : '☀'}
            </span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm desktop-cabinet-btn"
            onClick={openAuthModal}
            style={{ padding: '7px 11px' }}
            title="Сменить роль (Студент / Ментор / Админ) или войти"
          >
            <RoleBadge role={user.role} />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              ▾
            </span>
          </button>

          <Link
            href="/dashboard"
            className="desktop-cabinet-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '9px',
              padding: '5px 13px 5px 6px',
              borderRadius: '999px',
              background: 'var(--surface)',
              border: '1px solid var(--border-strong)',
            }}
            title="Открыть профиль и кастомизацию"
          >
            <UserAvatar
              name={user.name}
              customization={user.customization}
              shopItems={shopItems}
              size={32}
            />
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700 }}>
                {user.name.split(' ')[0]}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--emerald)',
                  fontWeight: 700,
                }}
              >
                Ур. {level} • {xp} XP
              </div>
            </div>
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
            gap: '9px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: '12px',
              background: 'var(--surface-card-inner)',
              border: '1px solid var(--border)',
              marginBottom: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UserAvatar
                name={user.name}
                customization={user.customization}
                shopItems={shopItems}
                size={38}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>
                  {user.name}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Ур. {level} • {xp} XP • 🪙 {coins}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setMenuOpen(false);
                openAuthModal();
              }}
            >
              Роль ▾
            </button>
          </div>

          {navItems.map((item) => {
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
            href="/mentors"
            onClick={() => setMenuOpen(false)}
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
            }}
          >
            Команда менторов
          </Link>
          <Link
            href="/contacts"
            onClick={() => setMenuOpen(false)}
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
            }}
          >
            Контакты и FAQ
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
            Личный кабинет (Ур. {level} • 🪙 {coins})
          </Link>
        </div>
      </div>
    </header>
  );
}
