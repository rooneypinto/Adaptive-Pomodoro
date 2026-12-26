import pkg from '../../package.json';
export type PlatformOS = 'macos' | 'windows' | 'linux' | 'ios' | 'android' | 'unknown';

export const APP_VERSION: string = pkg.version;
export const DEFAULT_PARKING_LOT_SHORTCUT = 'CommandOrControl+Shift+P';
export const PARKING_LOT_SHORTCUT_PRESETS = [
  'CommandOrControl+Shift+P',
  'CommandOrControl+Shift+K',
  'CommandOrControl+Alt+P',
] as const;

export interface DesktopInfo {
  version: string;
  os: string;
  arch: string;
}

export interface GlobalShortcutStatus {
  shortcut: string;
  enabled: boolean;
  registered: boolean;
  error?: string | null;
}

export type AppUpdateStatus =
  | 'available'
  | 'up-to-date'
  | 'unconfigured'
  | 'unavailable'
  | 'error';

export interface AppUpdateInfo {
  status: AppUpdateStatus;
  currentVersion: string;
  latestVersion?: string | null;
  notes?: string | null;
  date?: string | null;
  error?: string | null;
}

export interface UpdaterProgress {
  downloaded: number;
  total: number | null;
}

interface TauriInternals {
  invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  transformCallback?: (callback: (response: unknown) => void, once?: boolean) => number;
  unregisterCallback?: (id: number) => void;
}

interface TauriEventGlobal {
  listen?: <T = unknown>(
    event: string,
    handler: (event: { event: string; id: number; payload: T }) => void,
  ) => Promise<() => void>;
}

interface TauriGlobal {
  event?: TauriEventGlobal;
}

interface TauriWindow extends Window {
  __TAURI_INTERNALS__?: TauriInternals;
  __TAURI__?: TauriGlobal;
}

function getTauriWindow(): TauriWindow | undefined {
  if (typeof window === 'undefined') return undefined;
  return window as TauriWindow;
}

function toErrorMessage(err: unknown): string {
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return 'Unknown desktop error';
}

/**
 * Safely detects whether the app is running inside a Tauri v2 native desktop webview.
 */
export function isDesktopApp(): boolean {
  if (typeof window === 'undefined') return false;
  const internals = getTauriWindow()?.__TAURI_INTERNALS__;
  return typeof internals === 'object' && internals !== null;
}

async function invokeTauri<T>(
  cmd: string,
  args?: Record<string, unknown>,
): Promise<T | undefined> {
  if (!isDesktopApp()) return undefined;
  try {
    const internals = getTauriWindow()?.__TAURI_INTERNALS__;
    if (typeof internals?.invoke !== 'function') return undefined;
    return await internals.invoke<T>(cmd, args);
  } catch {
    return undefined;
  }
}

async function listenTauriEvent<T>(
  eventName: string,
  callback: (payload: T) => void,
): Promise<() => void> {
  if (!isDesktopApp()) return () => {};

  const win = getTauriWindow();
  const globalListen = win?.__TAURI__?.event?.listen;
  if (typeof globalListen === 'function') {
    try {
      const unlisten = await globalListen<T>(eventName, (event) => {
        callback(event.payload);
      });
      return typeof unlisten === 'function' ? unlisten : () => {};
    } catch {
      // Fall through to __TAURI_INTERNALS__ fallback
    }
  }

  const internals = win?.__TAURI_INTERNALS__;
  if (
    typeof internals?.transformCallback !== 'function' ||
    typeof internals?.invoke !== 'function'
  ) {
    return () => {};
  }

  try {
    const handlerId = internals.transformCallback((rawEvent) => {
      const evt = rawEvent as { payload?: T } | undefined;
      callback((evt ? evt.payload : undefined) as T);
    });

    const eventId = await internals.invoke<number>('plugin:event|listen', {
      event: eventName,
      target: { kind: 'Any' },
      handler: handlerId,
    });

    let unlistened = false;
    return () => {
      if (unlistened) return;
      unlistened = true;
      try {
        void Promise.resolve(
          internals.invoke?.('plugin:event|unlisten', {
            event: eventName,
            eventId,
          }),
        ).catch(() => {});
      } catch {
        // ignore synchronous unlisten failure on teardown
      }
      try {
        internals.unregisterCallback?.(handlerId);
      } catch {
        // ignore callback cleanup failure
      }
    };
  } catch {
    return () => {};
  }
}

/**
 * Updates the native OS menu bar / system tray countdown label and hover tooltip.
 */
export async function updateTrayStatus(
  label: string,
  tooltip: string,
): Promise<void> {
  await invokeTauri<void>('update_tray_status', { label, tooltip });
}

/**
 * Toggles the native desktop window's Always-on-Top state.
 * Returns the resulting always-on-top state (falls back to false in web browsers).
 */
export async function setDesktopAlwaysOnTop(enabled: boolean): Promise<boolean> {
  const result = await invokeTauri<boolean>('set_always_on_top', { enabled });
  return typeof result === 'boolean' ? result : false;
}

/**
 * Toggles the native desktop window between standard and compact mini-timer dimensions.
 */
export async function setDesktopCompactWindow(compact: boolean): Promise<void> {
  await invokeTauri<void>('set_compact_window', { compact });
}

/**
 * Fetches native desktop build metadata (version, OS, architecture).
 */
export async function getDesktopInfo(): Promise<DesktopInfo | undefined> {
  return await invokeTauri<DesktopInfo>('get_desktop_info');
}

/**
 * Queries current global Thought Parking Lot shortcut status from the desktop backend.
 */
