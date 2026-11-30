import type {
  BoardSize,
  Cell,
  CompletedTask,
  GameConfig,
  GameState,
  LogEntry,
  MoveInfo,
  PendingTask,
  PlayerId,
  PlayerState,
  TaskCard,
  TaskPack,
  TaskType
} from './types';
import { CELL_LABELS, createBoard, isTaskCell } from './board';
import { createRng, range } from './rng';
import { drawTask } from './tasks';

export class GameError extends Error {}

export const other = (playerId: PlayerId): PlayerId => (playerId === 'a' ? 'b' : 'a');

export const playerIndex = (playerId: PlayerId): 0 | 1 => (playerId === 'a' ? 0 : 1);

export function currentPlayer(state: GameState): PlayerState {
  return state.players[playerIndex(state.turn)];
}

export function playerById(state: GameState, playerId: PlayerId): PlayerState {
  return state.players[playerIndex(playerId)];
}

export function progressOf(state: GameState, playerId: PlayerId): number {
  return playerById(state, playerId).position;
}

export function lastIndex(state: GameState): number {
  return state.board.length - 1;
}

export function chapterOfPlayer(state: GameState, playerId: PlayerId): number {
  const cell = state.board[playerById(state, playerId).position];
  return cell?.chapter ?? 1;
}

