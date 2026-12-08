'use client';

import React, { useState } from 'react';
import { UserCustomization, UserRole } from '@/lib/platform-types';
import { CustomizedName, RoleBadge, UserAvatar } from './UserAvatar';

export interface DemoAccountSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  level: number;
  xp: number;
  coins: number;
  customization: UserCustomization;
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  currentUserId: string;
  demoAccounts: DemoAccountSummary[];
  onSwitchDemo: (userId: string) => Promise<void>;
  onLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onRegister: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export function AuthModal({
  open,
  onClose,
  currentUserId,
  demoAccounts,
  onSwitchDemo,
  onLogin,
  onRegister,
}: AuthModalProps) {
  const [tab, setTab] = useState<'roles' | 'login' | 'register'>('roles');
  const [email, setEmail] = useState('student@lumina.edu');
  const [password, setPassword] = useState('123456');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await onLogin(email, password);
      if (!res.ok) {
        setError(res.error || 'Не удалось войти.');
      } else {
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await onRegister({ name, email, password, role });
      if (!res.ok) {
        setError(res.error || 'Не удалось создать аккаунт.');
      } else {
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Аккаунт и переключение ролей"
    >
      <div
        className="modal-panel"
        style={{ maxWidth: '610px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <div>
            <span className="pill-badge pill-primary" style={{ marginBottom: '6px' }}>
              🔐 РОЛИ И АВТОРИЗАЦИЯ LUMINAEDU
            </span>
            <h3 style={{ fontSize: '22px', fontWeight: 800 }}>
              Управление аккаунтом и ролью
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        {/* TABS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          <button
            type="button"
            className={
              tab === 'roles' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'
            }
            onClick={() => {
              setError('');
              setTab('roles');
            }}
          >
            ⚡ Быстрая смена роли
          </button>
          <button
            type="button"
            className={
              tab === 'login' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'
            }
            onClick={() => {
              setError('');
              setTab('login');
            }}
          >
            Вход по Email
          </button>
          <button
            type="button"
            className={
              tab === 'register'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
            onClick={() => {
              setError('');
              setTab('register');
              setEmail('');
              setPassword('');
            }}
          >
            Регистрация
          </button>
        </div>

        {tab === 'roles' && (
          <div>
            <p
              style={{
                fontSize: '13.5px',
                color: 'var(--text-secondary)',
                marginBottom: '14px',
              }}
            >
              Переключайтесь между ролями <strong>Студента</strong>,{' '}
              <strong>Ментора</strong> и <strong>Администратора</strong> в один
              клик, чтобы проверить обучение, код-ревью домашек, управление
              курсами и модерацию групповых чатов:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {demoAccounts.map((acc) => {
                const isActive = acc.id === currentUserId;
                return (
                  <div
                    key={acc.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '12px 15px',
                      borderRadius: '15px',
                      background: isActive
                        ? 'rgba(99, 102, 241, 0.14)'
                        : 'var(--surface-card-inner)',
                      border: isActive
                        ? '1.5px solid var(--primary)'
                        : '1px solid var(--border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <UserAvatar
                        name={acc.name}
                        customization={acc.customization}
                        size={44}
                      />
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <CustomizedName
                            name={acc.name}
                            customization={acc.customization}
                          />
                          <RoleBadge role={acc.role} />
                        </div>
                        <div
                          style={{
                            fontSize: '12.5px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {acc.email} • Ур. {acc.level} • {acc.xp.toLocaleString('ru-RU')} XP •{' '}
                          <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
                            {acc.coins} 🪙
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={loading || isActive}
                      className={
                        isActive ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'
                      }
                      onClick={async () => {
                        setLoading(true);
                        try {
                          await onSwitchDemo(acc.id);
                          onClose();
                        } finally {
                          setLoading(false);
                        }
                      }}
                    >
                      {isActive ? '✓ Активен' : 'Войти'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'login' && (
          <form
            onSubmit={handleLoginSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div className="form-group">
              <label className="form-label">Email аккаунта</label>
              <input
                type="email"
                className="form-control"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@lumina.edu"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Пароль (для демо-аккаунтов: 123456)</label>
              <input
                type="password"
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>

            {error && <div className="validation-msg invalid">⚠ {error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%' }}
            >
              {loading ? 'Вход...' : 'Войти в платформу'}
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form
            onSubmit={handleRegisterSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div className="form-group">
              <label className="form-label">Имя и фамилия</label>
              <input
                type="text"
                className="form-control"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Данияр Касымов"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="daniyar@tou.edu.kz"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Пароль (от 4 символов)</label>
              <input
                type="password"
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Придумайте пароль"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Выберите роль на платформе</label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                }}
              >
                {(
                  [
                    { key: 'student', label: '⚡ Студент' },
                    { key: 'mentor', label: '🎓 Ментор' },
                    { key: 'admin', label: '👑 Админ' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRole(r.key)}
                    className={
                      role === r.key
                        ? 'btn btn-primary btn-sm'
                        : 'btn btn-secondary btn-sm'
                    }
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="validation-msg invalid">⚠ {error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%' }}
            >
              {loading
                ? 'Создание профиля...'
                : 'Создать аккаунт (+250 XP и +250 🪙 бонус)'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
