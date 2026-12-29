import {
  AudioLines,
  BarChart3,
  BatteryCharging,
  Download,
  Flame,
  Maximize2,
  Minimize2,
  Palette,
  Pin,
  Sliders,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AudioPanel } from './components/AudioPanel';
import { MusicPanel } from './components/MusicPanel';
import { BreakView } from './components/BreakView';
import { DynamicBackground } from './components/DynamicBackground';
import { EnergyCheckIn } from './components/EnergyCheckIn';
import { InstallSheetModal } from './components/InstallSheetModal';
import { ParkingLotModal } from './components/ParkingLotModal';
import { SessionHistoryDrawer } from './components/SessionHistoryDrawer';
import { SettingsPanel, type MoodTheme } from './components/SettingsPanel';
import { TimerDisplay } from './components/TimerDisplay';
import {
  getCognitiveBattery,
  getCopilotSuggestion,
} from './domain/copilotInsights';
import { predictNextSessionEnergy } from './domain/energyInference';
import {
  formatOvertime,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  getFocusRemainingSeconds,
} from './domain/timerEngine';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useMiniTimerPiP } from './hooks/useMiniTimerPiP';
import { useParkingLot } from './hooks/useParkingLot';
import { usePomodoro } from './hooks/usePomodoro';
import { useSessionHistory } from './hooks/useSessionHistory';
import { useWebUpdate } from './hooks/useWebUpdate';
import { useI18n } from './i18n/I18nContext';
import { LOCALE_OPTIONS } from './i18n/translations';
import {
  APP_VERSION,
  checkForAppUpdate,
  DEFAULT_PARKING_LOT_SHORTCUT,
  detectPlatformOS,
  formatShortcutForDisplay,
  getDesktopInfo,
  getGlobalShortcutStatus,
  installAppUpdate,
  isDesktopApp,
  onParkingLotOpenRequested,
  onUpdaterProgress,
  setDesktopAlwaysOnTop,
  setDesktopCompactWindow,
  setGlobalShortcut,
  setGlobalShortcutEnabled,
  syncGlobalShortcut,
  updateTrayStatus,
  type AppUpdateInfo,
  type DesktopInfo,
  type GlobalShortcutStatus,
  type PlatformOS,
  type UpdaterProgress,
} from './services/desktopBridge';

type AppTab = 'focus' | 'audio' | 'insights' | 'settings';
type FramePreset = 'compact' | 'medium' | 'wide' | 'full';

const FRAME_SIZE_KEY = 'pomodoro_adaptativo_frame_size_v1';
const MOOD_THEME_KEY = 'pomodoro_adaptativo_mood_theme_v1';
const MOOD_THEME_ORDER: MoodTheme[] = ['daylight', 'dawn', 'forest', 'sunset', 'ocean'];

function loadMoodTheme(): MoodTheme {
  try {
    const raw = localStorage.getItem(MOOD_THEME_KEY);
    if (raw && MOOD_THEME_ORDER.includes(raw as MoodTheme)) {
      return raw as MoodTheme;
    }
  } catch {
    // ignore
  }
  return 'dawn';
}
const GLOBAL_SHORTCUT_KEY = 'pomodoro_adaptativo_global_shortcut_v1';
const FRAME_PRESET_WIDTHS: Record<Exclude<FramePreset, 'full'>, number> = {
  compact: 440,
  medium: 580,
  wide: 760,
};

interface SavedFrameSize {
  preset: FramePreset;
  width: number;
  height: number | null;
}

interface SavedGlobalShortcutPref {
  shortcut: string;
  enabled: boolean;
}

function loadFrameSize(): SavedFrameSize {
  try {
    const raw = localStorage.getItem(FRAME_SIZE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedFrameSize>;
      return {
        preset: parsed.preset ?? 'compact',
        width: typeof parsed.width === 'number' ? parsed.width : 460,
        height: typeof parsed.height === 'number' ? parsed.height : null,
      };
    }
  } catch {
    // ignore
  }
  return { preset: 'compact', width: 460, height: null };
}

