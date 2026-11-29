import type { PlayerId, TaskCard, TaskPack, TaskType } from './types';
import { FINALE_FALLBACK, SWEET_FALLBACK } from '../data/packs';
import { pickOne, type Rng } from './rng';

export interface DrawOptions {
  packs: TaskPack[];
  selectedPackIds: string[];
  type: TaskType;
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
  playerId: PlayerId;
}): TaskCard[] {
  const selected = new Set(options.selectedPackIds);
  const selectedPacks = options.packs.filter((pack) => selected.has(pack.id));
  return selectedPacks
    .flatMap((pack) => pack.cards)
    .filter(
      (card) => card.type === options.type && audienceMatches(card, options.playerId)
    );
}

function fallbackCard(type: TaskType): TaskCard {
  return type === 'finale' ? FINALE_FALLBACK : SWEET_FALLBACK;
}

export function drawTask(options: DrawOptions): TaskCard {
  const { type, usedTaskIds, playerId, excludeId } = options;

  const direct = availableCards({
    packs: options.packs,
    selectedPackIds: options.selectedPackIds,
    type,
    playerId
  });

  let pool = direct;
  if (!pool.length && type !== 'sweet' && type !== 'finale') {
    pool = availableCards({
      packs: options.packs,
      selectedPackIds: options.selectedPackIds,
      type: 'sweet',
      playerId
    });
  }
  if (!pool.length) return fallbackCard(type);

  const unused = pool.filter(
    (card) => !usedTaskIds.includes(card.id) && card.id !== excludeId
  );
  const candidates = unused.length
    ? unused
    : pool.filter((card) => card.id !== excludeId);
  const chosen = pickOne(candidates.length ? candidates : pool, options.rng);
  return chosen ?? fallbackCard(type);
}

export function cardCount(packs: TaskPack[], packIds: string[]): number {
  const selected = new Set(packIds);
  return packs
    .filter((pack) => selected.has(pack.id))
    .reduce((total, pack) => total + pack.cards.length, 0);
}
