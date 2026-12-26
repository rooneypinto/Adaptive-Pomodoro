import { AudioLines, ExternalLink, Music2, Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SoundscapeMode } from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { SOUNDSCAPE_ORDER } from '../services/ambientAudio';
import { EXTERNAL_RADIO_LINKS } from '../services/radioLinks';
import { MusicPanel } from './MusicPanel';
import { SourceBadge } from './SourceBadge';
import { SpotifyEmbedPanel } from './SpotifyEmbedPanel';

interface AudioPanelProps {
  soundscape: SoundscapeMode;
  soundscapeVolume: number;
  onSelectSoundscape: (mode: SoundscapeMode) => void;
  onChangeSoundscapeVolume: (vol: number) => void;
  musicEnabled: boolean;
  musicVolume: number;
  onToggleMusic: (enabled: boolean) => void;
  onChangeMusicVolume: (vol: number) => void;
}

export function AudioPanel({
  soundscape,
  soundscapeVolume,
  onSelectSoundscape,
  onChangeSoundscapeVolume,
  musicEnabled,
  musicVolume,
  onToggleMusic,
  onChangeMusicVolume,
}: AudioPanelProps) {
  const { t } = useI18n();
  const [spotifyOpen, setSpotifyOpen] = useState(false);

  // One audio source at a time: starting a built-in sound closes Spotify.
  useEffect(() => {
    if (soundscape !== 'off' || musicEnabled) setSpotifyOpen(false);
  }, [soundscape, musicEnabled]);

  const toggleSpotify = () => {
    if (!spotifyOpen) {
      onSelectSoundscape('off');
      onToggleMusic(false);
    }
    setSpotifyOpen(!spotifyOpen);
  };

  return (
    <section className="w-full space-y-4 text-left py-1">
      {/* Offline Reactive Nature & Ambient Audio */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-200">
            <AudioLines className="w-4 h-4 text-sky-300" />
            {t.reactiveAudioLabel}
            <SourceBadge />
          </span>
          {soundscape !== 'off' && (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400">
              {t.volumeLabel} {Math.round(soundscapeVolume * 100)}%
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
            </span>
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

      <MusicPanel
        enabled={musicEnabled}
        volume={musicVolume}
        onToggle={onToggleMusic}
        onChangeVolume={onChangeMusicVolume}
      />

      {/* Free Focus Radio */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-200">
            <Radio className="w-4 h-4 text-teal-300" />
            {t.freeRadioLabel}
            <SourceBadge online />
          </span>
        </div>

        <p className="text-[10px] text-slate-500 leading-snug">{t.radioAttribution}</p>
        {/* Official-site links + Spotify row */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
            {EXTERNAL_RADIO_LINKS.map((j) => (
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
            onClick={toggleSpotify}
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
