'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_LEADERBOARD, LeaderboardEntry } from '@/lib/data';

type Theme = 'dark' | 'light';

interface BookingRecord {
  id: number;
  title: string;
  subtitle: string;
  createdAt: string;
}

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  xp: number;
  level: number;
  nextLevelXp: number;
  streakDays: number;
  completedModules: number[];
  completedDaily: string[];
  leaderboard: LeaderboardEntry[];
  dbConnected: boolean;
  recentBookings: BookingRecord[];
  awardXp: (amount: number, reason: string, extra?: { moduleId?: number; dailyId?: string }) => void;
  addLocalBooking: (record: Omit<BookingRecord, 'id' | 'createdAt'>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [xp, setXp] = useState<number>(1420);
  const [level, setLevel] = useState<number>(7);
  const [nextLevelXp, setNextLevelXp] = useState<number>(2000);
  const [streakDays] = useState<number>(14);
  const [completedModules, setCompletedModules] = useState<number[]>([1, 2]);
  const [completedDaily, setCompletedDaily] = useState<string[]>(['flexbox-header']);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);
  const [dbConnected, setDbConnected] = useState<boolean>(false);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [toast, setToast] = useState<{ amount: number; reason: string } | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('lumina_theme') as Theme | null;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
      }

      const savedXp = localStorage.getItem('lumina_xp');
      if (savedXp) {
        const parsedXp = Number(savedXp);
        if (!Number.isNaN(parsedXp) && parsedXp >= 1420) {
          setXp(parsedXp);
          const calcLevel = Math.max(7, 7 + Math.floor((parsedXp - 1400) / 600));
          setLevel(calcLevel);
          setNextLevelXp((calcLevel - 6) * 600 + 1400);
        }
      }

      const savedMods = localStorage.getItem('lumina_modules');
      if (savedMods) {
        setCompletedModules(JSON.parse(savedMods));
      }

      const savedDaily = localStorage.getItem('lumina_daily');
      if (savedDaily) {
        setCompletedDaily(JSON.parse(savedDaily));
      }

      const savedBookings = localStorage.getItem('lumina_bookings');
      if (savedBookings) {
        setRecentBookings(JSON.parse(savedBookings));
      }
    } catch {
      // Ignore storage access warnings
    }

    // Sync with Neon DB profile API if connected
    fetch('/api/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok) {
          setDbConnected(Boolean(data.dbConnected));
          if (data.dbConnected && data.profile) {
            setXp(data.profile.xp);
            setLevel(data.profile.level);
            setNextLevelXp(data.profile.nextLevelXp);
            if (Array.isArray(data.profile.completedModules)) {
              setCompletedModules(data.profile.completedModules);
            }
            if (Array.isArray(data.profile.completedDaily)) {
              setCompletedDaily(data.profile.completedDaily);
            }
            if (Array.isArray(data.leaderboard)) {
              setLeaderboard(data.leaderboard);
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  // Recompute leaderboard dynamically when local XP changes
  useEffect(() => {
    setLeaderboard((prev) => {
      const updated = prev.map((entry) =>
        entry.isCurrentUser ? { ...entry, xp } : entry
      );
      updated.sort((a, b) => b.xp - a.xp);
      return updated.map((item, idx) => ({ ...item, rank: idx + 1 }));
    });
  }, [xp]);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('lumina_theme', next);
    } catch {}
  };

  const awardXp = (
    amount: number,
    reason: string,
    extra?: { moduleId?: number; dailyId?: string }
  ) => {
    let updatedMods = completedModules;
    let updatedDaily = completedDaily;

    if (extra?.moduleId && !completedModules.includes(extra.moduleId)) {
      updatedMods = [...completedModules, extra.moduleId];
      setCompletedModules(updatedMods);
      try {
        localStorage.setItem('lumina_modules', JSON.stringify(updatedMods));
      } catch {}
    }

    if (extra?.dailyId && !completedDaily.includes(extra.dailyId)) {
      updatedDaily = [...completedDaily, extra.dailyId];
      setCompletedDaily(updatedDaily);
      try {
        localStorage.setItem('lumina_daily', JSON.stringify(updatedDaily));
      } catch {}
    }

    const nextXp = xp + amount;
    const calcLevel = Math.max(7, 7 + Math.floor((nextXp - 1400) / 600));
    const calcNextXp = (calcLevel - 6) * 600 + 1400;

    setXp(nextXp);
    setLevel(calcLevel);
    setNextLevelXp(calcNextXp);
    setToast({ amount, reason });

    try {
      localStorage.setItem('lumina_xp', String(nextXp));
    } catch {}

    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        xpDelta: amount,
        completedModules: updatedMods,
        completedDaily: updatedDaily,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.dbConnected && Array.isArray(data.leaderboard)) {
          setLeaderboard(data.leaderboard);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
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
        xp,
        level,
        nextLevelXp,
        streakDays,
        completedModules,
        completedDaily,
        leaderboard,
        dbConnected,
        recentBookings,
        awardXp,
        addLocalBooking,
      }}
    >
      {children}
      {toast && (
        <div className="xp-toast" role="status" aria-live="polite">
          <span
            style={{
              background: 'rgba(16, 185, 129, 0.16)',
              color: 'var(--emerald)',
              fontWeight: 800,
              padding: '6px 11px',
              borderRadius: '10px',
              fontSize: '14px',
            }}
          >
            +{toast.amount} XP
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px' }}>{toast.reason}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Прогресс профиля синхронизирован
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
