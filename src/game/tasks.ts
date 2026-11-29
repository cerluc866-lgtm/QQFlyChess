import type { IntimacyLevel, PlayerId, TaskCard, TaskPack, TaskType } from './types';
import { FINALE_FALLBACK, SWEET_FALLBACK } from '../data/packs';
import { pickOne, type Rng } from './rng';

export interface DrawOptions {
  packs: TaskPack[];
  selectedPackIds: string[];
  type: TaskType;
  level: IntimacyLevel;
  playerId: PlayerId;
  usedTaskIds: string[];
  rng: Rng;
  excludeId?: string;
}

function audienceMatches(card: TaskCard, playerId: PlayerId): boolean {
  return !card.audience || card.audience === 'both' || card.audience === playerId;
}

export function availableCards(options: {
  packs: TaskPack[];
  selectedPackIds: string[];
  type: TaskType;
  level: IntimacyLevel;
  playerId: PlayerId;
}): TaskCard[] {
  const selected = new Set(options.selectedPackIds);
  const selectedPacks = options.packs.filter((pack) => selected.has(pack.id));
  return selectedPacks
    .flatMap((pack) => pack.cards)
    .filter(
      (card) =>
        card.type === options.type &&
        card.level === options.level &&
        audienceMatches(card, options.playerId)
    );
}

function fallbackCard(type: TaskType, level: IntimacyLevel): TaskCard {
  const base = type === 'finale' ? FINALE_FALLBACK : SWEET_FALLBACK;
  return { ...base, level, id: `${base.id}-l${level}` };
}

export function drawTask(options: DrawOptions): TaskCard {
  const { type, usedTaskIds, playerId, excludeId } = options;

  const direct = availableCards({
    packs: options.packs,
    selectedPackIds: options.selectedPackIds,
    type,
    level: options.level,
    playerId
  });

  let pool = direct;
  if (!pool.length && type !== 'sweet' && type !== 'finale') {
    pool = availableCards({
      packs: options.packs,
      selectedPackIds: options.selectedPackIds,
      type: 'sweet',
      level: options.level,
      playerId
    });
  }
  if (!pool.length) return fallbackCard(type, options.level);

  const unused = pool.filter(
    (card) => !usedTaskIds.includes(card.id) && card.id !== excludeId
  );
  const candidates = unused.length
    ? unused
    : pool.filter((card) => card.id !== excludeId);
  const chosen = pickOne(candidates.length ? candidates : pool, options.rng);
  if (!chosen) return fallbackCard(type, options.level);

  // If every card has been used and the only candidate is the current card,
  // return it rather than crashing. The UI simply shows the same card again.
  return chosen;
}

export function cardsAtLevel(
  packs: TaskPack[],
  packIds: string[],
  level: IntimacyLevel
): number {
  const selected = new Set(packIds);
  return packs
    .filter((pack) => selected.has(pack.id))
    .reduce(
      (total, pack) => total + pack.cards.filter((card) => card.level === level).length,
      0
    );
}
