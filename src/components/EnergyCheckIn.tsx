import {
  AudioLines,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BookOpen,
  Code2,
  PenTool,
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
import type { ContextTag, EnergyLevel, SoundscapeMode } from '../domain/types';
import { SOUNDSCAPE_OPTIONS } from '../services/ambientAudio';

interface EnergyCheckInProps {
  selectedContext: ContextTag;
  customFocusMinutes: number;
  useCustomForStandard: boolean;
  soundscape: SoundscapeMode;
  suggestion: CopilotSuggestion | null;
  onSelectContext: (context: ContextTag) => void;
  onSelectCustomMinutes: (minutes: number) => void;
  onSelectSoundscape: (mode: SoundscapeMode) => void;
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
  suggestion,
  onSelectContext,
  onSelectCustomMinutes,
  onSelectSoundscape,
  onStartSession,
}: EnergyCheckInProps) {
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
          Check-in de Energia &amp; Contexto
        </p>
        <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-slate-100">
          Como está sua energia agora?
        </h1>
        <p className="text-sm text-slate-400">
          Escolha o contexto e toque no seu nível de energia para iniciar em 1 clique.
        </p>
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
                {suggestion.title}
              </p>
              <p className="text-xs text-slate-300/85 leading-relaxed">
                {suggestion.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleApplySuggestion}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-slate-600/50 text-slate-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Aplicar sugestão →
          </button>
        </div>
      )}

      {/* Context Tag Pills + Settings Toggle */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Contexto da sessão
          </span>
          <button
            type="button"
            onClick={() => setShowCustom((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {useCustomForStandard
              ? `Ciclo: ${customFocusMinutes}m`
              : 'Personalizar'}
            {soundscape !== 'off' && (
              <span className="text-sky-300/90">
                • {SOUNDSCAPE_OPTIONS.find((o) => o.id === soundscape)?.label}
              </span>
            )}
          </button>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
          role="radiogroup"
          aria-label="Contexto da sessão"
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
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-sky-400/15 border-sky-400/50 text-sky-100 shadow-sm shadow-sky-950/40'
                    : 'bg-slate-900/40 border-slate-700/40 text-slate-400 hover:text-slate-200 hover:border-slate-600/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>

        {/* Optional 1-Line Intention (non-blocking, zero extra clicks required) */}
        <input
          type="text"
          data-testid="session-intention-input"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          maxLength={90}
          placeholder="Intenção opcional para este bloco (ex: refatorar hook de autenticação)..."
          className="w-full bg-slate-900/35 border border-slate-700/35 focus:border-sky-400/45 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none transition-colors"
        />

        {/* Optional Custom Standard Cycle & Reactive Soundscape */}
        {showCustom && (
          <div className="calm-card rounded-xl px-4 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-300">
                Duração Média / Alta (Baixa mantém Micro-Pomodoro 10m):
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

            <div className="pt-2.5 border-t border-slate-700/40 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <AudioLines className="w-3.5 h-3.5 text-sky-300" />
                Áudio generativo reativo:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {SOUNDSCAPE_OPTIONS.map((opt) => {
                  const active = soundscape === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectSoundscape(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                          : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Energy Level Cards — 1 click launches immediately */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {energyLevels.map((level) => {
          const preset = ENERGY_PRESETS[level];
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
                    {preset.badge}
                  </span>
                  <Icon className="w-5 h-5 opacity-90" />
                </div>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-medium text-slate-100">
                      {preset.label}
                    </span>
                    <span className="text-xs font-timer text-slate-400">
                      {preset.percentageLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {preset.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between gap-2 text-xs">
                <span className="font-timer text-slate-200 font-medium whitespace-nowrap">
                  {focusMin}m foco · {breakMin}m pausa
                </span>
                <span className="text-slate-400 group-hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
                  Iniciar →
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
