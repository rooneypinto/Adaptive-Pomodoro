import { CONTEXT_OPTIONS } from './energyRules';
import type { ContextTag, EnergyLevel, Session } from './types';

export type TimeSlotId = 'morning' | 'afternoon' | 'evening' | 'night';

export interface TimeSlotMeta {
  id: TimeSlotId;
  label: string;
  rangeLabel: string;
}

export const TIME_SLOTS: TimeSlotMeta[] = [
  { id: 'morning', label: 'Manhã', rangeLabel: '06h–12h' },
  { id: 'afternoon', label: 'Tarde', rangeLabel: '12h–18h' },
  { id: 'evening', label: 'Noite', rangeLabel: '18h–23h' },
  { id: 'night', label: 'Madrugada', rangeLabel: '23h–06h' },
];

export interface CopilotSuggestion {
  kind: 'burnout_guard' | 'peak_flow' | 'steady_pace';
  title: string;
  message: string;
  recommendedEnergy?: EnergyLevel;
  recommendedMinutes?: number;
}

export interface CognitiveBatteryStatus {
  /** Remaining sustainable cognitive capacity for today (0..100) */
  remainingPercent: number;
  /** Number of sessions completed today */
  sessionsToday: number;
  /** Total focused minutes today */
  focusMinutesToday: number;
  /** Sustainable daily focus target in minutes (default 150m = 5 deep blocks) */
  dailyBudgetMinutes: number;
  tone: 'fresh' | 'balanced' | 'recharge';
  label: string;
}

export interface HeatmapCell {
  slot: TimeSlotId;
  context: ContextTag;
  sessionsCount: number;
  totalFocusMinutes: number;
  avgFlowExtraMinutes: number;
  /** Normalized intensity 0..1 for visual rendering */
  intensity: number;
}

export function getTimeSlotForHour(hour: number): TimeSlotId {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 23) return 'evening';
  return 'night';
}

/**
 * Computes today's sustainable Cognitive Battery (0-100%) instead of hustle streaks.
 * Accounts for focused minutes and post-session energy deltas.
 */
export function getCognitiveBattery(
  sessions: Session[],
  now: Date = new Date(),
  dailyBudgetMinutes = 150,
): CognitiveBatteryStatus {
  const todayKey = now.toISOString().slice(0, 10);
  const todaySessions = sessions.filter((s) => s.timestamp.startsWith(todayKey));

  let weightedLoadMinutes = 0;
  let focusMinutesToday = 0;

  for (const s of todaySessions) {
    const mins = s.duracao_real / 60;
    focusMinutesToday += mins;

    const multiplier =
      s.energia_final === 'drained'
        ? 1.25
        : s.energia_final === 'energized'
          ? 0.8
          : 1.0;
    weightedLoadMinutes += mins * multiplier;
  }

  const usedRatio = weightedLoadMinutes / Math.max(1, dailyBudgetMinutes);
  const remainingPercent = Math.max(
    0,
    Math.min(100, Math.round((1 - usedRatio) * 100)),
  );

  let tone: CognitiveBatteryStatus['tone'] = 'fresh';
  let label = 'Bateria plena';
  if (remainingPercent <= 25) {
    tone = 'recharge';
    label = 'Hora de desacelerar';
  } else if (remainingPercent <= 60) {
    tone = 'balanced';
    label = 'Ritmo sustentável';
  }

  return {
    remainingPercent,
    sessionsToday: todaySessions.length,
    focusMinutesToday: Math.round(focusMinutesToday),
    dailyBudgetMinutes,
    tone,
    label,
  };
}

/**
 * Local, zero-surveillance self-learning copilot suggestion based on
 * initial energy, flow overtime, post-session feeling, and time of day.
 */