function loadSavedShortcutPref(): SavedGlobalShortcutPref {
  try {
    const raw = localStorage.getItem(GLOBAL_SHORTCUT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedGlobalShortcutPref>;
      if (typeof parsed.shortcut === 'string' && parsed.shortcut.trim()) {
        return {
          shortcut: parsed.shortcut.trim(),
          enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    shortcut: DEFAULT_PARKING_LOT_SHORTCUT,
    enabled: true,
  };
}

function saveShortcutPref(pref: SavedGlobalShortcutPref): void {
  try {
    localStorage.setItem(GLOBAL_SHORTCUT_KEY, JSON.stringify(pref));
  } catch {
    // ignore
  }
}

function resolveDesktopOs(os?: string): PlatformOS {
  if (os === 'macos' || os === 'windows' || os === 'linux') {
    return os;
  }
  return detectPlatformOS();
}

export function App() {
  const { t, locale, setLocale } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>('focus');
  // Once opened, the audio tab stays mounted so Spotify keeps playing.
  const [audioOpened, setAudioOpened] = useState(false);
  if (activeTab === 'audio' && !audioOpened) setAudioOpened(true);
  const [parkingModalOpen, setParkingModalOpen] = useState(false);
  const [parkingFocusTrigger, setParkingFocusTrigger] = useState(0);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const desktopMode = useMemo(() => isDesktopApp(), []);
  const [desktopInfo, setDesktopInfo] = useState<DesktopInfo | null>(null);
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [isCompactWindow, setIsCompactWindow] = useState(false);
  const [shortcutStatus, setShortcutStatus] = useState<GlobalShortcutStatus>(() => {
    const saved = loadSavedShortcutPref();
    return {
      shortcut: saved.shortcut,
      enabled: saved.enabled,
      registered: saved.enabled,
      error: null,
    };
  });
  const [shortcutBusy, setShortcutBusy] = useState(false);
  const webUpdateReady = useWebUpdate();
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [updateBusy, setUpdateBusy] = useState(false);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<UpdaterProgress | null>(null);
  const [restarting, setRestarting] = useState(false);
  const updateProgressRef = useRef<UpdaterProgress | null>(null);
  const [frameSize, setFrameSize] = useState<SavedFrameSize>(() =>
    loadFrameSize(),
  );
  const [moodTheme, setMoodTheme] = useState<MoodTheme>(() => loadMoodTheme());

  useEffect(() => {
    try {
      localStorage.setItem(MOOD_THEME_KEY, moodTheme);
    } catch {
      // ignore
    }
  }, [moodTheme]);

  const cycleMoodTheme = () => {
    setMoodTheme((prev) => {
      const nextIdx = (MOOD_THEME_ORDER.indexOf(prev) + 1) % MOOD_THEME_ORDER.length;
      return MOOD_THEME_ORDER[nextIdx];
    });
  };

  const cycleLocale = () => {
    const idx = LOCALE_OPTIONS.findIndex((o) => o.code === locale);
    const next = LOCALE_OPTIONS[(idx + 1) % LOCALE_OPTIONS.length];
    setLocale(next.code);
  };
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { canInstall, isInstalled, promptInstall } = useInstallPrompt();

  const desktopOs = useMemo(
    () => resolveDesktopOs(desktopInfo?.os),
    [desktopInfo?.os],
  );
  const isMacDesktop = desktopMode && desktopOs === 'macos';

  useEffect(() => {
    try {
      localStorage.setItem(FRAME_SIZE_KEY, JSON.stringify(frameSize));
    } catch {
      // ignore
    }
  }, [frameSize]);

  // Desktop metadata, global Parking Lot shortcut sync/listener, and updater check
  useEffect(() => {
    if (!desktopMode) return;

    let disposed = false;
    let unlistenParking: (() => void) | undefined;
    let unlistenProgress: (() => void) | undefined;

    void getDesktopInfo().then((info) => {
      if (!disposed && info) {
        setDesktopInfo(info);
      }
    });

    const saved = loadSavedShortcutPref();
    const differsFromDefault =
      saved.shortcut !== DEFAULT_PARKING_LOT_SHORTCUT || !saved.enabled;

    void (differsFromDefault
      ? syncGlobalShortcut(saved.shortcut, saved.enabled)
      : getGlobalShortcutStatus()
    ).then((status) => {
      if (!disposed && status) {
        setShortcutStatus(status);
      }
    });

    void onParkingLotOpenRequested(() => {
      if (disposed) return;
      setParkingModalOpen(true);
      setParkingFocusTrigger((n) => n + 1);
    }).then((unlisten) => {
      if (disposed) {
        unlisten();
      } else {
        unlistenParking = unlisten;
      }
    });

    void onUpdaterProgress((progress) => {
      if (disposed) return;
      updateProgressRef.current = progress;
      setUpdateProgress(progress);
    }).then((unlisten) => {
      if (disposed) {
        unlisten();
      } else {
        unlistenProgress = unlisten;
      }
    });

    const updateTimer = window.setTimeout(() => {
      void checkForAppUpdate().then((info) => {
        if (!disposed && info.status === 'available') {
          setUpdateInfo(info);
        }
      });
    }, 2500);

    return () => {
      disposed = true;
      window.clearTimeout(updateTimer);
      unlistenParking?.();
      unlistenProgress?.();
    };
  }, [desktopMode]);

  const cycleFramePreset = () => {
    setFrameSize((prev) => {
      const order: FramePreset[] = ['compact', 'medium', 'wide', 'full'];
      const next = order[(order.indexOf(prev.preset) + 1) % order.length];
      return {
        preset: next,
        width: next === 'full' ? 960 : FRAME_PRESET_WIDTHS[next],
        height: null,
      };
    });
  };

  const handleToggleCompactWindow = () => {
    const next = !isCompactWindow;
    setIsCompactWindow(next);
    void setDesktopCompactWindow(next);
  };

  const startResizeDrag = (
    e: React.PointerEvent,
    axis: 'x' | 'both',
  ) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = frameRef.current?.getBoundingClientRect();
    const startW = rect ? rect.width : frameSize.width;
    const startH = rect ? rect.height : 680;

    const handleMove = (moveEvt: PointerEvent) => {
      const deltaX = (moveEvt.clientX - startX) * 2; // centered frame expands symmetrically
      const nextW = Math.round(
        Math.max(380, Math.min(window.innerWidth - 32, startW + deltaX)),
      );
      const nextH =
        axis === 'both'
          ? Math.round(
              Math.max(
                560,
                Math.min(window.innerHeight - 32, startH + (moveEvt.clientY - startY)),
              ),
            )
          : frameSize.height;

      setFrameSize({
        preset: nextW > 700 ? 'wide' : nextW > 520 ? 'medium' : 'compact',
        width: nextW,
        height: nextH,
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleInstallClick = () => {
    setInstallModalOpen(true);
  };

  const handleToggleAlwaysOnTop = async () => {
    const next = await setDesktopAlwaysOnTop(!alwaysOnTop);
    setAlwaysOnTop(next);
  };

  const handleToggleGlobalShortcut = async (enabled: boolean) => {
    setShortcutBusy(true);
    try {
      const status = await setGlobalShortcutEnabled(enabled);
      if (status) {
        setShortcutStatus(status);
        saveShortcutPref({ shortcut: status.shortcut, enabled: status.enabled });
      }
    } finally {
      setShortcutBusy(false);
    }
  };

  const handleChangeGlobalShortcut = async (shortcut: string) => {
    setShortcutBusy(true);
    try {
      const status = await setGlobalShortcut(shortcut);
      if (status) {
        setShortcutStatus(status);
        saveShortcutPref({ shortcut: status.shortcut, enabled: status.enabled });
      }
    } finally {
      setShortcutBusy(false);
    }
  };

  const handleCheckUpdate = async () => {
    setUpdateBusy(true);
    updateProgressRef.current = null;
    setUpdateProgress(null);
    try {
      const info = await checkForAppUpdate();
      setUpdateInfo(info);
    } finally {
      setUpdateBusy(false);
    }
  };

  const handleInstallUpdate = async () => {
    setUpdateBusy(true);
    const initialProgress: UpdaterProgress = { downloaded: 0, total: null };
    updateProgressRef.current = initialProgress;
    setUpdateProgress(initialProgress);
    const result = await installAppUpdate();
    if (result.ok) {
      setRestarting(true);
      return;
    }

    // On Windows passive NSIS installs, the installer may terminate/teardown IPC after downloading
    const errMsg = (result.error ?? '').toLowerCase();
    const isUpdaterFailure =
      /signature|verify|checksum|hash|network|timeout|status|http|invalid|corrupt/.test(
        errMsg,
      );
    if (
      desktopOs === 'windows' &&
      (updateProgressRef.current?.downloaded ?? 0) > 0 &&
      !isUpdaterFailure
    ) {
      setRestarting(true);
      return;
    }

    setUpdateBusy(false);
    updateProgressRef.current = null;
    setUpdateProgress(null);
    setUpdateInfo((prev) => ({
      status: 'error',
      currentVersion: desktopInfo?.version ?? APP_VERSION,
      latestVersion: prev?.latestVersion ?? null,
      notes: prev?.notes ?? null,
      date: prev?.date ?? null,
      error: result.error ?? 'Update failed',
    }));
  };

  const {
    sessions,
    recordSession,
    updateSessionFeeling,
    updateSessionBreakDuration,
    clearHistory,
  } = useSessionHistory();

  const {
    thoughts,
    pendingCount,
    addThought,
    toggleThought,
    removeThought,
  } = useParkingLot();

  const {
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
    setMusicEnabled,
    setMusicVolume,
    setSoundscapeVolume,
    setLayoutMode,
    setAutoEnergyMode,
  } = usePomodoro({
    onSessionCompleted: (session) => {
      void recordSession(session);
    },
    onBreakDurationAdjusted: (sessionId, breakSeconds) => {
      void updateSessionBreakDuration(sessionId, breakSeconds);
    },
  });

  const { isSupported: pipSupported, isOpen: pipOpen, togglePiP } =
    useMiniTimerPiP({
      state,
      onTogglePause: togglePause,
      onPrimaryAction:
        state.phase === 'BREAK' ? finishBreak : finishFocusAndTakeBreak,
    });

  const battery = useMemo(() => getCognitiveBattery(sessions), [sessions]);
  const copilotSuggestion = useMemo(
    () => getCopilotSuggestion(sessions, state.context),
    [sessions, state.context],
  );
  const nextEnergyPrediction = useMemo(
    () => predictNextSessionEnergy(sessions, state.context),
    [sessions, state.context],
  );

  // Global Cmd/Ctrl + K hotkey to open Distraction Parking Lot during focus
  useEffect(() => {
    const isFocusPhase =
      state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME';
    if (!isFocusPhase) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setParkingModalOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.phase]);

  // Sync live countdown / silent flow overtime to native OS menu bar / system tray
  useEffect(() => {
    if (!desktopMode) return;

    let label = '';
    let tooltip = t.appName;

    if (state.phase === 'FOCUSING') {
      label = formatTimeMMSS(getFocusRemainingSeconds(state));
      tooltip = state.isPaused
        ? `${t.appName} — ${t.pausedLabel} (${label})`
        : `${t.appName} — ${t.contexts[state.context]} (${label})`;
    } else if (state.phase === 'FLOW_OVERTIME') {
      label = formatOvertime(state.flowOvertimeSeconds);
      tooltip = state.isPaused
        ? `${t.appName} — ${t.pausedLabel} (${label})`
        : `${t.appName} — ${t.flowBadge} (${label})`;
    } else if (state.phase === 'BREAK') {
      label = formatTimeMMSS(getBreakRemainingSeconds(state));
      tooltip = state.isPaused
        ? `${t.appName} — ${t.pausedLabel} (${label})`
        : `${t.appName} — ${t.breakBadge} (${label})`;
    }

    void updateTrayStatus(label, tooltip);
  }, [
    desktopMode,
    state.phase,
    state.isPaused,
    state.context,
    state.elapsedFocusSeconds,
    state.plannedFocusSeconds,
    state.flowOvertimeSeconds,
    state.elapsedBreakSeconds,
    state.breakDurationSeconds,
    t,
  ]);

  const themeClass =
    state.phase === 'FOCUSING'
      ? 'theme-focusing'
      : state.phase === 'FLOW_OVERTIME'
        ? 'theme-flow'
        : state.phase === 'BREAK'
          ? 'theme-break'
          : 'theme-idle';

  const isZenActive =
    prefs.layoutMode === 'zen' &&
    activeTab === 'focus' &&
    (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME');

  const isAudioPlaying =
    prefs.soundscape !== 'off' || prefs.musicEnabled;

  const dockTabs: { id: AppTab; label: string; icon: typeof Flame; dot?: boolean }[] = [
    { id: 'focus', label: t.focusAbbr, icon: Flame },
    { id: 'audio', label: t.audioTabLabel, icon: AudioLines, dot: isAudioPlaying },
    { id: 'insights', label: t.insightsBtn, icon: BarChart3 },
    { id: 'settings', label: t.settingsLabel, icon: Sliders },
  ];

  const shortcutHint =
    desktopMode && shortcutStatus.enabled
      ? formatShortcutForDisplay(shortcutStatus.shortcut, desktopOs)
      : undefined;

  const quickPlaylist = (
    <MusicPanel
      compact
      enabled={prefs.musicEnabled}
      volume={prefs.musicVolume}
      onToggle={setMusicEnabled}
      onChangeVolume={setMusicVolume}
    />
  );

  return (
    <div
      data-mood={moodTheme}
      className={`relative isolate w-full flex items-center justify-center calm-canvas ${themeClass} ${
        desktopMode ? 'h-screen overflow-hidden' : 'min-h-screen sm:p-6'
      }`}
    >
      <DynamicBackground
        layoutMode={prefs.layoutMode}
        isPaused={state.isPaused}
      />

      {/* Native-Style Resizable App Shell Window */}
      <div
        ref={frameRef}
        data-testid="native-app-shell"
        style={
          desktopMode || frameSize.preset === 'full'
            ? undefined
            : {
                maxWidth: `${frameSize.width}px`,
                ...(frameSize.height ? { height: `${frameSize.height}px` } : {}),
              }
        }
        className={`relative w-full flex flex-col justify-between calm-card overflow-hidden transition-[max-width,border-radius] duration-200 ${
          desktopMode
            ? 'h-screen max-w-none rounded-none border-0'
            : frameSize.preset === 'full'
              ? 'min-h-screen sm:rounded-2xl max-w-4xl sm:min-h-[90vh]'
              : 'min-h-screen sm:min-h-[660px] sm:max-h-[92vh] sm:rounded-[30px] sm:shadow-[0_28px_80px_rgba(4,10,20,0.55)]'
        }`}
      >
        {/* Compact Native App Title Strip */}
        <header
          data-tauri-drag-region={desktopMode ? true : undefined}
          className={`pt-4 pb-2 flex items-center gap-2 transition-opacity duration-500 ${
            isMacDesktop ? 'pl-20 pr-5' : 'px-5'
          } ${desktopMode ? 'select-none' : ''} ${
            isZenActive ? 'opacity-20 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <div
            data-tauri-drag-region={desktopMode ? true : undefined}
            className="flex items-center gap-2 min-w-0"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="shrink-0 pointer-events-none"
            >
              <circle
                cx="12"
                cy="12"
                r="9.5"
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="16 8 6 8"
                className={`hud-spin-slow ${state.isPaused ? 'hud-paused' : ''}`}
              />
              <circle
                cx="12"
                cy="12"
                r="3.2"
                fill="var(--accent)"
                className="animate-gentle-pulse"
              />
            </svg>
            <span className="text-xs font-medium tracking-wide text-slate-200 min-w-0 truncate pointer-events-none">
              {t.appName}
            </span>
          </div>

          <div
            data-tauri-drag-region={desktopMode ? true : undefined}
            className="flex-1 self-stretch min-w-2"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="mood-cycle-btn"
              onClick={cycleMoodTheme}
              title={`${t.moodThemeLabel}: ${t.moodThemes[moodTheme]}`}
              aria-label={`${t.moodThemeLabel}: ${t.moodThemes[moodTheme]}`}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-slate-300 hover:text-slate-100 bg-slate-900/50 hover:bg-slate-800/70 border border-slate-700/45 transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="language-cycle-btn"
              onClick={cycleLocale}
              title={`${t.languageLabel}: ${LOCALE_OPTIONS.find((o) => o.code === locale)?.name}`}
              aria-label={`${t.languageLabel}: ${LOCALE_OPTIONS.find((o) => o.code === locale)?.name}`}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-slate-300 hover:text-slate-100 bg-slate-900/50 hover:bg-slate-800/70 border border-slate-700/45 transition-colors cursor-pointer text-[10px] font-semibold tracking-wide"
            >
              {LOCALE_OPTIONS.find((o) => o.code === locale)?.short}
            </button>
            <button
              type="button"
              data-testid="frame-size-btn"
              onClick={desktopMode ? handleToggleCompactWindow : cycleFramePreset}
              title={
                desktopMode
                  ? isCompactWindow
                    ? t.expandModeLabel
                    : t.compactModeLabel
                  : `Frame size: ${frameSize.preset} (click to cycle)`
              }
              aria-label={
                desktopMode
                  ? isCompactWindow
                    ? t.expandModeLabel
                    : t.compactModeLabel
                  : 'Resize app window'
              }
              className={`${
                desktopMode ? 'inline-flex' : 'hidden sm:inline-flex'
              } items-center justify-center p-1.5 rounded-full bg-slate-950/45 hover:bg-slate-800/70 border border-slate-700/45 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer`}
            >
              {desktopMode ? (
                isCompactWindow ? (
                  <Maximize2 className="w-3.5 h-3.5" />
                ) : (
                  <Minimize2 className="w-3.5 h-3.5" />
                )
              ) : frameSize.preset === 'full' ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>

            {desktopMode && (
              <button
                type="button"
                data-testid="desktop-pin-btn"
                onClick={() => {
                  void handleToggleAlwaysOnTop();
                }}
                aria-pressed={alwaysOnTop}
                title={alwaysOnTop ? t.pinnedOnTopLabel : t.pinOnTopLabel}
                aria-label={alwaysOnTop ? t.pinnedOnTopLabel : t.pinOnTopLabel}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11px] font-medium transition-colors cursor-pointer ${
                  alwaysOnTop
                    ? 'bg-teal-400/20 border-teal-400/50 text-teal-200'
                    : 'bg-slate-950/45 hover:bg-slate-800/70 border-slate-700/45 text-slate-400 hover:text-slate-100'
                }`}
              >
                <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">
                  {alwaysOnTop ? t.pinnedOnTopLabel : t.pinOnTopLabel}
                </span>
              </button>
            )}

            {desktopMode &&
              updateInfo?.status === 'available' &&
              updateInfo.latestVersion && (
                <button
                  type="button"
                  data-testid="desktop-update-badge"
                  onClick={() => setActiveTab('settings')}
                  title={`${t.updateAvailableLabel}: v${updateInfo.latestVersion}`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-teal-400/15 hover:bg-teal-400/25 border border-teal-400/45 text-[11px] font-medium text-teal-200 transition-colors cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>v{updateInfo.latestVersion}</span>
                </button>
              )}

            {!isInstalled && !desktopMode && (
              <button
                type="button"
                data-testid="one-click-install-btn"
                onClick={handleInstallClick}
                title={t.installApp}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-400/15 hover:bg-teal-400/25 border border-teal-400/40 text-[11px] font-medium text-teal-200 transition-colors cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>{t.installApp}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('insights')}
              title={`${t.batteryTitle}: ${battery.remainingPercent}%`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/45 border border-slate-700/45 text-[11px] text-slate-300 cursor-pointer"
            >
              <BatteryCharging
                className={`w-3.5 h-3.5 ${
                  battery.tone === 'fresh'
                    ? 'text-teal-300'
                    : battery.tone === 'balanced'
                      ? 'text-sky-300'
                      : 'text-amber-300'
                }`}
              />
              <span className="font-timer">{battery.remainingPercent}%</span>
            </button>
          </div>
        </header>

        {!desktopMode && webUpdateReady && (
          <div
            role="status"
            data-testid="web-update-banner"
            className="mx-5 mb-2 px-3 py-2 rounded-xl bg-teal-500/15 border border-teal-400/40 flex items-center justify-between gap-2 text-xs text-teal-100"
          >
            <span>{t.updateAvailableLabel}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-2.5 py-1 rounded-lg bg-teal-400/25 font-medium cursor-pointer"
            >
              {t.reloadBtn}
            </button>
          </div>
        )}

        {/* Calm 1-Click In-App Update Alert Banner (Desktop) */}
        {desktopMode &&
          !updateBannerDismissed &&
          updateInfo?.status === 'available' &&
          updateInfo.latestVersion && (
            <div
              role="status"
              data-testid="desktop-update-banner"
              className="mx-5 mb-2 px-3 py-2 rounded-xl bg-teal-500/15 border border-teal-400/40 flex items-center justify-between gap-2 text-xs text-teal-100"
            >
              <span className="truncate">
                <strong>v{updateInfo.latestVersion}</strong> {t.updateAvailableLabel}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={updateBusy || restarting}
                  onClick={() => {
                    void handleInstallUpdate();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-400/25 hover:bg-teal-400/35 border border-teal-300/50 text-[11px] font-medium text-teal-50 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3 h-3" />
                  <span>
                    {restarting
                      ? t.restartingApp
                      : updateBusy && updateProgress?.total
                        ? `${Math.min(100, Math.round((updateProgress.downloaded / updateProgress.total) * 100))}%`
                        : updateBusy
                          ? t.downloadingUpdate
                          : t.downloadRestartBtn}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Dismiss update alert"
                  onClick={() => setUpdateBannerDismissed(true)}
                  className="p-1 rounded-lg text-teal-200/75 hover:text-teal-100 hover:bg-teal-400/15 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        {/* Scrollable Inner App Viewport */}
        <main className="flex-1 overflow-y-auto px-5 py-3 flex flex-col">
          <div className="my-auto w-full">
            {activeTab === 'focus' && (
              <>
                {(state.phase === 'IDLE' || state.phase === 'CHECK_IN') && (
                  <EnergyCheckIn
                    selectedContext={state.context}
                    layoutMode={prefs.layoutMode}
                    customFocusMinutes={prefs.customFocusMinutes}
                    useCustomForStandard={prefs.useCustomForStandard}
                    autoEnergyMode={prefs.autoEnergyMode}
                    prediction={nextEnergyPrediction}
                    suggestion={copilotSuggestion}
                    onSelectContext={selectContext}
                    onSelectCustomMinutes={setCustomFocusMinutes}
                    onStartSession={(energy, options) =>
                      startSession(energy, options)
                    }
                  />
                )}

                {(state.phase === 'IDLE' || state.phase === 'CHECK_IN') && (
                  <div className="w-full max-w-lg mx-auto mt-4">{quickPlaylist}</div>
                )}

                {(state.phase === 'FOCUSING' ||
                  state.phase === 'FLOW_OVERTIME') && (
                  <TimerDisplay
                    state={state}
                    layoutMode={prefs.layoutMode}
                    soundscape={prefs.soundscape}
                    soundscapeVolume={prefs.soundscapeVolume}
                    parkedCount={pendingCount}
                    pipSupported={pipSupported}
                    pipOpen={pipOpen}
                    onSelectSoundscape={setSoundscape}
                    onChangeVolume={setSoundscapeVolume}
                    onOpenParkingLot={() => setParkingModalOpen(true)}
                    onTogglePiP={() => {
                      void togglePiP();
                    }}
                    onTogglePause={togglePause}
                    onFinishFocus={finishFocusAndTakeBreak}
                    onCancel={cancelToIdle}
                    playlist={quickPlaylist}
                  />
                )}

                {state.phase === 'BREAK' && (
                  <BreakView
                    state={state}
                    layoutMode={prefs.layoutMode}
                    autoEnergyMode={prefs.autoEnergyMode}
                    parkedThoughts={thoughts}
                    onToggleThought={toggleThought}
                    onRemoveThought={removeThought}
                    onTogglePause={togglePause}
                    onAdjustBreak={adjustBreak}
                    onFinishBreak={finishBreak}
                    onSelectFeeling={(sessionId, feeling) => {
                      void updateSessionFeeling(sessionId, feeling);
                    }}
                  />
                )}
              </>
            )}

            {audioOpened && (
              <div hidden={activeTab !== 'audio'}>
              <AudioPanel
                soundscape={prefs.soundscape}
                soundscapeVolume={prefs.soundscapeVolume}
                onSelectSoundscape={setSoundscape}
                onChangeSoundscapeVolume={setSoundscapeVolume}
                musicEnabled={prefs.musicEnabled}
                musicVolume={prefs.musicVolume}
                onToggleMusic={setMusicEnabled}
                onChangeMusicVolume={setMusicVolume}
              />
              </div>
            )}

            {activeTab === 'insights' && (
              <SessionHistoryDrawer
                open={true}
                embedded={true}
                sessions={sessions}
                battery={battery}
                onClose={() => setActiveTab('focus')}
                onClear={() => {
                  void clearHistory();
                }}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsPanel
                layoutMode={prefs.layoutMode}
                moodTheme={moodTheme}
                customFocusMinutes={prefs.customFocusMinutes}
                autoEnergyMode={prefs.autoEnergyMode}
                soundEnabled={prefs.soundEnabled}
                desktopMode={desktopMode}
                desktopVersion={desktopInfo?.version}
                desktopOs={desktopOs}
                shortcutStatus={shortcutStatus}
                shortcutBusy={shortcutBusy}
                updateInfo={updateInfo}
                updateBusy={updateBusy}
                updateProgress={updateProgress}
                restarting={restarting}
                onSelectLayout={setLayoutMode}
                onSelectMoodTheme={setMoodTheme}
                onSelectCustomMinutes={setCustomFocusMinutes}
                onToggleAutoEnergy={setAutoEnergyMode}
                onToggleSound={toggleSound}
                notifyEnabled={prefs.notifyEnabled}
                onSetNotify={setNotifyEnabled}
                keepAwake={prefs.keepAwake}
                onToggleKeepAwake={toggleKeepAwake}
                onToggleGlobalShortcut={(enabled) => {
                  void handleToggleGlobalShortcut(enabled);
                }}
                onChangeGlobalShortcut={(shortcut) => {
                  void handleChangeGlobalShortcut(shortcut);
                }}
                onCheckUpdate={() => {
                  void handleCheckUpdate();
                }}
                onInstallUpdate={() => {
                  void handleInstallUpdate();
                }}
              />
            )}
          </div>
        </main>

        {/* Native 4-Tab Bottom App Dock */}
        <nav
          aria-label="App navigation"
          className={`px-4 pb-4 pt-2 transition-opacity duration-500 ${
            isZenActive ? 'opacity-20 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <div className="grid grid-cols-4 gap-1 p-1.5 rounded-2xl bg-slate-950/55 border border-slate-700/45 backdrop-blur-md">
            {dockTabs.map(({ id, label, icon: Icon, dot }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`dock-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-medium capitalize transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-400/20 text-sky-100 border border-sky-400/35'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                  {dot && (
                    <span className="absolute top-1.5 right-3 w-1.5 h-1.5 rounded-full bg-teal-300" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Interactive Drag-to-Resize Handles (Web/PWA Browser Preview Only) */}
        {!desktopMode && (
          <>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Drag to resize width"
              title="Drag to resize width (double-click to reset)"
              onPointerDown={(e) => startResizeDrag(e, 'x')}
              onDoubleClick={() =>
                setFrameSize({ preset: 'compact', width: 460, height: null })
              }
              className="hidden sm:block absolute top-12 bottom-12 right-0 w-2 cursor-ew-resize hover:bg-sky-400/20 transition-colors"
            />
            <div
              role="separator"
              aria-label="Drag to resize window"
              title="Drag corner to resize (double-click to reset)"
              onPointerDown={(e) => startResizeDrag(e, 'both')}
              onDoubleClick={() =>
                setFrameSize({ preset: 'compact', width: 460, height: null })
              }
              className="hidden sm:flex items-end justify-end absolute bottom-1.5 right-1.5 w-5 h-5 cursor-nwse-resize opacity-40 hover:opacity-100 transition-opacity"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <path
                  d="M9 1L1 9M9 5L5 9"
                  stroke="rgba(186,230,253,0.75)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </>
        )}
      </div>

      <ParkingLotModal
        open={parkingModalOpen}
        focusTrigger={parkingFocusTrigger}
        shortcutHint={shortcutHint}
        onClose={() => setParkingModalOpen(false)}
        onCapture={addThought}
      />

      <InstallSheetModal
        open={installModalOpen}
        canInstallNative={canInstall}
        onTriggerNativeInstall={() => {
          void promptInstall();
        }}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}

export default App;
