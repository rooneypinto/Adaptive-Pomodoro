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
  Session,
  SoundscapeMode,
  UserPreferences,
} from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { ambientAudio, type SoundscapeDynamics } from '../services/ambientAudio';
import { musicPlayer } from '../services/musicPlayer';
import { showNotification } from '../services/notifications';
import { soundEngine } from '../services/soundEngine';
import { loadPreferences, savePreferences } from '../services/storage';
import { useWakeLock } from './useWakeLock';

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
      if (prefs.notifyEnabled) {
        void showNotification(t.notifyFocusTitle, t.notifyFocusBody);
      }
    }
  }, [state.flowCueVersion, prefs.soundEnabled, prefs.notifyEnabled, t]);

  // Gentle cue when break completes naturally
  useEffect(() => {
    if (state.breakCompleteCueVersion > lastBreakCueRef.current) {
      lastBreakCueRef.current = state.breakCompleteCueVersion;
      if (prefs.soundEnabled) {
        soundEngine.playBreakCompleteCue();
      }
      if (prefs.notifyEnabled) {
        void showNotification(t.notifyBreakTitle, t.notifyBreakBody);
      }
    }
  }, [state.breakCompleteCueVersion, prefs.soundEnabled, prefs.notifyEnabled, t]);

  useWakeLock(
    prefs.keepAwake &&
      !state.isPaused &&
      (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME'),
  );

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

  useEffect(() => {
    void musicPlayer.load();
  }, []);

  // Imported music plays during focus only, softer in the last 2 minutes and Flow.
  const isMusicPhase =
    (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') &&
    !state.isPaused;
  const isMusicSoft =
    state.phase === 'FLOW_OVERTIME' ||
    (state.phase === 'FOCUSING' && getFocusRemainingSeconds(state) <= 120);

  useEffect(() => {
    if (!isMusicPhase || !prefs.musicEnabled) {
      musicPlayer.pause();
      return;
    }
    musicPlayer.play(prefs.musicVolume * (isMusicSoft ? 0.6 : 1));
  }, [isMusicPhase, isMusicSoft, prefs.musicEnabled, prefs.musicVolume]);

  useEffect(() => {
    return () => {
      musicPlayer.pause();
      ambientAudio.stop();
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
      if (prefs.musicEnabled) {
        musicPlayer.play(prefs.musicVolume);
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
      prefs.musicEnabled,
      prefs.musicVolume,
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

  const setNotifyEnabled = useCallback((notifyEnabled: boolean) => {
    setPrefs((prev) => ({ ...prev, notifyEnabled }));
  }, []);

  const toggleKeepAwake = useCallback(() => {
    setPrefs((prev) => ({ ...prev, keepAwake: !prev.keepAwake }));
  }, []);

  const setCustomFocusMinutes = useCallback((minutes: number) => {
    setPrefs((prev) => ({
      ...prev,
      customFocusMinutes: minutes,
      useCustomForStandard: minutes !== 25,
    }));
  }, []);

  const setSoundscape = useCallback((soundscape: SoundscapeMode) => {
    // Only one sound source at a time.
    setPrefs((prev) => ({ ...prev, soundscape, musicEnabled: soundscape === 'off' && prev.musicEnabled }));
  }, []);

  const setSoundscapeVolume = useCallback((soundscapeVolume: number) => {
    setPrefs((prev) => ({ ...prev, soundscapeVolume }));
  }, []);

  const setMusicEnabled = useCallback((musicEnabled: boolean) => {
    setPrefs((prev) => ({ ...prev, musicEnabled, soundscape: musicEnabled ? 'off' : prev.soundscape }));
  }, []);

  const setMusicVolume = useCallback((musicVolume: number) => {
    setPrefs((prev) => ({ ...prev, musicVolume }));
  }, []);

  const setLayoutMode = useCallback((layoutMode: LayoutMode) => {
    setPrefs((prev) => ({ ...prev, layoutMode }));
  }, []);

  const setAutoEnergyMode = useCallback((autoEnergyMode: boolean) => {
    setPrefs((prev) => ({ ...prev, autoEnergyMode }));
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
    setNotifyEnabled,
    toggleKeepAwake,
    setCustomFocusMinutes,
    setSoundscape,
    setSoundscapeVolume,
    setMusicEnabled,
    setMusicVolume,
    setLayoutMode,
    setAutoEnergyMode,
  };
}