function gameRng(state: GameState, purpose: string) {
  return createRng(`${state.seed}:${state.seq}:${purpose}`);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

function updatePlayer(
  state: GameState,
  playerId: PlayerId,
  patch: Partial<PlayerState>
): GameState {
  const players = [...state.players] as GameState['players'];
  const index = playerIndex(playerId);
  players[index] = { ...players[index], ...patch };
  return { ...state, players };
}

function commit(
  state: GameState,
  entries: Array<{ text: string; tone?: LogEntry['tone'] }> = []
): GameState {
  const seq = state.seq + 1;
  const logs = entries.map((entry, index) => ({
    id: seq * 10 + index,
    text: entry.text,
    tone: entry.tone ?? 'normal'
  }));
  return {
    ...state,
    seq,
    log: [...state.log, ...logs].slice(-40)
  };
}

function nextTurnState(state: GameState, allowExtra = true): GameState {
  if (allowExtra && state.lastRoll?.value === 6 && state.consecutiveSixes < 2) {
    return {
      ...state,
      phase: 'ready',
      pendingTask: null,
      pendingEffect: null,
      extraRoll: true
    };
  }
  const next = other(state.turn);
  return {
    ...state,
    phase: 'ready',
    pendingTask: null,
    pendingEffect: null,
    rollStartPosition: null,
    turn: next,
    extraRoll: false,
    consecutiveSixes: 0,
    turnNumber: state.turnNumber + 1,
    stats: { ...state.stats, rounds: state.stats.rounds + 1 }
  };
}

function makeTask(
  state: GameState,
  playerId: PlayerId,
  cellIndex: number,
  type: TaskType,
  packs: TaskPack[],
  rng: ReturnType<typeof createRng>
): PendingTask {
  const card = drawTask({
    packs,
    selectedPackIds: state.config.packIds,
    type,
    playerId,
    usedTaskIds: state.usedTaskIds,
    rng
  });
  return { playerId, cellIndex, card, type };
}

function finaleTask(
  state: GameState,
  playerId: PlayerId,
  packs: TaskPack[],
  rng: ReturnType<typeof createRng>
): PendingTask {
  return makeTask(state, playerId, lastIndex(state), 'finale', packs, rng);
}

function addUsed(state: GameState, card: TaskCard): string[] {
  return state.usedTaskIds.includes(card.id)
    ? state.usedTaskIds
    : [...state.usedTaskIds, card.id];
}

export function createGame(
  config: GameConfig,
  packs: TaskPack[],
  seed: string,
  now = Date.now()
): GameState {
  const rng = createRng(`${seed}:setup`);
  const board: Cell[] = createBoard(config.boardSize, rng);
  const first: PlayerId = rng() < 0.5 ? 'a' : 'b';
  const names: [string, string] = [
    config.playerNames[0].trim() || '小满',
    config.playerNames[1].trim() || '阿澈'
  ];
  const players: [PlayerState, PlayerState] = [
    {
      id: 'a',
      name: names[0],
      position: 0,
      hearts: 3,
      swapsLeft: 3,
      rolls: 0,
      tasksDone: 0,
      skipped: 0
    },
    {
      id: 'b',
      name: names[1],
      position: 0,
      hearts: 3,
      swapsLeft: 3,
      rolls: 0,
      tasksDone: 0,
      skipped: 0
    }
  ];
  const state: GameState = {
    schemaVersion: 1,
    gameId: `${Date.now().toString(36)}-${Math.floor(rng() * 1e6).toString(36)}`,
    seed,
    config: { ...config, playerNames: names },
    board,
    players,
    turn: first,
    phase: 'ready',
    lastRoll: null,
    lastMove: null,
    rollStartPosition: null,
    pendingTask: null,
    pendingEffect: null,
    winner: null,
    extraRoll: false,
    consecutiveSixes: 0,
    turnNumber: 1,
    seq: 1,
    usedTaskIds: [],
    completedTasks: [],
    log: [
      {
        id: 1,
        text: `航线已开启，${players[playerIndex(first)].name} 先出发。`,
        tone: 'heart'
      }
    ],
    stats: { rolls: 0, tasks: 0, skipped: 0, swaps: 0, rounds: 1 },
    startedAt: now,
    finishedAt: null
  };
  return state;
}

export function roll(
  state: GameState,
  packs: TaskPack[],
  forcedValue?: number,
  now = Date.now()
): GameState {
  if (state.phase !== 'ready') throw new GameError('现在还不能掷骰子。');
  if (state.pendingTask || state.pendingEffect) throw new GameError('先把眼前这一步走完。');

  const rng = gameRng(state, 'roll');
  const value = forcedValue ?? 1 + Math.floor(rng() * 6);
  if (value < 1 || value > 6) throw new GameError('骰子只有 1 到 6 点。');

  const player = currentPlayer(state);
  const from = player.position;
  const finish = lastIndex(state);
  const rawTarget = from + value;
  let to: number;
  let path: number[];
  let bounced = 0;

  if (rawTarget <= finish) {
    to = rawTarget;
    path = range(from, to);
  } else {
    // Exact landing is required. Overshooting the finish bounces back.
    bounced = rawTarget - finish;
    to = Math.max(0, finish - bounced);
    path = [...range(from, finish), ...range(finish, to)];
  }

  const lastMove: MoveInfo = { from, to, path, kind: 'roll', bounced: bounced || undefined };
  const lastRoll = { value, playerId: state.turn };

  let next = updatePlayer(state, state.turn, {
    position: to,
    rolls: player.rolls + 1
  });
  next = {
    ...next,
    lastRoll,
    lastMove,
    rollStartPosition: from,
    extraRoll: false,
    consecutiveSixes: value === 6 ? state.consecutiveSixes + 1 : 0,
    stats: { ...state.stats, rolls: state.stats.rolls + 1 }
  };

  const logs = [{ text: `${player.name} 掷出 ${value} 点。` }];

  if (bounced > 0) {
    // A bounce is a movement effect, not a new landing: no task is drawn,
    // and the extra roll from a six is not granted.
    next = nextTurnState(next, false);
    return commit(next, [
      ...logs,
      {
        text: `${player.name} 越过终点 ${bounced} 步，退回 ${bounced} 格。`,
        tone: 'event'
      }
    ]);
  }

  if (to === finish) {
    const pending = finaleTask(next, state.turn, packs, rng);
    next = {
      ...next,
      phase: 'task',
      pendingTask: pending,
      usedTaskIds: addUsed(next, pending.card)
    };
    return commit(next, [...logs, { text: `${player.name} 抵达终点，抽一张终点卡。`, tone: 'win' }]);
  }

  const cell = next.board[to];
  if (cell.type === 'tailwind' || cell.type === 'turbulence') {
    const delta = cell.type === 'tailwind' ? 2 : -2;
    const target = clamp(to + delta, 0, lastIndex(state));
    next = {
      ...next,
      phase: 'resolving',
      pendingEffect: {
        type: cell.type,
        from: to,
        to: target,
        path: range(to, target),
        playerId: state.turn
      }
    };
    return commit(next, [
      ...logs,
      {
        text: `${player.name} 遇到${cell.type === 'tailwind' ? '一阵气流，向前飞 2 格' : '一阵乱流，向后退 2 格'}。`,
        tone: 'event'
      }
    ]);
  }

  if (isTaskCell(cell.type)) {
    const pending = makeTask(next, state.turn, to, 'task', packs, rng);
    next = {
      ...next,
      phase: 'task',
      pendingTask: pending,
      usedTaskIds: addUsed(next, pending.card)
    };
    return commit(next, [
      ...logs,
      {
        text: `${player.name} 落在任务格。`,
        tone: 'heart'
      }
    ]);
  }

  // Should be unreachable for a start/finish cell in the middle of the board.
  next = nextTurnState(next);
  return commit(next, logs);
}

export function completeTask(
  state: GameState,
  now = Date.now()
): GameState {
  const pending = state.pendingTask;
  if (!pending) throw new GameError('当前没有待完成的任务。');

  const player = playerById(state, pending.playerId);
  const completed: CompletedTask = {
    playerId: pending.playerId,
    card: pending.card,
    at: now
  };
  let next = updatePlayer(state, pending.playerId, {
    tasksDone: player.tasksDone + 1
  });
  next = {
    ...next,
    pendingTask: null,
    completedTasks: [...state.completedTasks, completed],
    stats: { ...state.stats, tasks: state.stats.tasks + 1 }
  };

  if (pending.type === 'finale' || next.board[pending.cellIndex]?.type === 'finish') {
    next = {
      ...next,
      phase: 'finished',
      winner: pending.playerId,
      finishedAt: now
    };
    return commit(next, [
      {
        text: `${player.name} 完成了终点任务，今晚的航线抵达了。`,
        tone: 'win'
      }
    ]);
  }

  const logs: Array<{ text: string; tone?: LogEntry['tone'] }> = [
    {
      text: `${player.name} 完成了${CELL_LABELS[next.board[pending.cellIndex]?.type ?? 'task']}。`
    }
  ];

  const delta = pending.card.moveDelta ?? 0;
  if (delta !== 0) {
    const executor: PlayerId =
      pending.card.executor === 'male'
        ? 'a'
        : pending.card.executor === 'female'
          ? 'b'
          : pending.playerId;
    const executorState = playerById(next, executor);
    const finish = lastIndex(next);
    const from = executorState.position;
    const target = clamp(from + delta, 0, finish);
    next = updatePlayer(next, executor, { position: target });
    next = {
      ...next,
      lastMove: {
        from,
        to: target,
        path: range(from, target),
        kind: 'task'
      }
    };
    if (target === from) {
      logs.push({ text: `${executorState.name} 已经在边界，没有移动。`, tone: 'event' });
    } else {
      logs.push({
        text: `${executorState.name} ${target > from ? '前进' : '后退'} ${Math.abs(target - from)} 格。`,
        tone: 'event'
      });
    }

    if (target === finish) {
      next = {
        ...next,
        phase: 'finished',
        winner: executor,
        finishedAt: now
      };
      logs.push({ text: `${executorState.name} 在任务后抵达了终点。`, tone: 'win' });
      return commit(next, logs);
    }
  }

  const wasExtra = state.lastRoll?.value === 6 && state.consecutiveSixes < 2;
  next = nextTurnState(next, true);
  return commit(next, [
    ...logs,
    ...(wasExtra ? [{ text: `${player.name} 掷出 6，再掷一次。`, tone: 'event' as const }] : [])
  ]);
}

export function swapTask(
  state: GameState,
  packs: TaskPack[]
): GameState {
  const pending = state.pendingTask;
  if (!pending) throw new GameError('当前没有可以更换的任务。');
  if (pending.type === 'finale') throw new GameError('终点卡不能更换。');
  const player = playerById(state, pending.playerId);
  if (player.swapsLeft <= 0) throw new GameError('这一局的换卡次数用完了。');

  const rng = gameRng(state, 'swap');
  const card = drawTask({
    packs,
    selectedPackIds: state.config.packIds,
    type: pending.card.type,
    playerId: pending.playerId,
    usedTaskIds: state.usedTaskIds,
    rng,
    excludeId: pending.card.id
  });

  if (card.id === pending.card.id) {
    return commit(state, [{ text: '题库里暂时没有别的卡了，保留这一张。' }]);
  }

  let next = updatePlayer(state, pending.playerId, {
    swapsLeft: player.swapsLeft - 1
  });
  next = {
    ...next,
    pendingTask: { ...pending, card },
    usedTaskIds: addUsed(next, card),
    stats: { ...state.stats, swaps: state.stats.swaps + 1 }
  };
  return commit(next, [{ text: `${player.name} 换了一张${CELL_LABELS[next.board[pending.cellIndex]?.type ?? 'task']}卡。` }]);
}

export function skipTask(
  state: GameState,
  now = Date.now()
): GameState {
  const pending = state.pendingTask;
  if (!pending) throw new GameError('当前没有可以跳过的任务。');
  const player = playerById(state, pending.playerId);
  const rollbackTo = state.rollStartPosition ?? state.lastMove?.from ?? player.position;
  const from = player.position;

  let next = updatePlayer(state, pending.playerId, {
    position: rollbackTo,
    hearts: Math.max(0, player.hearts - 1),
    skipped: player.skipped + 1
  });
  next = {
    ...next,
    pendingTask: null,
    lastMove: {
      from,
      to: rollbackTo,
      path: range(from, rollbackTo),
      kind: 'rollback'
    },
    stats: { ...state.stats, skipped: state.stats.skipped + 1 }
  };

  // A skipped task never counts as arrival, including the final card.
  next = nextTurnState(next, false);

  return commit(next, [
    {
      text: `${player.name} 没有完成任务，退回掷骰前的第 ${rollbackTo} 格，失去一枚心动徽章。`,
      tone: 'event'
    }
  ]);
}

export function resolveEffect(
  state: GameState,
  packs: TaskPack[],
  now = Date.now()
): GameState {
  const effect = state.pendingEffect;
  if (!effect || state.phase !== 'resolving') throw new GameError('现在没有需要结算的格子效果。');

  const player = playerById(state, effect.playerId);
  let next = updatePlayer(state, effect.playerId, { position: effect.to });
  next = {
    ...next,
    pendingEffect: null,
    lastMove: {
      from: effect.from,
      to: effect.to,
      path: effect.path,
      kind: 'effect',
      type: effect.type
    }
  };

  if (effect.to === lastIndex(state)) {
    const pending = finaleTask(next, effect.playerId, packs, gameRng(state, 'effect-finale'));
    next = {
      ...next,
      phase: 'task',
      pendingTask: pending,
      usedTaskIds: addUsed(next, pending.card)
    };
    return commit(next, [
      {
        text: `${player.name} 被气流送到了终点，抽一张终点卡。`,
        tone: 'win'
      }
    ]);
  }

  next = nextTurnState(next, true);
  return commit(next, [
    {
      text: `${player.name} 随着${effect.type === 'tailwind' ? '气流前进' : '乱流后退'}了 2 格。`,
      tone: 'event'
    },
    ...(state.lastRoll?.value === 6 ? [{ text: '这一轮还获得了一次额外掷骰。', tone: 'event' as const }] : [])
  ]);
}

export function canSwap(state: GameState): boolean {
  return !!state.pendingTask && state.pendingTask.type !== 'finale' && playerById(state, state.pendingTask.playerId).swapsLeft > 0;
}

export function canRoll(state: GameState): boolean {
  return state.phase === 'ready' && !state.pendingTask && !state.pendingEffect;
}

export function opponentOf(state: GameState, playerId: PlayerId): PlayerState {
  return playerById(state, other(playerId));
}

export function boardSizeOf(state: GameState): BoardSize {
  return state.config.boardSize;
}
