import { describe, expect, it } from 'vitest';
import {
  inferPostSessionFeeling,
  predictNextSessionEnergy,
} from '../energyInference';
import type { Session } from '../types';

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 's-1',
    categoria: 'code',
    energia_inicial: 'medium',
    energia_final: 'steady',
    energia_origem: 'auto',
    duracao_planejada: 25 * 60,
    duracao_real: 25 * 60,
    tempo_flow_extra: 0,
    duracao_pausa: 5 * 60,
    pausas: 0,
    timestamp: '2026-12-29T10:00:00.000Z',
    ...overrides,
  };
}

describe('inferPostSessionFeeling', () => {
  it('infers drained when user stops early (<70% of planned duration)', () => {
    expect(
      inferPostSessionFeeling({
        plannedSeconds: 25 * 60,
        actualSeconds: 15 * 60,
        flowOvertimeSeconds: 0,
        pauseCount: 0,
      }),
    ).toBe('drained');
  });

  it('infers drained when user pauses 3 or more times during a session', () => {
    expect(
      inferPostSessionFeeling({
        plannedSeconds: 25 * 60,
        actualSeconds: 25 * 60,
        flowOvertimeSeconds: 0,
        pauseCount: 3,
      }),
    ).toBe('drained');
  });

  it('infers energized when user stays in flow overtime (+5 min) with <= 1 pause', () => {
    expect(
      inferPostSessionFeeling({
        plannedSeconds: 25 * 60,
        actualSeconds: 30 * 60,
        flowOvertimeSeconds: 5 * 60,
        pauseCount: 1,
      }),
    ).toBe('energized');
  });

  it('infers steady for a clean completion without deep overtime', () => {
    expect(
      inferPostSessionFeeling({
        plannedSeconds: 25 * 60,
        actualSeconds: 26 * 60,
        flowOvertimeSeconds: 60,
        pauseCount: 1,
      }),
    ).toBe('steady');
  });

  it('guards against zero or negative plannedSeconds without NaN', () => {
    expect(
      inferPostSessionFeeling({
        plannedSeconds: 0,
        actualSeconds: 60,
        flowOvertimeSeconds: 0,
        pauseCount: 0,
      }),
    ).toBe('steady');
  });
});

describe('predictNextSessionEnergy', () => {
  it('returns medium baseline when session history is empty', () => {
    const now = new Date('2026-12-29T10:30:00.000Z');
    expect(predictNextSessionEnergy([], 'code', now)).toEqual({
      energy: 'medium',
      reason: 'baseline',
    });
  });

  it('drops to low energy when last chained session ended drained', () => {
    const now = new Date('2026-12-29T10:15:00.000Z');
    const sessions = [
      makeSession({
        energia_final: 'drained',
        timestamp: '2026-12-29T10:05:00.000Z',
      }),
    ];
    expect(predictNextSessionEnergy(sessions, 'code', now)).toEqual({
      energy: 'low',
      reason: 'recent_fatigue',
    });
  });

  it('upgrades a cleanly completed short (low) session to medium when chained within 20 min', () => {
    const now = new Date('2026-12-29T10:15:00.000Z');
    const sessions = [
      makeSession({
        energia_inicial: 'low',
        energia_final: 'steady',
        duracao_planejada: 10 * 60,
        duracao_real: 10 * 60,
        timestamp: '2026-12-29T10:05:00.000Z',
      }),
    ];
    expect(predictNextSessionEnergy(sessions, 'code', now)).toEqual({
      energy: 'medium',
      reason: 'chained_recovery',
    });
  });

  it('keeps high energy when last chained session ended energized', () => {
    const now = new Date('2026-12-29T10:15:00.000Z');
    const sessions = [
      makeSession({
        energia_final: 'energized',
        tempo_flow_extra: 360,
        timestamp: '2026-12-29T10:05:00.000Z',
      }),
    ];
    expect(predictNextSessionEnergy(sessions, 'code', now)).toEqual({
      energy: 'high',
      reason: 'recent_flow',
    });
  });

  it('ignores sessions older than 20 minutes for chaining and falls back to time-slot peak or baseline', () => {
    const now = new Date(2026, 11, 29, 10, 30, 0);
    const oldDrained = makeSession({
      energia_final: 'drained',
      timestamp: new Date(2026, 11, 29, 9, 0, 0).toISOString(),
    });
    expect(predictNextSessionEnergy([oldDrained], 'code', now)).toEqual({
      energy: 'medium',
      reason: 'baseline',
    });

    const peakSessions = [
      makeSession({
        id: 'p-1',
        categoria: 'code',
        tempo_flow_extra: 300,
        timestamp: new Date(2026, 11, 27, 9, 30, 0).toISOString(),
      }),
      makeSession({
        id: 'p-2',
        categoria: 'code',
        tempo_flow_extra: 240,
        timestamp: new Date(2026, 11, 28, 10, 0, 0).toISOString(),
      }),
    ];
    expect(predictNextSessionEnergy(peakSessions, 'code', now)).toEqual({
      energy: 'high',
      suggestedMinutes: 35,
      reason: 'time_slot_peak',
    });
  });
});
