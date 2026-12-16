import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  formatShortcutForDisplay,
  isDesktopApp,
  onParkingLotOpenRequested,
} from '../desktopBridge';
// @ts-expect-error untyped ESM release script
import { generateUpdaterManifest } from '../../../scripts/generate-updater-manifest.mjs';

const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
const tempDirs: string[] = [];

function setGlobalWindow(value: unknown) {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value,
  });
}

afterEach(() => {
  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
  } else {
    delete (globalThis as Record<string, unknown>).window;
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  vi.restoreAllMocks();
});

describe('Phase 2 empirical boundary & regression probes', () => {
  it('treats nullish window.__TAURI_INTERNALS__ (undefined / null) as non-desktop', () => {
    setGlobalWindow({ __TAURI_INTERNALS__: undefined });
    expect(isDesktopApp()).toBe(false);

    setGlobalWindow({ __TAURI_INTERNALS__: null });
    expect(isDesktopApp()).toBe(false);
  });

  it('attaches a rejection handler during fallback unlisten so rejected plugin:event|unlisten never leaks unhandledRejection', async () => {
    const rejections: unknown[] = [];
    const onUnhandled = (reason: unknown) => {
      rejections.push(reason);
    };
    process.on('unhandledRejection', onUnhandled);

    const rejectedUnlisten = Promise.reject(new Error('webview closing during unlisten'));
    // Prevent Node/Vitest from flagging the test fixture itself if inspected before teardown
    let handlerAttachedByBridge = false;
    const origThen = rejectedUnlisten.then.bind(rejectedUnlisten);
    vi.spyOn(rejectedUnlisten, 'then').mockImplementation((onFulfilled, onRejected) => {
      if (typeof onRejected === 'function') {
        handlerAttachedByBridge = true;
      }
      return origThen(onFulfilled, onRejected);
    });

    try {
      const invoke = vi.fn((cmd: string) => {
        if (cmd === 'plugin:event|listen') return Promise.resolve(42);
        if (cmd === 'plugin:event|unlisten') return rejectedUnlisten;
        return Promise.resolve(undefined);
      });

      setGlobalWindow({
        __TAURI_INTERNALS__: {
          transformCallback: () => 1,
          unregisterCallback: vi.fn(),
          invoke,
        },
      });

      const unlisten = await onParkingLotOpenRequested(vi.fn());
      expect(() => unlisten()).not.toThrow();
      expect(handlerAttachedByBridge).toBe(true);

      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(rejections).toEqual([]);
    } finally {
      // Ensure cleanup never leaves an unhandled rejection even if assertion fails
      rejectedUnlisten.catch(() => {});
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('handles explicit Plus token in formatShortcutForDisplay across platforms', () => {
    expect(formatShortcutForDisplay('CommandOrControl+Plus', 'macos')).toBe('⌘Plus');
    expect(formatShortcutForDisplay('CommandOrControl+Plus', 'windows')).toBe('Ctrl+Plus');
  });

  it('skips whitespace-only .sig files cleanly when generating updater manifest', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phase2-manifest-probe-'));
    tempDirs.push(dir);

    fs.writeFileSync(path.join(dir, 'Adaptive Pomodoro.app.tar.gz'), 'tarball', 'utf8');
    fs.writeFileSync(path.join(dir, 'Adaptive Pomodoro.app.tar.gz.sig'), '   \n\t  ', 'utf8');

    const result = generateUpdaterManifest({
      artifactsDir: dir,
      tag: 'v1.2.0',
      repo: 'rooneypinto/Adaptive-Pomodoro',
    }) as { written: boolean };

    expect(result.written).toBe(false);
    expect(fs.existsSync(path.join(dir, 'latest.json'))).toBe(false);
  });
});
