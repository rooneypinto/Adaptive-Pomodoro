export type PlatformOS = 'macos' | 'windows' | 'linux' | 'ios' | 'android' | 'unknown';

interface TauriInternals {
  invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
}

interface TauriWindow extends Window {
  __TAURI_INTERNALS__?: TauriInternals;
}

/**
 * Safely detects whether the app is running inside a Tauri v2 native desktop webview.
 */
export function isDesktopApp(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

async function invokeTauri<T>(
  cmd: string,
  args?: Record<string, unknown>,
): Promise<T | undefined> {
  if (!isDesktopApp()) return undefined;
  try {
    const internals = (window as TauriWindow).__TAURI_INTERNALS__;
    if (typeof internals?.invoke !== 'function') return undefined;
    return await internals.invoke<T>(cmd, args);
  } catch {
    return undefined;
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
