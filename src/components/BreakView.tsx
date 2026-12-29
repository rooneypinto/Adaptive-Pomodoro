import {
  Activity,
  ArrowRight,
  Brain,
  Check,
  Droplets,
  Eye,
  Footprints,
  Hand,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Smile,
  Timer,
  Trash2,
  Wind,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getMissionsForContext } from '../domain/breakMissions';
import {
  formatDurationHuman,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  type TimerState,
} from '../domain/timerEngine';
import type {
  BreakMissionCategory,
  BreakMissionType,
  ParkedThought,
  PostSessionFeeling,
} from '../domain/types';
import { BREAK_MISSION_TRANSLATIONS } from '../i18n/breakMissionTranslations';
import { useI18n } from '../i18n/I18nContext';
import { BreathingGuide } from './BreathingGuide';
import { JarvisOrbitalRing } from './JarvisOrbitalRing';

interface BreakViewProps {
  state: TimerState;
  layoutMode: 'calm' | 'jarvis' | 'zen';
  autoEnergyMode: boolean;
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
  hands: Hand,
  arms: Activity,
  stand: Footprints,
  relax: Smile,
};

const CATEGORIES: BreakMissionCategory[] = ['all', 'hands', 'arms', 'stand', 'mind'];
const FEELING_IDS: PostSessionFeeling[] = ['drained', 'steady', 'energized'];
const LAST_MISSION_KEY = 'pomodoro_adaptativo_last_mission_v1';

function pickInitialMissionIndex(missionIds: string[]): number {
  if (missionIds.length <= 1) return 0;
  try {
    const lastId = localStorage.getItem(LAST_MISSION_KEY);
    const candidates = missionIds
      .map((id, idx) => ({ id, idx }))
      .filter((x) => x.id !== lastId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen) {
      localStorage.setItem(LAST_MISSION_KEY, chosen.id);
      return chosen.idx;
    }
  } catch {
    // ignore
  }
  return Math.floor(Math.random() * missionIds.length);
}