export async function getGlobalShortcutStatus(): Promise<GlobalShortcutStatus | undefined> {
  return await invokeTauri<GlobalShortcutStatus>('get_global_shortcut_status');
}

/**
 * Enables or disables the global Thought Parking Lot shortcut.
 */
export async function setGlobalShortcutEnabled(
  enabled: boolean,
): Promise<GlobalShortcutStatus | undefined> {
  return await invokeTauri<GlobalShortcutStatus>('set_global_shortcut_enabled', { enabled });
}

/**
 * Changes the registered global Thought Parking Lot shortcut accelerator.
 */
export async function setGlobalShortcut(
  shortcut: string,
): Promise<GlobalShortcutStatus | undefined> {
  return await invokeTauri<GlobalShortcutStatus>('set_global_shortcut', { shortcut });
}

/**
 * Atomically syncs shortcut accelerator and enabled state on desktop startup.
 */
export async function syncGlobalShortcut(
  shortcut: string,
  enabled: boolean,
): Promise<GlobalShortcutStatus | undefined> {
  return await invokeTauri<GlobalShortcutStatus>('sync_global_shortcut', {
    shortcut,
    enabled,
  });
}

/**
 * Formats a Tauri accelerator string (e.g. CommandOrControl+Shift+P) for display.
 */
export function formatShortcutForDisplay(shortcut: string, os?: PlatformOS): string {
  const trimmed = shortcut.trim();
  if (!trimmed) return '';

  const targetOs = os ?? detectPlatformOS();
  const parts = trimmed
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);

  if (targetOs === 'macos') {
    return parts
      .map((part) => {
        const lower = part.toLowerCase();
        if (
          lower === 'commandorcontrol' ||
          lower === 'cmdorctrl' ||
          lower === 'command' ||
          lower === 'cmd' ||
          lower === 'super' ||
          lower === 'meta'
        ) {
          return '⌘';
        }
        if (lower === 'shift') return '⇧';
        if (lower === 'alt' || lower === 'option') return '⌥';
        if (lower === 'control' || lower === 'ctrl') return '⌃';
        return part.length === 1 ? part.toUpperCase() : part;
      })
      .join('');
  }

  return parts
    .map((part) => {
      const lower = part.toLowerCase();
      if (lower === 'commandorcontrol' || lower === 'cmdorctrl') return 'Ctrl';
      if (lower === 'command' || lower === 'cmd' || lower === 'super' || lower === 'meta') {
        return 'Super';
      }
      if (lower === 'control' || lower === 'ctrl') return 'Ctrl';
      if (lower === 'shift') return 'Shift';
      if (lower === 'alt' || lower === 'option') return 'Alt';
      return part.length === 1 ? part.toUpperCase() : part;
    })
    .join('+');
}

/**
 * Subscribes to backend `parking-lot:open` events triggered by the global shortcut.
 */
export async function onParkingLotOpenRequested(
  callback: () => void,
): Promise<() => void> {
  return await listenTauriEvent<unknown>('parking-lot:open', () => {
    callback();
  });
}

/**
 * Subscribes to backend `updater:progress` download progress events.
 */
export async function onUpdaterProgress(
  callback: (progress: UpdaterProgress) => void,
): Promise<() => void> {
  return await listenTauriEvent<UpdaterProgress>('updater:progress', (payload) => {
    if (payload && typeof payload.downloaded === 'number') {
      callback({
        downloaded: payload.downloaded,
        total: typeof payload.total === 'number' ? payload.total : null,
      });
    }
  });
}

/**
 * Checks whether a newer signed desktop release is available.
 */
export async function checkForAppUpdate(): Promise<AppUpdateInfo> {
  if (!isDesktopApp()) {
    return { status: 'unavailable', currentVersion: APP_VERSION };
  }

  const internals = getTauriWindow()?.__TAURI_INTERNALS__;
  if (typeof internals?.invoke !== 'function') {
    return { status: 'unavailable', currentVersion: APP_VERSION };
  }

  try {
    const info = await internals.invoke<AppUpdateInfo>('check_for_app_update');
    if (!info || typeof info.status !== 'string') {
      return { status: 'unavailable', currentVersion: APP_VERSION };
    }
    return info;
  } catch (err) {
    return {
      status: 'error',
      currentVersion: APP_VERSION,
      error: toErrorMessage(err),
    };
  }
}

/**
 * Downloads and installs the pending desktop update (triggering restart when ready).
 */
export async function installAppUpdate(): Promise<{ ok: boolean; error?: string }> {
  if (!isDesktopApp()) {
    return { ok: false, error: 'Desktop app required' };
  }

  const internals = getTauriWindow()?.__TAURI_INTERNALS__;
  if (typeof internals?.invoke !== 'function') {
    return { ok: false, error: 'Desktop bridge unavailable' };
  }

  try {
    await internals.invoke<void>('install_app_update');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

/**
 * Detects the current OS platform for standalone installer & fallback guidance.
 */
export function detectPlatformOS(): PlatformOS {
  if (typeof navigator === 'undefined') return 'unknown';

  const ua = (navigator.userAgent || '').toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();
  const maxTouchPoints =
    typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;

  if (/iphone|ipad|ipod/.test(ua) || (platform === 'macintel' && maxTouchPoints > 1)) {
    return 'ios';
  }
  if (/android/.test(ua)) {
    return 'android';
  }
  if (/macintosh|mac os x/.test(ua) || platform.includes('mac')) {
    return 'macos';
  }
  if (/windows|win32|win64|wow64/.test(ua) || platform.includes('win')) {
    return 'windows';
  }
  if (/linux|x11/.test(ua) || platform.includes('linux')) {
    return 'linux';
  }

  return 'unknown';
}
