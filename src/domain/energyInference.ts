import { getTimeSlotForHour } from './copilotInsights';
import type {
  ContextTag,
  EnergyLevel,
  PostSessionFeeling,
  Session,
} from './types';

export interface PostSessionInferenceInput {
  plannedSeconds: number;
  actualSeconds: number;
  flowOvertimeSeconds: number;
  pauseCount: number;
}

export type EnergyPredictionReason =
  | 'recent_fatigue'
  | 'chained_recovery'
  | 'recent_flow'
  | 'time_slot_peak'
  | 'baseline';

export interface NextEnergyPrediction {
  energy: EnergyLevel;
  suggestedMinutes?: number;
  reason: EnergyPredictionReason;
}

const CHAIN_WINDOW_MS = 20 * 60 * 1000; // 20 minutes between consecutive cycles
const EARLY_STOP_RATIO = 0.7;
const HIGH_PAUSE_THRESHOLD = 3;
const DEEP_FLOW_OVERTIME_SECONDS = 5 * 60;

/**
 * Infers a user's post-session energy feeling purely from passive timer behavior.
 */
export function inferPostSessionFeeling(
  input: PostSessionInferenceInput,
): PostSessionFeeling {
  const { plannedSeconds, actualSeconds, flowOvertimeSeconds, pauseCount } = input;
  const safePlanned = Number.isFinite(plannedSeconds) ? plannedSeconds : 0;
  const safeActual = Number.isFinite(actualSeconds) ? Math.max(0, actualSeconds) : 0;
  const safeFlow = Number.isFinite(flowOvertimeSeconds)
    ? Math.max(0, flowOvertimeSeconds)
    : 0;
  const safePauses = Number.isFinite(pauseCount) ? Math.max(0, pauseCount) : 0;

  if (safePauses >= HIGH_PAUSE_THRESHOLD) {
    return 'drained';
  }

  if (safePlanned > 0 && safeActual / safePlanned < EARLY_STOP_RATIO) {
    return 'drained';
  }

  if (safeFlow >= DEEP_FLOW_OVERTIME_SECONDS && safePauses <= 1) {
    return 'energized';
  }

  return 'steady';
}

/**
 * Predicts the next session's starting energy level and optional focus duration
 * from recent chained session momentum and historical time-of-day patterns.
 */
export function predictNextSessionEnergy(
  sessions: Session[],
  context: ContextTag,
  now: Date = new Date(),
): NextEnergyPrediction {
  if (sessions.length === 0) {
    return { energy: 'medium', reason: 'baseline' };
  }

  const sorted = [...sessions].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  );
  const latest = sorted[0];
  const latestMs = Date.parse(latest.timestamp);
  const isChained =
    Number.isFinite(latestMs) &&
    now.getTime() >= latestMs &&
    now.getTime() - latestMs <= CHAIN_WINDOW_MS;

  if (isChained) {
    const latestFeeling =
      latest.energia_final ??
      inferPostSessionFeeling({
        plannedSeconds: latest.duracao_planejada,
        actualSeconds: latest.duracao_real,
        flowOvertimeSeconds: latest.tempo_flow_extra,
        pauseCount: latest.pausas ?? 0,
      });

    if (latestFeeling === 'drained') {
      return { energy: 'low', reason: 'recent_fatigue' };
    }

    if (latest.energia_inicial === 'low') {
      return { energy: 'medium', reason: 'chained_recovery' };
    }

    if (latestFeeling === 'energized') {
      return { energy: 'high', reason: 'recent_flow' };
    }
  }

  // Time-of-day historical peak flow fallback
  const currentSlot = getTimeSlotForHour(now.getHours());
  const matching = sessions.filter((s) => {
    const h = new Date(s.timestamp).getHours();
    return s.categoria === context && getTimeSlotForHour(h) === currentSlot;
  });

  if (matching.length >= 2) {
    const avgFlowExtraSec =
      matching.reduce((acc, s) => acc + s.tempo_flow_extra, 0) / matching.length;
    if (avgFlowExtraSec >= 180) {
      return {
        energy: 'high',
        suggestedMinutes: 35,
        reason: 'time_slot_peak',
      };
    }
  }

  return { energy: 'medium', reason: 'baseline' };
}
