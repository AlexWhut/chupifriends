// ============================================
// SettingsPanel Component — Game Settings Panel
// ============================================

import type { GameSettings, SpicyLevel, Language } from '../../types/game';

interface SettingsPanelProps {
  settings: GameSettings;
  isHost: boolean;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
}

export function SettingsPanel({ settings, isHost, onUpdateSettings }: SettingsPanelProps) {
  const handleToggle = (key: keyof GameSettings) => {
    if (!isHost) return;
    onUpdateSettings({ [key]: !settings[key] });
  };

  const handleSpicy = (level: SpicyLevel) => {
    if (!isHost) return;
    onUpdateSettings({ spicyLevel: level });
  };

  const handleLanguage = (lang: Language) => {
    if (!isHost) return;
    onUpdateSettings({ language: lang });
  };

  const spicyLevels: { level: SpicyLevel; label: string; desc: string; chiles: string }[] = [
    { level: 1, label: 'Suave', desc: 'Apto para todo público, risas tranquilas', chiles: '🌶️' },
    { level: 2, label: 'Normal', desc: 'Preguntas y retos divertidos con algo de picante', chiles: '🌶️🌶️' },
    { level: 3, label: 'Picante', desc: 'Secretos intensos y retos atrevidos', chiles: '🌶️🌶️🌶️' },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-surface-400 text-sm font-semibold tracking-wider uppercase">
        Configuración de Partida
      </h3>

      {/* Spicy Level */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-surface-300">Nivel de Picante</label>
        <div className="grid grid-cols-3 gap-2">
          {spicyLevels.map(({ level, label, desc, chiles }) => {
            const active = settings.spicyLevel === level;
            return (
              <button
                key={level}
                type="button"
                disabled={!isHost}
                onClick={() => handleSpicy(level)}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer disabled:cursor-not-allowed
                  ${
                    active
                      ? level === 1
                        ? 'bg-truth-500/10 border-truth-500/50 shadow-lg shadow-truth-500/5'
                        : level === 2
                        ? 'bg-brand-500/10 border-brand-500/50 shadow-lg shadow-brand-500/5'
                        : 'bg-dare-500/10 border-dare-500/50 shadow-lg shadow-dare-500/5'
                      : 'bg-surface-800/30 border-surface-700/50 hover:bg-surface-800/60'
                  }`}
              >
                <div className="flex justify-between items-center w-full mb-1">
                  <span className={`text-sm font-bold ${active ? 'text-surface-50' : 'text-surface-300'}`}>
                    {label}
                  </span>
                  <span className="text-xs">{chiles}</span>
                </div>
                <span className="text-[10px] text-surface-500 leading-tight leading-4">
                  {desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggles grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Stream Mode */}
        <SettingsToggle
          label="Modo Streamer"
          description="Filtra y oculta todo el contenido NSFW o vergonzoso"
          checked={settings.streamMode}
          disabled={!isHost}
          onChange={() => handleToggle('streamMode')}
          colorClass="bg-brand-500"
        />

        {/* Nudity */}
        <SettingsToggle
          label="Permitir Desnudos"
          description="Retos o preguntas que involucren quitarse ropa"
          checked={settings.allowNudity}
          disabled={!isHost}
          onChange={() => handleToggle('allowNudity')}
          colorClass="bg-dare-500"
        />

        {/* Alcohol */}
        <SettingsToggle
          label="Permitir Alcohol"
          description="Habilitar retos de chupitos o de beber"
          checked={settings.allowAlcohol}
          disabled={!isHost}
          onChange={() => handleToggle('allowAlcohol')}
          colorClass="bg-brand-500"
        />

        {/* Phone */}
        <SettingsToggle
          label="Retos de Móvil"
          description="Permite enviar mensajes o llamadas de broma"
          checked={settings.allowPhone}
          disabled={!isHost}
          onChange={() => handleToggle('allowPhone')}
          colorClass="bg-brand-500"
        />

        {/* Screen Share */}
        <SettingsToggle
          label="Compartir Pantalla"
          description="Habilita retos donde tengas que mostrar tu móvil"
          checked={settings.allowScreenShare}
          disabled={!isHost}
          onChange={() => handleToggle('allowScreenShare')}
          colorClass="bg-dare-500"
        />
      </div>

      {/* Language / Max Players */}
      <div className="grid grid-cols-2 gap-4 border-t border-surface-800/80 pt-5">
        <div className="space-y-2">
          <label className="text-xs font-medium text-surface-400">Idioma</label>
          <div className="flex gap-2">
            {(['es', 'en'] as Language[]).map((lang) => {
              const active = settings.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  disabled={!isHost}
                  onClick={() => handleLanguage(lang)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold tracking-wide border transition-all cursor-pointer disabled:cursor-not-allowed
                    ${
                      active
                        ? 'bg-surface-700 border-surface-600 text-surface-50'
                        : 'bg-surface-800/20 border-surface-800/50 text-surface-500 hover:bg-surface-800/50'
                    }`}
                >
                  {lang === 'es' ? '🇪🇸 Español' : '🇺🇸 English'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="max-players" className="text-xs font-medium text-surface-400">Max Jugadores</label>
          <select
            id="max-players"
            disabled={!isHost}
            value={settings.maxPlayers}
            onChange={(e) => isHost && onUpdateSettings({ maxPlayers: parseInt(e.target.value) })}
            className="w-full bg-surface-800/40 border border-surface-700/60 rounded-lg py-2 px-3
                       text-sm text-surface-200 focus:outline-none focus:border-brand-500/50 cursor-pointer disabled:cursor-not-allowed"
          >
            {[2, 4, 6, 8, 10, 12, 16, 20].map((num) => (
              <option key={num} value={num} className="bg-surface-800 text-surface-200">
                {num} Jugadores
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

/* Helper Custom Toggle */
interface SettingsToggleProps {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  colorClass?: string;
}

function SettingsToggle({ label, description, checked, disabled, onChange, colorClass = 'bg-brand-500' }: SettingsToggleProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onChange}
      className="flex items-start justify-between p-3.5 rounded-xl bg-surface-800/20 border border-surface-800/60
                 hover:bg-surface-800/40 transition-colors text-left w-full cursor-pointer disabled:cursor-not-allowed"
    >
      <div className="pr-4">
        <div className="text-sm font-semibold text-surface-200 mb-0.5">{label}</div>
        <div className="text-[10px] text-surface-500 leading-tight leading-4">{description}</div>
      </div>
      
      {/* Switch representation */}
      <div
        className={`w-9 h-5 rounded-full p-0.5 mt-0.5 flex items-center transition-all duration-200 flex-shrink-0
          ${checked ? colorClass : 'bg-surface-700/80'}`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-all duration-200
            ${checked ? 'translate-x-4' : 'translate-x-0'}`}
        />
      </div>
    </button>
  );
}
