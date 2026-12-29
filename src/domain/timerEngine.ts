import { inferPostSessionFeeling } from './energyInference';
import {
  calculateProportionalBreakSeconds,
  resolveCycleDurations,
} from './energyRules';
import type { ContextTag, EnergyLevel, Session, TimerPhase } from './types';

export interface TimerState {
  phase: TimerPhase;
  energy: EnergyLevel;
  context: ContextTag;
  intention: string;
  plannedFocusSeconds: number;
  /** Elapsed focus seconds (including both planned & flow overtime) */
  elapsedFocusSeconds: number;
  /** Seconds spent specifically in FLOW_OVERTIME */
  flowOvertimeSeconds: number;
  /** Planned/current break duration in seconds */
  breakDurationSeconds: number;
  /** Elapsed break seconds */
  elapsedBreakSeconds: number;
  isPaused: boolean;
  /** Number of pauses triggered during the current focus session */
  pauseCount: number;
  /** Wall-clock ms when the current active run segment started (null when paused or IDLE) */
  runStartedAtMs: number | null;
  /** Seconds accumulated before the current run segment (across pauses) */
  accumulatedSeconds: number;
  /** Most recently completed focus session (persisted when entering BREAK) */
  activeSession: Session | null;
  /** Monotonic counter incremented when transitioning FOCUSING -> FLOW_OVERTIME */
  flowCueVersion: number;
  /** Monotonic counter incremented when a break finishes naturally */
  breakCompleteCueVersion: number;
}

export type TimerAction =
  | { type: 'OPEN_CHECK_IN' }
  | { type: 'SET_CONTEXT'; context: ContextTag }
  | {
      type: 'START_FOCUS';
      energy: EnergyLevel;
      context: ContextTag;
      nowMs: number;
      customFocusMinutes?: number;
      intention?: string;
    }
  | { type: 'TICK'; nowMs: number }
  | { type: 'TOGGLE_PAUSE'; nowMs: number }
  | { type: 'FINISH_FOCUS'; nowMs: number; sessionId: string }
  | { type: 'ADJUST_BREAK'; deltaSeconds: number }
  | { type: 'FINISH_BREAK' }
  | { type: 'CANCEL_TO_IDLE' };

export const FLOW_SOFT_CEILING_SECONDS = 30 * 60; // 30 min extra in flow triggers gentle nudge

export function createInitialTimerState(defaultContext: ContextTag = 'code'): TimerState {
  return {
    phase: 'IDLE',
    energy: 'medium',
    context: defaultContext,
    intention: '',
    plannedFocusSeconds: 25 * 60,
    elapsedFocusSeconds: 0,
    flowOvertimeSeconds: 0,
    breakDurationSeconds: 5 * 60,
    elapsedBreakSeconds: 0,
    isPaused: false,
    pauseCount: 0,
    runStartedAtMs: null,
    accumulatedSeconds: 0,
    activeSession: null,
    flowCueVersion: 0,
    breakCompleteCueVersion: 0,
  };
}

function computeElapsedSeconds(
  accumulatedSeconds: number,
  runStartedAtMs: number | null,
  isPaused: boolean,
  nowMs: number,
): number {
  if (isPaused || runStartedAtMs === null) {
    return accumulatedSeconds;
  }
  const delta = Math.max(0, Math.floor((nowMs - runStartedAtMs) / 1000));
  return accumulatedSeconds + delta;
}

