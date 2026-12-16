import { AudioLines, ExternalLink, Music2, Radio } from 'lucide-react';
import { useState } from 'react';
import type { RadioStationId, SoundscapeMode } from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { SOUNDSCAPE_ORDER } from '../services/ambientAudio';
import {
  FREE_RADIO_STATIONS,
  JANGO_QUICK_STATIONS,
  type RadioPlaybackState,
} from '../services/radioPlayer';
import { SpotifyEmbedPanel } from './SpotifyEmbedPanel';

interface AudioPanelProps {
  soundscape: SoundscapeMode;
  soundscapeVolume: number;
  radioStation: RadioStationId;
  radioVolume: number;
  radioStatus: RadioPlaybackState;
  onSelectSoundscape: (mode: SoundscapeMode) => void;
  onChangeSoundscapeVolume: (vol: number) => void;
  onSelectRadioStation: (station: RadioStationId) => void;
  onChangeRadioVolume: (vol: number) => void;
}

export function AudioPanel({
  soundscape,
  soundscapeVolume,
  radioStation,
  radioVolume,
  radioStatus,
  onSelectSoundscape,
  onChangeSoundscapeVolume,
  onSelectRadioStation,
  onChangeRadioVolume,
}: AudioPanelProps) {
  const { t } = useI18n();
  const [spotifyOpen, setSpotifyOpen] = useState(false);

  return (
    <section className="w-full space-y-4 text-left py-1">
      {/* Offline Reactive Nature & Ambient Audio */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-200">
            <AudioLines className="w-4 h-4 text-sky-300" />
            {t.reactiveAudioLabel}
          </span>
          {soundscape !== 'off' && (
            <input
              type="range"
              aria-label={t.reactiveAudioLabel}
              min={0.05}
              max={0.85}
              step={0.05}
              value={soundscapeVolume}
              onChange={(e) =>
                onChangeSoundscapeVolume(parseFloat(e.target.value))
              }
              className="w-20 accent-sky-400 cursor-pointer"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {SOUNDSCAPE_ORDER.map((mode) => {
            const active = soundscape === mode;
            return (
              <button
                key={mode}
                type="button"
                data-testid={`soundscape-${mode}`}
                onClick={() => onSelectSoundscape(mode)}
                className={`px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer border ${
                  active
                    ? 'bg-sky-400/20 border-sky-400/45 text-sky-100'
                    : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.soundscapes[mode]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free Focus Radio */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-200">
            <Radio className="w-4 h-4 text-teal-300" />
            {t.freeRadioLabel}
          </span>
          <div className="flex items-center gap-2">
            {radioStation !== 'off' && (
              <>
                <span className="text-[10px] text-teal-300">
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

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onSelectRadioStation('off')}
            className={`px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer border ${
              radioStation === 'off'
                ? 'bg-teal-400/20 border-teal-400/45 text-teal-100'
                : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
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
                className={`px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer border ${
                  active
                    ? 'bg-teal-400/20 border-teal-400/45 text-teal-100'
                    : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="truncate">{st.name}</div>
                <div className="text-[10px] opacity-65 truncate">{st.provider}</div>
              </button>
            );
          })}
        </div>

        {/* Spotify & Jango Row */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
            {JANGO_QUICK_STATIONS.map((j) => (
              <a
                key={j.id}
                href={j.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-sky-300/85 hover:text-sky-200 hover:underline"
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
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/35 text-emerald-200 font-medium cursor-pointer"
          >
            <Music2 className="w-3 h-3" />
            Spotify
          </button>
        </div>

        {spotifyOpen && (
          <SpotifyEmbedPanel onClose={() => setSpotifyOpen(false)} />
        )}
      </div>
    </section>
  );
}
