export type CellType = 'start' | 'task' | 'tailwind' | 'turbulence' | 'finish';

export type TaskType = 'task' | 'finale';

export type TaskExecutor = 'male' | 'female' | 'both';

export type ThemeAudience = 'common' | 'male' | 'female';

export type ThemeMode =
  | 'board'
  | 'card'
  | 'mineTruth'
  | 'mineDare'
  | 'mineTheme'
  | 'diceAction'
  | 'diceBody';

/** A single task inside a built-in or user theme. Mirrors defaultThemes.ts. */
export interface ThemeTask {
  text: string;
  executor: TaskExecutor;
  moveDelta: number;
}

/** The theme shape used by defaultThemes.ts. */
export interface Theme {
  id: string;
  name: string;
  desc: string;
  audience: ThemeAudience;
  modes: ThemeMode[];
  tasks: ThemeTask[];
}

export type PlayerId = 'a' | 'b';

export type BoardSize = 24 | 36 | 48;

export interface TaskCard {
  id: string;
  packId: string;
  type: TaskType;
  text: string;
  executor: TaskExecutor;
  moveDelta: number;
  durationSec?: number;
  tags?: string[];
  audience?: 'both' | PlayerId;
}

export interface TaskPack {
  id: string;
  name: string;
  tagline: string;
  builtin: boolean;
  accent: string;
  audience?: ThemeAudience;
  modes?: ThemeMode[];
  cards: TaskCard[];
}

export interface Cell {
  index: number;
  type: CellType;
  chapter: number;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  position: number;
  hearts: number;
  swapsLeft: number;
  rolls: number;
  tasksDone: number;
  skipped: number;
}

export interface GameConfig {
  boardSize: BoardSize;
  packIds: string[];
  playerNames: [string, string];
  timer: boolean;
}

export interface MoveInfo {
  from: number;
  to: number;
  path: number[];
  kind: 'roll' | 'effect' | 'rollback' | 'task';
  type?: 'tailwind' | 'turbulence';
  /** When a roll overshoots the finish, the number of steps bounced back. */
  bounced?: number;
}

export interface LastRoll {
  value: number;
  playerId: PlayerId;
}

export interface PendingTask {
  playerId: PlayerId;
  cellIndex: number;
  card: TaskCard;
  type: TaskType;
}

export interface PendingEffect {
  type: 'tailwind' | 'turbulence';
  from: number;
  to: number;
  path: number[];
  playerId: PlayerId;
}

export interface LogEntry {
  id: number;
  text: string;
  tone?: 'normal' | 'heart' | 'event' | 'win';
}

export interface CompletedTask {
  playerId: PlayerId;
  card: TaskCard;
  at: number;
}

export interface GameStats {
  rolls: number;
  tasks: number;
  skipped: number;
  swaps: number;
  rounds: number;
}

export interface GameState {
  schemaVersion: 1;
  gameId: string;
  seed: string;
  config: GameConfig;
  board: Cell[];
  players: [PlayerState, PlayerState];
  turn: PlayerId;
  phase: 'ready' | 'task' | 'resolving' | 'finished';
  lastRoll: LastRoll | null;
  lastMove: MoveInfo | null;
  /** Position at the beginning of the current roll, used when a task is skipped. */
  rollStartPosition: number | null;
  pendingTask: PendingTask | null;
  pendingEffect: PendingEffect | null;
  winner: PlayerId | null;
  extraRoll: boolean;
  consecutiveSixes: number;
  turnNumber: number;
  seq: number;
  usedTaskIds: string[];
  completedTasks: CompletedTask[];
  log: LogEntry[];
  stats: GameStats;
  startedAt: number;
  finishedAt: number | null;
}

export type GameAction =
  | { type: 'COMPLETE_TASK' }
  | { type: 'SWAP_TASK' }
  | { type: 'SKIP_TASK' }
  | { type: 'RESOLVE_EFFECT' };
