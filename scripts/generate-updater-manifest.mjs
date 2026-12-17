import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_GITHUB_REPO = 'rooneypinto/Adaptive-Pomodoro';

/**
 * Replaces whitespace sequences in release asset filenames with '.' so that
 * SHA256SUMS.txt, SLSA attestations, GitHub Release URLs, and latest.json match.
 */
export function normalizeArtifactFilename(filename) {
  return path.basename(filename).replace(/\s+/g, '.');
}

/**
 * Maps a Tauri v2 updater `.sig` filename to its target platform key(s) in latest.json.
 */
export function detectUpdaterPlatforms(sigFilename) {
  const lower = sigFilename.toLowerCase();
  if (!lower.endsWith('.sig')) {
    return [];
  }

  if (lower.endsWith('.app.tar.gz.sig')) {
    if (lower.includes('universal')) {
      return ['darwin-aarch64', 'darwin-x86_64'];
    }
    if (lower.includes('aarch64') || lower.includes('arm64')) {
      return ['darwin-aarch64'];
    }
    if (lower.includes('x86_64') || lower.includes('x64')) {
      return ['darwin-x86_64'];
    }
    return ['darwin-aarch64', 'darwin-x86_64'];
  }

  if (lower.endsWith('.exe.sig') || lower.endsWith('.msi.sig')) {
    if (lower.includes('arm64') || lower.includes('aarch64')) {
      return ['windows-arm64'];
    }
    if (/(^|[._-])x86([._-]|$)/.test(lower) && !lower.includes('x64') && !lower.includes('x86_64')) {
      return ['windows-i686'];
    }
    return ['windows-x86_64'];
  }

  if (lower.endsWith('.appimage.sig')) {
    if (lower.includes('aarch64') || lower.includes('arm64')) {
      return ['linux-aarch64'];
    }
    return ['linux-x86_64'];
  }

  return [];
}

function collectFilesRecursively(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursively(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function removeEmptySubdirs(dir, isRoot = true) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      removeEmptySubdirs(path.join(dir, entry.name), false);
    }
  }
  if (!isRoot && fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir);
  }
}

/**
 * Flattens nested bundle subdirectories (e.g. from actions/download-artifact)
 * into `artifactsDir` and normalizes spaces to `.` in every filename on disk.
 */
export function normalizeAndFlattenArtifacts(artifactsDir) {
  if (!fs.existsSync(artifactsDir)) {
    throw new Error(`Artifacts directory does not exist: ${artifactsDir}`);
  }

  const allFiles = collectFilesRecursively(artifactsDir);
  for (const filePath of allFiles) {
    const baseName = path.basename(filePath);
    const normalizedName = normalizeArtifactFilename(baseName);
    const targetPath = path.join(artifactsDir, normalizedName);

    if (filePath !== targetPath) {
      if (fs.existsSync(targetPath)) {
        throw new Error(`Filename collision while normalizing artifacts: ${targetPath}`);
      }
      fs.renameSync(filePath, targetPath);
    }
  }

  removeEmptySubdirs(artifactsDir, true);

  return fs
    .readdirSync(artifactsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
}

function resolveDefaultVersion() {
  try {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    if (typeof pkg.version === 'string' && pkg.version.trim()) {
      return pkg.version.trim();
    }
  } catch {
    // Ignore when invoked outside repo root
  }
  return '1.2.0';
}

/**
 * Normalizes artifact filenames in `artifactsDir` and writes `latest.json`
 * when at least one valid updater `.sig` file (paired with its payload) is present.
 */
export function generateUpdaterManifest(options = {}) {
  const artifactsDir = path.resolve(options.artifactsDir || 'release-artifacts');
  const rawTag = (options.tag || process.env.GITHUB_REF_NAME || '').trim();
  const rawVersion = (options.version || rawTag.replace(/^v/i, '') || resolveDefaultVersion()).trim();
  const version = rawVersion.replace(/^v/i, '');
  const tag = rawTag || `v${version}`;
  const repo = (options.repo || process.env.GITHUB_REPOSITORY || DEFAULT_GITHUB_REPO).trim();
  const pubDate = options.pubDate || new Date().toISOString();
  const notes = options.notes ?? `Adaptive Pomodoro v${version}`;

  const files = normalizeAndFlattenArtifacts(artifactsDir);

  // Prerelease (RC) builds normalize their artifacts but must NOT emit a
  // servable latest.json — otherwise a test build could feed the desktop
  // auto-updater if its release were ever mis-flagged as non-prerelease.
  const skipManifest =
    options.skipManifest ?? (process.env.SKIP_UPDATER_MANIFEST ? true : false);
  if (skipManifest) {
    return { written: false, skipped: true, manifestPath: null, manifest: null, files };
  }

  const fileSet = new Set(files);

  // Process .exe.sig before .msi.sig so NSIS takes precedence over MSI if both exist.
  const sigFiles = files
    .filter((name) => name.endsWith('.sig'))
    .sort((a, b) => {
      const aMsi = a.toLowerCase().endsWith('.msi.sig') ? 1 : 0;
      const bMsi = b.toLowerCase().endsWith('.msi.sig') ? 1 : 0;
      return aMsi - bMsi || a.localeCompare(b);
    });

  const platforms = {};

  for (const sigFile of sigFiles) {
    const payloadFile = sigFile.slice(0, -4);
    if (!fileSet.has(payloadFile)) {
      continue;
    }

    const signature = fs.readFileSync(path.join(artifactsDir, sigFile), 'utf8').trim();
    if (!signature) {
      continue;
    }

    const targetPlatforms = detectUpdaterPlatforms(sigFile);
    if (targetPlatforms.length === 0) {
      continue;
    }

    const url = `https://github.com/${repo}/releases/download/${tag}/${payloadFile}`;
    for (const platformKey of targetPlatforms) {
      if (!platforms[platformKey]) {
        platforms[platformKey] = { signature, url };
      }
    }
  }

  if (Object.keys(platforms).length === 0) {
    return {
      written: false,
      manifestPath: null,
      manifest: null,
      files,
    };
  }

  const manifest = {
    version,
    notes,
    pub_date: pubDate,
    platforms,
  };

  const manifestPath = path.join(artifactsDir, 'latest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  return {
    written: true,
    manifestPath,
    manifest,
    files,
  };
}

function isMainModule() {
  if (!process.argv[1]) {
    return false;
  }
  return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
}

if (isMainModule()) {
  const artifactsDir = process.argv[2] || 'release-artifacts';
  const result = generateUpdaterManifest({ artifactsDir });
  console.log(`Normalized ${result.files.length} artifact file(s) in ${artifactsDir}.`);
  if (result.written) {
    console.log(
      `Generated ${result.manifestPath} for platforms: ${Object.keys(result.manifest.platforms).join(', ')}`
    );
  } else if (result.skipped) {
    console.log('Prerelease tag — normalized artifacts only, skipped generating latest.json.');
  } else {
    console.log('No updater .sig files found — skipped generating latest.json.');
  }
}
