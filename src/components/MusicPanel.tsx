import { Music, Trash2 } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { musicPlayer } from '../services/musicPlayer';
import { SourceBadge } from './SourceBadge';

interface MusicPanelProps {
  enabled: boolean;
  volume: number;
  /** Short form for the focus screen: on/off, volume and import only. */
  compact?: boolean;
  onToggle: (enabled: boolean) => void;
  onChangeVolume: (volume: number) => void;
}

export function MusicPanel({ enabled, volume, compact, onToggle, onChangeVolume }: MusicPanelProps) {
  const { t } = useI18n();
  const { tracks, currentId, error } = useSyncExternalStore(musicPlayer.subscribe, musicPlayer.getSnapshot);

  return (
    <div data-testid="music-panel" className="w-full text-left rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-violet-200 cursor-pointer">
          <input
            type="checkbox"
            data-testid="music-toggle"
            checked={enabled}
            onChange={(e) => onToggle(e.target.checked)}
            className="accent-violet-400"
          />
          <Music className="w-4 h-4" />
          {t.musicTitle}
          <SourceBadge />
        </label>
        {enabled && (
          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400">
            {t.volumeLabel} {Math.round(volume * 100)}%
            <input
              type="range"
              aria-label={t.musicTitle}
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              className="w-20 accent-violet-400 cursor-pointer"
            />
          </span>
        )}
      </div>

      {!compact && <p className="text-[10px] text-slate-500 leading-snug">{t.musicHint}</p>}

      {!compact && tracks.length > 0 && (
        <ul className="max-h-40 overflow-y-auto space-y-1">
          {tracks.map((track) => (
            <li key={track.id} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => musicPlayer.select(track.id)}
                className={`flex-1 min-w-0 truncate text-left px-2 py-1 rounded-lg text-[11px] cursor-pointer ${
                  track.id === currentId ? 'bg-violet-400/20 text-violet-100' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {track.name}
              </button>
              <button
                type="button"
                aria-label={`${t.musicRemove}: ${track.name}`}
                onClick={() => void musicPlayer.remove(track.id)}
                className="p-1 text-slate-500 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {(!compact || tracks.length === 0) && (
      <label className="inline-block px-3 py-1.5 rounded-xl text-xs font-medium border border-violet-400/35 bg-violet-400/15 text-violet-100 cursor-pointer">
        {t.musicImport}
        <input
          type="file"
          accept="audio/*"
          multiple
          className="sr-only"
          data-testid="music-import"
          onChange={(e) => {
            void musicPlayer.add(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />
      </label>
      )}
      {error && <p className="text-[11px] text-amber-300">{t.musicError}</p>}
    </div>
  );
}
