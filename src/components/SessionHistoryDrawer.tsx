import { BatteryCharging, Clock, Grid2X2, Sparkles, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildCognitiveHeatmap,
  TIME_SLOTS,
  type CognitiveBatteryStatus,
} from '../domain/copilotInsights';
import { CONTEXT_OPTIONS, ENERGY_PRESETS } from '../domain/energyRules';
import { formatDurationHuman } from '../domain/timerEngine';
import type { PostSessionFeeling, Session } from '../domain/types';

interface SessionHistoryDrawerProps {
  open: boolean;
  sessions: Session[];
  battery: CognitiveBatteryStatus;
  onClose: () => void;
  onClear: () => void;
}

const FEELING_LABELS: Record<PostSessionFeeling, string> = {
  drained: 'Esgotado',
  steady: 'Estável',
  energized: 'Energizado',
};

export function SessionHistoryDrawer({
  open,
  sessions,
  battery,
  onClose,
  onClear,
}: SessionHistoryDrawerProps) {
  const [tab, setTab] = useState<'history' | 'heatmap'>('history');
  const heatmap = useMemo(() => buildCognitiveHeatmap(sessions), [sessions]);

  if (!open) return null;

  const batteryColor =
    battery.tone === 'fresh'
      ? 'bg-teal-400'
      : battery.tone === 'balanced'
        ? 'bg-sky-400'
        : 'bg-amber-400';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Insights e histórico local"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md h-full bg-slate-900/95 border-l border-slate-700/60 p-6 flex flex-col justify-between overflow-hidden">
        <div className="space-y-4 pb-4 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-slate-100">
                Autoconhecimento &amp; Histórico
              </h2>
              <p className="text-xs text-slate-400">
                100% local no navegador ({sessions.length}{' '}
                {sessions.length === 1 ? 'sessão' : 'sessões'})
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sustainable Daily Cognitive Battery */}
          <div className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <BatteryCharging className="w-4 h-4 text-teal-300" />
                Bateria Cognitiva de Hoje
              </span>
              <span className="font-timer text-slate-200">
                {battery.remainingPercent}% • {battery.label}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-700/70 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${batteryColor}`}
                style={{ width: `${battery.remainingPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {battery.focusMinutesToday} min focados hoje de uma meta sustentável de {battery.dailyBudgetMinutes} min.
            </p>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/60 border border-slate-800">
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === 'history'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Histórico
            </button>
            <button
              type="button"
              data-testid="tab-heatmap"
              onClick={() => setTab('heatmap')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === 'heatmap'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" /> Mapa Cognitivo
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 pr-1">
          {tab === 'history' ? (
            sessions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 px-6">
                <Clock className="w-8 h-8 opacity-40" />
                <p className="text-sm">Nenhuma sessão concluída ainda.</p>
                <p className="text-xs text-slate-500">
                  Complete um ciclo de foco para registrar energia, contexto e tempo extra em flow.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((session) => {
                  const ctxLabel =
                    CONTEXT_OPTIONS.find((c) => c.id === session.categoria)
                      ?.label ?? session.categoria;
                  const energyLabel =
                    ENERGY_PRESETS[session.energia_inicial]?.label ??
                    session.energia_inicial;
                  const timeStr = new Date(session.timestamp).toLocaleTimeString(
                    'pt-BR',
                    { hour: '2-digit', minute: '2-digit' },
                  );
                  const dateStr = new Date(session.timestamp).toLocaleDateString(
                    'pt-BR',
                    { day: '2-digit', month: '2-digit' },
                  );

                  return (
                    <div
                      key={session.id}
                      className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-100">
                            {ctxLabel}
                          </span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">
                            Energia {energyLabel}
                          </span>
                        </div>
                        <span className="font-timer text-slate-500">
                          {dateStr} {timeStr}
                        </span>
                      </div>

                      {session.intencao && (
                        <p className="text-xs text-slate-300/90 italic">
                          “{session.intencao}”
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
                        <span className="font-timer">
                          Foco: {formatDurationHuman(session.duracao_real)}
                        </span>
                        {session.tempo_flow_extra > 0 && (
                          <span className="inline-flex items-center gap-1 text-teal-300 font-timer">
                            <Sparkles className="w-3 h-3" />+
                            {formatDurationHuman(session.tempo_flow_extra)} flow
                          </span>
                        )}
                        <span className="text-amber-200/80 font-timer">
                          Pausa: {formatDurationHuman(session.duracao_pausa)}
                        </span>
                        {session.energia_final && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-900/70 border border-slate-700/60 text-slate-300">
                            {FEELING_LABELS[session.energia_final]}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Cruza seus horários do dia com cada categoria de tarefa, destacando onde você acumula mais foco e prorrogação em flow.
              </p>

              {/* 4x4 Heatmap Grid */}
              <div className="space-y-2">
                <div className="grid grid-cols-5 gap-1.5 text-[10px] text-slate-400 text-center">
                  <div />
                  {CONTEXT_OPTIONS.map((ctx) => (
                    <div key={ctx.id} className="truncate font-medium">
                      {ctx.label.replace('Reunião/', '')}
                    </div>
                  ))}
                </div>

                {TIME_SLOTS.map((slot) => (
                  <div
                    key={slot.id}
                    className="grid grid-cols-5 gap-1.5 items-center"
                  >
                    <div className="text-left pr-1">
                      <div className="text-[11px] font-medium text-slate-300">
                        {slot.label}
                      </div>
                      <div className="text-[9px] text-slate-500 font-timer">
                        {slot.rangeLabel}
                      </div>
                    </div>

                    {CONTEXT_OPTIONS.map((ctx) => {
                      const cell = heatmap.find(
                        (c) => c.slot === slot.id && c.context === ctx.id,
                      );
                      const intensity = cell?.intensity ?? 0;
                      const bgStyle =
                        intensity === 0
                          ? 'rgba(30, 41, 59, 0.5)'
                          : `rgba(45, 212, 191, ${Math.min(0.75, 0.14 + intensity * 0.58)})`;

                      return (
                        <div
                          key={ctx.id}
                          title={
                            cell && cell.sessionsCount > 0
                              ? `${slot.label} • ${ctx.label}: ${cell.sessionsCount} sessões, ${cell.totalFocusMinutes}m foco, +${cell.avgFlowExtraMinutes}m flow médio`
                              : `${slot.label} • ${ctx.label}: sem registros`
                          }
                          style={{ backgroundColor: bgStyle }}
                          className="h-12 rounded-lg border border-slate-700/40 flex flex-col items-center justify-center text-[10px] font-timer transition-colors"
                        >
                          {cell && cell.sessionsCount > 0 ? (
                            <>
                              <span className="text-slate-50 font-medium">
                                {cell.totalFocusMinutes}m
                              </span>
                              {cell.avgFlowExtraMinutes > 0 && (
                                <span className="text-[9px] text-teal-100/90">
                                  +{cell.avgFlowExtraMinutes}f
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {sessions.length > 0 && tab === 'history' && (
          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Limpar histórico local
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
