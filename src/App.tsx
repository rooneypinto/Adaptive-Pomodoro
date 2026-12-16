import {
  AudioLines,
  BarChart3,
  BatteryCharging,
  Download,
  Flame,
  Maximize2,
  Minimize2,
  Pin,
  Sliders,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AudioPanel } from './components/AudioPanel';
import { BreakView } from './components/BreakView';
import { DynamicBackground } from './components/DynamicBackground';
import { EnergyCheckIn } from './components/EnergyCheckIn';
import { InstallSheetModal } from './components/InstallSheetModal';
import { ParkingLotModal } from './components/ParkingLotModal';
import { SessionHistoryDrawer } from './components/SessionHistoryDrawer';
import { SettingsPanel } from './components/SettingsPanel';
import { TimerDisplay } from './components/TimerDisplay';
import {
  getCognitiveBattery,
  getCopilotSuggestion,
} from './domain/copilotInsights';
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
import { useI18n } from './i18n/I18nContext';
import {
  isDesktopApp,
  setDesktopAlwaysOnTop,
  updateTrayStatus,
} from './services/desktopBridge';

type AppTab = 'focus' | 'audio' | 'insights' | 'settings';
type FramePreset = 'compact' | 'medium' | 'wide' | 'full';

const FRAME_SIZE_KEY = 'pomodoro_adaptativo_frame_size_v1';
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

export function App() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>('focus');
  const [parkingModalOpen, setParkingModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const desktopMode = useMemo(() => isDesktopApp(), []);
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [frameSize, setFrameSize] = useState<SavedFrameSize>(() =>
    loadFrameSize(),
  );
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { canInstall, isInstalled, promptInstall } = useInstallPrompt();

  useEffect(() => {
    try {
      localStorage.setItem(FRAME_SIZE_KEY, JSON.stringify(frameSize));
    } catch {
      // ignore
    }
  }, [frameSize]);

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
    prefs.soundscape !== 'off' || prefs.radioStation !== 'off';

  const dockTabs: { id: AppTab; label: string; icon: typeof Flame; dot?: boolean }[] = [
    { id: 'focus', label: t.focusAbbr, icon: Flame },
    { id: 'audio', label: 'Audio', icon: AudioLines, dot: isAudioPlaying },
    { id: 'insights', label: t.insightsBtn, icon: BarChart3 },
    { id: 'settings', label: t.layoutLabel, icon: Sliders },
  ];

  return (
    <div
      className={`relative isolate min-h-screen w-full flex items-center justify-center sm:p-6 calm-canvas ${themeClass}`}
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
          frameSize.preset === 'full'
            ? undefined
            : {
                maxWidth: `${frameSize.width}px`,
                ...(frameSize.height ? { height: `${frameSize.height}px` } : {}),
              }
        }
        className={`relative w-full flex flex-col justify-between calm-card overflow-hidden transition-[max-width,border-radius] duration-200 ${
          frameSize.preset === 'full'
            ? 'min-h-screen sm:rounded-2xl max-w-4xl sm:min-h-[90vh]'
            : 'min-h-screen sm:min-h-[660px] sm:max-h-[92vh] sm:rounded-[30px] sm:shadow-[0_28px_80px_rgba(4,10,20,0.55)]'
        }`}
      >
        {/* Compact Native App Title Strip */}
        <header
          className={`px-5 pt-4 pb-2 flex items-center justify-between transition-opacity duration-500 ${
            isZenActive ? 'opacity-20 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="shrink-0"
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
            <span className="text-xs font-medium tracking-wide text-slate-200">
              {t.appName}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="frame-size-btn"
              onClick={cycleFramePreset}
              title={`Frame size: ${frameSize.preset} (click to cycle)`}
              aria-label="Resize app window"
              className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-full bg-slate-950/45 hover:bg-slate-800/70 border border-slate-700/45 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
            >
              {frameSize.preset === 'full' ? (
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
                title={alwaysOnTop ? 'Unpin from top' : 'Pin on top'}
                aria-label={alwaysOnTop ? 'Unpin from top' : 'Pin on top'}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11px] font-medium transition-colors cursor-pointer ${
                  alwaysOnTop
                    ? 'bg-teal-400/20 border-teal-400/50 text-teal-200'
                    : 'bg-slate-950/45 hover:bg-slate-800/70 border-slate-700/45 text-slate-400 hover:text-slate-100'
                }`}
              >
                <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">
                  {alwaysOnTop ? 'Pinned' : 'Pin on top'}
                </span>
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

        {/* Scrollable Inner App Viewport */}
        <main className="flex-1 overflow-y-auto px-5 py-3 flex flex-col justify-center">
          {activeTab === 'focus' && (
            <>
              {(state.phase === 'IDLE' || state.phase === 'CHECK_IN') && (
                <EnergyCheckIn
                  selectedContext={state.context}
                  layoutMode={prefs.layoutMode}
                  customFocusMinutes={prefs.customFocusMinutes}
                  useCustomForStandard={prefs.useCustomForStandard}
                  suggestion={copilotSuggestion}
                  onSelectContext={selectContext}
                  onSelectCustomMinutes={setCustomFocusMinutes}
                  onStartSession={(energy, options) =>
                    startSession(energy, options)
                  }
                />
              )}

              {(state.phase === 'FOCUSING' ||
                state.phase === 'FLOW_OVERTIME') && (
                <TimerDisplay
                  state={state}
                  layoutMode={prefs.layoutMode}
                  soundscape={prefs.soundscape}
                  soundscapeVolume={prefs.soundscapeVolume}
                  radioStation={prefs.radioStation}
                  radioVolume={prefs.radioVolume}
                  radioStatus={radioStatus}
                  parkedCount={pendingCount}
                  pipSupported={pipSupported}
                  pipOpen={pipOpen}
                  onSelectSoundscape={setSoundscape}
                  onChangeVolume={setSoundscapeVolume}
                  onSelectRadioStation={setRadioStation}
                  onChangeRadioVolume={setRadioVolume}
                  onOpenParkingLot={() => setParkingModalOpen(true)}
                  onTogglePiP={() => {
                    void togglePiP();
                  }}
                  onTogglePause={togglePause}
                  onFinishFocus={finishFocusAndTakeBreak}
                  onCancel={cancelToIdle}
                />
              )}

              {state.phase === 'BREAK' && (
                <BreakView
                  state={state}
                  layoutMode={prefs.layoutMode}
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

          {activeTab === 'audio' && (
            <AudioPanel
              soundscape={prefs.soundscape}
              soundscapeVolume={prefs.soundscapeVolume}
              radioStation={prefs.radioStation}
              radioVolume={prefs.radioVolume}
              radioStatus={radioStatus}
              onSelectSoundscape={setSoundscape}
              onChangeSoundscapeVolume={setSoundscapeVolume}
              onSelectRadioStation={setRadioStation}
              onChangeRadioVolume={setRadioVolume}
            />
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
              customFocusMinutes={prefs.customFocusMinutes}
              soundEnabled={prefs.soundEnabled}
              canInstallPWA={!isInstalled && !desktopMode}
              onSelectLayout={setLayoutMode}
              onSelectCustomMinutes={setCustomFocusMinutes}
              onToggleSound={toggleSound}
              onInstallPWA={handleInstallClick}
            />
          )}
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

        {/* Interactive Drag-to-Resize Handles (Desktop / Tablet) */}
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
      </div>

      <ParkingLotModal
        open={parkingModalOpen}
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
