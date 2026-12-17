import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  detectUpdaterPlatforms,
  generateUpdaterManifest,
  normalizeAndFlattenArtifacts,
  normalizeArtifactFilename,
} from '../generate-updater-manifest.mjs';

const createdTempDirs: string[] = [];

function makeTempDir(prefix = 'pomodoro-updater-test-'): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  createdTempDirs.push(dir);
  return dir;
}

function writeArtifact(rootDir: string, relativePath: string, content = 'binary-stub') {
  const fullPath = path.join(rootDir, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  return fullPath;
}

afterEach(() => {
  while (createdTempDirs.length > 0) {
    const dir = createdTempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('generate-updater-manifest', () => {
  describe('normalizeArtifactFilename', () => {
    it.each([
      ['Adaptive Pomodoro.app.tar.gz', 'Adaptive.Pomodoro.app.tar.gz'],
      ['Adaptive Pomodoro.app.tar.gz.sig', 'Adaptive.Pomodoro.app.tar.gz.sig'],
      ['Adaptive Pomodoro_1.2.0_x64-setup.exe', 'Adaptive.Pomodoro_1.2.0_x64-setup.exe'],
      ['Adaptive   Pomodoro_1.2.0_amd64.AppImage.sig', 'Adaptive.Pomodoro_1.2.0_amd64.AppImage.sig'],
      ['nested/dir/Adaptive Pomodoro_1.2.0_universal.dmg', 'Adaptive.Pomodoro_1.2.0_universal.dmg'],
    ])('normalizes %s -> %s', (input, expected) => {
      expect(normalizeArtifactFilename(input)).toBe(expected);
    });
  });

  describe('detectUpdaterPlatforms', () => {
    it.each([
      ['Adaptive.Pomodoro.app.tar.gz.sig', ['darwin-aarch64', 'darwin-x86_64']],
      ['Adaptive.Pomodoro_universal.app.tar.gz.sig', ['darwin-aarch64', 'darwin-x86_64']],
      ['Adaptive.Pomodoro_aarch64.app.tar.gz.sig', ['darwin-aarch64']],
      ['Adaptive.Pomodoro_x64.app.tar.gz.sig', ['darwin-x86_64']],
      ['Adaptive.Pomodoro_1.2.0_x64-setup.exe.sig', ['windows-x86_64']],
      ['Adaptive.Pomodoro_1.2.0_x64_en-US.msi.sig', ['windows-x86_64']],
      ['Adaptive.Pomodoro_1.2.0_amd64.AppImage.sig', ['linux-x86_64']],
      ['Adaptive.Pomodoro_1.2.0_aarch64.AppImage.sig', ['linux-aarch64']],
      ['Adaptive.Pomodoro_1.2.0_universal.dmg', []],
    ])('maps %s -> %j', (sigName, expectedPlatforms) => {
      expect(detectUpdaterPlatforms(sigName)).toEqual(expectedPlatforms);
    });
  });

  describe('normalizeAndFlattenArtifacts', () => {
    it('flattens nested download-artifact folders and normalizes spaces to dots on disk', () => {
      const dir = makeTempDir();
      writeArtifact(dir, 'adaptive-pomodoro-macos/dmg/Adaptive Pomodoro_1.2.0_universal.dmg');
      writeArtifact(dir, 'adaptive-pomodoro-macos/macos/Adaptive Pomodoro.app.tar.gz');
      writeArtifact(dir, 'adaptive-pomodoro-windows/nsis/Adaptive Pomodoro_1.2.0_x64-setup.exe');
      writeArtifact(dir, 'adaptive-pomodoro-linux/deb/Adaptive Pomodoro_1.2.0_amd64.deb');

      const files = normalizeAndFlattenArtifacts(dir);

      expect(files).toEqual([
        'Adaptive.Pomodoro.app.tar.gz',
        'Adaptive.Pomodoro_1.2.0_amd64.deb',
        'Adaptive.Pomodoro_1.2.0_universal.dmg',
        'Adaptive.Pomodoro_1.2.0_x64-setup.exe',
      ]);
      expect(fs.existsSync(path.join(dir, 'adaptive-pomodoro-macos'))).toBe(false);
      expect(fs.existsSync(path.join(dir, 'adaptive-pomodoro-windows'))).toBe(false);
      expect(fs.existsSync(path.join(dir, 'adaptive-pomodoro-linux'))).toBe(false);
    });

    it('throws on colliding normalized filenames', () => {
      const dir = makeTempDir();
      writeArtifact(dir, 'a/Adaptive Pomodoro.dmg', 'one');
      writeArtifact(dir, 'b/Adaptive.Pomodoro.dmg', 'two');

      expect(() => normalizeAndFlattenArtifacts(dir)).toThrow(/collision/i);
    });
  });

  describe('generateUpdaterManifest', () => {
    it('skips latest.json on unsigned draft runs while still normalizing & flattening artifacts', () => {
      const dir = makeTempDir();
      writeArtifact(dir, 'macos/Adaptive Pomodoro_1.2.0_universal.dmg');
      writeArtifact(dir, 'windows/Adaptive Pomodoro_1.2.0_x64-setup.exe');
      writeArtifact(dir, 'linux/Adaptive Pomodoro_1.2.0_amd64.AppImage');

      const result = generateUpdaterManifest({
        artifactsDir: dir,
        tag: 'v1.2.0',
        repo: 'rooneypinto/Adaptive-Pomodoro',
      });

      expect(result.written).toBe(false);
      expect(result.manifestPath).toBeNull();
      expect(result.manifest).toBeNull();
      expect(result.files).toEqual([
        'Adaptive.Pomodoro_1.2.0_amd64.AppImage',
        'Adaptive.Pomodoro_1.2.0_universal.dmg',
        'Adaptive.Pomodoro_1.2.0_x64-setup.exe',
      ]);
      expect(fs.existsSync(path.join(dir, 'latest.json'))).toBe(false);
    });

    it('skips latest.json when skipManifest is set even if signed artifacts exist, but still normalizes', () => {
      const dir = makeTempDir();
      writeArtifact(dir, 'macos/Adaptive Pomodoro_1.3.2_universal.app.tar.gz');
      writeArtifact(dir, 'macos/Adaptive Pomodoro_1.3.2_universal.app.tar.gz.sig', 'sig-content');
      writeArtifact(dir, 'macos/Adaptive Pomodoro_1.3.2_universal.dmg');

      const result = generateUpdaterManifest({
        artifactsDir: dir,
        tag: 'v1.3.2-rc.1',
        repo: 'rooneypinto/Adaptive-Pomodoro',
        skipManifest: true,
      });

      // No manifest, even though a valid .sig + payload pair is present…
      expect(result.written).toBe(false);
      expect(result.skipped).toBe(true);
      expect(result.manifestPath).toBeNull();
      expect(fs.existsSync(path.join(dir, 'latest.json'))).toBe(false);
      // …but artifacts were still normalized (spaces -> dots) for the SHA256SUMS step.
      expect(result.files).toContain('Adaptive.Pomodoro_1.3.2_universal.dmg');
      expect(result.files).toContain('Adaptive.Pomodoro_1.3.2_universal.app.tar.gz.sig');
    });

    it('generates multi-platform latest.json with normalized GitHub Release URLs and .sig contents', () => {
      const dir = makeTempDir();
      const macSig = 'dW50cnVzdGVkIGNvbW1lbnQ6IG1hYyBzaWcK';
      const winNsisSig = 'dW50cnVzdGVkIGNvbW1lbnQ6IHdpbiBuc2lzIHNpZwo=';
      const winMsiSig = 'dW50cnVzdGVkIGNvbW1lbnQ6IHdpbiBtc2kgc2lnCg==';
      const linuxSig = 'dW50cnVzdGVkIGNvbW1lbnQ6IGxpbnV4IHNpZwo=';

      writeArtifact(dir, 'macos/Adaptive Pomodoro.app.tar.gz', 'mac-tarball');
      writeArtifact(dir, 'macos/Adaptive Pomodoro.app.tar.gz.sig', `${macSig}\n`);
      writeArtifact(dir, 'macos/Adaptive Pomodoro_1.2.0_universal.dmg', 'mac-dmg');

      writeArtifact(dir, 'windows/Adaptive Pomodoro_1.2.0_x64-setup.exe', 'win-exe');
      writeArtifact(dir, 'windows/Adaptive Pomodoro_1.2.0_x64-setup.exe.sig', `${winNsisSig}\n`);
      writeArtifact(dir, 'windows/Adaptive Pomodoro_1.2.0_x64_en-US.msi', 'win-msi');
      writeArtifact(dir, 'windows/Adaptive Pomodoro_1.2.0_x64_en-US.msi.sig', `${winMsiSig}\n`);

      writeArtifact(dir, 'linux/Adaptive Pomodoro_1.2.0_amd64.AppImage', 'linux-appimage');
      writeArtifact(dir, 'linux/Adaptive Pomodoro_1.2.0_amd64.AppImage.sig', `${linuxSig}\n`);

      // Orphan .sig without payload must be ignored
      writeArtifact(dir, 'orphan/Orphan.app.tar.gz.sig', 'orphan-sig');

      const result = generateUpdaterManifest({
        artifactsDir: dir,
        tag: 'v1.2.0',
        repo: 'rooneypinto/Adaptive-Pomodoro',
        pubDate: '2026-12-16T12:00:00.000Z',
        notes: 'Adaptive Pomodoro v1.2.0',
      });

      expect(result.written).toBe(true);
      expect(result.manifestPath).toBe(path.join(dir, 'latest.json'));
      expect(fs.existsSync(path.join(dir, 'latest.json'))).toBe(true);

      const diskManifest = JSON.parse(fs.readFileSync(path.join(dir, 'latest.json'), 'utf8'));
      expect(diskManifest).toEqual({
        version: '1.2.0',
        notes: 'Adaptive Pomodoro v1.2.0',
        pub_date: '2026-12-16T12:00:00.000Z',
        platforms: {
          'darwin-aarch64': {
            signature: macSig,
            url: 'https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.2.0/Adaptive.Pomodoro.app.tar.gz',
          },
          'darwin-x86_64': {
            signature: macSig,
            url: 'https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.2.0/Adaptive.Pomodoro.app.tar.gz',
          },
          'windows-x86_64': {
            signature: winNsisSig,
            url: 'https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.2.0/Adaptive.Pomodoro_1.2.0_x64-setup.exe',
          },
          'linux-x86_64': {
            signature: linuxSig,
            url: 'https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.2.0/Adaptive.Pomodoro_1.2.0_amd64.AppImage',
          },
        },
      });
    });
  });
});
