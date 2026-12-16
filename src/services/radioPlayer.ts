import type { RadioStationId } from '../domain/types';

export interface RadioStation {
  id: Exclude<RadioStationId, 'off'>;
  name: string;
  provider: string;
  genre: string;
  streamUrls: string[];
}

export interface ExternalMusicLink {
  id: string;
  label: string;
  url: string;
}

/**
 * Verified commercial-free HTTPS focus radio streams with fallback mirrors.
 * Played via native HTML5 Audio (no forced crossOrigin so non-CORS Icecast streams work).
 */
export const FREE_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'fluxfm_chillhop',
    name: 'Chillhop',
    provider: 'FluxFM',
    genre: 'Lo-Fi / Beats',
    streamUrls: [
      'https://streams.fluxfm.de/Chillhop/mp3-128/streams.fluxfm.de/',
    ],
  },
  {
    id: 'france_classique',
    name: 'Classique Easy',
    provider: 'France Musique',
    genre: 'Classical / Piano',
    streamUrls: [
      'https://icecast.radiofrance.fr/francemusiqueeasyclassique-midfi.mp3',
    ],
  },
  {
    id: 'somafm_groovesalad',
    name: 'Groove Salad',
    provider: 'SomaFM',
    genre: 'Ambient / Chill',
    streamUrls: [
      'https://ice1.somafm.com/groovesalad-128-mp3',
      'https://ice2.somafm.com/groovesalad-128-mp3',
      'https://ice4.somafm.com/groovesalad-128-mp3',
    ],
  },
  {
    id: 'somafm_dronezone',
    name: 'Drone Zone',
    provider: 'SomaFM',
    genre: 'Deep Ambient',
    streamUrls: [
      'https://ice1.somafm.com/dronezone-128-mp3',
      'https://ice2.somafm.com/dronezone-128-mp3',
      'https://ice4.somafm.com/dronezone-128-mp3',
    ],
  },
  {
    id: 'radioparadise_mellow',
    name: 'Mellow Mix',
    provider: 'Radio Paradise',
    genre: 'Acoustic / Mellow',
    streamUrls: [
      'https://stream.radioparadise.com/mellow-128',
      'https://stream.radioparadise.com/mellow-192',
    ],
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
  private playNonce = 0;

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

  private tryStreamUrl(
    station: RadioStation,
    urlIndex: number,
    volume: number,
    nonce: number,
  ): void {
    if (nonce !== this.playNonce) return;
    const url = station.streamUrls[urlIndex];
    if (!url) {
      this.emit('error');
      return;
    }

    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.src = url;

    audio.addEventListener('playing', () => {
      if (nonce === this.playNonce) this.emit('playing');
    });
    audio.addEventListener('waiting', () => {
      if (nonce === this.playNonce) this.emit('connecting');
    });
    audio.addEventListener('error', () => {
      if (nonce !== this.playNonce) return;
      if (urlIndex + 1 < station.streamUrls.length) {
        this.tryStreamUrl(station, urlIndex + 1, volume, nonce);
      } else {
        this.emit('error');
      }
    });

    this.audio = audio;
    this.currentStation = station.id;
    this.emit('connecting');

    void audio.play().catch(() => {
      if (nonce !== this.playNonce) return;
      if (urlIndex + 1 < station.streamUrls.length) {
        this.tryStreamUrl(station, urlIndex + 1, volume, nonce);
      } else {
        this.emit('error');
      }
    });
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
    this.playNonce += 1;
    this.tryStreamUrl(station, 0, volume, this.playNonce);
  }

  setVolume(volume: number): void {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  stop(): void {
    this.playNonce += 1;
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.removeAttribute('src');
        this.audio.load();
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
