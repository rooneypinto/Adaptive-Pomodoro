import {
  BatteryCharging,
  Circle,
  Download,
  Globe,
  History,
  Info,
  Minimize2,
  Orbit,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AppInfoModal } from './components/AppInfoModal';
import { BreakView } from './components/BreakView';
import { DynamicBackground } from './components/DynamicBackground';
import { EnergyCheckIn } from './components/EnergyCheckIn';
import { ParkingLotModal } from './components/ParkingLotModal';
import { SessionHistoryDrawer } from './components/SessionHistoryDrawer';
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
import { LOCALE_OPTIONS, type Locale } from './i18n/translations';
import type { LayoutMode } from './domain/types';

const LAYOUT_MODES: { id: LayoutMode; icon: typeof Circle }[] = [
  { id: 'calm', icon: Circle },
  { id: 'jarvis', icon: Orbit },
  { id: 'zen', icon: Minimize2 },
];

export function App() {
  const { locale, t, setLocale } = useI18n();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [parkingModalOpen, setParkingModalOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const { canInstall, promptInstall } = useInstallPrompt();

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
    (state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME');

  return (
    <div
      className={`relative isolate min-h-screen flex flex-col justify-between calm-canvas ${themeClass}`}
    >
      <DynamicBackground
        layoutMode={prefs.layoutMode}
        isPaused={state.isPaused}
      />

      {/* Minimalist Top Bar */}
      <header
        className={`w-full max-w-4xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-2 transition-opacity duration-500 ${
          isZenActive ? 'opacity-25 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {/* Dynamic mini orbital brand emblem */}
          <svg
            width="22"
            height="22"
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
              strokeWidth="1.4"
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
          <span className="text-sm font-medium tracking-tight text-slate-100">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* 3-Mode Layout Switcher: Calm | Orbital HUD (Peaceful Jarvis) | Zen */}
          <div
            role="group"
            aria-label={t.layoutLabel}
            className="inline-flex items-center p-0.5 rounded-xl bg-slate-900/55 border border-slate-700/45"
          >
            {LAYOUT_MODES.map(({ id, icon: Icon }) => {
              const active = prefs.layoutMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`layout-${id}`}
                  onClick={() => setLayoutMode(id)}
                  title={t.layouts[id]}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-400/20 text-sky-100 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.layouts[id]}</span>
                </button>
              );
            })}
          </div>
          {/* 1-Click Install App Button (Desktop / Android / Tablet PWA) */}
          {canInstall && (
            <button
              type="button"
              onClick={() => {
                void promptInstall();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 text-sky-100 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.installApp}</span>
            </button>
          )}

          {/* Compact 6-Language Selector (PT, EN, FR, ES, DE, LB) */}
          <label className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900/45 border border-slate-700/40 text-xs text-slate-300 hover:border-slate-600/60 transition-colors cursor-pointer">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <select
              aria-label="Language"
              data-testid="language-selector"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
            >
              {LOCALE_OPTIONS.map((opt) => (
                <option
                  key={opt.code}
                  value={opt.code}
                  className="bg-slate-900 text-slate-100"
                >
                  {opt.short} · {opt.name}
                </option>
              ))}
            </select>
          </label>

          {/* Sustainable Daily Cognitive Battery Pill */}
          <button
            type="button"
            onClick={() => setInfoModalOpen(true)}
            title="About & Install"
            aria-label="About and install"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            title={`${t.batteryTitle}: ${battery.remainingPercent}%`}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/50 hover:bg-slate-800/60 border border-slate-700/40 text-xs text-slate-300 transition-colors cursor-pointer"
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

          <button
            type="button"
            onClick={toggleSound}
            title={prefs.soundEnabled ? t.muteCues : t.enableCues}
            aria-label={prefs.soundEnabled ? t.muteCues : t.enableCues}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            {prefs.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setInfoModalOpen(true)}
            title="About & Install"
            aria-label="About and install"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label={t.drawerTitle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-slate-100 bg-slate-900/45 hover:bg-slate-800/60 border border-slate-700/40 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>{t.insightsBtn}</span>
            {sessions.length > 0 && (
              <span className="font-timer text-[11px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                {sessions.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Primary Calm Tech Workspace */}
      <main className="flex-1 flex items-center justify-center px-5 py-6">
        {(state.phase === 'IDLE' || state.phase === 'CHECK_IN') && (
          <EnergyCheckIn
            selectedContext={state.context}
            customFocusMinutes={prefs.customFocusMinutes}
            useCustomForStandard={prefs.useCustomForStandard}
            soundscape={prefs.soundscape}
            radioStation={prefs.radioStation}
            suggestion={copilotSuggestion}
            onSelectContext={selectContext}
            onSelectCustomMinutes={setCustomFocusMinutes}
            onSelectSoundscape={setSoundscape}
            onSelectRadioStation={setRadioStation}
            onStartSession={(energy, options) => startSession(energy, options)}
          />
        )}

        {(state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') && (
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
      </main>

      {/* Minimal App Status Bar */}
      <footer
        className={`w-full max-w-4xl mx-auto px-5 py-3 flex items-center justify-between text-[11px] text-slate-400/75 transition-opacity duration-500 ${
          isZenActive ? 'opacity-20 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <span>{t.footerLeft}</span>
        <span className="hidden sm:inline">{t.footerRight}</span>
      </footer>

      <AppInfoModal
        open={infoModalOpen}
        canInstallPWA={canInstall}
        onInstallPWA={() => {
          void promptInstall();
        }}
        onClose={() => setInfoModalOpen(false)}
      />

      <ParkingLotModal
        open={parkingModalOpen}
        onClose={() => setParkingModalOpen(false)}
        onCapture={addThought}
      />

      <SessionHistoryDrawer
        open={historyOpen}
        sessions={sessions}
        battery={battery}
        onClose={() => setHistoryOpen(false)}
        onClear={() => {
          void clearHistory();
        }}
      />
    </div>
  );
}

export default App;