export function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'OPEN_CHECK_IN': {
      if (state.phase !== 'IDLE') return state;
      return { ...state, phase: 'CHECK_IN' };
    }

    case 'SET_CONTEXT': {
      return { ...state, context: action.context };
    }

    case 'START_FOCUS': {
      const { focusSeconds, defaultBreakSeconds } = resolveCycleDurations(
        action.energy,
        action.customFocusMinutes,
      );
      return {
        ...state,
        phase: 'FOCUSING',
        energy: action.energy,
        context: action.context,
        intention: action.intention?.trim() ?? '',
        plannedFocusSeconds: focusSeconds,
        elapsedFocusSeconds: 0,
        flowOvertimeSeconds: 0,
        breakDurationSeconds: defaultBreakSeconds,
        elapsedBreakSeconds: 0,
        isPaused: false,
        pauseCount: 0,
        runStartedAtMs: action.nowMs,
        accumulatedSeconds: 0,
        activeSession: null,
      };
    }

    case 'TICK': {
      if (state.isPaused || state.runStartedAtMs === null) {
        return state;
      }

      if (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') {
        const totalElapsed = computeElapsedSeconds(
          state.accumulatedSeconds,
          state.runStartedAtMs,
          false,
          action.nowMs,
        );

        if (totalElapsed >= state.plannedFocusSeconds) {
          const overtime = totalElapsed - state.plannedFocusSeconds;
          const enteringFlow = state.phase === 'FOCUSING';
          return {
            ...state,
            phase: 'FLOW_OVERTIME',
            elapsedFocusSeconds: totalElapsed,
            flowOvertimeSeconds: overtime,
            flowCueVersion: enteringFlow
              ? state.flowCueVersion + 1
              : state.flowCueVersion,
          };
        }

        if (totalElapsed === state.elapsedFocusSeconds) {
          return state;
        }

        return {
          ...state,
          elapsedFocusSeconds: totalElapsed,
          flowOvertimeSeconds: 0,
        };
      }

      if (state.phase === 'BREAK') {
        const elapsedBreak = computeElapsedSeconds(
          state.accumulatedSeconds,
          state.runStartedAtMs,
          false,
          action.nowMs,
        );

        if (elapsedBreak >= state.breakDurationSeconds) {
          return {
            ...state,
            phase: 'IDLE',
            elapsedBreakSeconds: state.breakDurationSeconds,
            isPaused: false,
            runStartedAtMs: null,
            accumulatedSeconds: 0,
            breakCompleteCueVersion: state.breakCompleteCueVersion + 1,
          };
        }

        if (elapsedBreak === state.elapsedBreakSeconds) {
          return state;
        }

        return {
          ...state,
          elapsedBreakSeconds: elapsedBreak,
        };
      }

      return state;
    }

    case 'TOGGLE_PAUSE': {
      if (
        state.phase !== 'FOCUSING' &&
        state.phase !== 'FLOW_OVERTIME' &&
        state.phase !== 'BREAK'
      ) {
        return state;
      }

      if (state.isPaused) {
        return {
          ...state,
          isPaused: false,
          runStartedAtMs: action.nowMs,
        };
      }

      const elapsedNow = computeElapsedSeconds(
        state.accumulatedSeconds,
        state.runStartedAtMs,
        false,
        action.nowMs,
      );

      if (state.phase === 'BREAK') {
        return {
          ...state,
          isPaused: true,
          runStartedAtMs: null,
          accumulatedSeconds: elapsedNow,
          elapsedBreakSeconds: elapsedNow,
        };
      }

      return {
        ...state,
        isPaused: true,
        pauseCount: state.pauseCount + 1,
        runStartedAtMs: null,
        accumulatedSeconds: elapsedNow,
        elapsedFocusSeconds: elapsedNow,
        flowOvertimeSeconds: Math.max(0, elapsedNow - state.plannedFocusSeconds),
      };
    }

    case 'FINISH_FOCUS': {
      if (state.phase !== 'FOCUSING' && state.phase !== 'FLOW_OVERTIME') {
        return state;
      }

      const totalFocusSeconds = computeElapsedSeconds(
        state.accumulatedSeconds,
        state.runStartedAtMs,
        state.isPaused,
        action.nowMs,
      );

      const flowExtra = Math.max(0, totalFocusSeconds - state.plannedFocusSeconds);
      const breakDurationSeconds = calculateProportionalBreakSeconds(
        totalFocusSeconds,
        state.energy,
      );

      const inferredFeeling = inferPostSessionFeeling({
        plannedSeconds: state.plannedFocusSeconds,
        actualSeconds: totalFocusSeconds,
        flowOvertimeSeconds: flowExtra,
        pauseCount: state.pauseCount,
      });

      const completedSession: Session = {
        id: action.sessionId,
        categoria: state.context,
        energia_inicial: state.energy,
        energia_final: inferredFeeling,
        energia_origem: 'auto',
        ...(state.intention ? { intencao: state.intention } : {}),
        duracao_planejada: state.plannedFocusSeconds,
        duracao_real: totalFocusSeconds,
        tempo_flow_extra: flowExtra,
        duracao_pausa: breakDurationSeconds,
        pausas: state.pauseCount,
        timestamp: new Date(action.nowMs).toISOString(),
      };

      return {
        ...state,
        phase: 'BREAK',
        elapsedFocusSeconds: totalFocusSeconds,
        flowOvertimeSeconds: flowExtra,
        breakDurationSeconds,
        elapsedBreakSeconds: 0,
        isPaused: false,
        pauseCount: 0,
        runStartedAtMs: action.nowMs,
        accumulatedSeconds: 0,
        activeSession: completedSession,
      };
    }

    case 'ADJUST_BREAK': {
      if (state.phase !== 'BREAK') return state;
      const nextDuration = Math.max(
        60,
        Math.min(25 * 60, state.breakDurationSeconds + action.deltaSeconds),
      );
      const clampedDuration = Math.max(state.elapsedBreakSeconds + 10, nextDuration);
      return {
        ...state,
        breakDurationSeconds: clampedDuration,
        activeSession: state.activeSession
          ? { ...state.activeSession, duracao_pausa: clampedDuration }
          : null,
      };
    }

    case 'FINISH_BREAK':
    case 'CANCEL_TO_IDLE': {
      return {
        ...createInitialTimerState(state.context),
        energy: state.energy,
        flowCueVersion: state.flowCueVersion,
        breakCompleteCueVersion: state.breakCompleteCueVersion,
      };
    }

    default:
      return state;
  }
}

export function getFocusRemainingSeconds(state: TimerState): number {
  return Math.max(0, state.plannedFocusSeconds - state.elapsedFocusSeconds);
}

export function getBreakRemainingSeconds(state: TimerState): number {
  return Math.max(0, state.breakDurationSeconds - state.elapsedBreakSeconds);
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatOvertime(overtimeSeconds: number): string {
  return `+${formatTimeMMSS(overtimeSeconds)}`;
}

export function formatDurationHuman(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins} min`;
  return `${mins}m ${secs}s`;
}
