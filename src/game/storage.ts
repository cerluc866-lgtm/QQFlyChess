import type { GameState, TaskPack } from '../game/types';

const SAVE_KEY = 'heartroute:save:v1';
const SETTINGS_KEY = 'heartroute:settings:v1';
const PACKS_KEY = 'heartroute:packs:v1';
const PACK_OVERRIDES_KEY = 'heartroute:pack-overrides:v1';

export interface Settings {
  sound: boolean;
  haptics: boolean;
  reduceMotion: boolean;
  privacyShield: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  haptics: true,
  reduceMotion: false,
  privacyShield: true
};

function storageAvailable(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage;
}

function readJson<T>(key: string): T | null {
  if (!storageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or disabled in private browsing; the game still plays.
  }
}

export function loadGame(): GameState | null {
  const game = readJson<GameState>(SAVE_KEY);
  if (!game || game.schemaVersion !== 1) return null;
  if (!Array.isArray(game.board) || !Array.isArray(game.players)) return null;
  if (game.phase === 'finished') return null;
  if (game.players.length !== 2) return null;
  if (!game.config || typeof game.config !== 'object') return null;

  // Migrate saves from the first build where the field was called maxLevel
  // and meant "up to this level"; the new game uses one exact level.
  const legacyConfig = game.config as unknown as { level?: number; maxLevel?: number };
  if (typeof legacyConfig.level !== 'number') {
    legacyConfig.level = legacyConfig.maxLevel ?? 1;
  }
  if (![1, 2, 3].includes(legacyConfig.level)) legacyConfig.level = 1;
  delete legacyConfig.maxLevel;

  if (typeof game.rollStartPosition !== 'number') {
    game.rollStartPosition = game.lastMove?.from ?? null;
  }

  return game;
}

export function saveGame(game: GameState): void {
  if (game.phase === 'finished') {
    clearSave();
    return;
  }
  writeJson(SAVE_KEY, game);
}

export function clearSave(): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore.
  }
}

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...(readJson<Partial<Settings>>(SETTINGS_KEY) ?? {}) };
}

export function saveSettings(settings: Settings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function loadCustomPacks(): TaskPack[] {
  const packs = readJson<TaskPack[]>(PACKS_KEY);
  if (!Array.isArray(packs)) return [];
  return packs.filter(
    (pack) =>
      pack &&
      !pack.builtin &&
      typeof pack.id === 'string' &&
      typeof pack.name === 'string' &&
      Array.isArray(pack.cards)
  );
}

export function saveCustomPacks(packs: TaskPack[]): void {
  writeJson(PACKS_KEY, packs.filter((pack) => !pack.builtin));
}

export function loadPackOverrides(): Record<string, TaskPack> {
  const overrides = readJson<Record<string, TaskPack>>(PACK_OVERRIDES_KEY);
  if (!overrides || typeof overrides !== 'object') return {};
  const result: Record<string, TaskPack> = {};
  for (const [id, pack] of Object.entries(overrides)) {
    if (
      pack &&
      typeof pack.id === 'string' &&
      pack.id === id &&
      typeof pack.name === 'string' &&
      Array.isArray(pack.cards)
    ) {
      result[id] = pack;
    }
  }
  return result;
}

export function savePackOverrides(overrides: Record<string, TaskPack>): void {
  writeJson(PACK_OVERRIDES_KEY, overrides);
}

export function clearAllData(): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(SAVE_KEY);
    window.localStorage.removeItem(SETTINGS_KEY);
    window.localStorage.removeItem(PACKS_KEY);
    window.localStorage.removeItem(PACK_OVERRIDES_KEY);
  } catch {
    // Ignore.
  }
}
