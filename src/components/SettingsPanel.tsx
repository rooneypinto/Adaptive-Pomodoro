import {
  Circle,
  Download,
  ExternalLink,
  Globe,
  Minimize2,
  Orbit,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CUSTOM_DURATION_CHOICES } from '../domain/energyRules';
import type { LayoutMode } from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { LOCALE_OPTIONS, type Locale } from '../i18n/translations';

interface SettingsPanelProps {
  layoutMode: LayoutMode;
  customFocusMinutes: number;
  soundEnabled: boolean;
  canInstallPWA: boolean;
  onSelectLayout: (mode: LayoutMode) => void;
  onSelectCustomMinutes: (mins: number) => void;
  onToggleSound: () => void;
  onInstallPWA: () => void;
}

const LAYOUT_MODES: { id: LayoutMode; icon: typeof Circle }[] = [
  { id: 'calm', icon: Circle },
  { id: 'jarvis', icon: Orbit },
  { id: 'zen', icon: Minimize2 },
];

export function SettingsPanel({
  layoutMode,
  customFocusMinutes,
  soundEnabled,
  canInstallPWA,
  onSelectLayout,
  onSelectCustomMinutes,
  onToggleSound,
  onInstallPWA,
}: SettingsPanelProps) {
  const { locale, t, setLocale } = useI18n();

  return (
    <section className="w-full space-y-3.5 text-left py-1">
      {/* Layout Selector */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-2.5">
        <span className="text-xs font-medium text-slate-200">
          {t.layoutLabel}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {LAYOUT_MODES.map(({ id, icon: Icon }) => {
            const active = layoutMode === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`layout-${id}`}
                onClick={() => onSelectLayout(id)}
                className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-sky-400/20 border-sky-400/45 text-sky-100'
                    : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.layouts[id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Language Selector */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
          <Globe className="w-3.5 h-3.5 text-sky-300" /> Language
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {LOCALE_OPTIONS.map((opt) => {
            const active = locale === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLocale(opt.code as Locale)}
                className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-sky-400/20 border-sky-400/45 text-sky-100'
                    : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.short} · {opt.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Standard Cycle Duration & Sound Cues */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-200">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-300" />
            {t.cycleShort} (Medium / High)
          </span>
          <div className="flex items-center gap-1">
            {CUSTOM_DURATION_CHOICES.map((mins) => {
              const active = customFocusMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onSelectCustomMinutes(mins)}
                  className={`px-2 py-1 rounded-lg text-xs font-timer cursor-pointer ${
                    active
                      ? 'bg-sky-400/20 text-sky-100 border border-sky-400/40'
                      : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {mins}m
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-300">
            {soundEnabled ? t.muteCues : t.enableCues}
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-teal-300" /> On
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" /> Off
              </>
            )}
          </button>
        </div>
      </div>

      {/* Install & About */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        {canInstallPWA ? (
          <button
            type="button"
            onClick={onInstallPWA}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-medium bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/45 text-teal-100 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {t.installApp}
          </button>
        ) : (
          <a
            href="/about.html"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 hover:underline"
          >
            Overview &amp; Install <ExternalLink className="w-3 h-3" />
          </a>
        )}
        <span className="text-[11px] text-slate-500">v1.1.0 • Local-First</span>
      </div>
    </section>
  );
}
