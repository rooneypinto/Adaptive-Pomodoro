import {
  AudioLines,
  Brain,
  CheckCircle2,
  ExternalLink,
  Music2,
  Pause,
  PictureInPicture2,
  Play,
  Radio,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  calculateProportionalBreakSeconds,
  ENERGY_PRESETS,
} from '../domain/energyRules';
import {
  FLOW_SOFT_CEILING_SECONDS,
  formatDurationHuman,
  formatOvertime,
  formatTimeMMSS,
  getFocusRemainingSeconds,
  type TimerState,
} from '../domain/timerEngine';
import type {
  LayoutMode,
  RadioStationId,
  SoundscapeMode,
} from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { SOUNDSCAPE_ORDER } from '../services/ambientAudio';
import {
  FREE_RADIO_STATIONS,
  JANGO_QUICK_STATIONS,
  type RadioPlaybackState,
} from '../services/radioPlayer';
import { JarvisOrbitalRing } from './JarvisOrbitalRing';
import { SpotifyEmbedPanel } from './SpotifyEmbedPanel';

interface TimerDisplayProps {
  state: TimerState;
  layoutMode: LayoutMode;
  soundscape: SoundscapeMode;
  soundscapeVolume: number;
  radioStation: RadioStationId;
  radioVolume: number;
  radioStatus: RadioPlaybackState;
  parkedCount: number;
  pipSupported: boolean;
  pipOpen: boolean;
  onSelectSoundscape: (mode: SoundscapeMode) => void;
  onChangeVolume: (volume: number) => void;
  onSelectRadioStation: (station: RadioStationId) => void;
  onChangeRadioVolume: (volume: number) => void;
  onOpenParkingLot: () => void;
  onTogglePiP: () => void;
  onTogglePause: () => void;
  onFinishFocus: () => void;
  onCancel: () => void;
}

