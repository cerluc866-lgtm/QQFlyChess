import type { Theme } from '../game/types';
import { DEFAULT_THEMES } from './defaultThemes';

export interface DiceActionTheme {
  id: string;
  name: string;
  desc: string;
  accent: string;
  actions: string[];
}

export interface DiceBodyTheme {
  id: string;
  name: string;
  desc: string;
  accent: string;
  parts: string[];
}

const ACTION_ACCENTS = ['#FF9B7A', '#7BE0C3', '#B8A1FF'];
const BODY_ACCENTS = ['#FFC857', '#FF7A9A', '#9B6A8F'];

const ACTION_PHRASES: Record<string, string> = {
  按摩: '为 TA 的{part}按摩',
  轻抚: '轻轻抚摸 TA 的{part}',
  亲吻: '亲吻 TA 的{part}',
  轻挠: '轻轻挠一下 TA 的{part}',
  舔: '舔一舔 TA 的{part}',
  轻咬: '轻轻咬一下 TA 的{part}',
  吸允: '吸允 TA 的{part}',
  吹: '对 TA 的{part}吹一口气'
};

function actionPhrase(verb: string): string {
  return ACTION_PHRASES[verb] ?? `${verb} TA 的{part}`;
}

const actionThemes = DEFAULT_THEMES.filter((theme) => theme.modes.includes('diceAction'));
const bodyThemes = DEFAULT_THEMES.filter((theme) => theme.modes.includes('diceBody'));

export const DICE_ACTION_THEMES: DiceActionTheme[] = actionThemes.map((theme, index) => ({
  id: theme.id,
  name: theme.name,
  desc: theme.desc,
  accent: ACTION_ACCENTS[index % ACTION_ACCENTS.length],
  actions: theme.tasks.map((task) => actionPhrase(task.text))
}));

export const DICE_BODY_THEMES: DiceBodyTheme[] = bodyThemes.map((theme, index) => ({
  id: theme.id,
  name: theme.name,
  desc: theme.desc,
  accent: BODY_ACCENTS[index % BODY_ACCENTS.length],
  parts: theme.tasks.map((task) => task.text)
}));

export function makeDicePrompt(action: string, part: string): string {
  return action.replace('{part}', part);
}

/** Re-exported so the setup screen can label theme sources. */
export const DICE_SOURCE_THEMES: Theme[] = [...actionThemes, ...bodyThemes];