export function getCopilotSuggestion(
  sessions: Session[],
  selectedContext: ContextTag,
  now: Date = new Date(),
): CopilotSuggestion | null {
  if (sessions.length === 0) return null;

  const todayKey = now.toISOString().slice(0, 10);
  const todaySessions = sessions
    .filter((s) => s.timestamp.startsWith(todayKey))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  // 1. Burnout guardrail: 2 consecutive drained sessions today
  if (
    todaySessions.length >= 2 &&
    todaySessions[0].energia_final === 'drained' &&
    todaySessions[1].energia_final === 'drained'
  ) {
    return {
      kind: 'burnout_guard',
      title: 'Proteção contra desgaste',
      message:
        'Seus últimos 2 blocos terminaram com sensação de desgaste. Que tal um Micro-Pomodoro (10m) leve para manter o ritmo sem forçar?',
      recommendedEnergy: 'low',
    };
  }

  // 2. Peak flow window detection for current time slot + context
  const currentSlot = getTimeSlotForHour(now.getHours());
  const matching = sessions.filter((s) => {
    const h = new Date(s.timestamp).getHours();
    return s.categoria === selectedContext && getTimeSlotForHour(h) === currentSlot;
  });

  if (matching.length >= 2) {
    const avgFlowExtraSec =
      matching.reduce((acc, s) => acc + s.tempo_flow_extra, 0) / matching.length;

    if (avgFlowExtraSec >= 180) {
      const avgFlowMin = Math.round(avgFlowExtraSec / 60);
      const slotMeta = TIME_SLOTS.find((t) => t.id === currentSlot);
      const ctxLabel =
        CONTEXT_OPTIONS.find((c) => c.id === selectedContext)?.label ??
        selectedContext;

      return {
        kind: 'peak_flow',
        title: 'Janela de pico de flow detectada',
        message: `Você costuma estender +${avgFlowMin} min de flow em ${ctxLabel} no período da ${slotMeta?.label.toLowerCase()} (${slotMeta?.rangeLabel}). Um bloco de 35 min combina com seu ritmo agora.`,
        recommendedEnergy: 'high',
        recommendedMinutes: 35,
      };
    }
  }

  return null;
}

/**
 * Builds the 4x4 Cognitive Heatmap matrix (Time Slot x Context Tag).
 */
export function buildCognitiveHeatmap(sessions: Session[]): HeatmapCell[] {
  const buckets = new Map<
    string,
    { count: number; totalFocusSec: number; totalFlowSec: number }
  >();

  for (const s of sessions) {
    const slot = getTimeSlotForHour(new Date(s.timestamp).getHours());
    const key = `${slot}:${s.categoria}`;
    const existing = buckets.get(key) ?? {
      count: 0,
      totalFocusSec: 0,
      totalFlowSec: 0,
    };
    existing.count += 1;
    existing.totalFocusSec += s.duracao_real;
    existing.totalFlowSec += s.tempo_flow_extra;
    buckets.set(key, existing);
  }

  let maxScore = 1;
  const rawCells: Array<Omit<HeatmapCell, 'intensity'> & { rawScore: number }> = [];

  for (const slot of TIME_SLOTS) {
    for (const ctx of CONTEXT_OPTIONS) {
      const data = buckets.get(`${slot.id}:${ctx.id}`);
      const count = data?.count ?? 0;
      const totalFocusMinutes = Math.round((data?.totalFocusSec ?? 0) / 60);
      const avgFlowExtraMinutes =
        count > 0 ? Math.round((data!.totalFlowSec / count) / 60) : 0;
      // Score rewards both total focused time and flow overtime depth
      const rawScore = totalFocusMinutes + avgFlowExtraMinutes * 3;
      if (rawScore > maxScore) maxScore = rawScore;

      rawCells.push({
        slot: slot.id,
        context: ctx.id,
        sessionsCount: count,
        totalFocusMinutes,
        avgFlowExtraMinutes,
        rawScore,
      });
    }
  }

  return rawCells.map(({ rawScore, ...cell }) => ({
    ...cell,
    intensity: cell.sessionsCount === 0 ? 0 : Math.max(0.18, rawScore / maxScore),
  }));
}
