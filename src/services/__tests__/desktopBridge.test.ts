import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  APP_VERSION,
  checkForAppUpdate,
  detectPlatformOS,
  formatShortcutForDisplay,
  getDesktopInfo,
  getGlobalShortcutStatus,
  installAppUpdate,
  isDesktopApp,
  onParkingLotOpenRequested,
  onUpdaterProgress,
  setDesktopAlwaysOnTop,
  setDesktopCompactWindow,
  setGlobalShortcut,
  setGlobalShortcutEnabled,
  syncGlobalShortcut,
  updateTrayStatus,
} from '../desktopBridge';

const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalNavigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

function setGlobalWindow(value: unknown) {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value,
  });
}

function setGlobalNavigator(value: unknown) {
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    writable: true,
    value,
  });
}

function restoreGlobals() {
  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
  } else {
    delete (globalThis as Record<string, unknown>).window;
  }

  if (originalNavigatorDescriptor) {
    Object.defineProperty(globalThis, 'navigator', originalNavigatorDescriptor);
  } else {
    delete (globalThis as Record<string, unknown>).navigator;
  }
}

describe('desktopBridge', () => {
  beforeEach(() => {
    restoreGlobals();
  });

  afterEach(() => {
    restoreGlobals();
    vi.restoreAllMocks();
  });

  describe('non-desktop (!isDesktopApp()) fallback behavior', () => {
    it('detects non-desktop when window is undefined or lacks __TAURI_INTERNALS__', () => {
      setGlobalWindow(undefined);
      expect(isDesktopApp()).toBe(false);

      setGlobalWindow({});
      expect(isDesktopApp()).toBe(false);
    });

    it('returns unavailable/failure fallbacks for updater methods outside desktop', async () => {
      setGlobalWindow({});
      await expect(checkForAppUpdate()).resolves.toEqual({
        status: 'unavailable',
        currentVersion: APP_VERSION,
      });
      const installRes = await installAppUpdate();
      expect(installRes.ok).toBe(false);
      expect(installRes.error).toBeTruthy();
    });

    it('returns working no-op unlisten functions for event subscriptions outside desktop', async () => {
      setGlobalWindow({});
      const unlistenParking = await onParkingLotOpenRequested(vi.fn());
      const unlistenProgress = await onUpdaterProgress(vi.fn());

      expect(typeof unlistenParking).toBe('function');
      expect(typeof unlistenProgress).toBe('function');
      expect(() => unlistenParking()).not.toThrow();
      expect(() => unlistenProgress()).not.toThrow();
    });

    it('resolves desktop info, global shortcut, tray, and window helpers cleanly outside desktop', async () => {
      setGlobalWindow({});
      await expect(getDesktopInfo()).resolves.toBeUndefined();
      await expect(getGlobalShortcutStatus()).resolves.toBeUndefined();
      await expect(setGlobalShortcutEnabled(false)).resolves.toBeUndefined();
      await expect(setGlobalShortcut('CommandOrControl+Shift+K')).resolves.toBeUndefined();
      await expect(syncGlobalShortcut('CommandOrControl+Alt+P', true)).resolves.toBeUndefined();
      await expect(updateTrayStatus('25:00', 'Focusing')).resolves.toBeUndefined();
      await expect(setDesktopAlwaysOnTop(true)).resolves.toBe(false);
      await expect(setDesktopCompactWindow(true)).resolves.toBeUndefined();
    });
  });

  describe('desktop IPC commands via __TAURI_INTERNALS__', () => {
    it('invokes expected Tauri command names and argument payloads', async () => {
      const invoke = vi.fn(async (cmd: string, args?: Record<string, unknown>) => {
        switch (cmd) {
          case 'get_desktop_info':
            return { version: APP_VERSION, os: 'macos', arch: 'aarch64' };
          case 'get_global_shortcut_status':
            return { shortcut: 'CommandOrControl+Shift+P', enabled: true, registered: true, error: null };
          case 'set_global_shortcut_enabled':
            return { shortcut: 'CommandOrControl+Shift+P', enabled: args?.enabled, registered: args?.enabled, error: null };
          case 'set_global_shortcut':
            return { shortcut: args?.shortcut, enabled: true, registered: true, error: null };
          case 'sync_global_shortcut':
            return { shortcut: args?.shortcut, enabled: args?.enabled, registered: args?.enabled, error: null };
          case 'set_always_on_top':
            return args?.enabled;
          case 'check_for_app_update':
            return {
              status: 'available',
              currentVersion: APP_VERSION,
              latestVersion: '1.3.0',
              notes: 'Release notes',
              date: '2026-12-16T00:00:00Z',
            };
          case 'install_app_update':
            return undefined;
          default:
            return undefined;
        }
      });

      setGlobalWindow({ __TAURI_INTERNALS__: { invoke } });
      expect(isDesktopApp()).toBe(true);

      await expect(getDesktopInfo()).resolves.toEqual({
        version: APP_VERSION,
        os: 'macos',
        arch: 'aarch64',
      });
      await expect(getGlobalShortcutStatus()).resolves.toMatchObject({
        shortcut: 'CommandOrControl+Shift+P',
        enabled: true,
        registered: true,
      });
      await expect(setGlobalShortcutEnabled(false)).resolves.toMatchObject({
        enabled: false,
        registered: false,
      });
      await expect(setGlobalShortcut('CommandOrControl+Shift+K')).resolves.toMatchObject({
        shortcut: 'CommandOrControl+Shift+K',
      });
      await expect(syncGlobalShortcut('CommandOrControl+Alt+P', false)).resolves.toMatchObject({
        shortcut: 'CommandOrControl+Alt+P',
        enabled: false,
      });
      await updateTrayStatus('10:00', 'Adaptive Pomodoro — Focus');
      await expect(setDesktopAlwaysOnTop(true)).resolves.toBe(true);
      await setDesktopCompactWindow(true);
      await expect(checkForAppUpdate()).resolves.toMatchObject({
        status: 'available',
        latestVersion: '1.3.0',
      });
      await expect(installAppUpdate()).resolves.toEqual({ ok: true });

      expect(invoke).toHaveBeenCalledWith('get_desktop_info', undefined);
      expect(invoke).toHaveBeenCalledWith('get_global_shortcut_status', undefined);
      expect(invoke).toHaveBeenCalledWith('set_global_shortcut_enabled', { enabled: false });
      expect(invoke).toHaveBeenCalledWith('set_global_shortcut', { shortcut: 'CommandOrControl+Shift+K' });
      expect(invoke).toHaveBeenCalledWith('sync_global_shortcut', {
        shortcut: 'CommandOrControl+Alt+P',
        enabled: false,
      });
      expect(invoke).toHaveBeenCalledWith('update_tray_status', {
        label: '10:00',
        tooltip: 'Adaptive Pomodoro — Focus',
      });
      expect(invoke).toHaveBeenCalledWith('set_always_on_top', { enabled: true });
      expect(invoke).toHaveBeenCalledWith('set_compact_window', { compact: true });
      expect(invoke).toHaveBeenCalledWith('check_for_app_update');
      expect(invoke).toHaveBeenCalledWith('install_app_update');
    });

    it('surfaces updater check and install errors cleanly (supporting Windows NSIS teardown detection vs real errors)', async () => {
      const invoke = vi
        .fn()
        .mockRejectedValueOnce(new Error('Network timeout'))
        .mockRejectedValueOnce('IPC channel closed during NSIS install')
        .mockRejectedValueOnce({ message: 'Signature verification failed' })
        .mockRejectedValueOnce(42);

      setGlobalWindow({ __TAURI_INTERNALS__: { invoke } });

      await expect(checkForAppUpdate()).resolves.toEqual({
        status: 'error',
        currentVersion: APP_VERSION,
        error: 'Network timeout',
      });

      await expect(installAppUpdate()).resolves.toEqual({
        ok: false,
        error: 'IPC channel closed during NSIS install',
      });

      await expect(installAppUpdate()).resolves.toEqual({
        ok: false,
        error: 'Signature verification failed',
      });

      await expect(installAppUpdate()).resolves.toEqual({
        ok: false,
        error: 'Unknown desktop error',
      });
    });

    it('returns unavailable/error when desktop bridge lacks invoke function', async () => {
      setGlobalWindow({ __TAURI_INTERNALS__: {} });
      await expect(checkForAppUpdate()).resolves.toEqual({
        status: 'unavailable',
        currentVersion: APP_VERSION,
      });
      await expect(installAppUpdate()).resolves.toEqual({
        ok: false,
        error: 'Desktop bridge unavailable',
      });
    });
  });

  describe('desktop event listeners (primary __TAURI__ and fallback __TAURI_INTERNALS__)', () => {
    it('uses window.__TAURI__.event.listen on primary path for parking-lot:open and updater:progress', async () => {
      const registered = new Map<string, (evt: { event: string; id: number; payload: unknown }) => void>();
      const unlistenSpies = new Map<string, ReturnType<typeof vi.fn>>();

      const listen = vi.fn(
        async (event: string, handler: (evt: { event: string; id: number; payload: unknown }) => void) => {
          registered.set(event, handler);
          const unlisten = vi.fn();
          unlistenSpies.set(event, unlisten);
          return unlisten;
        },
      );

      setGlobalWindow({
        __TAURI_INTERNALS__: { invoke: vi.fn() },
        __TAURI__: { event: { listen } },
      });

      const onParking = vi.fn();
      const onProgress = vi.fn();

      const unlistenParking = await onParkingLotOpenRequested(onParking);
      const unlistenProgress = await onUpdaterProgress(onProgress);

      expect(listen).toHaveBeenCalledWith('parking-lot:open', expect.any(Function));
      expect(listen).toHaveBeenCalledWith('updater:progress', expect.any(Function));

      registered.get('parking-lot:open')?.({ event: 'parking-lot:open', id: 1, payload: null });
      expect(onParking).toHaveBeenCalledTimes(1);

      registered.get('updater:progress')?.({
        event: 'updater:progress',
        id: 2,
        payload: { downloaded: 512, total: 1024 },
      });
      // Malformed payload is ignored safely
      registered.get('updater:progress')?.({
        event: 'updater:progress',
        id: 3,
        payload: { total: 1024 },
      });
      expect(onProgress).toHaveBeenCalledTimes(1);
      expect(onProgress).toHaveBeenCalledWith({ downloaded: 512, total: 1024 });

      unlistenParking();
      unlistenProgress();
      expect(unlistenSpies.get('parking-lot:open')).toHaveBeenCalledTimes(1);
      expect(unlistenSpies.get('updater:progress')).toHaveBeenCalledTimes(1);
    });

    it('falls back to __TAURI_INTERNALS__ transformCallback + plugin:event|listen/unlisten', async () => {
      let nextHandlerId = 10;
      const callbacks = new Map<number, (response: unknown) => void>();

      const transformCallback = vi.fn((cb: (response: unknown) => void) => {
        const id = nextHandlerId++;
        callbacks.set(id, cb);
        return id;
      });
      const unregisterCallback = vi.fn((id: number) => {
        callbacks.delete(id);
      });
      const invoke = vi.fn(async (cmd: string, args?: Record<string, unknown>) => {
        if (cmd === 'plugin:event|listen') {
          return args?.event === 'parking-lot:open' ? 77 : 88;
        }
        return undefined;
      });

      // Primary path throws -> should transparently fall back to __TAURI_INTERNALS__
      const failingGlobalListen = vi.fn().mockRejectedValue(new Error('global event api unavailable'));

      setGlobalWindow({
        __TAURI__: { event: { listen: failingGlobalListen } },
        __TAURI_INTERNALS__: {
          transformCallback,
          unregisterCallback,
          invoke,
        },
      });

      const onParking = vi.fn();
      const onProgress = vi.fn();

      const unlistenParking = await onParkingLotOpenRequested(onParking);
      const unlistenProgress = await onUpdaterProgress(onProgress);

      expect(invoke).toHaveBeenCalledWith('plugin:event|listen', {
        event: 'parking-lot:open',
        target: { kind: 'Any' },
        handler: 10,
      });
      expect(invoke).toHaveBeenCalledWith('plugin:event|listen', {
        event: 'updater:progress',
        target: { kind: 'Any' },
        handler: 11,
      });

      callbacks.get(10)?.({ payload: null });
      expect(onParking).toHaveBeenCalledTimes(1);

      callbacks.get(11)?.({ payload: { downloaded: 2048, total: null } });
      expect(onProgress).toHaveBeenCalledWith({ downloaded: 2048, total: null });

      // Unlisten is idempotent and cleans up both backend listener and callback registry
      unlistenParking();
      unlistenParking();
      unlistenProgress();

      expect(invoke).toHaveBeenCalledWith('plugin:event|unlisten', {
        event: 'parking-lot:open',
        eventId: 77,
      });
      expect(invoke).toHaveBeenCalledWith('plugin:event|unlisten', {
        event: 'updater:progress',
        eventId: 88,
      });
      expect(invoke).toHaveBeenCalledTimes(4);
      expect(unregisterCallback).toHaveBeenCalledWith(10);
      expect(unregisterCallback).toHaveBeenCalledWith(11);
      expect(unregisterCallback).toHaveBeenCalledTimes(2);
    });
  });

  describe('formatShortcutForDisplay & detectPlatformOS', () => {
    it.each([
      ['CommandOrControl+Shift+P', 'macos', '⌘⇧P'],
      ['CommandOrControl+Alt+P', 'macos', '⌘⌥P'],
      ['CommandOrControl+Shift+K', 'macos', '⌘⇧K'],
      ['Control+Option+P', 'macos', '⌃⌥P'],
      ['CommandOrControl+Shift+P', 'windows', 'Ctrl+Shift+P'],
      ['CommandOrControl+Alt+P', 'windows', 'Ctrl+Alt+P'],
      ['CommandOrControl+Shift+P', 'linux', 'Ctrl+Shift+P'],
      ['Super+Shift+P', 'linux', 'Super+Shift+P'],
      ['   ', 'macos', ''],
    ] as const)('formats %s for %s as %s', (shortcut, os, expected) => {
      expect(formatShortcutForDisplay(shortcut, os)).toBe(expected);
    });

    it('auto-detects navigator platform when os argument is omitted', () => {
      setGlobalNavigator({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)', platform: 'MacIntel', maxTouchPoints: 0 });
      expect(detectPlatformOS()).toBe('macos');
      expect(formatShortcutForDisplay('CommandOrControl+Shift+P')).toBe('⌘⇧P');

      setGlobalNavigator({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', maxTouchPoints: 0 });
      expect(detectPlatformOS()).toBe('windows');
      expect(formatShortcutForDisplay('CommandOrControl+Shift+P')).toBe('Ctrl+Shift+P');
    });
  });
});
