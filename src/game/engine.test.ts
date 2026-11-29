import { describe, expect, it } from 'vitest';
import { BUILTIN_PACKS } from '../data/packs';
import { createGame, completeTask, roll, skipTask, swapTask, resolveEffect, lastIndex } from './engine';
import type { BoardSize, CellType, GameConfig, GameState } from './types';

const packs = BUILTIN_PACKS;

function config(overrides: Partial<GameConfig> = {}): GameConfig {
  return {
    boardSize: 36,
    packIds: ['daily', 'questions'],
    level: 2,
    playerNames: ['小满', '阿澈'],
    timer: false,
    ...overrides
  };
}

function game(seed = 'test-seed', size: BoardSize = 36): GameState {
  return createGame(config({ boardSize: size }), packs, seed, 1_700_000_000_000);
}

function findGameForCell(index: number, type: CellType, size: BoardSize = 36): GameState {
  for (let i = 0; i < 300; i++) {
    const candidate = game(`seed-${i}`, size);
    if (candidate.board[index]?.type === type) return { ...candidate, turn: 'a' };
  }
  throw new Error(`No seed found for cell ${index} type ${type}`);
}

function findGameForCells(indexTypes: Array<[number, CellType]>, size: BoardSize = 36): GameState {
  for (let i = 0; i < 500; i++) {
    const candidate = game(`multi-${i}`, size);
    if (indexTypes.every(([index, type]) => candidate.board[index]?.type === type)) {
      return { ...candidate, turn: 'a' };
    }
  }
  throw new Error(`No seed found for ${JSON.stringify(indexTypes)}`);
}

describe('board generation', () => {
  it.each([24, 36, 48] as BoardSize[])('creates a balanced %i-cell board', (size) => {
    const state = game(`board-${size}`, size);
    expect(state.board).toHaveLength(size);
    expect(state.board[0].type).toBe('start');
    expect(state.board[size - 1].type).toBe('finish');

    const middle = state.board.slice(1, -1);
    const counts = middle.reduce<Record<string, number>>((acc, cell) => {
      acc[cell.type] = (acc[cell.type] ?? 0) + 1;
      return acc;
    }, {});
    const expected = {
      24: { sweet: 12, truth: 4, dare: 2, duo: 1, tailwind: 2, turbulence: 1 },
      36: { sweet: 18, truth: 6, dare: 4, duo: 2, tailwind: 2, turbulence: 2 },
      48: { sweet: 24, truth: 8, dare: 6, duo: 3, tailwind: 3, turbulence: 2 }
    }[size];
    expect(counts).toEqual(expected);
    expect(middle[middle.length - 1].type).toBe('sweet');
  });

  it('does not put a tailwind or turbulence immediately after start', () => {
    for (let i = 0; i < 20; i++) {
      const state = game(`start-${i}`);
      expect(['tailwind', 'turbulence']).not.toContain(state.board[1].type);
    }
  });
});

