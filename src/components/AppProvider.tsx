'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_LEADERBOARD, LeaderboardEntry } from '@/lib/data';
import {
  INITIAL_EXTENDED_COURSES,
  INITIAL_TRAJECTORIES,
  INITIAL_USERS,
  SHOP_ITEMS,
} from '@/lib/platform-seed';
import {
  calculateLevelInfo,
  ExtendedCourse,
  PublicUser,
  sanitizeUser,
  ShopItem,
  TrajectoryTrack,
  UserCustomization,
  UserRole,
} from '@/lib/platform-types';
import { AuthModal, DemoAccountSummary } from './AuthModal';

type Theme = 'dark' | 'light';

interface BookingRecord {
  id: number;
  title: string;
  subtitle: string;
  createdAt: string;
}

export interface RichLeaderboardEntry extends LeaderboardEntry {
  role?: UserRole;
  coins?: number;
  level?: number;
  customization?: UserCustomization;
}

interface RewardToast {
  xp: number;
  coins: number;
  reason: string;
  leveledUp?: boolean;
  newLevel?: number;
}

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  user: PublicUser;
  xp: number;
  coins: number;
  level: number;
  levelStartXp: number;
  nextLevelXp: number;
  levelProgressPercent: number;
  rankTitle: string;
  streakDays: number;
  completedModules: number[];
  completedDaily: string[];
  leaderboard: RichLeaderboardEntry[];
  shopItems: ShopItem[];
  courses: ExtendedCourse[];
  trajectories: TrajectoryTrack[];
  demoAccounts: DemoAccountSummary[];
  pendingSubmissionsCount: number;
  dbConnected: boolean;
  recentBookings: BookingRecord[];
  openAuthModal: () => void;
  switchDemoRole: (userId: string) => Promise<void>;
  awardXp: (
    amount: number,
    reason: string,
    extra?: {
      coins?: number;
      moduleId?: number;
      trajectoryNode?: string;
      lessonKey?: string;
      quizKey?: string;
      dailyId?: string;
      enrollCourse?: string;
      unlockAchievement?: string;
    }
  ) => Promise<void>;
  buyShopItem: (itemId: string) => Promise<{ ok: boolean; error?: string }>;
  equipShopItem: (itemId: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfileInfo: (
    name: string,
    bio: string
  ) => Promise<{ ok: boolean; error?: string }>;
  refreshPlatform: () => Promise<void>;
  setUserDirect: (u: PublicUser) => void;
  notifyReward: (toast: RewardToast) => void;
  addLocalBooking: (record: Omit<BookingRecord, 'id' | 'createdAt'>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const FALLBACK_USER: PublicUser = sanitizeUser(INITIAL_USERS[0]);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [user, setUser] = useState<PublicUser>(FALLBACK_USER);
  const [leaderboard, setLeaderboard] = useState<RichLeaderboardEntry[]>(
    INITIAL_LEADERBOARD
  );
  const [shopItems, setShopItems] = useState<ShopItem[]>(SHOP_ITEMS);
  const [courses, setCourses] = useState<ExtendedCourse[]>(
    INITIAL_EXTENDED_COURSES
  );
  const [trajectories, setTrajectories] = useState<TrajectoryTrack[]>(
    INITIAL_TRAJECTORIES
  );
  const [demoAccounts, setDemoAccounts] = useState<DemoAccountSummary[]>([]);
  const [pendingSubmissionsCount, setPendingSubmissionsCount] =
    useState<number>(2);
  const [dbConnected, setDbConnected] = useState<boolean>(false);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [toast, setToast] = useState<RewardToast | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  const refreshPlatform = useCallback(async (explicitUserId?: string) => {
    try {
      const savedUid =
        explicitUserId ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('lumina_active_uid') || ''
          : '');
      const query = savedUid ? `?userId=${encodeURIComponent(savedUid)}` : '';
      const res = await fetch(`/api/auth${query}`, { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok && data.user) {
        setUser(data.user);
        setDbConnected(Boolean(data.dbConnected));
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (Array.isArray(data.shopItems)) setShopItems(data.shopItems);
        if (Array.isArray(data.courses)) setCourses(data.courses);
        if (Array.isArray(data.trajectories)) {
          setTrajectories(data.trajectories);
        }
        if (Array.isArray(data.demoAccounts)) {
          setDemoAccounts(data.demoAccounts);
        }
        if (typeof data.pendingSubmissionsCount === 'number') {
          setPendingSubmissionsCount(data.pendingSubmissionsCount);
        }
        try {
          localStorage.setItem('lumina_active_uid', data.user.id);
        } catch {}
      }
    } catch {
      // Keep fallback state smoothly
    }
  }, []);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('lumina_theme') as Theme | null;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
      }

      const savedBookings = localStorage.getItem('lumina_bookings');
      if (savedBookings) {
        setRecentBookings(JSON.parse(savedBookings));
      }
    } catch {}

    refreshPlatform();
  }, [refreshPlatform]);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('lumina_theme', next);
    } catch {}
  };

  const levelInfo = useMemo(() => calculateLevelInfo(user.xp), [user.xp]);

  // Backwards-compatible completedModules array for frontend-ui track
  const completedModules = useMemo(() => {
    return user.completedTrajectoryNodes
      .filter((key) => key.startsWith('frontend-ui:'))
      .map((key) => Number(key.split(':')[1]))
      .filter((n) => !Number.isNaN(n));
  }, [user.completedTrajectoryNodes]);

  const switchDemoRole = async (targetUserId: string) => {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'switch_role_demo',
        userId: targetUserId,
      }),
    });
    const data = await res.json();
    if (data?.ok && data.user) {
      setUser(data.user);
      try {
        localStorage.setItem('lumina_active_uid', data.user.id);
      } catch {}
      await refreshPlatform(data.user.id);
      setToast({
        xp: 0,
        coins: 0,
        reason: `Вы вошли как ${data.user.name} (${
          data.user.role === 'admin'
            ? 'Администратор'
            : data.user.role === 'mentor'
              ? 'Ментор'
              : 'Студент'
        })`,
      });
    }
  };

  const handleLogin = async (email: string, password: string) => {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email, password }),
    });
    const data = await res.json();
    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Ошибка входа' };
    }
    setUser(data.user);
    try {
      localStorage.setItem('lumina_active_uid', data.user.id);
    } catch {}
    await refreshPlatform(data.user.id);
    return { ok: true };
  };

  const handleRegister = async (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) => {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'register', ...payload }),
    });
    const data = await res.json();
    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Ошибка регистрации' };
    }
    setUser(data.user);
    try {
      localStorage.setItem('lumina_active_uid', data.user.id);
    } catch {}
    await refreshPlatform(data.user.id);
    setToast({
      xp: 250,
      coins: 250,
      reason: `Добро пожаловать в LuminaEdu, ${data.user.name}!`,
    });
    return { ok: true };
  };

  const awardXp = async (
    amount: number,
    reason: string,
    extra?: {
      coins?: number;
      moduleId?: number;
      trajectoryNode?: string;
      lessonKey?: string;
      quizKey?: string;
      dailyId?: string;
      enrollCourse?: string;
      unlockAchievement?: string;
    }
  ) => {
    const defaultCoins =
      extra?.coins !== undefined
        ? extra.coins
        : Math.max(15, Math.round(amount * 0.32));

    const trajectoryNode =
      extra?.trajectoryNode ||
      (extra?.moduleId ? `frontend-ui:${extra.moduleId}` : undefined);

    try {
      const res = await fetch('/api/gamification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'award',
          userId: user.id,
          xpDelta: amount,
          coinsDelta: defaultCoins,
          completedLesson: extra?.lessonKey,
          completedTrajectoryNode: trajectoryNode,
          completedQuiz: extra?.quizKey,
          completedDaily: extra?.dailyId,
          enrollCourse: extra?.enrollCourse,
          unlockAchievement: extra?.unlockAchievement,
        }),
      });
      const data = await res.json();
      if (data?.ok && data.user) {
        setUser(data.user);
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (!data.alreadyClaimed && (data.xpGranted > 0 || data.coinsGranted > 0)) {
          setToast({
            xp: data.xpGranted,
            coins: data.coinsGranted,
            reason,
            leveledUp: data.leveledUp,
            newLevel: data.newLevel,
          });
        } else if (extra?.enrollCourse) {
          setToast({
            xp: data.xpGranted || 0,
            coins: data.coinsGranted || 0,
            reason,
          });
        }
      }
    } catch {
      // Optimistic fallback
      setUser((prev) => ({
        ...prev,
        xp: prev.xp + amount,
        coins: prev.coins + defaultCoins,
      }));
      setToast({ xp: amount, coins: defaultCoins, reason });
    }
  };

  const buyShopItem = async (itemId: string) => {
    const res = await fetch('/api/gamification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'buy_item',
        userId: user.id,
        itemId,
        equipNow: true,
      }),
    });
    const data = await res.json();
    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Не удалось купить предмет.' };
    }
    setUser(data.user);
    if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
    setToast({
      xp: 0,
      coins: 0,
      reason: `Куплено и применено: «${data.item?.name ?? 'Предмет'}»!`,
    });
    return { ok: true };
  };

  const equipShopItem = async (itemId: string) => {
    const res = await fetch('/api/gamification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'equip_item',
        userId: user.id,
        itemId,
      }),
    });
    const data = await res.json();
    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Не удалось применить предмет.' };
    }
    setUser(data.user);
    if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
    return { ok: true };
  };

  const updateProfileInfo = async (name: string, bio: string) => {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_profile',
        userId: user.id,
        name,
        bio,
      }),
    });
    const data = await res.json();
    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Ошибка обновления профиля.' };
    }
    setUser(data.user);
    if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
    return { ok: true };
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const addLocalBooking = (record: Omit<BookingRecord, 'id' | 'createdAt'>) => {
    const item: BookingRecord = {
      id: Date.now(),
      title: record.title,
      subtitle: record.subtitle,
      createdAt: new Date().toLocaleString('ru-RU'),
    };
    setRecentBookings((prev) => {
      const next = [item, ...prev].slice(0, 10);
      try {
        localStorage.setItem('lumina_bookings', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        xp: user.xp,
        coins: user.coins,
        level: levelInfo.level,
        levelStartXp: levelInfo.levelStartXp,
        nextLevelXp: levelInfo.nextLevelXp,
        levelProgressPercent: levelInfo.progressPercent,
        rankTitle: levelInfo.rankTitle,
        streakDays: user.streakDays,
        completedModules,
        completedDaily: user.completedDaily,
        leaderboard,
        shopItems,
        courses,
        trajectories,
        demoAccounts,
        pendingSubmissionsCount,
        dbConnected,
        recentBookings,
        openAuthModal: () => setAuthModalOpen(true),
        switchDemoRole,
        awardXp,
        buyShopItem,
        equipShopItem,
        updateProfileInfo,
        refreshPlatform: () => refreshPlatform(user.id),
        setUserDirect: setUser,
        notifyReward: setToast,
        addLocalBooking,
      }}
    >
      {children}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUserId={user.id}
        demoAccounts={demoAccounts}
        onSwitchDemo={switchDemoRole}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      {toast && (
        <div
          className="xp-toast"
          role="status"
          aria-live="polite"
          style={{
            borderColor: toast.leveledUp ? 'var(--amber)' : 'var(--emerald)',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {toast.xp > 0 && (
              <span
                style={{
                  background: 'rgba(16, 185, 129, 0.16)',
                  color: 'var(--emerald)',
                  fontWeight: 800,
                  padding: '6px 10px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                }}
              >
                +{toast.xp} XP
              </span>
            )}
            {toast.coins > 0 && (
              <span
                style={{
                  background: 'rgba(245, 158, 11, 0.16)',
                  color: 'var(--amber)',
                  fontWeight: 800,
                  padding: '6px 10px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                }}
              >
                +{toast.coins} 🪙
              </span>
            )}
            {toast.xp === 0 && toast.coins === 0 && (
              <span
                style={{
                  background: 'rgba(99, 102, 241, 0.18)',
                  color: '#818cf8',
                  fontWeight: 800,
                  padding: '6px 10px',
                  borderRadius: '10px',
                  fontSize: '14px',
                }}
              >
                ✦
              </span>
            )}
          </div>
          <div>
            {toast.leveledUp && (
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '13px',
                  color: 'var(--amber)',
                  marginBottom: '2px',
                }}
              >
                🎉 НОВЫЙ УРОВЕНЬ {toast.newLevel}! (+75 🪙 бонус)
              </div>
            )}
            <div style={{ fontWeight: 700, fontSize: '14px' }}>{toast.reason}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Прогресс и баланс синхронизированы
            </div>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
