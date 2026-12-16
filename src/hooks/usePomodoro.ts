import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  createInitialTimerState,
  formatOvertime,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  getFocusRemainingSeconds,
  timerReducer,
} from '../domain/timerEngine';
import type {
  ContextTag,
  EnergyLevel,
  LayoutMode,
  RadioStationId,
  Session,
  SoundscapeMode,
  UserPreferences,
} from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { ambientAudio, type SoundscapeDynamics } from '../services/ambientAudio';
import { radioPlayer, type RadioPlaybackState } from '../services/radioPlayer';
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
  const { t } = useI18n();
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [radioStatus, setRadioStatus] = useState<RadioPlaybackState>('idle');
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

  // Reactive generative soundscape synced to focus phase and last 2 minutes
  useEffect(() => {
    const isFocusActive =
      (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') &&
      !state.isPaused;

    if (!isFocusActive || prefs.soundscape === 'off') {
      ambientAudio.stop();
      return;
    }

    const remaining = getFocusRemainingSeconds(state);
    const dynamics: SoundscapeDynamics =
      state.phase === 'FLOW_OVERTIME'
        ? 'flow'
        : remaining <= 120
          ? 'closing'
          : 'focus';

    ambientAudio.start(prefs.soundscape, prefs.soundscapeVolume, dynamics);
  }, [
    state.phase,
    state.isPaused,
    state.elapsedFocusSeconds,
    state.plannedFocusSeconds,
    prefs.soundscape,
    prefs.soundscapeVolume,
  ]);

  // Subscribe to free radio playback status
  useEffect(() => {
    return radioPlayer.subscribe(setRadioStatus);
  }, []);

  // Sync free focus radio stream to active focus phase
  useEffect(() => {
    const isFocusActive =
      (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') &&
      !state.isPaused;

    if (!isFocusActive || prefs.radioStation === 'off') {
      radioPlayer.stop();
      return;
    }

    radioPlayer.play(prefs.radioStation, prefs.radioVolume);
  }, [state.phase, state.isPaused, prefs.radioStation, prefs.radioVolume]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
      radioPlayer.stop();
    };
  }, []);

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
    const contextLabel = t.contexts[state.context];

    if (state.phase === 'FOCUSING') {
      const time = formatTimeMMSS(getFocusRemainingSeconds(state));
      document.title = `${state.isPaused ? '⏸ ' : ''}${time} • ${contextLabel}`;
    } else if (state.phase === 'FLOW_OVERTIME') {
      const overtime = formatOvertime(state.flowOvertimeSeconds);
      document.title = `${state.isPaused ? '⏸ ' : ''}${overtime} Flow • ${contextLabel}`;
    } else if (state.phase === 'BREAK') {
      const time = formatTimeMMSS(getBreakRemainingSeconds(state));
      document.title = `${time} • ${t.breakBadge}`;
    } else {
      document.title = `${t.appName} — ${t.tagline}`;
    }
  }, [state, t]);

  const selectContext = useCallback((context: ContextTag) => {
    dispatch({ type: 'SET_CONTEXT', context });
    setPrefs((prev) => ({ ...prev, lastContext: context }));
  }, []);

  const startSession = useCallback(
    (
      energy: EnergyLevel,
      options?: {
        contextOverride?: ContextTag;
        customMinutesOverride?: number;
        intention?: string;
      },
    ) => {
      const contextToUse = options?.contextOverride ?? state.context;
      if (prefs.soundEnabled) {
        soundEngine.playStartCue();
      }
      if (prefs.radioStation !== 'off') {
        radioPlayer.play(prefs.radioStation, prefs.radioVolume);
      }
      setPrefs((prev) => ({ ...prev, lastContext: contextToUse }));
      const resolvedCustom =
        options?.customMinutesOverride ??
        (prefs.useCustomForStandard ? prefs.customFocusMinutes : undefined);
      dispatch({
        type: 'START_FOCUS',
        energy,
        context: contextToUse,
        nowMs: Date.now(),
        customFocusMinutes: resolvedCustom,
        intention: options?.intention,
      });
    },
    [
      state.context,
      prefs.soundEnabled,
      prefs.useCustomForStandard,
      prefs.customFocusMinutes,
      prefs.radioStation,
      prefs.radioVolume,
    ],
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

  const setSoundscape = useCallback((soundscape: SoundscapeMode) => {
    setPrefs((prev) => ({ ...prev, soundscape }));
  }, []);

  const setSoundscapeVolume = useCallback((soundscapeVolume: number) => {
    setPrefs((prev) => ({ ...prev, soundscapeVolume }));
  }, []);

  const setRadioStation = useCallback(
    (radioStation: RadioStationId) => {
      setPrefs((prev) => ({ ...prev, radioStation }));
      // Trigger playback directly in the click handler to satisfy browser autoplay rules
      const isFocusActive =
        (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') &&
        !state.isPaused;
      if (radioStation === 'off') {
        radioPlayer.stop();
      } else if (isFocusActive) {
        radioPlayer.play(radioStation, prefs.radioVolume);
      }
    },
    [state.phase, state.isPaused, prefs.radioVolume],
  );

  const setRadioVolume = useCallback((radioVolume: number) => {
    setPrefs((prev) => ({ ...prev, radioVolume }));
    radioPlayer.setVolume(radioVolume);
  }, []);

  const setLayoutMode = useCallback((layoutMode: LayoutMode) => {
    setPrefs((prev) => ({ ...prev, layoutMode }));
  }, []);

  return {
    state,
    prefs,
    radioStatus,
    selectContext,
    startSession,
    togglePause,
    finishFocusAndTakeBreak,
    adjustBreak,
    finishBreak,
    cancelToIdle,
    toggleSound,
    setCustomFocusMinutes,
    setSoundscape,
    setSoundscapeVolume,
    setRadioStation,
    setRadioVolume,
    setLayoutMode,
  };
}
