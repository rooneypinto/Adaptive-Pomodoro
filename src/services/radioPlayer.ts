import type { RadioStationId } from '../domain/types';

export interface RadioStation {
  id: Exclude<RadioStationId, 'off'>;
  name: string;
  provider: string;
  genre: string;
  streamUrl: string;
}

export interface ExternalMusicLink {
  id: string;
  label: string;
  url: string;
}

/**
 * Commercial-free, listener-supported SomaFM HTTPS streams that play natively in HTML5 Audio.
 */
export const FREE_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'somafm_groovesalad',
    name: 'Groove Salad',
    provider: 'SomaFM',
    genre: 'Ambient / Chill',
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
  },
  {
    id: 'somafm_dronezone',
    name: 'Drone Zone',
    provider: 'SomaFM',
    genre: 'Atmospheric Deep Focus',
    streamUrl: 'https://ice2.somafm.com/dronezone-128-mp3',
  },
  {
    id: 'somafm_deepspace',
    name: 'Deep Space One',
    provider: 'SomaFM',
    genre: 'Deep Ambient',
    streamUrl: 'https://ice2.somafm.com/deepspaceone-128-mp3',
  },
];

/**
 * Quick-launch free Jango focus stations (opens in a companion tab since Jango has no embed API).
 */
export const JANGO_QUICK_STATIONS: ExternalMusicLink[] = [
  {
    id: 'jango-focus',
    label: 'Jango Focus',
    url: 'https://www.jango.com/stations/focus',
  },
  {
    id: 'jango-ambient',
    label: 'Jango Ambient',
    url: 'https://www.jango.com/stations/ambient',
  },
  {
    id: 'jango-classical',
    label: 'Jango Classical',
    url: 'https://www.jango.com/stations/classical',
  },
];

export type RadioPlaybackState = 'idle' | 'connecting' | 'playing' | 'error';

class RadioPlayerService {
  private audio: HTMLAudioElement | null = null;
  private currentStation: RadioStationId = 'off';
  private listeners = new Set<(state: RadioPlaybackState) => void>();
  private state: RadioPlaybackState = 'idle';

  private emit(next: RadioPlaybackState): void {
    this.state = next;
    for (const cb of this.listeners) cb(next);
  }

  subscribe(cb: (state: RadioPlaybackState) => void): () => void {
    this.listeners.add(cb);
    cb(this.state);
    return () => {
      this.listeners.delete(cb);
    };
  }

  play(stationId: RadioStationId, volume: number): void {
    if (typeof window === 'undefined') return;

    if (stationId === 'off') {
      this.stop();
      return;
    }

    const station = FREE_RADIO_STATIONS.find((s) => s.id === stationId);
    if (!station) {
      this.stop();
      return;
    }

    if (this.audio && this.currentStation === stationId) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
      if (this.audio.paused) {
        this.emit('connecting');
        void this.audio
          .play()
          .then(() => this.emit('playing'))
          .catch(() => this.emit('error'));
      }
      return;
    }

    this.stop();

    const audio = new Audio(station.streamUrl);
    audio.crossOrigin = 'anonymous';
    audio.volume = Math.max(0, Math.min(1, volume));

    audio.addEventListener('playing', () => this.emit('playing'));
    audio.addEventListener('waiting', () => this.emit('connecting'));
    audio.addEventListener('error', () => this.emit('error'));

    this.audio = audio;
    this.currentStation = stationId;
    this.emit('connecting');

    void audio.play().catch(() => {
      this.emit('error');
    });
  }

  setVolume(volume: number): void {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  stop(): void {
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.src = '';
      } catch {
        // ignore
      }
      this.audio = null;
    }
    this.currentStation = 'off';
    this.emit('idle');
  }
}

export const radioPlayer = new RadioPlayerService();
