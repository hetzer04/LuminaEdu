'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ShopCategory, ShopItem, UserCustomization } from '@/lib/platform-types';
import { useApp } from '@/components/AppProvider';
import { ScrollReveal } from '@/components/ScrollReveal';
import {
  CustomizedName,
  getBannerBackground,
  getCustomTitle,
  RoleBadge,
  UserAvatar,
} from '@/components/UserAvatar';

const CATEGORIES: { id: 'all' | ShopCategory; label: string }[] = [
  { id: 'all', label: '✦ Все предметы' },
  { id: 'frame', label: '🖼 Рамки аватара' },
  { id: 'banner', label: '🌌 Баннеры профиля' },
  { id: 'title', label: '👑 Титулы' },
  { id: 'nameColor', label: '🎨 Стиль никнейма' },
  { id: 'avatar', label: '🦊 Значки аватара' },
];

const RARITY_LABELS: Record<ShopItem['rarity'], string> = {
  common: 'Базовый',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный ★',
};

export default function ShopPage() {
  const {
    user,
    coins,
    level,
    xp,
    shopItems,
    buyShopItem,
    equipShopItem,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<'all' | ShopCategory>(
    'all'
  );
  const [previewOverride, setPreviewOverride] =
    useState<Partial<UserCustomization> | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return shopItems;
    return shopItems.filter((item) => item.category === activeCategory);
  }, [shopItems, activeCategory]);

  const effectivePreview: UserCustomization = {
    ...user.customization,
    ...(previewOverride ?? {}),
  };

  const isEquipped = (item: ShopItem) => {
    const c = user.customization;
    if (item.category === 'frame') return c.frameId === item.id;
    if (item.category === 'banner') return c.bannerId === item.id;
    if (item.category === 'title') return c.titleId === item.id;
    if (item.category === 'nameColor') return c.nameColorId === item.id;
    if (item.category === 'avatar') return c.avatarId === item.id;
    return false;
  };

  const handlePreviewItem = (item: ShopItem) => {
    const map: Record<ShopCategory, keyof UserCustomization> = {
      frame: 'frameId',
      banner: 'bannerId',
      title: 'titleId',
      nameColor: 'nameColorId',
      avatar: 'avatarId',
    };
    setPreviewOverride((prev) => ({
      ...(prev ?? {}),
      [map[item.category]]: item.id,
    }));
  };

  const handleAction = async (item: ShopItem) => {
    setErrorMsg('');
    setBusyId(item.id);
    try {
      const owned = user.inventory.includes(item.id) || item.price === 0;
      if (owned) {
        const res = await equipShopItem(item.id);
        if (!res.ok) setErrorMsg(res.error || 'Ошибка экипировки.');
        else setPreviewOverride(null);
      } else {
        const res = await buyShopItem(item.id);
        if (!res.ok) setErrorMsg(res.error || 'Недостаточно монет.');
        else setPreviewOverride(null);
      }
    } finally {
      setBusyId(null);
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
            <span className="pill-badge pill-amber">
              🪙 МАГАЗИН КАСТОМИЗАЦИИ LUMINAEDU
            </span>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span
                className="coin-pill"
                style={{ fontSize: '15px', padding: '8px 16px' }}
              >
                🪙 Ваш баланс: {coins.toLocaleString('ru-RU')} монет
              </span>
              <Link href="/dashboard" className="btn btn-secondary btn-sm">
                В профиль →
              </Link>
            </div>
          </div>

          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            Кастомизация профиля за монеты
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '760px', marginBottom: '26px' }}
          >
            Зарабатывайте монеты 🪙 за прохождение уроков, модулей траекторий,
            ежедневных заданий и проверку домашек ментором. Открывайте
            анимированные рамки, баннеры, редкие титулы и градиентные никнеймы —
            они отображаются в профиле, рейтинге и во всех чатах!
          </p>
        </ScrollReveal>

        {/* LIVE PROFILE PREVIEW SHOWCASE */}
        <ScrollReveal delayMs={60}>
          <section
            className="surface-card"
            style={{
              background: getBannerBackground(effectivePreview, shopItems),
              border: '1.5px solid var(--border-strong)',
              padding: '28px 32px',
              marginBottom: '28px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '18px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                <UserAvatar
                  name={user.name}
                  customization={effectivePreview}
                  shopItems={shopItems}
                  size={74}
                />
                <div
                  style={{
                    background: 'rgba(11, 15, 26, 0.56)',
                    backdropFilter: 'blur(12px)',
                    padding: '14px 20px',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                      marginBottom: '4px',
                    }}
                  >
                    <CustomizedName
                      name={user.name}
                      customization={effectivePreview}
                      shopItems={shopItems}
                      style={{ fontSize: '21px', fontWeight: 800 }}
                    />
                    <RoleBadge role={user.role} />
                  </div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      color: '#e2e8f0',
                      fontWeight: 600,
                    }}
                  >
                    {getCustomTitle(effectivePreview, shopItems)} • Уровень{' '}
                    {level} ({xp.toLocaleString('ru-RU')} XP)
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(11, 15, 26, 0.62)',
                  backdropFilter: 'blur(10px)',
                  padding: '12px 16px',
                  borderRadius: '14px',
                  color: '#f8fafc',
                  fontSize: '13px',
                }}
              >
                {previewOverride ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>👁 Режим примерки образа</span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPreviewOverride(null)}
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                    >
                      Сбросить примерку
                    </button>
                  </div>
                ) : (
                  <span>✦ Живой предпросмотр вашей карточки профиля и чата</span>
                )}
              </div>
            </div>
          </section>
        </ScrollReveal>

        {errorMsg && (
          <div
            style={{
              padding: '13px 18px',
              borderRadius: '13px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid var(--danger)',
              color: 'var(--danger)',
              fontWeight: 600,
              marginBottom: '20px',
            }}
          >
            ⚠ {errorMsg}
          </div>
        )}

        {/* FILTER TABS */}
        <div
          className="surface-card"
          style={{
            padding: '14px 18px',
            borderRadius: '16px',
            marginBottom: '26px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={
                activeCategory === cat.id
                  ? 'btn btn-primary btn-sm'
                  : 'btn btn-secondary btn-sm'
              }
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ITEMS GRID */}
        <div className="courses-grid">
          {filteredItems.map((item) => {
            const owned =
              user.inventory.includes(item.id) || item.price === 0;
            const equipped = isEquipped(item);
            const canAfford = coins >= item.price;

            return (
              <article
                key={item.id}
                className="surface-card"
                style={{
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: equipped
                    ? '1.5px solid var(--emerald)'
                    : owned
                      ? '1px solid var(--border-strong)'
                      : '1px solid var(--border)',
                }}
              >
                <div>
                  {/* TOP RARITY & CATEGORY */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '14px',
                    }}
                  >
                    <span
                      className={`pill-badge rarity-${item.rarity}`}
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      {RARITY_LABELS[item.rarity]}
                    </span>
                    <span
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 800,
                        color: owned ? 'var(--emerald)' : 'var(--amber)',
                      }}
                    >
                      {owned
                        ? '✓ В коллекции'
                        : `${item.price} 🪙`}
                    </span>
                  </div>

                  {/* VISUAL ITEM PREVIEW */}
                  <div
                    onClick={() => handlePreviewItem(item)}
                    title="Нажмите, чтобы примерить на карточке сверху"
                    style={{
                      height: '104px',
                      borderRadius: '14px',
                      marginBottom: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background:
                        item.category === 'banner'
                          ? item.previewValue
                          : 'var(--surface-card-inner)',
                      border: '1px solid var(--border)',
                      padding: '12px',
                    }}
                  >
                    {item.category === 'frame' && (
                      <UserAvatar
                        name={user.name}
                        customization={{
                          ...user.customization,
                          frameId: item.id,
                        }}
                        shopItems={shopItems}
                        size={60}
                      />
                    )}
                    {item.category === 'avatar' && (
                      <UserAvatar
                        name={user.name}
                        customization={{
                          ...user.customization,
                          avatarId: item.id,
                        }}
                        shopItems={shopItems}
                        size={60}
                      />
                    )}
                    {item.category === 'banner' && (
                      <span
                        style={{
                          background: 'rgba(11,15,26,0.55)',
                          color: '#fff',
                          padding: '5px 12px',
                          borderRadius: '99px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                        }}
                      >
                        Баннер профиля
                      </span>
                    )}
                    {item.category === 'title' && (
                      <span
                        className="pill-badge pill-primary"
                        style={{ textTransform: 'none', fontSize: '14px' }}
                      >
                        {item.previewValue}
                      </span>
                    )}
                    {item.category === 'nameColor' && (
                      <span
                        className={item.previewValue}
                        style={{ fontSize: '20px', fontWeight: 800 }}
                      >
                        {user.name}
                      </span>
                    )}
                  </div>

                  <h3 className="h3-card" style={{ marginBottom: '6px' }}>
                    {item.name}
                  </h3>
                  <p
                    style={{
                      fontSize: '13.5px',
                      color: 'var(--text-secondary)',
                      marginBottom: '18px',
                    }}
                  >
                    {item.description}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handlePreviewItem(item)}
                  >
                    👁 Примерить
                  </button>

                  <button
                    type="button"
                    disabled={equipped || busyId === item.id || (!owned && !canAfford)}
                    onClick={() => handleAction(item)}
                    className={
                      equipped
                        ? 'btn btn-secondary btn-sm'
                        : 'btn btn-primary btn-sm'
                    }
                    style={{
                      flex: 1,
                      opacity: !owned && !canAfford ? 0.55 : 1,
                    }}
                  >
                    {busyId === item.id
                      ? '...'
                      : equipped
                        ? '✓ Надето'
                        : owned
                          ? 'Надеть'
                          : `Купить • ${item.price} 🪙`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
