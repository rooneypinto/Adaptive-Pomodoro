import type { Session, UserPreferences } from '../domain/types';

const DB_NAME = 'pomodoro_adaptativo_db';
const DB_VERSION = 1;
const SESSIONS_STORE = 'sessions';
const FALLBACK_SESSIONS_KEY = 'pomodoro_adaptativo_sessions_v1';
const PREFS_KEY = 'pomodoro_adaptativo_prefs_v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  lastContext: 'code',
  layoutMode: 'calm',
  soundEnabled: true,
  notifyEnabled: false,
  keepAwake: false,
  soundscape: 'off',
  soundscapeVolume: 0.35,
  musicEnabled: false,
  musicVolume: 0.5,
  customFocusMinutes: 25,
  useCustomForStandard: false,
  autoEnergyMode: true,
};

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(SESSIONS_STORE)) {
          const store = db.createObjectStore(SESSIONS_STORE, { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readFallbackSessions(): Session[] {
  try {
    const raw = localStorage.getItem(FALLBACK_SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as Session[]) : [];
  } catch {
    return [];
  }
}

function writeFallbackSessions(sessions: Session[]): void {
  try {
    localStorage.setItem(FALLBACK_SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function listSessions(): Promise<Session[]> {
  const db = await openDatabase();
  if (!db) {
    return readFallbackSessions().sort((a, b) =>
      b.timestamp.localeCompare(a.timestamp),
    );
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SESSIONS_STORE, 'readonly');
      const store = tx.objectStore(SESSIONS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as Session[]) ?? [];
        items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        resolve(items);
      };
      req.onerror = () => resolve(readFallbackSessions());
    } catch {
      resolve(readFallbackSessions());
    }
  });
}

export async function saveSession(session: Session): Promise<void> {
  const db = await openDatabase();
  if (!db) {
    const existing = readFallbackSessions().filter((s) => s.id !== session.id);
    writeFallbackSessions([session, ...existing]);
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SESSIONS_STORE, 'readwrite');
      tx.objectStore(SESSIONS_STORE).put(session);
      tx.oncomplete = () => resolve();
      tx.onerror = () => {
        const existing = readFallbackSessions().filter((s) => s.id !== session.id);
        writeFallbackSessions([session, ...existing]);
        resolve();
      };
    } catch {
      resolve();
    }
  });
}

export async function clearAllSessions(): Promise<void> {
  const db = await openDatabase();
  writeFallbackSessions([]);
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SESSIONS_STORE, 'readwrite');
      tx.objectStore(SESSIONS_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}


export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const merged = { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<UserPreferences>) };
    // The synthesised birdsong was removed; saved choices fall back to "off".
    if ((merged.soundscape as string) === 'birds') merged.soundscape = 'off';
    // Pink noise was merged into brown; the calm pad became ocean waves.
    const saved = merged.soundscape as string;
    if (saved === 'pink') merged.soundscape = 'brown';
    // Rain & Thunder became the single heavy rain.
    if (saved === 'rain_storm') merged.soundscape = 'rain_heavy';
    if (saved === 'drone') merged.soundscape = 'ocean';
    if (merged.soundscape !== 'off') merged.musicEnabled = false;
    return merged;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
