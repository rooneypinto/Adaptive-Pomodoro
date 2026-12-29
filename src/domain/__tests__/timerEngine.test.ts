import { describe, expect, it } from 'vitest';
import {
  calculateProportionalBreakSeconds,
  resolveCycleDurations,
} from '../energyRules';
import {
  createInitialTimerState,
  formatOvertime,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  getFocusRemainingSeconds,
  timerReducer,
} from '../timerEngine';

describe('energyRules', () => {
  it('suggests Micro-Pomodoro (10m / 3m) when energy is low', () => {
    const result = resolveCycleDurations('low');
    expect(result.focusSeconds).toBe(10 * 60);
    expect(result.defaultBreakSeconds).toBe(3 * 60);
  });

  it('uses standard 25m / 5m cycle for medium and high energy', () => {
    expect(resolveCycleDurations('medium')).toEqual({
      focusSeconds: 25 * 60,
      defaultBreakSeconds: 5 * 60,
    });
    expect(resolveCycleDurations('high')).toEqual({
      focusSeconds: 25 * 60,
      defaultBreakSeconds: 5 * 60,
    });
  });

  it('supports custom focus duration for medium/high while keeping low as Micro-Pomodoro', () => {
    expect(resolveCycleDurations('high', 45).focusSeconds).toBe(45 * 60);
    expect(resolveCycleDurations('low', 45).focusSeconds).toBe(10 * 60);
  });

  it('calculates proportional 5:1 break clamped to sensible bounds', () => {
    // 25 min -> 5 min
    expect(calculateProportionalBreakSeconds(25 * 60, 'medium')).toBe(5 * 60);
    // 40 min (25 + 15 flow) -> 8 min
    expect(calculateProportionalBreakSeconds(40 * 60, 'high')).toBe(8 * 60);
    // Very short focus (2 min) -> floor 2 min
    expect(calculateProportionalBreakSeconds(2 * 60, 'medium')).toBe(2 * 60);
    // Very long hyperfocus (150 min) -> capped at 20 min
    expect(calculateProportionalBreakSeconds(150 * 60, 'high')).toBe(20 * 60);
  });
});

