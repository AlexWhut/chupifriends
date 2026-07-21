import type { GameSettings } from '../../types/game';
import { GameFilters } from '../settings/GameFilters';

interface SettingsPanelProps {
  settings: GameSettings;
  isHost: boolean;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
}

export function SettingsPanel({ settings, isHost, onUpdateSettings }: SettingsPanelProps) {
  return (
    <GameFilters
      settings={settings}
      isEditable={isHost}
      onUpdateSettings={onUpdateSettings}
      context="online"
      showMaxPlayers
    />
  );
}
