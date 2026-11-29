import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameConfig, GameState, IntimacyLevel, TaskPack } from '../game/types';
import {
  canRoll,
  canSwap,
  completeTask as engineCompleteTask,
  createGame,
  resolveEffect as engineResolveEffect,
  roll as engineRoll,
  skipTask as engineSkipTask,
  swapTask as engineSwapTask,
  GameError
} from '../game/engine';
import { BUILTIN_PACKS } from '../data/packs';
import {
  clearAllData,
  clearSave,
  DEFAULT_SETTINGS,
  loadCustomPacks,
  loadGame,
  loadPackOverrides,
  loadSettings,
  saveCustomPacks,
  saveGame,
  savePackOverrides,
  saveSettings,
  type Settings
} from '../game/storage';
import {
  playClick,
  playHeart,
  playMove,
  playRoll,
  playSkip,
  playTask,
  playWin,
  unlockAudio,
  vibrate
} from '../lib/sound';

export type Screen = 'home' | 'setup' | 'play' | 'result' | 'packs' | 'settings';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const PRIVATE_SESSION_KEY = 'heartroute:private:session';

function privateUnlockedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(PRIVATE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function newSeed(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function moveDuration(game: GameState): number {
  const steps = game.lastMove?.path.length ?? 1;
  return Math.min(900, 220 + steps * 170);
}

export interface ToastMessage {
  id: number;
  text: string;
}

export function useGame() {
  const [screen, setScreen] = useState<Screen>('home');
  const [game, setGame] = useState<GameState | null>(null);
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [customPacks, setCustomPacks] = useState<TaskPack[]>(() => loadCustomPacks());
  const [packOverrides, setPackOverrides] = useState<Record<string, TaskPack>>(() =>
    loadPackOverrides()
  );
  const [privateUnlocked, setPrivateUnlocked] = useState(privateUnlockedThisSession);
  const [rolling, setRolling] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [saveAvailable, setSaveAvailable] = useState(() => !!loadGame());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | null>(null);
  const busyRef = useRef(false);

  const packs = useMemo(
    () => [
      ...BUILTIN_PACKS.map((base) => {
        const override = packOverrides[base.id];
        return override ? { ...base, ...override, builtin: true } : base;
      }),
      ...customPacks
    ],
    [packOverrides, customPacks]
  );

  const notify = useCallback((text: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  }, [settings.reduceMotion]);

  useEffect(() => {
    if (!game) return;
    if (game.phase === 'finished') {
      clearSave();
      setSaveAvailable(false);
      return;
    }
    saveGame(game);
    setSaveAvailable(true);
  }, [game]);

  useEffect(() => {
    if (!game || game.phase !== 'finished' || screen !== 'play') return;
    const timer = window.setTimeout(() => {
      clearSave();
      setSaveAvailable(false);
      setScreen('result');
      playWin(settings.sound);
      vibrate(settings.haptics, [30, 50, 30, 50, 80]);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [game, screen, settings.sound, settings.haptics]);

  // If a player reloads while an effect is resolving, finish the effect.
  useEffect(() => {
    if (!game || game.phase !== 'resolving' || animating || busyRef.current) return;
    const timer = window.setTimeout(async () => {
      busyRef.current = true;
      const next = engineResolveEffect(game, packs);
      setAnimating(true);
      setGame(next);
      await delay(moveDuration(next));
      setAnimating(false);
      busyRef.current = false;
    }, 420);
    return () => window.clearTimeout(timer);
  }, [game, animating, packs]);

  const startGame = useCallback(
    (config: GameConfig) => {
      unlockAudio();
      const next = createGame(config, packs, newSeed());
      setGame(next);
      setScreen('play');
      setAnimating(false);
      setRolling(false);
      saveGame(next);
      setSaveAvailable(true);
      playTask(settings.sound);
      vibrate(settings.haptics, 16);
    },
    [packs, settings.sound, settings.haptics]
  );

  const resumeGame = useCallback(() => {
    const saved = loadGame();
    if (!saved) {
      setSaveAvailable(false);
      notify('没有找到可以继续的存档。');
      return;
    }
    if (saved.config.level === 3 && !privateUnlocked) {
      notify('这局包含私密内容，请先在设置里解锁夜色私语。');
      setScreen('settings');
      return;
    }
    setGame(saved);
    setScreen('play');
    setAnimating(false);
    setRolling(false);
    playClick(settings.sound);
  }, [notify, settings.sound, privateUnlocked]);

  const rollDice = useCallback(async () => {
    if (!game || !canRoll(game) || rolling || animating || busyRef.current) return;
    unlockAudio();
    busyRef.current = true;
    setRolling(true);
    playRoll(settings.sound);
    vibrate(settings.haptics, 18);

    let next: GameState;
    try {
      next = engineRoll(game, packs);
    } catch (error) {
      setRolling(false);
      busyRef.current = false;
      notify(error instanceof GameError ? error.message : '这一步没有走成，再试一次。');
      return;
    }

    await delay(560);
    setGame(next);
    setRolling(false);
    setAnimating(true);
    playMove(settings.sound);
    await delay(moveDuration(next));
    setAnimating(false);
    busyRef.current = false;

    if (next.phase === 'task') playTask(settings.sound);
  }, [game, packs, rolling, animating, settings.sound, settings.haptics, notify]);

  const completeTask = useCallback(() => {
    if (!game || animating || game.phase !== 'task') return;
    try {
      const next = engineCompleteTask(game, Date.now());
      setGame(next);
      if (next.phase !== 'finished') {
        playHeart(settings.sound);
        vibrate(settings.haptics, 20);
      }
    } catch (error) {
      notify(error instanceof GameError ? error.message : '任务没有结算成功。');
    }
  }, [game, animating, settings.sound, settings.haptics, notify]);

  const swapTask = useCallback(() => {
    if (!game || animating || !canSwap(game)) return;
    try {
      const next = engineSwapTask(game, packs);
      setGame(next);
      playClick(settings.sound);
    } catch (error) {
      notify(error instanceof GameError ? error.message : '暂时换不了这张卡。');
    }
  }, [game, packs, animating, settings.sound, notify]);

  const skipTask = useCallback(() => {
    if (!game || animating || game.phase !== 'task') return;
    try {
      const next = engineSkipTask(game, Date.now());
      setGame(next);
      playSkip(settings.sound);
      vibrate(settings.haptics, 12);
    } catch (error) {
      notify(error instanceof GameError ? error.message : '暂时跳不过这一张。');
    }
  }, [game, animating, settings.sound, settings.haptics, notify]);

  const restartGame = useCallback(() => {
    if (!game) return;
    const next = createGame(game.config, packs, newSeed());
    setGame(next);
    setScreen('play');
    setAnimating(false);
    setRolling(false);
    saveGame(next);
    setSaveAvailable(true);
    playClick(settings.sound);
  }, [game, packs, settings.sound]);

  const backHome = useCallback(() => {
    if (game && game.phase !== 'finished') {
      saveGame(game);
      setSaveAvailable(true);
    }
    setScreen('home');
    playClick(settings.sound);
  }, [game, settings.sound]);

  const go = useCallback(
    (target: Screen) => {
      setScreen(target);
      playClick(settings.sound);
    },
    [settings.sound]
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const addCustomPack = useCallback(
    (pack: TaskPack) => {
      setCustomPacks((current) => {
        const next = [...current, pack];
        saveCustomPacks(next);
        return next;
      });
      notify('题库已保存到本机。');
    },
    [notify]
  );

  const removeCustomPack = useCallback(
    (id: string) => {
      setCustomPacks((current) => {
        const next = current.filter((pack) => pack.id !== id);
        saveCustomPacks(next);
        return next;
      });
      notify('自定义题库已删除。');
    },
    [notify]
  );

  const updatePack = useCallback(
    (pack: TaskPack) => {
      if (pack.builtin) {
        setPackOverrides((current) => {
          const next = { ...current, [pack.id]: pack };
          savePackOverrides(next);
          return next;
        });
        notify('内置题库的修改已保存到本机。');
        return;
      }
      setCustomPacks((current) => {
        const exists = current.some((item) => item.id === pack.id);
        const next = exists
          ? current.map((item) => (item.id === pack.id ? pack : item))
          : [...current, pack];
        saveCustomPacks(next);
        return next;
      });
      notify('题库已保存到本机。');
    },
    [notify]
  );

  const resetBuiltinPack = useCallback(
    (id: string) => {
      setPackOverrides((current) => {
        const next = { ...current };
        delete next[id];
        savePackOverrides(next);
        return next;
      });
      notify('已恢复这套内置题库的默认内容。');
    },
    [notify]
  );

  const clonePack = useCallback(
    (source: TaskPack): string => {
      const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const cards = source.cards.map((card, index) => ({
        ...card,
        id: `${id}-${index + 1}`,
        packId: id
      }));
      const copy: TaskPack = {
        ...source,
        id,
        name: `${source.name}（副本）`,
        tagline: `从「${source.name}」复制，可以自由修改`,
        builtin: false,
        cards
      };
      setCustomPacks((current) => {
        const next = [...current, copy];
        saveCustomPacks(next);
        return next;
      });
      notify('已复制为我的题库。');
      return id;
    },
    [notify]
  );

  const unlockPrivate = useCallback(() => {
    setPrivateUnlocked(true);
    try {
      window.sessionStorage.setItem(PRIVATE_SESSION_KEY, '1');
    } catch {
      // The in-memory unlock still works for this page.
    }
    notify('私密模式已解锁，仅对本次打开有效。');
    playTask(settings.sound);
  }, [notify, settings.sound]);

  const lockPrivate = useCallback(() => {
    setPrivateUnlocked(false);
    try {
      window.sessionStorage.removeItem(PRIVATE_SESSION_KEY);
    } catch {
      // Ignore.
    }
    notify('私密模式已重新隐藏。');
    playClick(settings.sound);
  }, [notify, settings.sound]);

  const resetEverything = useCallback(() => {
    clearAllData();
    setGame(null);
    setCustomPacks([]);
    setPackOverrides({});
    setSettings(DEFAULT_SETTINGS);
    setSaveAvailable(false);
    setPrivateUnlocked(false);
    try {
      window.sessionStorage.removeItem(PRIVATE_SESSION_KEY);
    } catch {
      // Ignore.
    }
    setScreen('home');
    notify('本机数据已清除。');
  }, [notify]);

  const clearSavedGame = useCallback(() => {
    clearSave();
    setSaveAvailable(false);
    setGame(null);
    notify('上一局存档已清除。');
  }, [notify]);

  return {
    screen,
    setScreen: go,
    game,
    packs,
    customPacks,
    packOverrides,
    settings,
    privateUnlocked,
    rolling,
    animating,
    saveAvailable,
    toast,
    notify,
    startGame,
    resumeGame,
    rollDice,
    completeTask,
    swapTask,
    skipTask,
    restartGame,
    backHome,
    updateSettings,
    addCustomPack,
    updatePack,
    resetBuiltinPack,
    clonePack,
    removeCustomPack,
    unlockPrivate,
    lockPrivate,
    resetEverything,
    clearSavedGame,
    go
  };
}

export type GameController = ReturnType<typeof useGame>;

export function levelLabel(level: IntimacyLevel): string {
  if (level === 1) return 'L1 温柔';
  if (level === 2) return 'L2 心动';
  return 'L3 夜色';
}