describe('timerReducer state machine', () => {
  it('transitions IDLE -> CHECK_IN -> FOCUSING -> FLOW_OVERTIME -> BREAK -> IDLE', () => {
    const t0 = 1_700_000_000_000;
    let state = createInitialTimerState('code');

    state = timerReducer(state, { type: 'OPEN_CHECK_IN' });
    expect(state.phase).toBe('CHECK_IN');

    // Start low-energy Micro-Pomodoro (10 min = 600s)
    state = timerReducer(state, {
      type: 'START_FOCUS',
      energy: 'low',
      context: 'study',
      nowMs: t0,
    });
    expect(state.phase).toBe('FOCUSING');
    expect(state.plannedFocusSeconds).toBe(600);
    expect(state.context).toBe('study');

    // Tick 5 minutes in
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 300_000 });
    expect(state.phase).toBe('FOCUSING');
    expect(getFocusRemainingSeconds(state)).toBe(300);

    // Tick past 10 minutes (+2 minutes of flow overtime = 720s total)
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 720_000 });
    expect(state.phase).toBe('FLOW_OVERTIME');
    expect(state.flowOvertimeSeconds).toBe(120);
    expect(state.flowCueVersion).toBe(1);
    expect(formatOvertime(state.flowOvertimeSeconds)).toBe('+02:00');

    // Another tick in flow overtime should NOT re-trigger flow cue
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 750_000 });
    expect(state.flowOvertimeSeconds).toBe(150);
    expect(state.flowCueVersion).toBe(1);

    // Finish focus manually -> enters BREAK with proportional 5:1 break (750/5 = 150s = 2m30s)
    state = timerReducer(state, {
      type: 'FINISH_FOCUS',
      nowMs: t0 + 750_000,
      sessionId: 'sess-1',
    });
    expect(state.phase).toBe('BREAK');
    expect(state.breakDurationSeconds).toBe(150);
    expect(state.activeSession).toMatchObject({
      id: 'sess-1',
      categoria: 'study',
      energia_inicial: 'low',
      duracao_planejada: 600,
      duracao_real: 750,
      tempo_flow_extra: 150,
      duracao_pausa: 150,
    });

    // Tick break halfway
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 750_000 + 60_000 });
    expect(getBreakRemainingSeconds(state)).toBe(90);

    // Tick past break end -> IDLE
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 750_000 + 160_000 });
    expect(state.phase).toBe('IDLE');
    expect(state.breakCompleteCueVersion).toBe(1);
  });

  it('preserves exact elapsed time across pause and resume', () => {
    const t0 = 1_700_000_000_000;
    let state = createInitialTimerState('code');

    state = timerReducer(state, {
      type: 'START_FOCUS',
      energy: 'medium',
      context: 'code',
      nowMs: t0,
    });

    // Pause after 40s
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 40_000 });
    expect(state.isPaused).toBe(true);
    expect(state.elapsedFocusSeconds).toBe(40);

    // Ticks while paused do nothing
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 500_000 });
    expect(state.elapsedFocusSeconds).toBe(40);

    // Resume at t0 + 500s, then advance 20s -> total should be 60s
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 500_000 });
    state = timerReducer(state, { type: 'TICK', nowMs: t0 + 520_000 });
    expect(state.elapsedFocusSeconds).toBe(60);
    expect(formatTimeMMSS(getFocusRemainingSeconds(state))).toBe('24:00');
  });

  it('tracks focus pauses (not break pauses) and auto-populates energia_final and energia_origem on FINISH_FOCUS', () => {
    const t0 = 1_700_000_000_000;
    let state = createInitialTimerState('code');

    state = timerReducer(state, {
      type: 'START_FOCUS',
      energy: 'medium',
      context: 'code',
      nowMs: t0,
    });
    expect(state.pauseCount).toBe(0);

    // Pause and resume 3 times during focus
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 60_000 });
    expect(state.pauseCount).toBe(1);
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 70_000 });
    expect(state.pauseCount).toBe(1);

    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 120_000 });
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 130_000 });
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 180_000 });
    state = timerReducer(state, { type: 'TOGGLE_PAUSE', nowMs: t0 + 190_000 });
    expect(state.pauseCount).toBe(3);

    state = timerReducer(state, {
      type: 'FINISH_FOCUS',
      nowMs: t0 + 190_000 + 25 * 60 * 1000,
      sessionId: 'sess-paused',
    });
    expect(state.activeSession?.pausas).toBe(3);
    expect(state.activeSession?.energia_final).toBe('drained');
    expect(state.activeSession?.energia_origem).toBe('auto');

    // Pausing during BREAK must not increment pauseCount
    const breakPausesBefore = state.pauseCount;
    state = timerReducer(state, {
      type: 'TOGGLE_PAUSE',
      nowMs: t0 + 190_000 + 25 * 60 * 1000 + 10_000,
    });
    expect(state.pauseCount).toBe(breakPausesBefore);

    // New focus session resets pauseCount to 0 and +6m flow infers 'energized'
    state = timerReducer(state, {
      type: 'START_FOCUS',
      energy: 'medium',
      context: 'code',
      nowMs: t0 + 5_000_000,
    });
    expect(state.pauseCount).toBe(0);
    state = timerReducer(state, {
      type: 'FINISH_FOCUS',
      nowMs: t0 + 5_000_000 + 31 * 60 * 1000,
      sessionId: 'sess-flow',
    });
    expect(state.activeSession?.pausas).toBe(0);
    expect(state.activeSession?.energia_final).toBe('energized');
    expect(state.activeSession?.energia_origem).toBe('auto');
  });
});
