import type {
  TaskCard,
  TaskExecutor,
  TaskPack,
  Theme
} from '../game/types';
import { DEFAULT_THEMES } from './defaultThemes';

const THEME_ACCENTS = [
  '#FF6B81',
  '#B8A1FF',
  '#FFC857',
  '#7BE0C3',
  '#9CCBFF',
  '#FF9B7A',
  '#FF7A9A',
  '#9B6A8F',
  '#C4E86B',
  '#64D2FF',
  '#BF5AF2',
  '#FF453A',
  '#30D158',
  '#FFD60A',
  '#FF9F0A',
  '#5E5CE6',
  '#FF6482',
  '#66D4CF'
];

function cardsFromTheme(theme: Theme): TaskCard[] {
  return theme.tasks.map((task, index) => ({
    id: `${theme.id}-${index + 1}`,
    packId: theme.id,
    type: 'task',
    text: task.text,
    executor: task.executor,
    moveDelta: task.moveDelta
  }));
}

export function themeToPack(theme: Theme, index = 0): TaskPack {
  return {
    id: theme.id,
    name: theme.name,
    tagline: theme.desc,
    builtin: true,
    accent: THEME_ACCENTS[index % THEME_ACCENTS.length],
    audience: theme.audience,
    modes: theme.modes,
    cards: cardsFromTheme(theme)
  };
}

/** Main themes shown in the board/card/mine theme picker. */
const mainThemes = DEFAULT_THEMES.filter(
  (theme) => theme.modes.includes('board') || theme.modes.includes('card')
);

export const BUILTIN_PACKS: TaskPack[] = mainThemes.map(themeToPack);

export const PACK_MAP = new Map(BUILTIN_PACKS.map((pack) => [pack.id, pack]));

function packForMode(mode: 'mineTruth' | 'mineDare'): TaskPack {
  const theme = DEFAULT_THEMES.find((item) => item.modes.includes(mode));
  if (!theme) {
    return {
      id: `fallback-${mode}`,
      name: mode === 'mineTruth' ? '真心话' : '大冒险',
      tagline: '扫雷模式备用题库',
      builtin: true,
      accent: '#9CCBFF',
      cards: [
        {
          id: `fallback-${mode}-1`,
          packId: `fallback-${mode}`,
          type: 'task',
          text: mode === 'mineTruth' ? '和对方认真聊一聊最近的心情。' : '给对方一个 20 秒的拥抱。',
          executor: 'both',
          moveDelta: 0
        }
      ]
    };
  }
  return themeToPack(theme);
}

export const MINE_TRUTH_PACK = packForMode('mineTruth');
export const MINE_DARE_PACK = packForMode('mineDare');

export const TASK_FALLBACK: TaskCard = {
  id: 'fallback-task',
  packId: 'system',
  type: 'task',
  text: '和 TA 聊一分钟今天发生的事，再给对方一个拥抱。',
  executor: 'both',
  moveDelta: 0
};

/** Kept as an alias for older imports. */
export const SWEET_FALLBACK = TASK_FALLBACK;

export const FINALE_FALLBACK: TaskCard = {
  id: 'fallback-finale',
  packId: 'system',
  type: 'finale',
  text: '今晚到这里。对 TA 说一句此刻最想说的话，再抱一下。',
  executor: 'both',
  moveDelta: 0
};

export function makeCustomPack(input: {
  name: string;
  tagline?: string;
  executor: TaskExecutor;
  lines: string[];
}): TaskPack {
  const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    name: input.name,
    tagline: input.tagline?.trim() || '我自己写的主题',
    accent: '#FF9B7A',
    builtin: false,
    audience: 'common',
    modes: ['board', 'card', 'mineTheme'],
    cards: input.lines.map((text, index) => ({
      id: `${id}-${index + 1}`,
      packId: id,
      type: 'task',
      text,
      executor: input.executor,
      moveDelta: 0
    }))
  };
}
