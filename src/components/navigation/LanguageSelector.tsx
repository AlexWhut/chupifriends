import type { Language } from '../../types/game';
import { useI18n } from '../../i18n/i18n';

interface LanguageSelectorProps {
  value?: Language;
  disabled?: boolean;
  onChange?: (language: Language) => void;
}

const LANGUAGES: { value: Language; label: string; name: string }[] = [
  { value: 'es', label: 'ES', name: 'Espanol' },
  { value: 'en', label: 'EN', name: 'English' },
  { value: 'pt', label: 'PT', name: 'Portugues' },
];

export function LanguageSelector({ value, disabled = false, onChange }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useI18n();
  const selectedLanguage = value || language;

  const handleChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    onChange?.(nextLanguage);
  };

  return (
    <div className="flex items-center gap-1 rounded-xl border border-surface-700/60 bg-surface-900/60 p-1">
      <span className="hidden px-2 text-[10px] font-black uppercase tracking-[0.18em] text-surface-500 sm:inline">
        {t('nav.language')}
      </span>
      {LANGUAGES.map((item) => {
        const active = selectedLanguage === item.value;
        return (
          <button
            key={item.value}
            type="button"
            title={item.name}
            disabled={disabled}
            onClick={() => handleChange(item.value)}
            className={`flex min-h-8 min-w-14 items-center justify-center gap-1 rounded-lg px-2 text-xs font-black transition-colors disabled:cursor-not-allowed ${
              active
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                : 'text-surface-400 hover:bg-surface-800 hover:text-surface-100'
            }`}
          >
            <FlagIcon language={item.value} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function FlagIcon({ language }: { language: Language }) {
  if (language === 'es') {
    return (
      <span className="flex h-3.5 w-5 overflow-hidden rounded-[2px] border border-white/20 shadow-sm">
        <span className="h-full flex-1 bg-[#aa151b]" />
        <span className="h-full flex-[2] bg-[#f1bf00]" />
        <span className="h-full flex-1 bg-[#aa151b]" />
      </span>
    );
  }

  if (language === 'pt') {
    return (
      <span className="relative flex h-3.5 w-5 overflow-hidden rounded-[2px] border border-white/20 shadow-sm">
        <span className="h-full w-2/5 bg-[#046a38]" />
        <span className="h-full flex-1 bg-[#da291c]" />
        <span className="absolute left-[35%] top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#ffcd00]" />
      </span>
    );
  }

  return (
    <span className="relative h-3.5 w-5 overflow-hidden rounded-[2px] border border-white/20 bg-[#012169] shadow-sm">
      <span className="absolute left-0 top-1/2 h-[3px] w-full -translate-y-1/2 bg-white" />
      <span className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 bg-white" />
      <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-[#c8102e]" />
      <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-[#c8102e]" />
    </span>
  );
}
