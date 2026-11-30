import type { BoardSize, Cell, CellType } from './types';
import { shuffle, type Rng } from './rng';

export interface BoardLayout {
  cols: number;
  rows: number;
}

export const BOARD_LAYOUTS: Record<BoardSize, BoardLayout> = {
  24: { cols: 6, rows: 4 },
  36: { cols: 6, rows: 6 },
  48: { cols: 8, rows: 6 }
};

export const BOARD_LABELS: Record<BoardSize, string> = {
  24: '快速局',
  36: '标准局',
  48: '长局'
};

export const BOARD_MINUTES: Record<BoardSize, string> = {
  24: '12–18 分钟',
  36: '20–30 分钟',
  48: '30–45 分钟'
};

const BOARD_COUNTS: Record<BoardSize, Record<Exclude<CellType, 'start' | 'finish'>, number>> = {
  24: { task: 19, tailwind: 2, turbulence: 1 },
  36: { task: 30, tailwind: 2, turbulence: 2 },
  48: { task: 41, tailwind: 3, turbulence: 2 }
};

export const CELL_LABELS: Record<CellType, string> = {
  start: '家',
  task: '任务',
  tailwind: '气流',
  turbulence: '乱流',
  finish: '抵达'
};

export const CELL_DESCRIPTIONS: Record<CellType, string> = {
  start: '旅程从这里开始',
  task: '从选中的主题里抽一张任务',
  tailwind: '向前飞 2 格',
  turbulence: '后退 2 格',
  finish: '抽一张终点卡'
};

const TASK_CELL_TYPES: CellType[] = ['task'];

export function isTaskCell(type: CellType): boolean {
  return TASK_CELL_TYPES.includes(type);
}

function isEventCell(type: CellType): boolean {
  return type === 'tailwind' || type === 'turbulence';
}

function hasAdjacentEvents(types: CellType[]): boolean {
  for (let i = 1; i < types.length; i += 1) {
    if (isEventCell(types[i]) && isEventCell(types[i - 1])) return true;
  }
  return false;
}

function moveEventAwayFromEdge(types: CellType[], edge: 'first' | 'last'): boolean {
  const index = edge === 'first' ? 0 : types.length - 1;
  if (!isEventCell(types[index])) return true;

  const taskIndex = types.findIndex(
    (type, current) =>
      type === 'task' &&
      current > 0 &&
      current < types.length - 1 &&
      !(edge === 'first' && current === types.length - 1)
  );
  if (taskIndex === -1) return false;
  [types[index], types[taskIndex]] = [types[taskIndex], types[index]];
  return true;
}

/**
 * Generate a balanced board. The path is always index 0 = home (bottom-right)
 * to the last index = arrival (top-right); only the cell types are randomized.
 * Task cells all draw from the selected themes; tailwind/turbulence remain
 * movement events.
 */
export function createBoard(size: BoardSize, rng: Rng): Cell[] {
  const counts = BOARD_COUNTS[size];
  const pool: CellType[] = [];
  for (const [type, count] of Object.entries(counts)) {
    for (let i = 0; i < count; i++) pool.push(type as CellType);
  }

  let middle: CellType[] = [];
  for (let attempt = 0; attempt < 160; attempt++) {
    const candidate = shuffle(pool, rng);
    if (hasAdjacentEvents(candidate)) continue;
    if (!moveEventAwayFromEdge(candidate, 'first')) continue;
    if (!moveEventAwayFromEdge(candidate, 'last')) continue;
    if (hasAdjacentEvents(candidate)) continue;
    middle = candidate;
    break;
  }

  if (!middle.length) {
    // A deterministic-enough fallback for an unlucky RNG. Counts stay exact;
    // only the "no adjacent events" aesthetic may be relaxed.
    middle = shuffle(pool, rng);
    if (isEventCell(middle[0])) {
      const firstTask = middle.findIndex((type) => type === 'task');
      [middle[0], middle[firstTask]] = [middle[firstTask], middle[0]];
    }
    const last = middle.length - 1;
    if (isEventCell(middle[last])) {
      for (let i = last - 1; i >= 0; i -= 1) {
        if (middle[i] === 'task') {
          [middle[last], middle[i]] = [middle[i], middle[last]];
          break;
        }
      }
    }
  }

  const types: CellType[] = ['start', ...middle, 'finish'];
  return types.map((type, index) => ({
    index,
    type,
    chapter: Math.floor(index / 6) + 1
  }));
}

export function coordOf(index: number, size: BoardSize): { row: number; col: number } {
  const { cols, rows } = BOARD_LAYOUTS[size];
  const rowFromBottom = Math.floor(index / cols);
  const row = rows - 1 - rowFromBottom;
  const offset = index % cols;
  const col = rowFromBottom % 2 === 0 ? cols - 1 - offset : offset;
  return { row, col };
}

export function chapterName(chapter: number): string {
  const names = ['出发', '心动', '默契', '冒险', '靠近', '抵达', '星光', '长夜'];
  return names[(chapter - 1) % names.length];
}
