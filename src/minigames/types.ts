export type MiniMode = 'cards' | 'mine' | 'dice' | 'pose';

export interface MiniConfig {
  packIds: string[];
  playerNames: [string, string];
  actionThemeId?: string;
  bodyThemeId?: string;
  poseThemeId?: string;
}
