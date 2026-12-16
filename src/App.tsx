import {
  AudioLines,
  BarChart3,
  BatteryCharging,
  Download,
  Flame,
  Sliders,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useMiniTimerPiP } from './hooks/useMiniTimerPiP';
import { useParkingLot } from './hooks/useParkingLot';
import { usePomodoro } from './hooks/usePomodoro';
import { useSessionHistory } from './hooks/useSessionHistory';
import { useI18n } from './i18n/I18nContext';

type AppTab = 'focus' | 'audio' | 'insights' | 'settings';

export function App() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>('focus');
  const [parkingModalOpen, setParkingModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const { canInstall, isInstalled, promptInstall } = useInstallPrompt();

  const handleInstallClick = () => {
    if (canInstall) {
      void promptInstall();
    } else {
      setInstallModalOpen(true);
    }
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

      {/* Native-Style App Shell Window (Full-screen on mobile, compact app frame on desktop) */}
      <div
        data-testid="native-app-shell"
        className="w-full sm:max-w-[460px] min-h-screen sm:min-h-[660px] sm:max-h-[860px] flex flex-col justify-between sm:rounded-[30px] calm-card sm:shadow-[0_28px_80px_rgba(4,10,20,0.55)] overflow-hidden"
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
            {!isInstalled && (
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
              canInstallPWA={!isInstalled}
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
