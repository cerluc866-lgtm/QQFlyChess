import { describe, expect, it } from 'vitest';
import { DEFAULT_THEMES } from './defaultThemes';
import {
  BUILTIN_PACKS,
  MINE_DARE_PACK,
  MINE_TRUTH_PACK
} from './packs';
import { DICE_ACTION_THEMES, DICE_BODY_THEMES } from './diceThemes';
import { POSE_CATEGORIES, POSE_IMAGES } from './poseImages';

describe('theme data', () => {
  it('keeps the main themes and task totals from defaultThemes.ts', () => {
    expect(BUILTIN_PACKS).toHaveLength(18);
    expect(BUILTIN_PACKS.reduce((total, pack) => total + pack.cards.length, 0)).toBe(1381);
    expect(DEFAULT_THEMES.length).toBe(23);
  });

  it('normalizes every theme task to the new card shape', () => {
    for (const pack of BUILTIN_PACKS) {
      expect(pack.builtin).toBe(true);
      expect(pack.cards.length).toBeGreaterThan(0);
      for (const card of pack.cards) {
        expect(card.type).toBe('task');
        expect(['male', 'female', 'both']).toContain(card.executor);
        expect(card.moveDelta).toBe(0);
      }
    }
  });

  it('exposes dedicated mine truth and dare packs', () => {
    expect(MINE_TRUTH_PACK.cards.length).toBeGreaterThan(0);
    expect(MINE_DARE_PACK.cards.length).toBeGreaterThan(0);
    expect(MINE_TRUTH_PACK.cards[0].type).toBe('task');
    expect(MINE_DARE_PACK.cards[0].type).toBe('task');
  });

  it('derives dice themes from defaultThemes.ts', () => {
    expect(DICE_ACTION_THEMES).toHaveLength(1);
    expect(DICE_BODY_THEMES).toHaveLength(2);
    expect(DICE_ACTION_THEMES[0].actions.length).toBe(8);
    expect(DICE_BODY_THEMES.reduce((total, theme) => total + theme.parts.length, 0)).toBe(13);
  });
});

describe('pose data', () => {
  it('loads all 121 illustrations with unique ids and usable names', () => {
    expect(POSE_IMAGES).toHaveLength(121);
    expect(new Set(POSE_IMAGES.map((pose) => pose.id)).size).toBe(121);
    expect(POSE_CATEGORIES.reduce((total, category) => total + category.count, 0)).toBe(121);
    for (const pose of POSE_IMAGES) {
      expect(pose.src).toContain('/img/');
      expect(pose.categoryLabel.length).toBeGreaterThan(0);
      expect(pose.name.length).toBeGreaterThan(0);
    }
  });
});
