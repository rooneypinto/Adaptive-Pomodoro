import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { CONTEXT_OPTIONS } from '../domain/energyRules';
import {
  createInitialTimerState,
  formatOvertime,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  getFocusRemainingSeconds,
  timerReducer,
} from '../domain/timerEngine';
import type { ContextTag, EnergyLevel, Session, UserPreferences } from '../domain/types';
import { soundEngine } from '../services/soundEngine';
import { loadPreferences, savePreferences } from '../services/storage';

interface UsePomodoroOptions {
  onSessionCompleted: (session: Session) => void;
  onBreakDurationAdjusted: (sessionId: string, breakSeconds: number) => void;
}

export function usePomodoro({
  onSessionCompleted,
  onBreakDurationAdjusted,
}: UsePomodoroOptions) {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [state, dispatch] = useReducer(
    timerReducer,
    prefs.lastContext,
    createInitialTimerState,
  );

  const lastFlowCueRef = useRef(state.flowCueVersion);
  const lastBreakCueRef = useRef(state.breakCompleteCueVersion);
  const lastSavedSessionIdRef = useRef<string | null>(null);

  // Persist user preferences locally
  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  // Wall-clock driven tick loop (immune to background tab throttling)
  useEffect(() => {
    const isActivePhase =
      state.phase === 'FOCUSING' ||
      state.phase === 'FLOW_OVERTIME' ||
      state.phase === 'BREAK';

    if (!isActivePhase || state.isPaused) return;

    const intervalId = window.setInterval(() => {
      dispatch({ type: 'TICK', nowMs: Date.now() });
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [state.phase, state.isPaused]);

  // Subtle audio cue when entering FLOW_OVERTIME
  useEffect(() => {
    if (state.flowCueVersion > lastFlowCueRef.current) {
      lastFlowCueRef.current = state.flowCueVersion;
      if (prefs.soundEnabled) {
        soundEngine.playFlowCue();
      }
    }
  }, [state.flowCueVersion, prefs.soundEnabled]);

  // Gentle cue when break completes naturally
  useEffect(() => {
    if (state.breakCompleteCueVersion > lastBreakCueRef.current) {
      lastBreakCueRef.current = state.breakCompleteCueVersion;
      if (prefs.soundEnabled) {
        soundEngine.playBreakCompleteCue();
      }
    }
  }, [state.breakCompleteCueVersion, prefs.soundEnabled]);

  // Save completed session once upon entering BREAK
  useEffect(() => {
    if (
      state.activeSession &&
      state.activeSession.id !== lastSavedSessionIdRef.current
    ) {
      lastSavedSessionIdRef.current = state.activeSession.id;
      onSessionCompleted(state.activeSession);
    }
  }, [state.activeSession, onSessionCompleted]);

  // Dynamic browser tab title
  useEffect(() => {
    const contextLabel =
      CONTEXT_OPTIONS.find((c) => c.id === state.context)?.label ?? 'Foco';

    if (state.phase === 'FOCUSING') {
      const time = formatTimeMMSS(getFocusRemainingSeconds(state));
      document.title = `${state.isPaused ? '⏸ ' : ''}${time} • ${contextLabel}`;
    } else if (state.phase === 'FLOW_OVERTIME') {
      const overtime = formatOvertime(state.flowOvertimeSeconds);
      document.title = `${state.isPaused ? '⏸ ' : ''}${overtime} Flow • ${contextLabel}`;
    } else if (state.phase === 'BREAK') {
      const time = formatTimeMMSS(getBreakRemainingSeconds(state));
      document.title = `${time} • Pausa Ativa`;
    } else {
      document.title = 'Pomodoro Adaptativo — Copiloto de Flow';
    }
  }, [state]);

  const selectContext = useCallback((context: ContextTag) => {
    dispatch({ type: 'SET_CONTEXT', context });
    setPrefs((prev) => ({ ...prev, lastContext: context }));
  }, []);

  const startSession = useCallback(
    (energy: EnergyLevel, contextOverride?: ContextTag) => {
      const contextToUse = contextOverride ?? state.context;
      if (prefs.soundEnabled) {
        soundEngine.playStartCue();
      }
      setPrefs((prev) => ({ ...prev, lastContext: contextToUse }));
      dispatch({
        type: 'START_FOCUS',
        energy,
        context: contextToUse,
        nowMs: Date.now(),
        customFocusMinutes: prefs.useCustomForStandard
          ? prefs.customFocusMinutes
          : undefined,
      });
    },
    [state.context, prefs.soundEnabled, prefs.useCustomForStandard, prefs.customFocusMinutes],
  );

  const togglePause = useCallback(() => {
    dispatch({ type: 'TOGGLE_PAUSE', nowMs: Date.now() });
  }, []);

  const finishFocusAndTakeBreak = useCallback(() => {
    const sessionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sess-${Date.now()}`;
    dispatch({ type: 'FINISH_FOCUS', nowMs: Date.now(), sessionId });
  }, []);

  const adjustBreak = useCallback(
    (deltaSeconds: number) => {
      dispatch({ type: 'ADJUST_BREAK', deltaSeconds });
      if (state.activeSession) {
        const nextDuration = Math.max(
          60,
          Math.min(25 * 60, state.breakDurationSeconds + deltaSeconds),
        );
        onBreakDurationAdjusted(state.activeSession.id, nextDuration);
      }
    },
    [state.activeSession, state.breakDurationSeconds, onBreakDurationAdjusted],
  );

  const finishBreak = useCallback(() => {
    dispatch({ type: 'FINISH_BREAK' });
  }, []);

  const cancelToIdle = useCallback(() => {
    dispatch({ type: 'CANCEL_TO_IDLE' });
  }, []);

  const toggleSound = useCallback(() => {
    setPrefs((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const setCustomFocusMinutes = useCallback((minutes: number) => {
    setPrefs((prev) => ({
      ...prev,
      customFocusMinutes: minutes,
      useCustomForStandard: minutes !== 25,
    }));
  }, []);

  return {
    state,
    prefs,
    selectContext,
    startSession,
    togglePause,
    finishFocusAndTakeBreak,
    adjustBreak,
    finishBreak,
    cancelToIdle,
    toggleSound,
    setCustomFocusMinutes,
  };
}
