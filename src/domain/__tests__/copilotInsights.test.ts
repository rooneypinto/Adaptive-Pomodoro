import { describe, expect, it } from 'vitest';
import {
  buildCognitiveHeatmap,
  getCognitiveBattery,
  getCopilotSuggestion,
} from '../copilotInsights';
import type { Session } from '../types';

function makeSession(overrides: Partial<Session>): Session {
  return {
    id: Math.random().toString(36).slice(2),
    categoria: 'code',
    energia_inicial: 'medium',
    duracao_planejada: 25 * 60,
    duracao_real: 25 * 60,
    tempo_flow_extra: 0,
    duracao_pausa: 5 * 60,
    timestamp: '2026-12-16T09:30:00.000Z',
    ...overrides,
  };
}

describe('copilotInsights', () => {
  it('computes sustainable Cognitive Battery weighted by post-session feeling', () => {
    const now = new Date('2026-12-16T14:00:00.000Z');
    const sessions: Session[] = [
      makeSession({ duracao_real: 30 * 60, energia_final: 'steady', timestamp: '2026-12-16T09:00:00.000Z' }),
      makeSession({ duracao_real: 30 * 60, energia_final: 'drained', timestamp: '2026-12-16T11:00:00.000Z' }),
    ];

    // Weighted load = 30*1.0 + 30*1.25 = 67.5m out of 150m -> 55% remaining
    const battery = getCognitiveBattery(sessions, now, 150);
    expect(battery.sessionsToday).toBe(2);
    expect(battery.focusMinutesToday).toBe(60);
    expect(battery.remainingPercent).toBe(55);
    expect(battery.tone).toBe('balanced');
  });

  it('triggers burnout guardrail after two consecutive drained sessions today', () => {
    const now = new Date('2026-12-16T15:00:00.000Z');
    const sessions: Session[] = [
      makeSession({ energia_final: 'drained', timestamp: '2026-12-16T13:00:00.000Z' }),
      makeSession({ energia_final: 'drained', timestamp: '2026-12-16T14:00:00.000Z' }),
    ];

    const suggestion = getCopilotSuggestion(sessions, 'code', now);
    expect(suggestion?.kind).toBe('burnout_guard');
    expect(suggestion?.recommendedEnergy).toBe('low');
  });

  it('detects peak flow window for matching context and time slot', () => {
    const now = new Date(2026, 11, 16, 10, 0, 0); // 10:00 local time (morning)
    const morning1 = new Date(2026, 11, 14, 9, 30, 0).toISOString();
    const morning2 = new Date(2026, 11, 15, 10, 15, 0).toISOString();

    const sessions: Session[] = [
      makeSession({ categoria: 'code', tempo_flow_extra: 600, timestamp: morning1 }),
      makeSession({ categoria: 'code', tempo_flow_extra: 720, timestamp: morning2 }),
    ];

    const suggestion = getCopilotSuggestion(sessions, 'code', now);
    expect(suggestion?.kind).toBe('peak_flow');
    expect(suggestion?.recommendedMinutes).toBe(35);
  });

  it('builds a 4x4 Cognitive Heatmap matrix', () => {
    const morning = new Date(2026, 11, 16, 9, 0, 0).toISOString();
    const cells = buildCognitiveHeatmap([
      makeSession({ categoria: 'code', duracao_real: 1800, tempo_flow_extra: 300, timestamp: morning }),
    ]);

    expect(cells).toHaveLength(16);
    const activeCell = cells.find((c) => c.slot === 'morning' && c.context === 'code');
    expect(activeCell?.sessionsCount).toBe(1);
    expect(activeCell?.totalFocusMinutes).toBe(30);
    expect(activeCell?.avgFlowExtraMinutes).toBe(5);
    expect(activeCell?.intensity).toBe(1);
  });
});
