import {
  AudioLines,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BookOpen,
  Code2,
  ExternalLink,
  PenTool,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { CopilotSuggestion } from '../domain/copilotInsights';
import {
  CONTEXT_OPTIONS,
  CUSTOM_DURATION_CHOICES,
  ENERGY_PRESETS,
  resolveCycleDurations,
} from '../domain/energyRules';
import type {
  ContextTag,
  EnergyLevel,
  RadioStationId,
  SoundscapeMode,
} from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { SOUNDSCAPE_ORDER } from '../services/ambientAudio';
import {
  FREE_RADIO_STATIONS,
  JANGO_QUICK_STATIONS,
} from '../services/radioPlayer';

interface EnergyCheckInProps {
  selectedContext: ContextTag;
  customFocusMinutes: number;
  useCustomForStandard: boolean;
  soundscape: SoundscapeMode;
  radioStation: RadioStationId;
  suggestion: CopilotSuggestion | null;
  onSelectContext: (context: ContextTag) => void;
  onSelectCustomMinutes: (minutes: number) => void;
  onSelectSoundscape: (mode: SoundscapeMode) => void;
  onSelectRadioStation: (station: RadioStationId) => void;
  onStartSession: (
    energy: EnergyLevel,
    options?: { customMinutesOverride?: number; intention?: string },
  ) => void;
}

const CONTEXT_ICONS: Record<ContextTag, typeof Code2> = {
  code: Code2,
  study: BookOpen,
  writing: PenTool,
  admin: Users,
};

const ENERGY_ICONS: Record<EnergyLevel, typeof BatteryLow> = {
  low: BatteryLow,
  medium: BatteryMedium,
  high: BatteryFull,
};

const ENERGY_ACCENTS: Record<EnergyLevel, string> = {
  low: 'text-amber-300 group-hover:border-amber-300/40',
  medium: 'text-sky-300 group-hover:border-sky-300/40',
  high: 'text-teal-300 group-hover:border-teal-300/40',
};

export function EnergyCheckIn({
  selectedContext,
  customFocusMinutes,
  useCustomForStandard,
  soundscape,
  radioStation,
  suggestion,
  onSelectContext,
  onSelectCustomMinutes,
  onSelectSoundscape,
  onSelectRadioStation,
  onStartSession,
}: EnergyCheckInProps) {
  const { t } = useI18n();
  const [showCustom, setShowCustom] = useState(false);
  const [intention, setIntention] = useState('');

  const energyLevels: EnergyLevel[] = ['low', 'medium', 'high'];

  const handleApplySuggestion = () => {
    if (!suggestion) return;
    const energy = suggestion.recommendedEnergy ?? 'medium';
    if (suggestion.recommendedMinutes) {
      onSelectCustomMinutes(suggestion.recommendedMinutes);
    }
    onStartSession(energy, {
      customMinutesOverride: suggestion.recommendedMinutes,
      intention,
    });
  };

  return (
    <section className="w-full max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-300/80 font-medium">
          {t.checkInEyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-slate-100">
          {t.checkInTitle}
        </h1>
        <p className="text-sm text-slate-400">{t.checkInSubtitle}</p>
      </div>

      {/* Self-Learning Local Copilot Suggestion */}
      {suggestion && (
        <div
          data-testid="copilot-suggestion"
          className={`calm-card rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
            suggestion.kind === 'burnout_guard'
              ? 'border-amber-400/35 bg-amber-950/25'
              : 'border-teal-400/35 bg-teal-950/25'
          }`}
        >
          <div className="flex items-start gap-2.5 text-left">
            <Sparkles
              className={`w-4 h-4 mt-0.5 shrink-0 ${
                suggestion.kind === 'burnout_guard'
                  ? 'text-amber-300'
                  : 'text-teal-300'
              }`}
            />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-slate-100">
                {suggestion.kind === 'burnout_guard'
                  ? t.copilotBurnoutTitle
                  : t.copilotPeakTitle}
              </p>
              <p className="text-xs text-slate-300/85 leading-relaxed">
                {suggestion.kind === 'burnout_guard'
                  ? t.copilotBurnoutMsg
                  : suggestion.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleApplySuggestion}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-slate-600/50 text-slate-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {t.applySuggestion}
          </button>
        </div>
      )}

      {/* Context Tag Pills + Settings Toggle */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {t.sessionContextLabel}
          </span>
          <button
            type="button"
            data-testid="toggle-customize-btn"
            onClick={() => setShowCustom((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {useCustomForStandard
              ? `${t.cycleShort}: ${customFocusMinutes}m`
              : t.customizeBtn}
            {soundscape !== 'off' && (
              <span className="text-sky-300/90">
                • {t.soundscapes[soundscape]}
              </span>
            )}
          </button>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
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
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-sky-400/15 border-sky-400/50 text-sky-100 shadow-sm shadow-sky-950/40'
                    : 'bg-slate-900/40 border-slate-700/40 text-slate-400 hover:text-slate-200 hover:border-slate-600/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.contexts[option.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Optional 1-Line Intention */}
        <input
          type="text"
          data-testid="session-intention-input"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          maxLength={90}
          placeholder={t.intentionPlaceholder}
          className="w-full bg-slate-900/35 border border-slate-700/35 focus:border-sky-400/45 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none transition-colors"
        />

        {/* Optional Customization Panel: Duration, Reactive Rain/Audio, Free Radio & Jango */}
        {showCustom && (
          <div className="calm-card rounded-xl px-4 py-3.5 space-y-3 text-left">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-300">
                {t.customDurationHint}
              </span>
              <div className="flex items-center gap-1.5">
                {CUSTOM_DURATION_CHOICES.map((mins) => {
                  const active = customFocusMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onSelectCustomMinutes(mins)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                          : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {mins}m
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-700/40 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <AudioLines className="w-3.5 h-3.5 text-sky-300" />
                {t.reactiveAudioLabel}:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {SOUNDSCAPE_ORDER.map((mode) => {
                  const active = soundscape === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSelectSoundscape(mode)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                          : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {t.soundscapes[mode]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-700/40 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Radio className="w-3.5 h-3.5 text-teal-300" />
                {t.freeRadioLabel} (SomaFM):
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectRadioStation('off')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    radioStation === 'off'
                      ? 'bg-teal-400/20 text-teal-200 border border-teal-400/40'
                      : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {t.radioOff}
                </button>
                {FREE_RADIO_STATIONS.map((st) => {
                  const active = radioStation === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSelectRadioStation(st.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-400/20 text-teal-200 border border-teal-400/40'
                          : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {st.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-400">
                <span>{t.jangoLabel}</span>
                {JANGO_QUICK_STATIONS.map((j) => (
                  <a
                    key={j.id}
                    href={j.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300/85 hover:text-sky-200 underline-offset-2 hover:underline"
                  >
                    {j.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Energy Level Cards — 1 click launches immediately */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {energyLevels.map((level) => {
          const preset = ENERGY_PRESETS[level];
          const copy = t.energy[level];
          const Icon = ENERGY_ICONS[level];
          const { focusSeconds, defaultBreakSeconds } = resolveCycleDurations(
            level,
            useCustomForStandard ? customFocusMinutes : undefined,
          );
          const focusMin = Math.round(focusSeconds / 60);
          const breakMin = Math.round(defaultBreakSeconds / 60);

          return (
            <button
              key={level}
              type="button"
              data-testid={`start-energy-${level}`}
              onClick={() => onStartSession(level, { intention })}
              className={`group calm-card rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-sky-400/50 cursor-pointer ${ENERGY_ACCENTS[level]}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-700/50 text-slate-300">
                    {copy.badge}
                  </span>
                  <Icon className="w-5 h-5 opacity-90" />
                </div>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-medium text-slate-100">
                      {copy.label}
                    </span>
                    <span className="text-xs font-timer text-slate-400">
                      {preset.percentageLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {copy.desc}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between gap-2 text-xs">
                <span className="font-timer text-slate-200 font-medium whitespace-nowrap">
                  {focusMin}m · {breakMin}m
                </span>
                <span className="text-slate-400 group-hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
                  {t.startCta}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
