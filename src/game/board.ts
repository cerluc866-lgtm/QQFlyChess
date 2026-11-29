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
  24: { sweet: 12, truth: 4, dare: 2, duo: 1, tailwind: 2, turbulence: 1 },
  36: { sweet: 18, truth: 6, dare: 4, duo: 2, tailwind: 2, turbulence: 2 },
  48: { sweet: 24, truth: 8, dare: 6, duo: 3, tailwind: 3, turbulence: 2 }
};

export const CELL_LABELS: Record<CellType, string> = {
  start: '家',
  sweet: '甜蜜',
  truth: '真心话',
  dare: '大冒险',
  duo: '合拍',
  tailwind: '气流',
  turbulence: '乱流',
  finish: '抵达'
};

export const CELL_DESCRIPTIONS: Record<CellType, string> = {
  start: '旅程从这里开始',
  sweet: '抽一张甜蜜任务',
  truth: '回答对方的真心话',
  dare: '完成一个小冒险',
  duo: '两个人一起完成',
  tailwind: '向前飞 2 格',
  turbulence: '后退 2 格',
  finish: '抽一张终点卡'
};

const TASK_CELL_TYPES: CellType[] = ['sweet', 'truth', 'dare', 'duo'];

export function isTaskCell(type: CellType): boolean {
  return TASK_CELL_TYPES.includes(type);
}

function hasBadRun(types: CellType[]): boolean {
  let run = 1;
  for (let i = 1; i < types.length; i++) {
    if (types[i] === types[i - 1]) {
      run += 1;
      if (run > 2) return true;
    } else {
      run = 1;
    }
  }
  return false;
}

/**
 * Generate a balanced board. The path is always index 0 = home (bottom-right)
 * to the last index = arrival (top-right); only the cell types are randomized.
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
    if (hasBadRun(candidate)) continue;
    if (candidate[0] === 'tailwind' || candidate[0] === 'turbulence') continue;

    // The last playable cell is always a sweet task, so the finish feels earned
    // without a random penalty right before it. Do the swap before validating
    // again, because a swap can move an event into the first or last slot.
    const last = candidate.length - 1;
    if (candidate[last] !== 'sweet') {
      const sweetIndex = candidate.findIndex(
        (type, index) => type === 'sweet' && index > 0 && index < last
      );
      if (sweetIndex === -1) continue;
      [candidate[sweetIndex], candidate[last]] = [candidate[last], candidate[sweetIndex]];
    }

    if (hasBadRun(candidate)) continue;
    middle = candidate;
    break;
  }

  if (!middle.length) {
    // A deterministic-enough fallback for an unlucky RNG. Counts stay exact;
    // only the "no three in a row" aesthetic may be relaxed.
    middle = shuffle(pool, rng);
    if (middle[0] !== 'sweet') {
      const firstSweet = middle.findIndex((type) => type === 'sweet');
      [middle[0], middle[firstSweet]] = [middle[firstSweet], middle[0]];
    }
    const last = middle.length - 1;
    if (middle[last] !== 'sweet') {
      for (let i = last - 1; i > 0; i--) {
        if (middle[i] === 'sweet') {
          [middle[i], middle[last]] = [middle[last], middle[i]];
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
