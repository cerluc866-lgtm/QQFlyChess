import type { IntimacyLevel } from '../game/types';

export type MiniMode = 'cards' | 'mine' | 'dice';

export interface MiniConfig {
  packIds: string[];
  level: IntimacyLevel;
  playerNames: [string, string];
}