export function BreakView({
  state,
  layoutMode,
  autoEnergyMode,
  parkedThoughts,
  onToggleThought,
  onRemoveThought,
  onTogglePause,
  onAdjustBreak,
  onFinishBreak,
  onSelectFeeling,
}: BreakViewProps) {
  const { locale, t } = useI18n();
  const missionPack = BREAK_MISSION_TRANSLATIONS[locale];

  const [category, setCategory] = useState<BreakMissionCategory>('all');
  const missions = useMemo(
    () => getMissionsForContext(state.context, category),
    [state.context, category],
  );

  // Pick a varied, non-repeating starting mission when entering BREAK
  const [missionIndex, setMissionIndex] = useState(() =>
    pickInitialMissionIndex(
      getMissionsForContext(state.context, 'all').map((m) => m.id),
    ),
  );
  const [missionDone, setMissionDone] = useState(false);
  const [guideCountdown, setGuideCountdown] = useState<number | null>(null);
  const [selectedFeeling, setSelectedFeeling] =
    useState<PostSessionFeeling | null>(
      () => state.activeSession?.energia_final ?? null,
    );
  const [overrideOpen, setOverrideOpen] = useState(false);

  const mission = missions[missionIndex % missions.length];
  const MissionIcon = MISSION_ICONS[mission.type];
  const localizedMission = missionPack.missions[mission.id] ?? {
    title: mission.title,
    desc: mission.description,
  };

  const remaining = getBreakRemainingSeconds(state);
  const contextLabel = t.contexts[state.context];

  // Interactive stretch / eye-rest countdown timer
  useEffect(() => {
    if (guideCountdown === null) return;
    if (guideCountdown <= 0) {
      setMissionDone(true);
      setGuideCountdown(null);
      return;
    }
    const id = window.setTimeout(() => {
      setGuideCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [guideCountdown]);

  const handleSelectCategory = (nextCat: BreakMissionCategory) => {
    setCategory(nextCat);
    setMissionIndex(0);
    setMissionDone(false);
    setGuideCountdown(null);
  };

  const handleSwapMission = () => {
    const nextIdx = (missionIndex + 1) % missions.length;
    setMissionIndex(nextIdx);
    setMissionDone(false);
    setGuideCountdown(null);
    try {
      localStorage.setItem(LAST_MISSION_KEY, missions[nextIdx].id);
    } catch {
      // ignore
    }
  };

  const handleFeelingClick = (feeling: PostSessionFeeling) => {
    setSelectedFeeling(feeling);
    if (state.activeSession) {
      onSelectFeeling(state.activeSession.id, feeling);
    }
  };

  return (
    <section className="w-full max-w-xl mx-auto flex flex-col items-center text-center space-y-5">
      {/* Header Badge */}
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-400/15 border border-amber-400/35 text-amber-200">
          {t.breakBadge} • {contextLabel}
        </span>
        {state.activeSession && (
          <p className="text-xs text-amber-100/70">
            {t.breakSummaryFocused}{' '}
            <span className="font-medium text-amber-100">
              {formatDurationHuman(state.activeSession.duracao_real)}
            </span>
            {state.activeSession.tempo_flow_extra > 0 && (
              <>
                {' '}
                (
                <span className="text-teal-300 font-medium">
                  +{formatDurationHuman(state.activeSession.tempo_flow_extra)}{' '}
                  {t.breakSummaryFlow}
                </span>
                )
              </>
            )}
            . {t.breakSummaryRatio}
          </p>
        )}
      </div>

      {/* Break Countdown + Gentle +/-1m Nudges */}
      {layoutMode === 'jarvis' ? (
        <div className="py-1 flex flex-col items-center gap-3">
          <JarvisOrbitalRing
            progress={Math.min(
              1,
              state.elapsedBreakSeconds / Math.max(1, state.breakDurationSeconds),
            )}
            variant="break"
            isPaused={state.isPaused}
            telemetryTop="MODE // RESTORE"
            telemetryBottom={`5:1 ${t.breakAbbr.toUpperCase()}`}
          >
            <div
              data-testid="break-timer-readout"
              className="font-timer text-5xl font-light tracking-tight text-amber-100"
            >
              {formatTimeMMSS(remaining)}
            </div>
            <div className="flex items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => onAdjustBreak(-60)}
                aria-label="-1 min"
                className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-400/25 text-amber-200/80 hover:text-amber-100 transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustBreak(60)}
                aria-label="+1 min"
                className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-400/25 text-amber-200/80 hover:text-amber-100 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </JarvisOrbitalRing>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onAdjustBreak(-60)}
            aria-label="-1 min"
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
            aria-label="+1 min"
            className="p-2 rounded-xl bg-amber-950/50 hover:bg-amber-900/50 border border-amber-400/20 text-amber-200/80 hover:text-amber-100 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Guided Micro-Mission Card with Category Filters */}
      <div className="calm-card rounded-2xl p-5 w-full text-left space-y-4">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                data-testid={`mission-cat-${cat}`}
                onClick={() => handleSelectCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-amber-400/20 border-amber-300/45 text-amber-100'
                    : 'bg-amber-950/35 border-amber-400/15 text-amber-200/70 hover:text-amber-100'
                }`}
              >
                {missionPack.categories[cat]}
              </button>
            );
          })}
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-400/15 text-amber-200 border border-amber-400/30">
              <MissionIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-amber-300/80 font-medium">
                {t.microMissionEyebrow} • {(missionIndex % missions.length) + 1}/{missions.length}
              </p>
              <h2 className="text-base font-medium text-amber-50">
                {localizedMission.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-testid="swap-mission-btn"
            onClick={handleSwapMission}
            className="inline-flex items-center gap-1 text-xs text-amber-200/75 hover:text-amber-100 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t.swapMissionBtn}
          </button>
        </div>

        <p className="text-sm text-amber-100/85 leading-relaxed">
          {localizedMission.desc}
        </p>

        {mission.type === 'breathing' ? (
          <BreathingGuide
            durationSeconds={60}
            onComplete={() => setMissionDone(true)}
          />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {guideCountdown !== null ? (
                <span className="font-timer text-xs text-amber-200">
                  {missionPack.timerRunningLabel(guideCountdown)}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMissionDone(false);
                    setGuideCountdown(mission.durationSeconds);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-100 transition-colors cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5" />
                  {missionPack.startTimerBtn(mission.durationSeconds)}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setGuideCountdown(null);
                  setMissionDone((d) => !d);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                  missionDone
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                    : 'bg-amber-950/40 hover:bg-amber-900/40 border-amber-400/25 text-amber-100/85'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {missionDone ? t.missionDoneLabel : t.missionMarkDoneBtn}
              </button>
            </div>
          </div>
        )}

        {(mission.category === 'hands' ||
          mission.category === 'arms' ||
          mission.category === 'stand') && (
          <p className="text-[11px] text-amber-200/55 pt-1 border-t border-amber-400/10">
            {missionPack.ergonomicTip}
          </p>
        )}
      </div>

      {/* Resurfaced Parked Thoughts */}
      {parkedThoughts.length > 0 && (
        <div
          data-testid="break-parking-lot"
          className="calm-card rounded-2xl p-4 w-full text-left space-y-2.5"
        >
          <div className="flex items-center justify-between text-xs text-amber-200/85">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Brain className="w-3.5 h-3.5" />
              {t.parkingTitle} ({parkedThoughts.filter((x) => !x.done).length})
            </span>
            <span className="text-[11px] text-amber-100/60">
              {t.parkingCapturedHint}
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
                  aria-label="Remove"
                  className="p-1 text-amber-200/50 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Post-Session Energy Reflection (Discreet Auto Pill or 1-Tap Manual Override) */}
      {state.activeSession && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-amber-100/75">
          {autoEnergyMode && !overrideOpen && selectedFeeling ? (
            <button
              type="button"
              data-testid="auto-feeling-pill"
              onClick={() => setOverrideOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/40 hover:bg-amber-900/45 border border-amber-400/25 text-amber-100/85 transition-colors cursor-pointer"
            >
              <span className="text-amber-300/90 font-medium">
                {t.autoEnergyBadge}:
              </span>
              <span>{t.feelings[selectedFeeling]}</span>
              <span className="text-amber-200/50">·</span>
              <span className="underline decoration-amber-300/40 underline-offset-2 text-amber-200/80">
                {t.autoEnergyOverrideBtn}
              </span>
            </button>
          ) : (
            <>
              <span>{t.feelingPrompt}</span>
              <div className="flex items-center gap-1.5">
                {FEELING_IDS.map((fid) => {
                  const active = selectedFeeling === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => handleFeelingClick(fid)}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer border ${
                        active
                          ? 'bg-amber-400/25 border-amber-300/60 text-amber-50'
                          : 'bg-amber-950/40 border-amber-400/20 text-amber-200/75 hover:text-amber-100'
                      }`}
                    >
                      {t.feelings[fid]}
                    </button>
                  );
                })}
              </div>
            </>
          )}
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
              <Play className="w-4 h-4" /> {t.resumeBreakBtn}
            </>
          ) : (
            <>
              <Pause className="w-4 h-4" /> {t.pauseBtn}
            </>
          )}
        </button>

        <button
          type="button"
          data-testid="finish-break-btn"
          onClick={onFinishBreak}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-amber-50 transition-colors cursor-pointer"
        >
          {t.newCycleBtn} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
