/**
 * "My music": plays audio files the user imported. Files are stored only in this
 * browser (IndexedDB) and are never uploaded.
 */
export interface Track {
  id: string;
  name: string;
  blob: Blob;
}

export interface MusicSnapshot {
  tracks: Track[];
  currentId: string | null;
  error: boolean;
}

const DB_NAME = 'adaptive-pomodoro-music';
const STORE = 'tracks';

function withStore<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: 'id' });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(STORE, mode);
      const request = run(tx.objectStore(STORE));
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      tx.onerror = tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

export function isAudioFile(file: { type: string; name: string }): boolean {
  return file.type.startsWith('audio/') || /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(file.name);
}

export function nextIndex(current: number, length: number): number {
  return length === 0 ? -1 : (current + 1) % length;
}

class MusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private url: string | null = null;
  private wanted = false;
  private volume = 0.5;
  private loaded = false;
  private snapshot: MusicSnapshot = { tracks: [], currentId: null, error: false };
  private listeners = new Set<() => void>();

  subscribe = (cb: () => void): (() => void) => {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  };

  getSnapshot = (): MusicSnapshot => this.snapshot;

  private set(patch: Partial<MusicSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const cb of this.listeners) cb();
  }

  async load(): Promise<void> {
    if (this.loaded || typeof indexedDB === 'undefined') return;
    this.loaded = true;
    try {
      this.set({ tracks: await withStore<Track[]>('readonly', (s) => s.getAll()) });
      if (this.wanted) this.play(this.volume);
    } catch {
      this.set({ error: true });
    }
  }

  async add(files: File[]): Promise<void> {
    const added = files.filter(isAudioFile).map((file, i) => ({
      // Time prefix keeps import order when the store is read back by key.
      id: `${Date.now()}-${String(i).padStart(4, '0')}`,
      name: file.name.replace(/\.[^.]+$/, ''),
      blob: file as Blob,
    }));
    try {
      for (const track of added) await withStore('readwrite', (s) => s.put(track));
      this.set({ tracks: [...this.snapshot.tracks, ...added], error: added.length === 0 });
    } catch {
      this.set({ error: true });
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await withStore('readwrite', (s) => s.delete(id));
    } catch {
      this.set({ error: true });
      return;
    }
    const wasCurrent = this.snapshot.currentId === id;
    if (wasCurrent) this.unload();
    this.set({
      tracks: this.snapshot.tracks.filter((t) => t.id !== id),
      currentId: wasCurrent ? null : this.snapshot.currentId,
    });
    if (wasCurrent && this.wanted) this.play(this.volume);
  }

  private unload(): void {
    this.audio?.pause();
    this.audio?.removeAttribute('src');
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
  }

  private start(track: Track): void {
    // One element is reused so mobile browsers keep the playback permission.
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.addEventListener('ended', () => this.next());
    }
    this.unload();
    this.url = URL.createObjectURL(track.blob);
    this.audio.src = this.url;
    this.set({ currentId: track.id, error: false });
    this.resume();
  }

  private resume(): void {
    if (!this.audio) return;
    this.audio.volume = this.volume;
    void this.audio.play().catch((err: unknown) => {
      // AbortError only means a pause or a track change arrived first.
      if ((err as Error)?.name !== 'AbortError') this.set({ error: true });
    });
  }

  /** Starts, or resumes where the last pause left off. */
  play(volume: number): void {
    this.wanted = true;
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.url && this.audio) {
      this.audio.volume = this.volume;
      if (this.audio.paused) this.resume();
    } else if (this.snapshot.tracks.length > 0) {
      this.start(this.snapshot.tracks[0]);
    }
  }

  select(id: string): void {
    const track = this.snapshot.tracks.find((t) => t.id === id);
    if (!track) return;
    this.start(track);
    // Choosing a track outside focus only queues it.
    if (!this.wanted) this.audio?.pause();
  }

  next(): void {
    const { tracks, currentId } = this.snapshot;
    const i = nextIndex(tracks.findIndex((t) => t.id === currentId), tracks.length);
    if (i >= 0 && this.wanted) this.start(tracks[i]);
  }

  pause(): void {
    this.wanted = false;
    this.audio?.pause();
  }
}

export const musicPlayer = new MusicPlayer();
