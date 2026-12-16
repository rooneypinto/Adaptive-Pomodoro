import { BatteryCharging, Clock, Grid2X2, Sparkles, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildCognitiveHeatmap,
  TIME_SLOTS,
  type CognitiveBatteryStatus,
} from '../domain/copilotInsights';
import { CONTEXT_OPTIONS } from '../domain/energyRules';
import { formatDurationHuman } from '../domain/timerEngine';
import type { Session } from '../domain/types';
import { useI18n } from '../i18n/I18nContext';

interface SessionHistoryDrawerProps {
  open: boolean;
  embedded?: boolean;
  sessions: Session[];
  battery: CognitiveBatteryStatus;
  onClose: () => void;
  onClear: () => void;
}

export function SessionHistoryDrawer({
  open,
  embedded = false,
  sessions,
  battery,
  onClose,
  onClear,
}: SessionHistoryDrawerProps) {
  const { t, locale } = useI18n();
  const [tab, setTab] = useState<'history' | 'heatmap'>('history');
  const heatmap = useMemo(() => buildCognitiveHeatmap(sessions), [sessions]);

  if (!open) return null;

  const batteryColor =
    battery.tone === 'fresh'
      ? 'bg-teal-400'
      : battery.tone === 'balanced'
        ? 'bg-sky-400'
        : 'bg-amber-400';

  const batteryLabel =
    battery.tone === 'fresh'
      ? t.batteryFresh
      : battery.tone === 'balanced'
        ? t.batteryBalanced
        : t.batteryRecharge;

  const subtitle =
    sessions.length === 1
      ? t.drawerSubtitleSingle
      : t.drawerSubtitlePlural.replace('{n}', String(sessions.length));

  const dateLocale = locale === 'lb' ? 'de-LU' : locale;

  const content = (
    <div
      className={
        embedded
          ? 'w-full flex flex-col justify-between space-y-4 text-left'
          : 'w-full max-w-md h-full bg-slate-900/95 border-l border-slate-700/60 p-6 flex flex-col justify-between overflow-hidden'
      }
    >
      <div className="space-y-3.5 pb-3 border-b border-slate-800">
        {!embedded && (
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-slate-100">
                {t.drawerTitle}
              </h2>
              <p className="text-xs text-slate-400">{subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

          {/* Sustainable Daily Cognitive Battery */}
          <div className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <BatteryCharging className="w-4 h-4 text-teal-300" />
                {t.batteryTitle}
              </span>
              <span className="font-timer text-slate-200">
                {battery.remainingPercent}% • {batteryLabel}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-700/70 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${batteryColor}`}
                style={{ width: `${battery.remainingPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {t.batterySummary(
                battery.focusMinutesToday,
                battery.dailyBudgetMinutes,
              )}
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
              <Clock className="w-3.5 h-3.5" /> {t.tabHistory}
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
              <Grid2X2 className="w-3.5 h-3.5" /> {t.tabHeatmap}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 pr-1">
          {tab === 'history' ? (
            sessions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 px-6">
                <Clock className="w-8 h-8 opacity-40" />
                <p className="text-sm">{t.emptyHistoryTitle}</p>
                <p className="text-xs text-slate-500">{t.emptyHistoryDesc}</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((session) => {
                  const ctxLabel = t.contexts[session.categoria];
                  const energyLabel = t.energy[session.energia_inicial].label;
                  const timeStr = new Date(session.timestamp).toLocaleTimeString(
                    dateLocale,
                    { hour: '2-digit', minute: '2-digit' },
                  );
                  const dateStr = new Date(session.timestamp).toLocaleDateString(
                    dateLocale,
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
                            {t.energyPrefix} {energyLabel}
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
                          {t.focusAbbr}: {formatDurationHuman(session.duracao_real)}
                        </span>
                        {session.tempo_flow_extra > 0 && (
                          <span className="inline-flex items-center gap-1 text-teal-300 font-timer">
                            <Sparkles className="w-3 h-3" />+
                            {formatDurationHuman(session.tempo_flow_extra)} flow
                          </span>
                        )}
                        <span className="text-amber-200/80 font-timer">
                          {t.breakAbbr}: {formatDurationHuman(session.duracao_pausa)}
                        </span>
                        {session.energia_final && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-900/70 border border-slate-700/60 text-slate-300">
                            {t.feelings[session.energia_final]}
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
                {t.heatmapIntro}
              </p>

              {/* 4x4 Heatmap Grid */}
              <div className="space-y-2">
                <div className="grid grid-cols-5 gap-1.5 text-[10px] text-slate-400 text-center">
                  <div />
                  {CONTEXT_OPTIONS.map((ctx) => (
                    <div key={ctx.id} className="truncate font-medium">
                      {t.contexts[ctx.id].split('/')[0]}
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
                        {t.timeSlots[slot.id]}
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
                              ? `${t.timeSlots[slot.id]} • ${t.contexts[ctx.id]}: ${cell.totalFocusMinutes}m (+${cell.avgFlowExtraMinutes}m flow)`
                              : `${t.timeSlots[slot.id]} • ${t.contexts[ctx.id]}`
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
          <div className="pt-3 border-t border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> {t.clearHistoryBtn}
            </button>
          </div>
        )}
    </div>
  );

  if (embedded) return content;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawerTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {content}
    </div>
  );
}
