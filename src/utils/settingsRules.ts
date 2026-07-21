import { DEFAULT_SETTINGS } from '../types/game';
import type { GameSettings } from '../types/game';

export const STREAM_BLOCKED_SETTINGS: Pick<
  GameSettings,
  'allowNudity' | 'allowPhone' | 'allowScreenShare'
> = {
  allowNudity: false,
  allowPhone: false,
  allowScreenShare: false,
};

export function normalizeGameSettings(
  currentSettings: GameSettings = DEFAULT_SETTINGS,
  updates: Partial<GameSettings> = {}
): GameSettings {
  const merged: GameSettings = {
    ...DEFAULT_SETTINGS,
    ...currentSettings,
    ...updates,
  };

  if (!merged.streamMode) {
    return merged;
  }

  return {
    ...merged,
    ...STREAM_BLOCKED_SETTINGS,
  };
}

export function isStreamBlockedSetting(key: keyof GameSettings): boolean {
  return (
    key === 'allowNudity' ||
    key === 'allowPhone' ||
    key === 'allowScreenShare'
  );
}
