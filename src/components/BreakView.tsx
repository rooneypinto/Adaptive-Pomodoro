import {
  ArrowRight,
  Brain,
  Check,
  Droplets,
  Eye,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  StretchHorizontal,
  Trash2,
  Wind,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getMissionsForContext } from '../domain/breakMissions';
import { CONTEXT_OPTIONS } from '../domain/energyRules';
import {
  formatDurationHuman,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  type TimerState,
} from '../domain/timerEngine';
import type {
  BreakMissionType,
  ParkedThought,
  PostSessionFeeling,
} from '../domain/types';
import { BreathingGuide } from './BreathingGuide';

interface BreakViewProps {
  state: TimerState;
  parkedThoughts: ParkedThought[];
  onToggleThought: (id: string) => void;
  onRemoveThought: (id: string) => void;
  onTogglePause: () => void;
  onAdjustBreak: (deltaSeconds: number) => void;
  onFinishBreak: () => void;
  onSelectFeeling: (sessionId: string, feeling: PostSessionFeeling) => void;
}

const MISSION_ICONS: Record<BreakMissionType, typeof Wind> = {
  breathing: Wind,
  eye_rest: Eye,
  hydration: Droplets,
  stretch: StretchHorizontal,
  posture: StretchHorizontal,
};

const FEELING_OPTIONS: { id: PostSessionFeeling; label: string }[] = [
  { id: 'drained', label: 'Esgotado' },
  { id: 'steady', label: 'Estável' },
  { id: 'energized', label: 'Energizado' },
];

