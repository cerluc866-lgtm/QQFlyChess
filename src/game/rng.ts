export type Rng = () => number;

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small deterministic RNG (xorshift32). Good enough for a board game. */
export function createRng(seed: string): Rng {
  let state = hashString(seed) || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
}

export function randomId(seed: string): string {
  return Math.floor(hashString(seed) * 2 ** 32).toString(36).slice(0, 10);
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function pickOne<T>(items: readonly T[], rng: Rng): T | undefined {
  if (!items.length) return undefined;
  return items[Math.floor(rng() * items.length)];
}

export function range(from: number, to: number): number[] {
  const step = from <= to ? 1 : -1;
  const result: number[] = [];
  for (let current = from; current !== to; current += step) result.push(current + step);
  return result;
}
