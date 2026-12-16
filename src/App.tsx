import { BatteryCharging, History, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BreakView } from './components/BreakView';
import { EnergyCheckIn } from './components/EnergyCheckIn';
import { ParkingLotModal } from './components/ParkingLotModal';
import { SessionHistoryDrawer } from './components/SessionHistoryDrawer';
import { TimerDisplay } from './components/TimerDisplay';
import {
  getCognitiveBattery,
  getCopilotSuggestion,
} from './domain/copilotInsights';
import { useMiniTimerPiP } from './hooks/useMiniTimerPiP';
import { useParkingLot } from './hooks/useParkingLot';
import { usePomodoro } from './hooks/usePomodoro';
import { useSessionHistory } from './hooks/useSessionHistory';

export function App() {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [parkingModalOpen, setParkingModalOpen] = useState(false);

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
    setCustomFocusMinutes,
    setSoundscape,
    setSoundscapeVolume,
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

  return (
    <div
      className={`min-h-screen calm-canvas flex flex-col justify-between ${themeClass}`}
    >
      {/* Minimalist Top Bar */}
      <header className="w-full max-w-4xl mx-auto px-5 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)] transition-colors duration-700" />
          <span className="text-sm font-medium tracking-tight text-slate-200">
            Pomodoro Adaptativo
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Sustainable Daily Cognitive Battery Pill */}
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            title={`Bateria Cognitiva: ${battery.remainingPercent}% (${battery.label})`}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/50 hover:bg-slate-800/60 border border-slate-700/40 text-xs text-slate-300 transition-colors cursor-pointer"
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
            title={
              prefs.soundEnabled
                ? 'Silenciar sinais sonoros'
                : 'Ativar sinais sonoros'
            }
            aria-label={
              prefs.soundEnabled
                ? 'Silenciar sinais sonoros'
                : 'Ativar sinais sonoros'
            }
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
            onClick={() => setHistoryOpen(true)}
            aria-label="Abrir histórico e mapa cognitivo"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-slate-100 bg-slate-900/45 hover:bg-slate-800/60 border border-slate-700/40 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Insights</span>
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
            suggestion={copilotSuggestion}
            onSelectContext={selectContext}
            onSelectCustomMinutes={setCustomFocusMinutes}
            onSelectSoundscape={setSoundscape}
            onStartSession={(energy, options) => startSession(energy, options)}
          />
        )}

        {(state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') && (
          <TimerDisplay
            state={state}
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
          />
        )}

        {state.phase === 'BREAK' && (
          <BreakView
            state={state}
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

      {/* Subtle Footer */}
      <footer className="w-full max-w-4xl mx-auto px-5 py-4 flex items-center justify-between text-[11px] text-slate-500">
        <span>Copiloto de Energia &amp; Flow • 100% Local-First</span>
        <span>Sem vigilância • Sem alarmes intrusivos</span>
      </footer>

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
