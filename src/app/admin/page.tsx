'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  calculateLevelInfo,
  ItemRarity,
  PublicUser,
  ShopCategory,
  UserRole,
} from '@/lib/platform-types';
import { useApp } from '@/components/AppProvider';
import { ScrollReveal } from '@/components/ScrollReveal';
import {
  CustomizedName,
  RoleBadge,
  UserAvatar,
} from '@/components/UserAvatar';

interface PlatformStats {
  totalUsers: number;
  studentsCount: number;
  mentorsCount: number;
  adminsCount: number;
  coursesCount: number;
  trajectoriesCount: number;
  pendingSubmissions: number;
  messagesCount: number;
  totalCoinsCirculation: number;
}

export default function AdminPanelPage() {
  const {
    user,
    courses,
    shopItems,
    switchDemoRole,
    refreshPlatform,
    notifyReward,
  } = useApp();

  const [tab, setTab] = useState<'users' | 'courses' | 'shop'>('users');
  const [usersList, setUsersList] = useState<PublicUser[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);

  // Course creation state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState<
    'dev' | 'design' | 'ai' | 'security'
  >('dev');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseDuration, setCourseDuration] = useState('3.5 мес');
  const [courseLevel, setCourseLevel] = useState('Junior / Middle');
  const [courseXp, setCourseXp] = useState(2500);
  const [courseCoins, setCourseCoins] = useState(600);
  const [coursePrice, setCoursePrice] = useState(48000);
  const [courseTags, setCourseTags] = useState('Next.js, WebGL, TypeScript');
  const [courseSyllabus, setCourseSyllabus] = useState(
    'Модуль 1: Архитектура интерактивного приложения\nМодуль 2: Продвинутая геймификация и анимации\nМодуль 3: Интеграция БД и деплой'
  );
  const [courseMsg, setCourseMsg] = useState('');

  // New shop item state
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemCategory, setItemCategory] = useState<ShopCategory>('title');
  const [itemRarity, setItemRarity] = useState<ItemRarity>('legendary');
  const [itemPrice, setItemPrice] = useState(450);
  const [itemPreview, setItemPreview] = useState('⚡ Магистр Lumina 2026');
  const [shopMsg, setShopMsg] = useState('');

  const isAdmin = user.role === 'admin';

  const loadAdminData = useCallback(async () => {
    if (user.role !== 'admin') return;
    try {
      const res = await fetch(
        `/api/admin?actorId=${encodeURIComponent(user.id)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (data?.ok) {
        if (Array.isArray(data.users)) setUsersList(data.users);
        if (data.stats) setStats(data.stats);
      }
    } catch {}
  }, [user.id, user.role]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!isAdmin) {
    return (
      <div className="container" style={{ padding: '64px 0' }}>
        <div
          className="surface-card"
          style={{ maxWidth: '620px', margin: '0 auto', textAlign: 'center' }}
        >
          <span className="pill-badge pill-amber" style={{ marginBottom: '12px' }}>
            👑 ДОСТУП ТОЛЬКО ДЛЯ АДМИНИСТРАТОРА
          </span>
          <h1 className="h2-section" style={{ marginBottom: '12px' }}>
            Центр управления платформой LuminaEdu
          </h1>
          <p className="body-regular" style={{ marginBottom: '22px' }}>
            Сейчас вы вошли как <strong>{user.name}</strong>. Переключитесь на
            аккаунт Администратора в один клик, чтобы управлять ролями
            пользователей (`student` / `mentor` / `admin`), начислять монеты,
            создавать курсы и управлять магазином кастомизации!
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => switchDemoRole('admin-aigerim')}
            >
              👑 Войти как Администратор (Айгерим Нурланова)
            </button>
            <Link href="/dashboard" className="btn btn-secondary">
              В личный кабинет
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleChangeRole = async (targetUserId: string, newRole: UserRole) => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'change_user_role',
        actorId: user.id,
        targetUserId,
        newRole,
      }),
    });
    const data = await res.json();
    if (data?.ok && Array.isArray(data.users)) {
      setUsersList(data.users);
      await refreshPlatform();
      notifyReward({
        xp: 0,
        coins: 0,
        reason: `Роль пользователя успешно изменена на «${newRole}»`,
      });
    }
  };

  const handleGrantBonus = async (targetUserId: string, targetName: string) => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'grant_user_bonus',
        actorId: user.id,
        targetUserId,
        xpDelta: 250,
        coinsDelta: 150,
      }),
    });
    const data = await res.json();
    if (data?.ok && Array.isArray(data.users)) {
      setUsersList(data.users);
      await refreshPlatform();
      loadAdminData();
      notifyReward({
        xp: 0,
        coins: 0,
        reason: `Начислено +250 XP и +150 🪙 пользователю ${targetName}`,
      });
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCourseMsg('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_course',
        actorId: user.id,
        title: courseTitle,
        categorySlug: courseCategory,
        shortDesc: courseDesc,
        duration: courseDuration,
        level: courseLevel,
        xp: courseXp,
        coinsReward: courseCoins,
        price: coursePrice,
        tags: courseTags,
        syllabus: courseSyllabus,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      setCourseTitle('');
      setCourseDesc('');
      setCourseMsg('✓ Курс успешно опубликован в каталоге!');
      await refreshPlatform();
      loadAdminData();
    }
  };

  const handleDeleteCourse = async (slug: string) => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'delete_course',
        actorId: user.id,
        slug,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      await refreshPlatform();
      loadAdminData();
    }
  };

  const handleCreateShopItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setShopMsg('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_shop_item',
        actorId: user.id,
        name: itemName,
        description: itemDesc,
        category: itemCategory,
        rarity: itemRarity,
        price: itemPrice,
        previewValue: itemPreview,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      setItemName('');
      setItemDesc('');
      setShopMsg('✓ Новый предмет добавлен в витрину Магазина кастомизации!');
      await refreshPlatform();
    }
  };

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
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <RoleBadge role="admin" />
              <span className="pill-badge pill-primary">
                ADMIN CONTROL CENTER
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link href="/mentor" className="btn btn-secondary btn-sm">
                🎓 Ревью работ →
              </Link>
              <Link href="/chat" className="btn btn-secondary btn-sm">
                💬 Модерация чатов →
              </Link>
            </div>
          </div>

          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            Админ-панель платформы
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '740px', marginBottom: '26px' }}
          >
            Полный контроль над ролями пользователей (`student`, `mentor`,
            `admin`), экономикой монет 🪙, каталогом интерактивных курсов и
            предметами кастомизации.
          </p>
        </ScrollReveal>

        {/* METRICS CARDS */}
        {stats && (
          <div
            className="steps-grid"
            style={{ marginBottom: '26px' }}
          >
            <div className="surface-card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Пользователи по ролям
              </div>
              <div
                style={{ fontSize: '26px', fontWeight: 800, margin: '4px 0' }}
              >
                {stats.totalUsers} аккаунтов
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--cyan)' }}>
                Студентов: {stats.studentsCount} • Менторов: {stats.mentorsCount}{' '}
                • Админов: {stats.adminsCount}
              </div>
            </div>

            <div className="surface-card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Образовательный контент
              </div>
              <div
                style={{ fontSize: '26px', fontWeight: 800, margin: '4px 0' }}
              >
                {stats.coursesCount} курсов
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--emerald)' }}>
                Карьерных траекторий: {stats.trajectoriesCount}
              </div>
            </div>

            <div className="surface-card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Экономика геймификации
              </div>
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 800,
                  margin: '4px 0',
                  color: 'var(--amber)',
                }}
              >
                🪙 {stats.totalCoinsCirculation.toLocaleString('ru-RU')}
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Предметов в магазине: {shopItems.length}
              </div>
            </div>

            <div className="surface-card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Активность сообщества
              </div>
              <div
                style={{ fontSize: '26px', fontWeight: 800, margin: '4px 0' }}
              >
                {stats.messagesCount} сообщ.
              </div>
              <div style={{ fontSize: '12.5px', color: '#818cf8' }}>
                Работ ожидают ревью: {stats.pendingSubmissions}
              </div>
            </div>
          </div>
        )}

        {/* TABS */}
        <div
          className="surface-card"
          style={{
            padding: '14px 18px',
            borderRadius: '16px',
            marginBottom: '26px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('users')}
            className={
              tab === 'users'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
          >
            👥 Роли и пользователи ({usersList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('courses')}
            className={
              tab === 'courses'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
          >
            📚 Управление курсами ({courses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={
              tab === 'shop'
                ? 'btn btn-primary btn-sm'
                : 'btn btn-secondary btn-sm'
            }
          >
            🪙 Добавить предмет в Магазин
          </button>
        </div>

        {/* TAB 1: USERS & ROLES */}
        {tab === 'users' && (
          <section className="surface-card">
            <h2 className="h3-card" style={{ marginBottom: '16px' }}>
              Управление ролями и балансом участников
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {usersList.map((u) => {
                const lvl = calculateLevelInfo(u.xp).level;
                return (
                  <div
                    key={u.id}
                    style={{
                      padding: '14px 18px',
                      borderRadius: '15px',
                      background: 'var(--surface-card-inner)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '14px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '13px',
                      }}
                    >
                      <UserAvatar
                        name={u.name}
                        customization={u.customization}
                        shopItems={shopItems}
                        size={46}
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
                            name={u.name}
                            customization={u.customization}
                            shopItems={shopItems}
                          />
                          <RoleBadge role={u.role} />
                        </div>
                        <div
                          style={{
                            fontSize: '12.5px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {u.email} • Уровень {lvl} •{' '}
                          <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                            {u.xp} XP
                          </span>{' '}
                          •{' '}
                          <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
                            {u.coins} 🪙
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <select
                        className="form-control"
                        value={u.role}
                        onChange={(e) =>
                          handleChangeRole(u.id, e.target.value as UserRole)
                        }
                        style={{
                          width: 'auto',
                          padding: '8px 12px',
                          fontSize: '13px',
                        }}
                      >
                        <option value="student">Роль: Студент</option>
                        <option value="mentor">Роль: Ментор</option>
                        <option value="admin">Роль: Админ</option>
                      </select>

                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleGrantBonus(u.id, u.name)}
                      >
                        +250 XP / +150 🪙
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: COURSES CRUD */}
        {tab === 'courses' && (
          <div
            className="contacts-layout"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '24px',
              alignItems: 'start',
            }}
          >
            <section className="surface-card">
              <h2 className="h3-card" style={{ marginBottom: '16px' }}>
                + Создать новый курс
              </h2>
              <form
                onSubmit={handleCreateCourse}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div className="form-group">
                  <label className="form-label">Название курса</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="Three.js & 3D Web-анимация"
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '10px',
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Категория</label>
                    <select
                      className="form-control"
                      value={courseCategory}
                      onChange={(e) =>
                        setCourseCategory(
                          e.target.value as 'dev' | 'design' | 'ai' | 'security'
                        )
                      }
                    >
                      <option value="dev">Разработка</option>
                      <option value="design">Дизайн</option>
                      <option value="ai">Data & AI</option>
                      <option value="security">Security</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Срок</label>
                    <input
                      type="text"
                      className="form-control"
                      value={courseDuration}
                      onChange={(e) => setCourseDuration(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Уровень</label>
                    <input
                      type="text"
                      className="form-control"
                      value={courseLevel}
                      onChange={(e) => setCourseLevel(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Описание программы</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    required
                    value={courseDesc}
                    onChange={(e) => setCourseDesc(e.target.value)}
                    placeholder="Шейдеры, интерактивные 3D-сцены в браузере и оптимизация рендеринга..."
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '10px',
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Награда XP</label>
                    <input
                      type="number"
                      className="form-control"
                      value={courseXp}
                      onChange={(e) => setCourseXp(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Монеты 🪙</label>
                    <input
                      type="number"
                      className="form-control"
                      value={courseCoins}
                      onChange={(e) => setCourseCoins(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Цена (₸/мес)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={coursePrice}
                      onChange={(e) => setCoursePrice(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Теги (через запятую)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={courseTags}
                    onChange={(e) => setCourseTags(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Уроки / модули (по одному в строке)
                  </label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={courseSyllabus}
                    onChange={(e) => setCourseSyllabus(e.target.value)}
                  />
                </div>

                {courseMsg && (
                  <div className="validation-msg valid">{courseMsg}</div>
                )}

                <button type="submit" className="btn btn-primary">
                  Опубликовать курс в каталоге
                </button>
              </form>
            </section>

            <section className="surface-card">
              <h2 className="h3-card" style={{ marginBottom: '16px' }}>
                Активные курсы ({courses.length})
              </h2>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                {courses.map((c) => (
                  <div
                    key={c.slug}
                    style={{
                      padding: '13px 15px',
                      borderRadius: '13px',
                      background: 'var(--surface-card-inner)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14.5px' }}>
                        {c.title}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {c.category} • {c.lessons.length} ур. • +{c.xp} XP • +
                        {c.coinsReward} 🪙
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Открыть
                      </Link>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => handleDeleteCourse(c.slug)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: SHOP ITEM CREATOR */}
        {tab === 'shop' && (
          <section className="surface-card" style={{ maxWidth: '680px' }}>
            <h2 className="h3-card" style={{ marginBottom: '16px' }}>
              🪙 Добавить предмет в Магазин кастомизации
            </h2>
            <form
              onSubmit={handleCreateShopItem}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <div className="form-group">
                  <label className="form-label">Категория предмета</label>
                  <select
                    className="form-control"
                    value={itemCategory}
                    onChange={(e) => {
                      const cat = e.target.value as ShopCategory;
                      setItemCategory(cat);
                      if (cat === 'title') setItemPreview('⚡ Магистр Lumina');
                      if (cat === 'avatar') setItemPreview('🦄');
                      if (cat === 'banner')
                        setItemPreview(
                          'linear-gradient(135deg, #0f172a 0%, #6366f1 50%, #22d3ee 100%)'
                        );
                      if (cat === 'frame') setItemPreview('frame-style-plasma');
                      if (cat === 'nameColor')
                        setItemPreview('name-style-mythic');
                    }}
                  >
                    <option value="title">Титул профиля</option>
                    <option value="avatar">Эмодзи-значок аватара</option>
                    <option value="banner">CSS-градиент баннера</option>
                    <option value="frame">Стиль рамки аватара</option>
                    <option value="nameColor">Градиент никнейма</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Редкость</label>
                  <select
                    className="form-control"
                    value={itemRarity}
                    onChange={(e) =>
                      setItemRarity(e.target.value as ItemRarity)
                    }
                  >
                    <option value="common">Базовый</option>
                    <option value="rare">Редкий</option>
                    <option value="epic">Эпический</option>
                    <option value="legendary">Легендарный ★</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.5fr 1fr',
                  gap: '12px',
                }}
              >
                <div className="form-group">
                  <label className="form-label">Название предмета</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="Титул «Магистр Веб-Анимации»"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Стоимость (монет 🪙)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Значение отображения (текст титула / эмодзи / CSS-градиент)
                </label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={itemPreview}
                  onChange={(e) => setItemPreview(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Описание для витрины</label>
                <input
                  type="text"
                  className="form-control"
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Уникальная награда сезона для лучших выпускников."
                />
              </div>

              {shopMsg && <div className="validation-msg valid">{shopMsg}</div>}

              <button type="submit" className="btn btn-primary">
                Добавить товар в Магазин
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
