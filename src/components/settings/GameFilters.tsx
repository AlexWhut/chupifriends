import type { GameSettings, SpicyLevel } from '../../types/game';
import { isStreamBlockedSetting, normalizeGameSettings } from '../../utils/settingsRules';
import { useI18n } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/i18n';

interface GameFiltersProps {
  settings: GameSettings;
  isEditable: boolean;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  context: 'online' | 'local' | 'stream';
  showMaxPlayers?: boolean;
}

const SPICY_LEVELS: { level: SpicyLevel; labelKey: TranslationKey; descKey: TranslationKey }[] = [
  { level: 1, labelKey: 'settings.spicy.soft', descKey: 'settings.spicy.softDesc' },
  { level: 2, labelKey: 'settings.spicy.normal', descKey: 'settings.spicy.normalDesc' },
  { level: 3, labelKey: 'settings.spicy.hot', descKey: 'settings.spicy.hotDesc' },
];

const FILTERS: {
  key: keyof Pick<
    GameSettings,
    | 'streamMode'
    | 'allowAlcohol'
    | 'allowPhone'
    | 'allowScreenShare'
    | 'allowNudity'
    | 'allowPhysical'
    | 'allowGroup'
  >;
  labelKey: TranslationKey;
  descriptionKey: TranslationKey;
  streamDescriptionKey?: TranslationKey;
  colorClass?: string;
}[] = [
  {
    key: 'streamMode',
    labelKey: 'settings.streamMode',
    descriptionKey: 'settings.streamModeDesc',
    colorClass: 'bg-brand-500',
  },
  {
    key: 'allowAlcohol',
    labelKey: 'settings.alcohol',
    descriptionKey: 'settings.alcoholDesc',
    colorClass: 'bg-brand-500',
  },
  {
    key: 'allowPhone',
    labelKey: 'settings.phone',
    descriptionKey: 'settings.phoneDesc',
    streamDescriptionKey: 'settings.phoneStreamDesc',
    colorClass: 'bg-brand-500',
  },
  {
    key: 'allowPhysical',
    labelKey: 'settings.physical',
    descriptionKey: 'settings.physicalDesc',
    streamDescriptionKey: 'settings.physicalStreamDesc',
    colorClass: 'bg-brand-500',
  },
  {
    key: 'allowGroup',
    labelKey: 'settings.group',
    descriptionKey: 'settings.groupDesc',
    colorClass: 'bg-truth-500',
  },
  {
    key: 'allowScreenShare',
    labelKey: 'settings.screen',
    descriptionKey: 'settings.screenDesc',
    streamDescriptionKey: 'settings.screenStreamDesc',
    colorClass: 'bg-dare-500',
  },
  {
    key: 'allowNudity',
    labelKey: 'settings.clothes',
    descriptionKey: 'settings.clothesDesc',
    streamDescriptionKey: 'settings.clothesStreamDesc',
    colorClass: 'bg-dare-500',
  },
];

export function GameFilters({
  settings,
  isEditable,
  onUpdateSettings,
  context,
  showMaxPlayers = false,
}: GameFiltersProps) {
  const { t } = useI18n();

  const updateSettings = (updates: Partial<GameSettings>) => {
    if (!isEditable) return;
    onUpdateSettings(normalizeGameSettings(settings, updates));
  };

  const handleToggle = (key: keyof GameSettings) => {
    if (!isEditable) return;
    if (settings.streamMode && isStreamBlockedSetting(key)) return;
    updateSettings({ [key]: !settings[key] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-surface-400 text-sm font-semibold tracking-wider uppercase">
          {t('settings.title')}
        </h3>
        <p className="mt-1 text-xs leading-5 text-surface-300">
          {context === 'stream' ? t('settings.streamHelper') : t('settings.helper')}
        </p>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-surface-300">{t('settings.intensity')}</label>
        <div className="grid grid-cols-3 gap-2">
          {SPICY_LEVELS.map(({ level, labelKey, descKey }) => {
            const active = settings.spicyLevel === level;
            return (
              <button
                key={level}
                type="button"
                disabled={!isEditable}
                onClick={() => updateSettings({ spicyLevel: level })}
                className={`min-h-24 rounded-xl border p-3 text-left transition-all disabled:cursor-not-allowed ${
                  active
                    ? level === 1
                      ? 'border-truth-500/50 bg-truth-500/10 text-surface-50'
                      : level === 2
                      ? 'border-brand-500/50 bg-brand-500/10 text-surface-50'
                      : 'border-dare-500/50 bg-dare-500/10 text-surface-50'
                    : 'border-surface-700/50 bg-surface-800/30 text-surface-300 hover:bg-surface-800/60'
                }`}
              >
                <span className="block text-sm font-bold">{t(labelKey)}</span>
                <span
                  className={`mt-1 block text-[10px] leading-4 ${
                    active ? 'text-surface-200' : 'text-surface-300'
                  }`}
                >
                  {t(descKey)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {FILTERS.map((filter) => {
          const streamBlocked = settings.streamMode && isStreamBlockedSetting(filter.key);
          const descriptionKey =
            streamBlocked && filter.streamDescriptionKey
              ? filter.streamDescriptionKey
              : filter.descriptionKey;

          return (
            <SettingsToggle
              key={filter.key}
              label={t(filter.labelKey)}
              description={t(descriptionKey)}
              checked={streamBlocked ? false : Boolean(settings[filter.key])}
              disabled={!isEditable || streamBlocked}
              onChange={() => handleToggle(filter.key)}
              colorClass={filter.colorClass}
              badge={streamBlocked ? t('settings.blockedByStream') : undefined}
            />
          );
        })}
      </div>

      {showMaxPlayers && (
        <div className="grid gap-4 border-t border-surface-800/80 pt-5">
          <div className="space-y-2">
            <label htmlFor="max-players" className="text-xs font-medium text-surface-400">
              {t('settings.maxPlayers')}
            </label>
            <select
              id="max-players"
              disabled={!isEditable}
              value={settings.maxPlayers}
              onChange={(event) => updateSettings({ maxPlayers: parseInt(event.target.value, 10) })}
              className="w-full rounded-lg border border-surface-700/60 bg-surface-800/40 px-3 py-2 text-sm text-surface-200 focus:border-brand-500/50 focus:outline-none disabled:cursor-not-allowed"
            >
              {[2, 4, 6, 8, 10, 12, 16, 20].map((num) => (
                <option key={num} value={num} className="bg-surface-800 text-surface-200">
                  {num} {t('game.players').toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

interface SettingsToggleProps {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  colorClass?: string;
  badge?: string;
}

function SettingsToggle({
  label,
  description,
  checked,
  disabled,
  onChange,
  colorClass = 'bg-brand-500',
  badge,
}: SettingsToggleProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onChange}
      className="flex w-full items-start justify-between rounded-xl border border-surface-800/60 bg-surface-800/20 p-3.5 text-left transition-colors hover:bg-surface-800/40 disabled:cursor-not-allowed disabled:opacity-90"
    >
      <span className="pr-4">
        <span className="block text-sm font-semibold text-surface-200">{label}</span>
        <span className="mt-0.5 block text-[10px] leading-4 text-surface-300">{description}</span>
        {badge && (
          <span className="mt-2 inline-block rounded-full border border-brand-500/20 bg-brand-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-300">
            {badge}
          </span>
        )}
      </span>
      <span
        className={`mt-0.5 flex h-5 w-9 flex-shrink-0 items-center rounded-full p-0.5 transition-all ${
          checked ? colorClass : 'bg-surface-700/80'
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}
