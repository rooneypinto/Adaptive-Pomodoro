import { History, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { BreakView } from './components/BreakView';
import { EnergyCheckIn } from './components/EnergyCheckIn';
import { SessionHistoryDrawer } from './components/SessionHistoryDrawer';
import { TimerDisplay } from './components/TimerDisplay';
import { usePomodoro } from './hooks/usePomodoro';
import { useSessionHistory } from './hooks/useSessionHistory';

export function App() {
  const [historyOpen, setHistoryOpen] = useState(false);

  const {
    sessions,
    todayStats,
    recordSession,
    updateSessionFeeling,
    updateSessionBreakDuration,
    clearHistory,
  } = useSessionHistory();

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
  } = usePomodoro({
    onSessionCompleted: (session) => {
      void recordSession(session);
    },
    onBreakDurationAdjusted: (sessionId, breakSeconds) => {
      void updateSessionBreakDuration(sessionId, breakSeconds);
    },
  });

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
          {todayStats.count > 0 && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/50 border border-slate-700/40 text-xs text-slate-300">
              <span>Hoje: {todayStats.totalFocusMinutes} min</span>
              {todayStats.totalFlowMinutes > 0 && (
                <span className="inline-flex items-center gap-1 text-teal-300">
                  <Sparkles className="w-3 h-3" />+{todayStats.totalFlowMinutes}m flow
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={toggleSound}
            title={prefs.soundEnabled ? 'Silenciar sinais sonoros' : 'Ativar sinais sonoros'}
            aria-label={prefs.soundEnabled ? 'Silenciar sinais sonoros' : 'Ativar sinais sonoros'}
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
            aria-label="Abrir histórico de sessões"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-slate-100 bg-slate-900/45 hover:bg-slate-800/60 border border-slate-700/40 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Histórico</span>
            {sessions.length > 0 && (
              <span className="font-timer text-[11px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                {sessions.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Primary Calm Tech Workspace */}
      <main className="flex-1 flex items-center justify-center px-5 py-8">
        {(state.phase === 'IDLE' || state.phase === 'CHECK_IN') && (
          <EnergyCheckIn
            selectedContext={state.context}
            customFocusMinutes={prefs.customFocusMinutes}
            useCustomForStandard={prefs.useCustomForStandard}
            onSelectContext={selectContext}
            onSelectCustomMinutes={setCustomFocusMinutes}
            onStartSession={(energy) => startSession(energy)}
          />
        )}

        {(state.phase === 'FOCUSING' || state.phase === 'FLOW_OVERTIME') && (
          <TimerDisplay
            state={state}
            onTogglePause={togglePause}
            onFinishFocus={finishFocusAndTakeBreak}
            onCancel={cancelToIdle}
          />
        )}

        {state.phase === 'BREAK' && (
          <BreakView
            state={state}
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
        <span>Copiloto de Energia &amp; Flow • Local-First</span>
        <span>Sem alarmes intrusivos</span>
      </footer>

      <SessionHistoryDrawer
        open={historyOpen}
        sessions={sessions}
        onClose={() => setHistoryOpen(false)}
        onClear={() => {
          void clearHistory();
        }}
      />
    </div>
  );
}

export default App;
