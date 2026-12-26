import { Music2, X } from 'lucide-react';
import { useState } from 'react';

export interface SpotifyPreset {
  id: string;
  label: string;
  type: 'playlist' | 'album' | 'track';
  spotifyId: string;
}

export const SPOTIFY_FOCUS_PRESETS: SpotifyPreset[] = [
  {
    id: 'deep-focus',
    label: 'Deep Focus',
    type: 'playlist',
    spotifyId: '37i9dQZF1DWZeKCadgRdKQ',
  },
  {
    id: 'lofi-beats',
    label: 'Lo-Fi Beats',
    type: 'playlist',
    spotifyId: '37i9dQZF1DWWQRwui0ExPn',
  },
  {
    id: 'peaceful-piano',
    label: 'Peaceful Piano',
    type: 'playlist',
    spotifyId: '37i9dQZF1DX4sWSpwq3LiO',
  },
  {
    id: 'ambient-chill',
    label: 'Ambient Chill',
    type: 'playlist',
    spotifyId: '37i9dQZF1DX3Ogo9pFvBkY',
  },
  {
    // Gregor Quendel records most of the Classicals.de catalogue.
    id: 'classicals-de',
    label: 'Classicals.de (G. Quendel)',
    type: 'playlist',
    spotifyId: '37i9dQZF1DZ06evNZXtQX3',
  },
];

const SPOTIFY_STORAGE_KEY = 'pomodoro_adaptativo_spotify_embed_v1';

/**
 * Strictly validates and converts a Spotify URL into an official Spotify Embed URL.
 * Rejects any non-Spotify domain for security.
 */
export function parseSpotifyEmbedUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    if (url.hostname !== 'open.spotify.com') return null;
    const match = url.pathname.match(
      /^\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(playlist|album|track)\/([a-zA-Z0-9]+)/,
    );
    if (!match) return null;
    const [, type, id] = match;
    return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
  } catch {
    return null;
  }
}

function defaultEmbedUrl(): string {
  try {
    const saved = localStorage.getItem(SPOTIFY_STORAGE_KEY);
    if (saved && saved.startsWith('https://open.spotify.com/embed/')) {
      return saved;
    }
  } catch {
    // ignore
  }
  const first = SPOTIFY_FOCUS_PRESETS[0];
  return `https://open.spotify.com/embed/${first.type}/${first.spotifyId}?utm_source=generator&theme=0`;
}

interface SpotifyEmbedPanelProps {
  onClose: () => void;
}

export function SpotifyEmbedPanel({ onClose }: SpotifyEmbedPanelProps) {
  const [embedUrl, setEmbedUrl] = useState<string>(() => defaultEmbedUrl());
  const [customUrl, setCustomUrl] = useState('');
  const [invalidUrl, setInvalidUrl] = useState(false);

  const selectEmbed = (url: string) => {
    setEmbedUrl(url);
    setInvalidUrl(false);
    try {
      localStorage.setItem(SPOTIFY_STORAGE_KEY, url);
    } catch {
      // ignore
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseSpotifyEmbedUrl(customUrl);
    if (!parsed) {
      setInvalidUrl(true);
      return;
    }
    selectEmbed(parsed);
    setCustomUrl('');
  };

  return (
    <div
      data-testid="spotify-embed-panel"
      className="pt-2.5 border-t border-slate-700/40 space-y-2.5"
    >
      <div className="flex items-center justify-between text-[11px] text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
          <Music2 className="w-3.5 h-3.5" />
          Spotify Focus Player
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Spotify"
          className="p-0.5 rounded text-slate-400 hover:text-slate-200 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Curated Focus Presets */}
      <div className="flex flex-wrap items-center gap-1">
        {SPOTIFY_FOCUS_PRESETS.map((preset) => {
          const url = `https://open.spotify.com/embed/${preset.type}/${preset.spotifyId}?utm_source=generator&theme=0`;
          const active = embedUrl === url;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectEmbed(url)}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/40'
                  : 'bg-slate-900/50 text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Custom Spotify Playlist / Track / Album URL */}
      <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
        <input
          type="url"
          value={customUrl}
          onChange={(e) => {
            setCustomUrl(e.target.value);
            setInvalidUrl(false);
          }}
          placeholder="https://open.spotify.com/playlist/..."
          className="flex-1 bg-slate-950/60 border border-slate-700/50 focus:border-emerald-400/50 rounded-lg px-2.5 py-1 text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/35 text-emerald-200 cursor-pointer"
        >
          Load
        </button>
      </form>
      {invalidUrl && (
        <p className="text-[10px] text-amber-300">
          Use a valid open.spotify.com playlist, album, or track URL.
        </p>
      )}

      {/* Official Spotify Compact Dark Embed */}
      <iframe
        title="Spotify Focus Player"
        src={embedUrl}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        className="rounded-xl bg-slate-950/50"
      />
    </div>
  );
}