export function TimerDisplay({
  state,
  layoutMode,
  soundscape,
  soundscapeVolume,
  radioStation,
  radioVolume,
  radioStatus,
  parkedCount,
  pipSupported,
  pipOpen,
  onSelectSoundscape,
  onChangeVolume,
  onSelectRadioStation,
  onChangeRadioVolume,
  onOpenParkingLot,
  onTogglePiP,
  onTogglePause,
  onFinishFocus,
  onCancel,
}: TimerDisplayProps) {
  const { t } = useI18n();
  const [spotifyOpen, setSpotifyOpen] = useState(false);
  const isFlow = state.phase === 'FLOW_OVERTIME';
  const remaining = getFocusRemainingSeconds(state);
  const isClosingWindow = !isFlow && remaining <= 120 && remaining > 0;
  const progress = isFlow
    ? 1
    : Math.min(1, state.elapsedFocusSeconds / Math.max(1, state.plannedFocusSeconds));

  const contextLabel = t.contexts[state.context];
  const energyPreset = ENERGY_PRESETS[state.energy];
  const energyLabel = t.energy[state.energy].label;

  const projectedBreakSeconds = calculateProportionalBreakSeconds(
    Math.max(
      state.elapsedFocusSeconds,
      isFlow ? state.elapsedFocusSeconds : state.plannedFocusSeconds,
    ),
    state.energy,
  );
  const currentEarnedBreakSeconds = calculateProportionalBreakSeconds(
    state.elapsedFocusSeconds,
    state.energy,
  );

  const softCeilingReached =
    isFlow && state.flowOvertimeSeconds >= FLOW_SOFT_CEILING_SECONDS;

  const size = 240;
  const strokeWidth = 5;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const progressPercent = Math.round(progress * 100);

  if (layoutMode === 'zen') {
    return (
      <section
        data-testid="zen-timer-view"
        className="w-full max-w-lg mx-auto flex flex-col items-center text-center space-y-8"
      >
        <div className="space-y-1.5">
          <span className="text-xs uppercase tracking-[0.26em] text-slate-400">
            {contextLabel}
            {isFlow ? ` • ${t.flowBadge}` : ''}
          </span>
          {state.intention && (
            <p className="text-sm text-slate-300/80 font-light">
              “{state.intention}”
            </p>
          )}
        </div>

        <div
          data-testid="timer-readout"
          className={`font-timer text-7xl sm:text-8xl font-light tracking-tight ${
            isFlow ? 'text-teal-200' : 'text-slate-100'
          }`}
        >
          {isFlow
            ? formatOvertime(state.flowOvertimeSeconds)
            : formatTimeMMSS(remaining)}
        </div>

        {/* Hairline progress indicator */}
        <div className="w-48 h-0.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              isFlow ? 'bg-teal-300' : 'bg-sky-300'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity duration-300">
          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-slate-900/60 hover:bg-slate-800 border border-slate-700/50 text-slate-200 cursor-pointer"
          >
            {state.isPaused ? (
              <>
                <Play className="w-3.5 h-3.5" /> {t.resumeBtn}
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" /> {t.pauseBtn}
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="finish-focus-btn"
            onClick={onFinishFocus}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/35 text-sky-100 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isFlow ? t.finishFlowBtn : t.finishFocusBtn}
          </button>

          <button
            type="button"
            data-testid="open-parking-lot-btn"
            onClick={onOpenParkingLot}
            title={t.parkThoughtBtn}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs text-slate-300 bg-slate-900/50 hover:bg-slate-800 border border-slate-700/50 cursor-pointer"
          >
            <Brain className="w-3.5 h-3.5 text-sky-300" />
            {parkedCount > 0 && <span className="font-timer">{parkedCount}</span>}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-xl mx-auto flex flex-col items-center text-center space-y-4">
      {/* Status & Context Pills */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/60 border border-slate-700/50 text-slate-300">
            {contextLabel}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/60 border border-slate-700/50 text-slate-400">
            {t.energyPrefix} {energyLabel} ({energyPreset.percentageLabel})
          </span>
          {isFlow && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-teal-400/15 border border-teal-400/40 text-teal-200">
              <Sparkles className="w-3.5 h-3.5" />
              {t.flowBadge}
            </span>
          )}
        </div>

        {state.intention && (
          <p className="text-sm text-slate-200/90 font-light max-w-md mx-auto">
            “{state.intention}”
          </p>
        )}
      </div>

      {/* Timer Visual Core: Peaceful Jarvis Orbital HUD vs Classic Calm Ring */}
      {layoutMode === 'jarvis' ? (
        <div className="py-2">
          <JarvisOrbitalRing
            progress={progress}
            variant={isFlow ? 'flow' : 'focus'}
            isPaused={state.isPaused}
            telemetryTop={
              isFlow
                ? 'CORE // FLOW-OVERTIME'
                : `CORE // ${progressPercent}%`
            }
            telemetryBottom={`5:1 ${t.breakAbbr.toUpperCase()} // ${formatDurationHuman(
              isFlow ? currentEarnedBreakSeconds : projectedBreakSeconds,
            )}`}
          >
            <span className="text-[10px] uppercase tracking-[0.22em] text-slate-400 mb-1">
              {state.isPaused
                ? t.pausedLabel
                : isFlow
                  ? t.flowExtraLabel
                  : t.focusingLabel}
            </span>

            <div
              data-testid="timer-readout"
              className={`font-timer text-5xl font-light tracking-tight ${
                isFlow ? 'text-teal-200' : 'text-sky-100'
              }`}
            >
              {isFlow
                ? formatOvertime(state.flowOvertimeSeconds)
                : formatTimeMMSS(remaining)}
            </div>

            <span className="text-[11px] font-timer text-slate-400 mt-1.5">
              {isFlow
                ? `${t.totalFocused}: ${formatDurationHuman(state.elapsedFocusSeconds)}`
                : `${t.goalLabel}: ${Math.round(state.plannedFocusSeconds / 60)}m`}
            </span>
          </JarvisOrbitalRing>
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          {isFlow && (
            <div
              className="absolute inset-4 rounded-full bg-teal-400/10 blur-2xl animate-gentle-pulse pointer-events-none"
              aria-hidden="true"
            />
          )}

          <svg
            width={size}
            height={size}
            className="-rotate-90 drop-shadow-sm"
            aria-hidden="true"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={isFlow ? '#5eead4' : '#7dd3fc'}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
            <span className="text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-1.5">
              {state.isPaused
                ? t.pausedLabel
                : isFlow
                  ? t.flowExtraLabel
                  : t.focusingLabel}
            </span>

            <div
              data-testid="timer-readout"
              className={`font-timer text-5xl sm:text-6xl font-light tracking-tight ${
                isFlow ? 'text-teal-200' : 'text-slate-100'
              }`}
            >
              {isFlow
                ? formatOvertime(state.flowOvertimeSeconds)
                : formatTimeMMSS(remaining)}
            </div>

            <span className="text-xs text-slate-400 mt-2">
              {isFlow
                ? `${t.totalFocused}: ${formatDurationHuman(state.elapsedFocusSeconds)}`
                : `${t.goalLabel}: ${Math.round(state.plannedFocusSeconds / 60)} min`}
            </span>
          </div>
        </div>
      )}

      {/* Calm Tech Info Bar */}
      <div className="calm-card rounded-2xl px-4 py-3 w-full max-w-lg text-xs text-slate-300 space-y-1">
        {isFlow ? (
          <>
            <p className="text-teal-200/95 font-medium">{t.flowBannerTitle}</p>
            <p className="text-slate-400">
              {t.flowBannerBreakPrefix}{' '}
              <span className="text-slate-200 font-medium">
                {formatDurationHuman(currentEarnedBreakSeconds)}
              </span>
              .
            </p>
            {softCeilingReached && (
              <p className="text-amber-300/90 pt-1">{t.flowSoftCeiling}</p>
            )}
          </>
        ) : (
          <p className="text-slate-400">
            {t.focusBannerPrefix}{' '}
            <span className="text-slate-200 font-medium">
              {formatDurationHuman(projectedBreakSeconds)}
            </span>
            {t.focusBannerSuffix}
          </p>
        )}
      </div>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onTogglePause}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/50 text-slate-100 transition-colors cursor-pointer"
        >
          {state.isPaused ? (
            <>
              <Play className="w-4 h-4" /> {t.resumeBtn}
            </>
          ) : (
            <>
              <Pause className="w-4 h-4" /> {t.pauseBtn}
            </>
          )}
        </button>

        <button
          type="button"
          data-testid="finish-focus-btn"
          onClick={onFinishFocus}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer border ${
            isFlow
              ? 'bg-teal-400/20 hover:bg-teal-400/30 border-teal-400/50 text-teal-100'
              : 'bg-sky-400/15 hover:bg-sky-400/25 border-sky-400/40 text-sky-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isFlow ? t.finishFlowBtn : t.finishFocusBtn}
        </button>

        <button
          type="button"
          onClick={onCancel}
          title={t.cancelSessionAria}
          aria-label={t.cancelSessionAria}
          className="inline-flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent hover:border-slate-700/50 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Flow Copilot Utility Strip: Parking Lot + Reactive Rain/Audio + Free Radio + PiP */}
      <div className="calm-card rounded-2xl p-3.5 w-full max-w-lg space-y-3 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-testid="open-parking-lot-btn"
            onClick={onOpenParkingLot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/60 hover:bg-slate-800/80 border border-slate-700/50 text-slate-200 transition-colors cursor-pointer"
          >
            <Brain className="w-3.5 h-3.5 text-sky-300" />
            {t.parkThoughtBtn}
            <kbd className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-slate-800 text-slate-400 font-timer">
              ⌘K
            </kbd>
            {parkedCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-sky-400/20 text-sky-200 font-timer text-[10px]">
                {parkedCount}
              </span>
            )}
          </button>

          {pipSupported && (
            <button
              type="button"
              data-testid="pip-toggle-btn"
              onClick={onTogglePiP}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                pipOpen
                  ? 'bg-teal-400/20 border-teal-400/40 text-teal-200'
                  : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-700/50 text-slate-300'
              }`}
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
              {pipOpen ? t.miniPlayerClose : t.miniPlayerOpen}
            </button>
          )}
        </div>

        {/* Reactive Generative Soundscape Bar (3 Rain types + Noise + Pad) */}
        <div className="pt-2.5 border-t border-slate-700/40 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <AudioLines className="w-3.5 h-3.5 text-sky-300" />
              {t.reactiveAudioLabel}
            </span>
            <div className="flex items-center gap-2">
              {soundscape !== 'off' && (
                <>
                  <span className="text-sky-300/85">
                    {isFlow
                      ? t.soundscapeStatusFlow
                      : isClosingWindow
                        ? t.soundscapeStatusClosing
                        : t.soundscapeStatusActive}
                  </span>
                  <input
                    type="range"
                    aria-label={t.reactiveAudioLabel}
                    min={0.05}
                    max={0.85}
                    step={0.05}
                    value={soundscapeVolume}
                    onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                    className="w-16 accent-sky-400 cursor-pointer"
                  />
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {SOUNDSCAPE_ORDER.map((mode) => {
              const active = soundscape === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  data-testid={`soundscape-${mode}`}
                  onClick={() => onSelectSoundscape(mode)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                      : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {t.soundscapes[mode]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Free Focus Radio (SomaFM Native) + Jango Quick-Launchers */}
        <div className="pt-2.5 border-t border-slate-700/40 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-teal-300" />
              {t.freeRadioLabel}
            </span>
            <div className="flex items-center gap-2">
              {radioStation !== 'off' && (
                <>
                  <span
                    className={
                      radioStatus === 'error'
                        ? 'text-amber-300'
                        : 'text-teal-300/90'
                    }
                  >
                    {radioStatus === 'connecting'
                      ? t.radioConnecting
                      : radioStatus === 'error'
                        ? t.radioError
                        : t.radioPlaying}
                  </span>
                  <input
                    type="range"
                    aria-label={t.freeRadioLabel}
                    min={0.05}
                    max={0.9}
                    step={0.05}
                    value={radioVolume}
                    onChange={(e) =>
                      onChangeRadioVolume(parseFloat(e.target.value))
                    }
                    className="w-16 accent-teal-400 cursor-pointer"
                  />
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectRadioStation('off')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                radioStation === 'off'
                  ? 'bg-teal-400/20 text-teal-200 border border-teal-400/40'
                  : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {t.radioOff}
            </button>
            {FREE_RADIO_STATIONS.map((st) => {
              const active = radioStation === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  data-testid={`radio-${st.id}`}
                  title={`${st.provider} — ${st.genre}`}
                  onClick={() => onSelectRadioStation(st.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-400/20 text-teal-200 border border-teal-400/40'
                      : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {st.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>{t.jangoLabel}</span>
              {JANGO_QUICK_STATIONS.map((j) => (
                <a
                  key={j.id}
                  href={j.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-sky-300/80 hover:text-sky-200 hover:underline"
                >
                  {j.label}
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              ))}
            </div>

            <button
              type="button"
              data-testid="toggle-spotify-btn"
              onClick={() => setSpotifyOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                spotifyOpen
                  ? 'bg-emerald-400/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-slate-900/60 hover:bg-slate-800 border-slate-700/50 text-emerald-300/90'
              }`}
            >
              <Music2 className="w-3 h-3" />
              Spotify
            </button>
          </div>
        </div>

        {spotifyOpen && (
          <SpotifyEmbedPanel onClose={() => setSpotifyOpen(false)} />
        )}
      </div>
    </section>
  );
}
