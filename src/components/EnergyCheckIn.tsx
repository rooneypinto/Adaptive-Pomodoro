import {
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BookOpen,
  Code2,
  PenTool,
  Play,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { CopilotSuggestion } from '../domain/copilotInsights';
import type { NextEnergyPrediction } from '../domain/energyInference';
import {
  CONTEXT_OPTIONS,
  ENERGY_PRESETS,
  resolveCycleDurations,
} from '../domain/energyRules';
import type { ContextTag, EnergyLevel, LayoutMode } from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { JarvisOrbitalRing } from './JarvisOrbitalRing';

interface EnergyCheckInProps {
  selectedContext: ContextTag;
  layoutMode: LayoutMode;
  customFocusMinutes: number;
  useCustomForStandard: boolean;
  autoEnergyMode: boolean;
  prediction: NextEnergyPrediction;
  suggestion: CopilotSuggestion | null;
  onSelectContext: (context: ContextTag) => void;
  onSelectCustomMinutes: (minutes: number) => void;
  onStartSession: (
    energy: EnergyLevel,
    options?: { customMinutesOverride?: number; intention?: string },
  ) => void;
}

const CONTEXT_ICONS: Record<ContextTag, typeof Code2> = {
  code: Code2,
  study: BookOpen,
  writing: PenTool,
  other: Users,
};

const ENERGY_ICONS: Record<EnergyLevel, typeof BatteryLow> = {
  low: BatteryLow,
  medium: BatteryMedium,
  high: BatteryFull,
};

export function EnergyCheckIn({
  selectedContext,
  layoutMode,
  customFocusMinutes,
  useCustomForStandard,
  autoEnergyMode,
  prediction,
  suggestion,
  onSelectContext,
  onSelectCustomMinutes,
  onStartSession,
}: EnergyCheckInProps) {
  const { t } = useI18n();
  const [selectedEnergy, setSelectedEnergy] = useState<EnergyLevel>('medium');
  const [intention, setIntention] = useState('');

  const energyLevels: EnergyLevel[] = ['low', 'medium', 'high'];
  const activeEnergy: EnergyLevel = autoEnergyMode
    ? prediction.energy
    : selectedEnergy;
  const effectiveCustomMinutes = autoEnergyMode
    ? prediction.suggestedMinutes ??
      (useCustomForStandard ? customFocusMinutes : undefined)
    : useCustomForStandard
      ? customFocusMinutes
      : undefined;

  const { focusSeconds, defaultBreakSeconds } = resolveCycleDurations(
    activeEnergy,
    effectiveCustomMinutes,
  );
  const focusMin = Math.round(focusSeconds / 60);
  const breakMin = Math.round(defaultBreakSeconds / 60);

  const handleStartPrimary = () => {
    onStartSession(activeEnergy, {
      ...(autoEnergyMode && prediction.suggestedMinutes
        ? { customMinutesOverride: prediction.suggestedMinutes }
        : {}),
      intention,
    });
  };

  const handleApplySuggestion = () => {
    if (!suggestion) return;
    const energy = suggestion.recommendedEnergy ?? 'medium';
    setSelectedEnergy(energy);
    if (suggestion.recommendedMinutes) {
      onSelectCustomMinutes(suggestion.recommendedMinutes);
    }
    onStartSession(energy, {
      customMinutesOverride: suggestion.recommendedMinutes,
      intention,
    });
  };

  return (
    <section className="w-full flex flex-col items-center justify-between gap-4 py-1">
      {/* Compact Segmented Context Bar */}
      <div className="w-full space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
            {t.sessionContextLabel}
          </span>
        </div>
        <div
          className="w-full grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-950/45 border border-slate-700/40"
          role="radiogroup"
          aria-label={t.sessionContextLabel}
        >
          {CONTEXT_OPTIONS.map((option) => {
            const Icon = CONTEXT_ICONS[option.id];
            const isSelected = selectedContext === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectContext(option.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-400/20 text-sky-100 border border-sky-400/40 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate max-w-full">
                  {t.contexts[option.id].split('/')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Copilot Adaptive Whisper (when pattern detected) */}
      {suggestion && (
        <button
          type="button"
          data-testid="copilot-suggestion"
          onClick={handleApplySuggestion}
          className="w-full rounded-xl px-3.5 py-2.5 text-left flex items-center justify-between gap-2 bg-teal-950/35 hover:bg-teal-950/55 border border-teal-400/30 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-[11px] text-teal-100">
            <Sparkles className="w-3.5 h-3.5 text-teal-300 shrink-0" />
            <span>
              {suggestion.kind === 'burnout_guard'
                ? t.copilotBurnoutTitle
                : t.copilotPeakTitle}
            </span>
          </span>
          <span className="text-[11px] font-medium text-teal-300 whitespace-nowrap">
            {t.applySuggestion}
          </span>
        </button>
      )}

      {/* Living App Instrument Dial Front-and-Center */}
      <div className="py-1 flex flex-col items-center">
        {layoutMode === 'jarvis' ? (
          <JarvisOrbitalRing
            progress={0.75}
            variant={activeEnergy === 'high' ? 'flow' : 'focus'}
            isPaused={false}
            telemetryTop={`${t.energy[activeEnergy].badge.toUpperCase()}`}
            telemetryBottom={`${focusMin}M ${t.focusAbbr.toUpperCase()} • ${breakMin}M ${t.breakAbbr.toUpperCase()}`}
          >
            <span className="font-timer text-5xl font-light tracking-tight text-slate-100">
              {String(focusMin).padStart(2, '0')}:00
            </span>
            <button
              type="button"
              data-testid="start-focus-primary"
              onClick={handleStartPrimary}
              className="mt-3 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium bg-teal-400/20 hover:bg-teal-400/30 border border-teal-300/50 text-teal-100 transition-all hover:scale-105 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {t.startCta.replace(' →', '')}
            </button>
          </JarvisOrbitalRing>
        ) : (
          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg width="224" height="224" className="-rotate-90" aria-hidden="true">
              <circle
                cx="112"
                cy="112"
                r="102"
                fill="none"
                stroke="rgba(186, 230, 253, 0.14)"
                strokeWidth="4"
              />
              <circle
                cx="112"
                cy="112"
                r="102"
                fill="none"
                stroke={activeEnergy === 'low' ? '#fcd34d' : activeEnergy === 'high' ? '#5eead4' : '#7dd3fc'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="480 641"
                className="transition-colors duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-1">
                {t.energy[activeEnergy].badge}
              </span>
              <span className="font-timer text-5xl font-light tracking-tight text-slate-100">
                {String(focusMin).padStart(2, '0')}:00
              </span>
              <span className="text-[11px] font-timer text-slate-400 mt-1">
                {focusMin}m {t.focusAbbr} · {breakMin}m {t.breakAbbr}
              </span>
              <button
                type="button"
                data-testid="start-focus-primary"
                onClick={handleStartPrimary}
                className="mt-3 inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium bg-sky-400/20 hover:bg-sky-400/30 border border-sky-300/50 text-sky-100 transition-all hover:scale-105 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {t.startCta.replace(' →', '')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Discreet Auto-Detected Rhythm Pill OR Manual Energy Selector */}
      <div className="w-full space-y-2">
        {autoEnergyMode ? (
          <div
            data-testid="auto-energy-pill"
            className="w-full rounded-xl px-3.5 py-2 flex items-center justify-center gap-2 bg-slate-950/35 border border-slate-700/40 text-xs text-slate-300"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-300 shrink-0" />
            <span className="font-medium text-teal-200">{t.autoEnergyBadge}</span>
            <span className="text-slate-500">·</span>
            <span className="truncate">{t.autoEnergyReasons[prediction.reason]}</span>
            <span className="text-slate-500">·</span>
            <span className="font-timer text-slate-200 shrink-0">{focusMin}m</span>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                {t.energyLevelLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {energyLevels.map((level) => {
                const preset = ENERGY_PRESETS[level];
                const copy = t.energy[level];
                const Icon = ENERGY_ICONS[level];
                const active = selectedEnergy === level;
                const { focusSeconds: fs } = resolveCycleDurations(
                  level,
                  useCustomForStandard ? customFocusMinutes : undefined,
                );

                return (
                  <button
                    key={level}
                    type="button"
                    data-testid={`start-energy-${level}`}
                    onClick={() => {
                      if (active) {
                        onStartSession(level, { intention });
                      } else {
                        setSelectedEnergy(level);
                      }
                    }}
                    className={`rounded-2xl px-3 py-2.5 text-center flex flex-col items-center gap-1 transition-all cursor-pointer border ${
                      active
                        ? 'bg-sky-400/18 border-sky-300/50 text-slate-50 shadow-sm'
                        : 'bg-slate-950/35 border-slate-700/40 text-slate-400 hover:text-slate-200 hover:border-slate-600/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        level === 'low'
                          ? 'text-amber-300'
                          : level === 'high'
                            ? 'text-teal-300'
                            : 'text-sky-300'
                      }`}
                    />
                    <span className="text-xs font-medium">{copy.label}</span>
                    <span className="font-timer text-[10px] opacity-75">
                      {preset.percentageLabel} · {Math.round(fs / 60)}m
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Optional 1-Line Intention */}
        <input
          type="text"
          data-testid="session-intention-input"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          maxLength={90}
          placeholder={t.intentionPlaceholder}
          className="w-full bg-slate-950/40 border border-slate-700/40 focus:border-sky-400/50 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none transition-colors"
        />
      </div>
    </section>
  );
}
