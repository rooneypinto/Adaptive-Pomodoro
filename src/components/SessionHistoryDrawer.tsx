import { Clock, Sparkles, Trash2, X } from 'lucide-react';
import { CONTEXT_OPTIONS, ENERGY_PRESETS } from '../domain/energyRules';
import { formatDurationHuman } from '../domain/timerEngine';
import type { Session } from '../domain/types';

interface SessionHistoryDrawerProps {
  open: boolean;
  sessions: Session[];
  onClose: () => void;
  onClear: () => void;
}

export function SessionHistoryDrawer({
  open,
  sessions,
  onClose,
  onClear,
}: SessionHistoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Histórico local de sessões"
    >
      <div className="w-full max-w-md h-full bg-slate-900/95 border-l border-slate-700/60 p-6 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-base font-medium text-slate-100">
              Histórico Local
            </h2>
            <p className="text-xs text-slate-400">
              Salvo offline no seu navegador ({sessions.length}{' '}
              {sessions.length === 1 ? 'sessão' : 'sessões'})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar histórico"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-2.5 pr-1">
          {sessions.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 px-6">
              <Clock className="w-8 h-8 opacity-40" />
              <p className="text-sm">Nenhuma sessão concluída ainda.</p>
              <p className="text-xs text-slate-500">
                Complete um ciclo de foco para registrar sua energia, contexto e tempo extra em flow.
              </p>
            </div>
          ) : (
            sessions.map((session) => {
              const ctxLabel =
                CONTEXT_OPTIONS.find((c) => c.id === session.categoria)?.label ??
                session.categoria;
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

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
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
                  </div>
                </div>
              );
            })
          )}
        </div>

        {sessions.length > 0 && (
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
