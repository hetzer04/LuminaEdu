import fs from 'fs';
import path from 'path';
import { getSql } from './db';
import { createInitialPlatformState } from './platform-seed';
import {
  calculateLevelInfo,
  PlatformState,
  PlatformUser,
} from './platform-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'platform-state.json');

declare global {
  // eslint-disable-next-line no-var
  var __luminaPlatformState: PlatformState | undefined;
}

function readLocalFileState(): PlatformState | null {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as PlatformState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.courses)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[PlatformStore] Failed reading local state file:', err);
  }
  return null;
}

function writeLocalFileState(state: PlatformState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // On read-only serverless filesystems without DATABASE_URL, globalThis cache still holds state
  }
}

export async function getPlatformState(): Promise<PlatformState> {
  const sql = getSql();

  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS lumina_platform_state (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;
      const rows = await sql`
        SELECT payload FROM lumina_platform_state WHERE id = 'main' LIMIT 1
      `;
      if (rows.length > 0 && rows[0].payload) {
        const dbState = rows[0].payload as PlatformState;
        globalThis.__luminaPlatformState = dbState;
        return dbState;
      }

      const initial = readLocalFileState() ?? createInitialPlatformState();
      await sql`
        INSERT INTO lumina_platform_state (id, payload, updated_at)
        VALUES ('main', ${JSON.stringify(initial)}::jsonb, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
      globalThis.__luminaPlatformState = initial;
      return initial;
    } catch (err) {
      console.warn('[PlatformStore] Neon fallback to local file:', err);
    }
  }

  // Always check disk if file exists so multiple route workers stay in sync
  const diskState = readLocalFileState();
  if (diskState) {
    globalThis.__luminaPlatformState = diskState;
    return diskState;
  }

  if (globalThis.__luminaPlatformState) {
    return globalThis.__luminaPlatformState;
  }

  const seeded = createInitialPlatformState();
  globalThis.__luminaPlatformState = seeded;
  writeLocalFileState(seeded);
  return seeded;
}

export async function savePlatformState(state: PlatformState): Promise<void> {
  globalThis.__luminaPlatformState = state;
  writeLocalFileState(state);

  const sql = getSql();
  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS lumina_platform_state (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;
      await sql`
        INSERT INTO lumina_platform_state (id, payload, updated_at)
        VALUES ('main', ${JSON.stringify(state)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE
        SET payload = EXCLUDED.payload, updated_at = NOW()
      `;
    } catch (err) {
      console.warn('[PlatformStore] Failed saving to Neon DB:', err);
    }
  }
}

export async function updatePlatformState<T>(
  mutator: (state: PlatformState) => T | Promise<T>
): Promise<{ state: PlatformState; result: T }> {
  const state = await getPlatformState();
  const result = await mutator(state);
  await savePlatformState(state);
  return { state, result };
}

/**
 * Helper to grant XP & Coins to a user, automatically awarding Level-Up bonus coins!
 */
export function grantRewardsToUser(
  user: PlatformUser,
  xpDelta: number,
  coinsDelta: number
): {
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
  levelUpBonusCoins: number;
} {
  const before = calculateLevelInfo(user.xp);
  user.xp = Math.max(0, user.xp + xpDelta);
  const after = calculateLevelInfo(user.xp);

  let levelUpBonusCoins = 0;
  const leveledUp = after.level > before.level;
  if (leveledUp) {
    const levelsGained = after.level - before.level;
    levelUpBonusCoins = levelsGained * 75; // +75 coins per new level!
  }

  user.coins = Math.max(0, user.coins + coinsDelta + levelUpBonusCoins);

  // Unlock achievements automatically on milestones
  if (user.xp >= 2500 && !user.unlockedAchievements.includes('xp-2500')) {
    user.unlockedAchievements.push('xp-2500');
  }
  if (
    user.completedLessons.length >= 3 &&
    !user.unlockedAchievements.includes('first-release')
  ) {
    user.unlockedAchievements.push('first-release');
  }

  return {
    leveledUp,
    oldLevel: before.level,
    newLevel: after.level,
    levelUpBonusCoins,
  };
}
