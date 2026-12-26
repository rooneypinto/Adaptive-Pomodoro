# Working notes for Claude

The maintainer writes in Portuguese. Reply in Portuguese, short and plain.

## Before saying a change is live

1. Open the **published** version (not only a local build or a preview).
2. Confirm what a user actually sees there.
3. Say where the change has **not** arrived yet: web, installed desktop app, Android, iOS.

Merging to `main` updates only the web app. Desktop and Android need a release (tag `v*`).
Installed web apps may show a cached copy until reopened.

## Project decisions

- Public, open source, free and non-commercial.
- Radio stations are **links to their official sites**; do not embed or restream them.
- No music bundled with the app (weight and performance). Users import their own ("My playlist").
- One sound source at a time.
- Privacy first: no accounts, no tracking.

## Checks

`npx tsc -b`, `npx vitest run`, `npm run build`, and `cargo check` in `src-tauri`.
The webpage build uses `PAGES_BUILD=1` (see `vite.config.ts` and `pages.yml`); test the offline cache with it.

## Release

1. Bump the version in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and update `CHANGELOG.md`.
2. Publish a release with tag `vX.Y.Z` on `main` (`-rc.N` builds a test release that does not alert users).
3. When the files are attached, update the download links in `about.html`.

## Status on 2026-12-26

- Web app 1.4.0: published and checked in a browser.
- Release `v1.4.0`: not created yet. Latest release is `v1.3.2`; `about.html` still links to it.
- Not tested on real devices: desktop links and notifications, phone screen wake lock.
- Ideas, in order: self-host the webpage fonts, download links that follow the latest release,
  refresh the other three screenshots, optional SoundCloud player, visual update (sound waves, mascot).
