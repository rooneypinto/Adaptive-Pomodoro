import {
  AudioLines,
  Brain,
  CheckCircle2,
  Pause,
  PictureInPicture2,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import {
  calculateProportionalBreakSeconds,
  CONTEXT_OPTIONS,
  ENERGY_PRESETS,
} from '../domain/energyRules';
import {
  FLOW_SOFT_CEILING_SECONDS,
  formatDurationHuman,
  formatOvertime,
  formatTimeMMSS,
  getFocusRemainingSeconds,
  type TimerState,
} from '../domain/timerEngine';
import type { SoundscapeMode } from '../domain/types';
import { SOUNDSCAPE_OPTIONS } from '../services/ambientAudio';

interface TimerDisplayProps {
  state: TimerState;
  soundscape: SoundscapeMode;
  soundscapeVolume: number;
  parkedCount: number;
  pipSupported: boolean;
  pipOpen: boolean;
  onSelectSoundscape: (mode: SoundscapeMode) => void;
  onChangeVolume: (volume: number) => void;
  onOpenParkingLot: () => void;
  onTogglePiP: () => void;
  onTogglePause: () => void;
  onFinishFocus: () => void;
  onCancel: () => void;
}

export function TimerDisplay({
  state,
  soundscape,
  soundscapeVolume,
  parkedCount,
  pipSupported,
  pipOpen,
  onSelectSoundscape,
  onChangeVolume,
  onOpenParkingLot,
  onTogglePiP,
  onTogglePause,
  onFinishFocus,
  onCancel,
}: TimerDisplayProps) {
  const isFlow = state.phase === 'FLOW_OVERTIME';
  const remaining = getFocusRemainingSeconds(state);
  const isClosingWindow = !isFlow && remaining <= 120 && remaining > 0;
  const progress = isFlow
    ? 1
    : Math.min(1, state.elapsedFocusSeconds / Math.max(1, state.plannedFocusSeconds));

  const contextLabel =
    CONTEXT_OPTIONS.find((c) => c.id === state.context)?.label ?? state.context;
  const energyPreset = ENERGY_PRESETS[state.energy];

  const projectedBreakSeconds = calculateProportionalBreakSeconds(
    Math.max(
      state.elapsedFocusSeconds,
      isFlow ? state.elapsedFocusSeconds : state.plannedFocusSeconds,
    ),
    state.energy,
  );
  const currentEarnedBreakSeconds = calculateProportionalBreakSeconds(
    state.elapsedFocusSeconds,
    state.energy,
  );

  const softCeilingReached =
    isFlow && state.flowOvertimeSeconds >= FLOW_SOFT_CEILING_SECONDS;

  const size = 244;
  const strokeWidth = 5;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section className="w-full max-w-xl mx-auto flex flex-col items-center text-center space-y-4">
      {/* Status & Context Pills */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/60 border border-slate-700/50 text-slate-300">
            {contextLabel}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/60 border border-slate-700/50 text-slate-400">
            Energia {energyPreset.label} ({energyPreset.percentageLabel})
          </span>
          {isFlow && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-teal-400/15 border border-teal-400/40 text-teal-200">
              <Sparkles className="w-3.5 h-3.5" />
              Prorrogação Silenciosa (Flow)
            </span>
          )}
        </div>

        {state.intention && (
          <p className="text-sm text-slate-200/90 font-light max-w-md mx-auto">
            “{state.intention}”
          </p>
        )}
      </div>

      {/* Circular Timer Ring */}
      <div className="relative flex items-center justify-center">
        {isFlow && (
          <div
            className="absolute inset-4 rounded-full bg-teal-400/10 blur-2xl animate-gentle-pulse pointer-events-none"
            aria-hidden="true"
          />
        )}

        <svg
          width={size}
          height={size}
          className="-rotate-90 drop-shadow-sm"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isFlow ? '#5eead4' : '#7dd3fc'}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
          <span className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">
            {state.isPaused
              ? 'Em pausa'
              : isFlow
                ? 'Tempo extra em flow'
                : 'Em foco'}
          </span>

          <div
            data-testid="timer-readout"
            className={`font-timer text-6xl font-light tracking-tight ${
              isFlow ? 'text-teal-200' : 'text-slate-100'
            }`}
          >
            {isFlow
              ? formatOvertime(state.flowOvertimeSeconds)
              : formatTimeMMSS(remaining)}
          </div>

          <span className="text-xs text-slate-400 mt-3">
            {isFlow
              ? `Total focado: ${formatDurationHuman(state.elapsedFocusSeconds)}`
              : `Meta: ${Math.round(state.plannedFocusSeconds / 60)} min`}
          </span>
        </div>
      </div>

      {/* Calm Tech Info Bar */}
      <div className="calm-card rounded-2xl px-5 py-3.5 w-full max-w-md text-xs text-slate-300 space-y-1">
        {isFlow ? (
          <>
            <p className="text-teal-200/95 font-medium">
              Seu ciclo terminou sem alarmes bruscos para proteger seu estado de flow.
            </p>
            <p className="text-slate-400">
              Ao encerrar agora, sua pausa proporcional (5:1) será de{' '}
              <span className="text-slate-200 font-medium">
                {formatDurationHuman(currentEarnedBreakSeconds)}
              </span>
              .
            </p>
            {softCeilingReached && (
              <p className="text-amber-300/90 pt-1">
                Lembrete gentil: você já está há mais de 30 min em prorrogação — considere uma pausa restauradora em breve.
              </p>
            )}
          </>
        ) : (
          <p className="text-slate-400">
            Ao chegar em <span className="font-timer text-slate-200">00:00</span>, o modo flow entra silenciosamente. Pausa estimada:{' '}
            <span className="text-slate-200 font-medium">
              {formatDurationHuman(projectedBreakSeconds)}
            </span>
            .
          </p>
        )}
      </div>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onTogglePause}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 text-slate-100 transition-colors cursor-pointer"
        >
          {state.isPaused ? (
            <>
              <Play className="w-4 h-4" /> Retomar
            </>
          ) : (
            <>
              <Pause className="w-4 h-4" /> Pausar
            </>
          )}
        </button>

        <button
          type="button"
          data-testid="finish-focus-btn"
          onClick={onFinishFocus}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer border ${
            isFlow
              ? 'bg-teal-400/20 hover:bg-teal-400/30 border-teal-400/50 text-teal-100'
              : 'bg-sky-400/15 hover:bg-sky-400/25 border-sky-400/40 text-sky-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isFlow ? 'Encerrar Flow e Descansar' : 'Concluir e Descansar'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          title="Cancelar sessão"
          aria-label="Cancelar sessão"
          className="inline-flex items-center justify-center p-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent hover:border-slate-700/50 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Flow Copilot Utility Strip: Parking Lot + Reactive Soundscape + PiP */}
      <div className="calm-card rounded-2xl p-3.5 w-full max-w-lg space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-testid="open-parking-lot-btn"
            onClick={onOpenParkingLot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/60 hover:bg-slate-800/80 border border-slate-700/50 text-slate-200 transition-colors cursor-pointer"
          >
            <Brain className="w-3.5 h-3.5 text-sky-300" />
            Estacionar pensamento
            <kbd className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-slate-800 text-slate-400 font-timer">
              ⌘K
            </kbd>
            {parkedCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-sky-400/20 text-sky-200 font-timer text-[10px]">
                {parkedCount}
              </span>
            )}
          </button>

          {pipSupported && (
            <button
              type="button"
              data-testid="pip-toggle-btn"
              onClick={onTogglePiP}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                pipOpen
                  ? 'bg-teal-400/20 border-teal-400/40 text-teal-200'
                  : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-700/50 text-slate-300'
              }`}
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
              {pipOpen ? 'Fechar mini-player' : 'Mini-player'}
            </button>
          )}
        </div>

        {/* Reactive Generative Soundscape Bar */}
        <div className="pt-2.5 border-t border-slate-700/40 flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <AudioLines className="w-3.5 h-3.5 text-sky-300" />
              Áudio generativo reativo
            </span>
            {soundscape !== 'off' && (
              <span className="text-sky-300/85">
                {isFlow
                  ? 'Textura profunda (Flow)'
                  : isClosingWindow
                    ? 'Sinal suave de encerramento'
                    : 'Ativo'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {SOUNDSCAPE_OPTIONS.map((opt) => {
                const active = soundscape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`soundscape-${opt.id}`}
                    onClick={() => onSelectSoundscape(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                        : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {soundscape !== 'off' && (
              <input
                type="range"
                aria-label="Volume do áudio ambiente"
                min={0.05}
                max={0.85}
                step={0.05}
                value={soundscapeVolume}
                onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                className="w-20 accent-sky-400 cursor-pointer"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