export function BreakView({
  state,
  parkedThoughts,
  onToggleThought,
  onRemoveThought,
  onTogglePause,
  onAdjustBreak,
  onFinishBreak,
  onSelectFeeling,
}: BreakViewProps) {
  const missions = useMemo(
    () => getMissionsForContext(state.context),
    [state.context],
  );
  const [missionIndex, setMissionIndex] = useState(0);
  const [missionDone, setMissionDone] = useState(false);
  const [eyeCountdown, setEyeCountdown] = useState<number | null>(null);
  const [selectedFeeling, setSelectedFeeling] =
    useState<PostSessionFeeling | null>(null);

  const mission = missions[missionIndex % missions.length];
  const MissionIcon = MISSION_ICONS[mission.type];

  const remaining = getBreakRemainingSeconds(state);
  const contextLabel =
    CONTEXT_OPTIONS.find((c) => c.id === state.context)?.label ?? state.context;

  useEffect(() => {
    if (eyeCountdown === null) return;
    if (eyeCountdown <= 0) {
      setMissionDone(true);
      setEyeCountdown(null);
      return;
    }
    const id = window.setTimeout(() => {
      setEyeCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [eyeCountdown]);

  const handleSwapMission = () => {
    setMissionIndex((i) => (i + 1) % missions.length);
    setMissionDone(false);
    setEyeCountdown(null);
  };

  const handleFeelingClick = (feeling: PostSessionFeeling) => {
    setSelectedFeeling(feeling);
    if (state.activeSession) {
      onSelectFeeling(state.activeSession.id, feeling);
    }
  };

  return (
    <section className="w-full max-w-xl mx-auto flex flex-col items-center text-center space-y-6">
      {/* Header Badge */}
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-400/15 border border-amber-400/35 text-amber-200">
          Pausa Ativa &amp; Restauradora • {contextLabel}
        </span>
        {state.activeSession && (
          <p className="text-xs text-amber-100/70">
            Você focou por{' '}
            <span className="font-medium text-amber-100">
              {formatDurationHuman(state.activeSession.duracao_real)}
            </span>
            {state.activeSession.tempo_flow_extra > 0 && (
              <>
                {' '}
                (incluindo{' '}
                <span className="text-teal-300 font-medium">
                  +{formatDurationHuman(state.activeSession.tempo_flow_extra)} de flow
                </span>
                )
              </>
            )}
            . Pausa calculada na proporção 5:1.
          </p>
        )}
      </div>

      {/* Break Countdown + Gentle +/-1m Nudges */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => onAdjustBreak(-60)}
          title="Reduzir 1 minuto"
          aria-label="Reduzir 1 minuto da pausa"
          className="p-2 rounded-xl bg-amber-950/50 hover:bg-amber-900/50 border border-amber-400/20 text-amber-200/80 hover:text-amber-100 transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div
          data-testid="break-timer-readout"
          className="font-timer text-6xl font-light tracking-tight text-amber-100"
        >
          {formatTimeMMSS(remaining)}
        </div>

        <button
          type="button"
          onClick={() => onAdjustBreak(60)}
          title="Adicionar 1 minuto"
          aria-label="Adicionar 1 minuto à pausa"
          className="p-2 rounded-xl bg-amber-950/50 hover:bg-amber-900/50 border border-amber-400/20 text-amber-200/80 hover:text-amber-100 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Active Guided Micro-Mission Card */}
      <div className="calm-card rounded-2xl p-6 w-full text-left space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-400/15 text-amber-200 border border-amber-400/30">
              <MissionIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-amber-300/80 font-medium">
                Micro-missão anti-rolagem
              </p>
              <h2 className="text-base font-medium text-amber-50">
                {mission.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSwapMission}
            className="inline-flex items-center gap-1 text-xs text-amber-200/70 hover:text-amber-100 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Trocar
          </button>
        </div>

        <p className="text-sm text-amber-100/80 leading-relaxed">
          {mission.description}
        </p>

        {mission.type === 'breathing' ? (
          <BreathingGuide
            durationSeconds={60}
            onComplete={() => setMissionDone(true)}
          />
        ) : mission.type === 'eye_rest' ? (
          <div className="flex items-center justify-between pt-1">
            {eyeCountdown !== null ? (
              <span className="font-timer text-sm text-amber-200">
                Olhe para longe: {eyeCountdown}s restantes...
              </span>
            ) : missionDone ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <Check className="w-4 h-4" /> Visão descansada!
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setEyeCountdown(20)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-100 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> Contar 20 segundos
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setMissionDone((d) => !d)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                missionDone
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-400/15 hover:bg-amber-400/25 border-amber-400/35 text-amber-100'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {missionDone ? 'Missão concluída' : 'Marcar como feita'}
            </button>
          </div>
        )}
      </div>

      {/* Resurfaced Parked Thoughts (Estacionamento Mental) */}
      {parkedThoughts.length > 0 && (
        <div
          data-testid="break-parking-lot"
          className="calm-card rounded-2xl p-4 w-full text-left space-y-2.5"
        >
          <div className="flex items-center justify-between text-xs text-amber-200/85">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Brain className="w-3.5 h-3.5" />
              Estacionamento Mental ({parkedThoughts.filter((t) => !t.done).length})
            </span>
            <span className="text-[11px] text-amber-100/60">
              Capturados durante o foco
            </span>
          </div>

          <ul className="space-y-1.5">
            {parkedThoughts.map((thought) => (
              <li
                key={thought.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-amber-950/35 border border-amber-400/15 px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onToggleThought(thought.id)}
                  className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                      thought.done
                        ? 'bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                        : 'border-amber-300/40'
                    }`}
                  >
                    {thought.done && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={
                      thought.done
                        ? 'line-through text-amber-100/45'
                        : 'text-amber-50'
                    }
                  >
                    {thought.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveThought(thought.id)}
                  aria-label="Remover nota"
                  className="p-1 text-amber-200/50 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Optional 1-Tap Post-Session Energy Reflection */}
      {state.activeSession && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-amber-100/75">
          <span>Como terminou o bloco?</span>
          <div className="flex items-center gap-1.5">
            {FEELING_OPTIONS.map((opt) => {
              const active = selectedFeeling === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleFeelingClick(opt.id)}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer border ${
                    active
                      ? 'bg-amber-400/25 border-amber-300/60 text-amber-50'
                      : 'bg-amber-950/40 border-amber-400/20 text-amber-200/75 hover:text-amber-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Break Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onTogglePause}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-amber-950/50 hover:bg-amber-900/50 border border-amber-400/25 text-amber-100 transition-colors cursor-pointer"
        >
          {state.isPaused ? (
            <>
              <Play className="w-4 h-4" /> Retomar pausa
            </>
          ) : (
            <>
              <Pause className="w-4 h-4" /> Pausar
            </>
          )}
        </button>

        <button
          type="button"
          data-testid="finish-break-btn"
          onClick={onFinishBreak}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-amber-50 transition-colors cursor-pointer"
        >
          Novo ciclo <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
