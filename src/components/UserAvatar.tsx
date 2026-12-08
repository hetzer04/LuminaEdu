'use client';

import React from 'react';
import { SHOP_ITEMS } from '@/lib/platform-seed';
import {
  ShopItem,
  UserCustomization,
  UserRole,
} from '@/lib/platform-types';

function findShopItem(id: string | undefined, items: ShopItem[]): ShopItem | undefined {
  if (!id) return undefined;
  return items.find((i) => i.id === id) ?? SHOP_ITEMS.find((i) => i.id === id);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return (name.slice(0, 2) || 'LU').toUpperCase();
}

export function getRoleLabel(role: UserRole): string {
  if (role === 'admin') return 'Админ';
  if (role === 'mentor') return 'Ментор';
  return 'Студент';
}

export function RoleBadge({ role }: { role: UserRole }) {
  const cls =
    role === 'admin'
      ? 'role-badge role-badge-admin'
      : role === 'mentor'
        ? 'role-badge role-badge-mentor'
        : 'role-badge role-badge-student';
  const icon = role === 'admin' ? '👑' : role === 'mentor' ? '🎓' : '⚡';
  return (
    <span className={cls}>
      {icon} {getRoleLabel(role)}
    </span>
  );
}

interface UserAvatarProps {
  name: string;
  customization?: UserCustomization;
  shopItems?: ShopItem[];
  size?: number;
}

export function UserAvatar({
  name,
  customization,
  shopItems = SHOP_ITEMS,
  size = 44,
}: UserAvatarProps) {
  const frameItem = findShopItem(customization?.frameId, shopItems);
  const avatarItem = findShopItem(customization?.avatarId, shopItems);

  const frameClass = frameItem?.previewValue || 'frame-style-default';
  const emoji = avatarItem?.previewValue || '';
  const fontSize = emoji
    ? Math.round(size * 0.5)
    : Math.max(12, Math.round(size * 0.36));

  return (
    <div
      className={`avatar-shell ${frameClass}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${fontSize}px`,
      }}
      title={name}
    >
      {emoji || getInitials(name)}
    </div>
  );
}

interface CustomizedNameProps {
  name: string;
  customization?: UserCustomization;
  shopItems?: ShopItem[];
  style?: React.CSSProperties;
  showTitle?: boolean;
}

export function CustomizedName({
  name,
  customization,
  shopItems = SHOP_ITEMS,
  style,
  showTitle = false,
}: CustomizedNameProps) {
  const nameItem = findShopItem(customization?.nameColorId, shopItems);
  const titleItem = findShopItem(customization?.titleId, shopItems);
  const nameClass = nameItem?.previewValue || 'name-style-default';

  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column' }}>
      <span className={nameClass} style={{ fontWeight: 700, ...style }}>
        {name}
      </span>
      {showTitle && titleItem && (
        <span
          style={{
            fontSize: '11.5px',
            fontWeight: 600,
            color: 'var(--text-secondary)',
          }}
        >
          {titleItem.previewValue}
        </span>
      )}
    </span>
  );
}

export function getBannerBackground(
  customization?: UserCustomization,
  shopItems: ShopItem[] = SHOP_ITEMS
): string {
  const bannerItem = findShopItem(customization?.bannerId, shopItems);
  return (
    bannerItem?.previewValue ||
    'linear-gradient(135deg, rgba(99,102,241,0.22) 0%, rgba(15,23,42,0.7) 100%)'
  );
}

export function getCustomTitle(
  customization?: UserCustomization,
  shopItems: ShopItem[] = SHOP_ITEMS
): string {
  const titleItem = findShopItem(customization?.titleId, shopItems);
  return titleItem?.previewValue || 'Исследователь кода';
}