describe('turn flow', () => {
  it('moves, draws a task and completes it', () => {
    const state = findGameForCell(3, 'sweet');
    const next = roll(state, packs, 3);
    expect(next.players[0].position).toBe(3);
    expect(next.phase).toBe('task');
    expect(next.pendingTask).not.toBeNull();
    expect(next.lastRoll?.value).toBe(3);

    const completed = completeTask(next);
    expect(completed.phase).toBe('ready');
    expect(completed.pendingTask).toBeNull();
    expect(completed.players[0].tasksDone).toBe(1);
    expect(completed.turn).not.toBe(next.turn);
  });

  it('grants one extra roll after a six, but not after two sixes', () => {
    const state = findGameForCells([[6, 'sweet'], [12, 'sweet']]);
    const first = roll(state, packs, 6);
    const afterFirst = completeTask(first);
    expect(afterFirst.turn).toBe(first.turn);
    expect(afterFirst.extraRoll).toBe(true);

    const second = roll(afterFirst, packs, 6);
    const afterSecond = completeTask(second);
    expect(afterSecond.turn).not.toBe(first.turn);
    expect(afterSecond.extraRoll).toBe(false);
  });

  it('skip costs a heart, rolls the move back, passes the turn and never grants an extra roll', () => {
    const state = findGameForCell(3, 'sweet');
    const next = roll(state, packs, 3);
    const skipped = skipTask(next);
    expect(skipped.players[0].position).toBe(0);
    expect(skipped.lastMove?.kind).toBe('rollback');
    expect(skipped.players[0].hearts).toBe(2);
    expect(skipped.players[0].skipped).toBe(1);
    expect(skipped.turn).not.toBe(next.turn);
    expect(skipped.extraRoll).toBe(false);
  });

  it('swaps a task and decrements the swap budget', () => {
    const state = findGameForCell(3, 'sweet');
    const levelOne = { ...state, config: { ...state.config, level: 1 as const } };
    const next = roll(levelOne, packs, 3);
    const swapped = swapTask(next, packs);
    expect(swapped.players[0].swapsLeft).toBe(2);
    expect(swapped.pendingTask?.card.id).not.toBe(next.pendingTask?.card.id);
    expect(swapped.stats.swaps).toBe(1);
  });

  it('resolves tailwind movement without drawing a second task', () => {
    const state = findGameForCell(3, 'tailwind');
    const next = roll(state, packs, 3);
    expect(next.phase).toBe('resolving');
    expect(next.pendingEffect?.to).toBe(5);

    const resolved = resolveEffect(next, packs);
    expect(resolved.players[0].position).toBe(5);
    expect(resolved.pendingTask).toBeNull();
    expect(resolved.phase).toBe('ready');
    expect(resolved.turn).not.toBe(next.turn);
  });

  it('draws a finale card on the finish and declares a winner', () => {
    const base = game('finish-seed');
    const nearFinish = {
      ...base,
      turn: 'a' as const,
      players: [
        { ...base.players[0], position: lastIndex(base) - 2 },
        { ...base.players[1] }
      ] as GameState['players']
    };
    const next = roll(nearFinish, packs, 2);
    expect(next.phase).toBe('task');
    expect(next.pendingTask?.type).toBe('finale');

    const finished = completeTask(next);
    expect(finished.phase).toBe('finished');
    expect(finished.winner).toBe('a');
    expect(finished.finishedAt).not.toBeNull();
  });

  it('bounces back when the dice overshoots the finish', () => {
    const base = game('bounce-seed');
    const finish = lastIndex(base);
    const nearFinish = {
      ...base,
      turn: 'a' as const,
      players: [
        { ...base.players[0], position: finish - 2 },
        { ...base.players[1] }
      ] as GameState['players']
    };
    const next = roll(nearFinish, packs, 6);
    expect(next.players[0].position).toBe(finish - 4);
    expect(next.phase).toBe('ready');
    expect(next.pendingTask).toBeNull();
    expect(next.lastMove?.bounced).toBe(4);
    expect(next.lastMove?.path).toContain(finish);
    expect(next.turn).toBe('b');
  });

  it('rolls back a skipped finale instead of declaring a winner', () => {
    const base = game('finale-skip');
    const nearFinish = {
      ...base,
      turn: 'a' as const,
      players: [
        { ...base.players[0], position: lastIndex(base) - 2 },
        { ...base.players[1] }
      ] as GameState['players']
    };
    const next = roll(nearFinish, packs, 2);
    const skipped = skipTask(next);
    expect(skipped.winner).toBeNull();
    expect(skipped.phase).toBe('ready');
    expect(skipped.players[0].position).toBe(lastIndex(base) - 2);
    expect(skipped.pendingTask).toBeNull();
    expect(skipped.turn).toBe('b');
  });
});

describe('task pools', () => {
  it('contains the planned 210 cards across nine packs', () => {
    expect(packs).toHaveLength(9);
    expect(packs.reduce((total, pack) => total + pack.cards.length, 0)).toBe(210);
  });

  it('draws only cards at the selected intimacy level', () => {
    const levelOne = findGameForCell(3, 'sweet');
    const next = roll({ ...levelOne, config: { ...levelOne.config, level: 1 } }, packs, 3);
    expect(next.pendingTask?.card.level).toBe(1);

    const levelTwo = findGameForCell(3, 'truth');
    const levelTwoNext = roll(
      { ...levelTwo, config: { ...levelTwo.config, packIds: ['questions'], level: 2 } },
      packs,
      3
    );
    expect(levelTwoNext.pendingTask?.card.level).toBe(2);
    expect(levelTwoNext.pendingTask?.card.type).toBe('truth');

    const levelThree = findGameForCell(3, 'sweet');
    const levelThreeNext = roll(
      { ...levelThree, config: { ...levelThree.config, packIds: ['night'], level: 3 } },
      packs,
      3
    );
    expect(levelThreeNext.pendingTask?.card.level).toBe(3);
  });
});
