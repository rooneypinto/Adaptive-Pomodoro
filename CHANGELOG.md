# Changelog

All notable changes to **Adaptive Pomodoro** are documented in this file.

## [1.5.0] - 2026-12-29

### Added
- **Zero-Friction Automatic Energy Tracking (default):** Infers post-session energy (`drained` / `steady` / `energized`) and predicts the next focus cycle 100% locally from passive timer behavior (completion ratio, focus pauses, silent flow overtime, session chaining, and time-of-day patterns).
- **Discreet Auto-First UI:** Hides the 3 manual energy cards on the home screen by default behind a calm `Auto` rhythm pill; break screens show a collapsed `Auto` feeling pill with a 1-tap `Adjust` override, and Settings includes an **Automatic energy** toggle to restore manual cards anytime.
- **Simplified Chinese (`简体中文` / `zh`) localization:** Full UI and guided break mission translations with automatic browser language detection and full i18n parity test coverage.
- **RTHK Radio 4 (`香港第四台`) official external link** added alongside existing external focus radio links.

### Changed
- Bottom dock Audio tab label is now localized across all 7 languages (`Áudio`, `Audio`, `音频`).

## [1.4.1] - 2026-12-27

### Fixed
- Spotify keeps playing when you leave the Audio tab; starting a built-in sound closes it.

### Changed
- Sound sources are labelled "Offline" or "Needs internet".
- Inter and JetBrains Mono are now bundled with the app and page (no Google Fonts requests).


## [1.4.0] - 2026-12-26
### Added
- **My playlist:** import your own audio files. They stay on the device, play during focus, pause on breaks, soften near the end of a session and layer with the nature sounds.

### Fixed
- Web app: the offline cache no longer shows the overview page in place of the app.
- The "Overview" link now uses a relative path, so it works under GitHub Pages.
- Optional notification when focus or a break ends, and an option to keep the screen on during focus.
- Desktop app: links to radio and other sites now open in the system browser.
- "Heavy Rain" and "Rain & Thunder" are now one louder sound, with audible distant thunder.
- "Brown Noise" is now labelled "Soft Wind"; the forest recording is louder.
- Added a Spotify preset with Gregor Quendel, who records most of the Classicals.de catalogue.
- Volume sliders have a visible label and value.
- Nature sounds and imported music no longer play on top of each other.
- The app showed version 1.2.0; it now reads the version from `package.json`.

### Changed
- Settings screen: clearer names, a sound-cues switch, a language list, a one-line description of each layout and no duplicate install button.
- Pink noise merged into brown noise; the calm pad was replaced by ocean waves.
- The web app now shows a "new version" notice with a reload button.
- **Jango:** a single link to the official site.
- **Radio licensing review:** the built-in streams (SomaFM, Radio Paradise, France Musique and FluxFM) were removed. Those broadcasters, plus Classicals.de, are now reached through links that open their official sites in a new tab.
- **Attribution:** every official-site link group now shows a notice that streams and music belong to their broadcasters and that the app is not affiliated with them (six languages).
- **Removed the synthesised birdsong soundscape** (barely audible, low quality). Saved preferences that used it reset to "off". The recorded Forest soundscape remains.

## [1.3.2] — 2026-12-17
### Added
- **Native Android build pipeline (Capacitor):** `release.yml` now generates the Android project and builds a signed `.apk` + Google Play `.aab` on every tagged release (keystore-signed when secrets are configured, unsigned debug APK otherwise). Attached to the GitHub Release alongside desktop installers.
- **Native iOS build pipeline (Capacitor):** `release.yml` `ios` job regenerates and compiles the iOS project on each tag (unsigned validation build by default; archives a signed `.ipa` and uploads to App Store Connect / TestFlight when Apple signing secrets are configured).
- **`@capacitor/android` & `@capacitor/ios` platform packages** so `npm run mobile:add:*` commands work out of the box, plus a `mobile:build:android` convenience script.
- **Mobile publishing guide** ([`docs/MOBILE_PUBLISHING.md`](./docs/MOBILE_PUBLISHING.md)) covering Google Play and Apple App Store submission, required secrets, and release steps.
- **Forest (recorded) soundscape:** Public-domain field recordings (birds by the Shrine of the Báb + Common Wren accents, both CC0/PD from Wikimedia Commons) layered with random panning and looping — selectable in the Audio panel alongside the synthesised soundscapes.
- **Language cycle button:** Two-letter locale badge (PT · EN · FR · ES · DE · LB) in the top-right toolbar between Mood & Colors and Expand/Compact; cycles through all 6 languages on click with tooltip in the current locale.
- **i18n parity test** (`src/i18n/__tests__/translations.test.ts`) guarding key-set parity and untranslated blanks across all 6 locales.
### Changed
- **Focus activity "Admin/Meetings" renamed to "Other"** across all 6 locales (`Outro` / `Other` / `Autre` / `Otro` / `Sonstiges` / `Aneres`) — a broader catch-all for tasks that don't fit Code, Study, or Writing.
### Fixed
- **GitHub Pages asset paths on the project subpath:** OpenGraph/Twitter preview image now uses an absolute URL (fixes broken social cards), and the favicon, Apple touch icon, and PWA manifest icons use relative paths so they resolve correctly under `/Adaptive-Pomodoro/`.
- **Prerelease auto-updater hardening:** Tags containing a hyphen (e.g. `v1.3.2-rc.1`) are published as GitHub prereleases and skip `latest.json` generation, so RC builds never trigger the auto-update prompt for desktop users.
- **Android SDK setup:** Pinned `platform-tools` package in `android-actions/setup-android` to avoid a removed legacy `tools` package that caused build failures.
- **iOS CI job gated behind Apple signing secrets:** The iOS job now skips the archive/upload steps when `APPLE_CERTIFICATE` is absent, preventing spurious failures on forks and unsigned builds.

## [1.3.1] — 2026-12-16
### Added
- **1-Click Automatic In-App Updates (`tauri-plugin-updater`):** Signed updater public key embedded + calm dismissible **Update & Restart** alert banner on launch so future updates install in one click without re-downloading.
- **5 Mood & Color Atmosphere Themes:** Switch anytime between **Daylight** (light mode), **Soft Sky** (lighter default), **Forest**, **Sunset**, and **Midnight** via the top-bar Palette button or Settings.
- **Clear Activity & Energy Labels:** Added **Focus Activity** and **Current Energy Level** headers above the check-in selectors in all 6 languages.
- **Multilingual Overview Webpage & 4-Step How-to-Use Guide:** Deployed to GitHub Pages with uniform App Views cards and direct standalone desktop downloads.

## [1.3.0] — 2026-12-16
### Added
- **Standalone Native Desktop App (Tauri v2):** Full native desktop release for macOS (Universal Apple Silicon + Intel `.dmg`), Windows (`.exe` / `.msi`), and Linux (`.AppImage` / `.deb`) with live menu bar / system tray countdown, Always-on-Top pinning, and compact window toggle.
- **Global System-Wide Thought Parking Lot Shortcut:** Press `Cmd/Ctrl + Shift + P` from any app to jump straight into the Thought Parking Lot without breaking focus (configurable in Settings).
- **Native Frameless macOS Overlay Titlebar:** Seamless traffic-light integration and draggable top chrome.
- **In-App Auto-Updater & Supply-Chain Verification:** Built-in `tauri-plugin-updater` support, automated GitHub Actions multiplatform releases, `SHA256SUMS.txt`, and SLSA build provenance attestations (`gh attestation verify`).
- **OS-Aware Standalone Download Sheet:** Auto-detects macOS, Windows, or Linux to surface native desktop installers first, with PWA/mobile as a clean fallback.
### Improved
- **App Views Screenshot Gallery:** Cropped all 4 showcase screenshots tightly to the app frame with transparent rounded corners and zero screen background.

## [1.2.0] — 2026-12-16
### Added
- **Resizable Native App Frame:** Drag-to-resize right edge & bottom-right corner handles (double-click to reset) plus a 1-click top-bar size toggle (`Compact` · `Medium` · `Wide` · `Full`), persisted locally.
- **App Views Screenshot Gallery:** Captured live screenshots of 4 core views (`Home Dial`, `Peaceful Orbital HUD Focus`, `Active Guided Break`, and `Audio & Soundscapes`) and embedded them in `README.md` and `about.html` (with 6-language captions).

## [1.1.0] — 2026-12-16
### Changed
- **Native App Shell Redesign:** Replaced the webpage-style header, 3-card landing screen, and website footer with a compact, tactile glassmorphic App Frame (`460px` native desktop window / full-screen mobile app), a live Timer/Orbital Dial front-and-center from launch, and a **4-tab Bottom App Dock** (`Focus` · `Audio` · `Insights` · `Settings`).
- Added dedicated in-app `AudioPanel` and `SettingsPanel` tabs and embedded the Insights / Cognitive Heatmap view directly inside the app frame.

## [1.0.0] — 2026-12-16
### Added
- **Native Desktop App Project (Tauri v2):** Complete `src-tauri/` Rust project (`Cargo.toml`, `tauri.conf.json`, minimal capabilities, app icon) for building lightweight native macOS (`.dmg`/`.app`), Windows (`.msi`), and Linux (`.AppImage`/`.deb`) installers via `npm run desktop:build`.
- **Native Mobile & Tablet Project (Capacitor):** Added `capacitor.config.ts` and scripts (`mobile:add:ios`, `mobile:add:android`, `mobile:sync`, `mobile:ios`, `mobile:android`) for native iOS/iPadOS and Android builds.
- **Automated Multiplatform Release Workflow Template:** Added `docs/release.yml.template` for GitHub Actions matrix desktop builds.
- **In-App Info & Install Modal (`AppInfoModal`):** Clean native-feeling app sheet accessible from the top bar.

## [0.8.0] — 2026-12-16
### Added
- **12 Evidence-Based Ergonomic Micro-Break Exercises** across 4 categories, translated into all 6 languages (`EN`, `PT`, `FR`, `ES`, `DE`, `LB`):
  - **Hands & Wrists:** Wrist & Forearm Release, Prayer Palm Press, Finger Spread & Hand Shakeout.
  - **Arms & Neck:** Scapular Squeeze & Shoulder Rolls, Interlaced Overhead Reach, Neck & Shoulder Release.
  - **Stand & Move:** Stand Up & Full-Body Reset, Standing Calf Pumps & Short Walk, Stand Up & Hydrate.
  - **Eyes & Calm:** Guided Breathing (60s), 20-20-20 Eye Rule, Jaw, Brow & Face Softening.
- **Smart Non-Repeating Rotation & Category Filter Pills** on the Break screen, plus an interactive countdown guide timer for every stretch and a gentle ergonomic safety note.

## [0.7.0] — 2026-12-16
### Added
- **Standalone Product Explainer Webpage (`about.html`):** Clean Calm Tech landing page explaining why Adaptive Pomodoro is different from traditional timers and surveillance trackers, highlighting its 6 core daily benefits, privacy/ethics promise, and direct launch CTA (bundled via Vite multi-page build and linked from the app footer).

### Changed
- Standardized all repository documentation, metadata, PWA manifest, and animated hero banner to consistent English (`Adaptive Pomodoro — Flow & Energy Copilot`) while preserving full 6-language UI localization (`PT`, `EN`, `FR`, `ES`, `DE`, `LB`) with English as the default fallback.

## [0.6.0] — 2026-12-16
### Added
- **Living Ambient Mist Dynamic Background:** GPU-accelerated, slow-drifting low-saturation light clouds and soft horizon waves in relaxed, uplifting palettes (morning sky mist, coastal focus, eucalyptus flow, sunlit sand break) with `prefers-reduced-motion` compliance.
- **Animated SVG Hero Banner & Brand Emblem:** Added `public/assets/hero-banner.svg` with SMIL-animated drifting mist and orbiting Peaceful Jarvis core for both the GitHub `README.md` and website OpenGraph metadata, plus a live mini-orbital emblem in the app header.

## [0.5.0] — 2026-12-16
### Added
- **Dynamic Multi-Species Forest Birdsong:** Upgraded `birds` synthesis to 4 organic vocalization archetypes (FM songbird trill, two-tone forest whistle, melodic thrush phrase, distant dove) with stereo distance filtering and subtle canopy echo.
- **Official Spotify Focus Embed Player:** Compact dark Spotify embed with curated focus playlists (*Deep Focus*, *Lo-Fi Beats*, *Peaceful Piano*, *Ambient Chill*) and strictly validated custom `open.spotify.com` URL support (with unit tests).
- **Safety, Ethics & Governance Docs:** Added `docs/SAFETY_AND_ETHICS.md` (hearing safety, audio/music copyright ethics, privacy, cognitive wellbeing), `SECURITY.md`, and `CODE_OF_CONDUCT.md`.

### Removed
- Removed internal planning specification file (`SPEC_POMODORO_COPILOT.md`) for a clean, public-ready repository.

## [0.4.1] — 2026-12-16
### Added
- **Birdsong Soundscape (`birds`):** Offline Web Audio API synthesized stereo-panned morning forest birdsong over a soft breeze bed, translated across all 6 languages (`Pássaros`, `Birdsong`, `Oiseaux`, `Pájaros`, `Vogelgesang`, `Vullgesank`).
- **Expanded Verified Free Focus Radio:** Added **FluxFM Chillhop** (Lo-Fi/Beats), **France Musique Classique Easy** (Classical/Piano), and **Radio Paradise Mellow Mix** (Acoustic/Mellow) alongside **SomaFM Groove Salad** and **Drone Zone** with automatic mirror fallbacks.

### Fixed
- Removed forced `crossOrigin = 'anonymous'` on HTML5 Audio elements and moved radio playback start directly into user click handlers so live internet radio streams play reliably across browsers without CORS or autoplay blocks.

## [0.4.0] — 2026-12-16
### Added
- **3 Switchable Layout Modes** persisted locally and translated across all 6 languages:
  - **Calm:** Minimalist single-ring Calm Tech interface.
  - **Orbital HUD (Peaceful Jarvis):** Dynamic concentric holographic SVG core with counter-rotating telemetry rings, 60-tick precision dial, subtle grid backdrop, and peaceful cyan / bioluminescent teal / warm amber palettes (with `prefers-reduced-motion` support).
  - **Zen:** Ultra-minimal distraction-free typography-only focus mode.

## [0.3.0] — 2026-12-16
### Added
- **3 Reactive Rain Soundscapes** synthesized offline via Web Audio API: *Light Rain* (with delicate droplets), *Heavy Rain* (dual-layer downpour), and *Rain & Distant Thunder*.
- **Free Focus Radio Integration:** Native playback for commercial-free SomaFM focus streams (*Groove Salad*, *Drone Zone*, *Deep Space One*) plus 1-click **Jango** focus station launchers.
- **6-Language Internationalization (i18n):** Full UI support for Portuguese (`PT`), English (`EN`), French (`FR`), Spanish (`ES`), German (`DE`), and Luxembourgish (`LB`), with browser auto-detection and local persistence.
- **Multiplatform Installable PWA:** Crisp `192px`, `512px`, and SVG icons, Apple/Android mobile meta tags, and a 1-click **"Install app"** header button.
- **Repository Organization:** Professional `README.md`, `LICENSE` (MIT), `CONTRIBUTING.md`, `docs/MULTIPLATFORM_ROADMAP.md`, GitHub Actions CI, and issue templates.

## [0.2.0] — 2026-12-16
### Added
- **Self-Learning Local Copilot:** Burnout protection alerts and peak flow window detection without surveillance.
- **One-Line Intention & Thought Parking Lot (`Cmd/Ctrl + K`):** Capture stray thoughts during focus and review them during breaks.
- **Reactive Generative Soundscapes:** Brown noise, pink noise, and calm harmonic pad with 2-minute closing warmth shift.
- **Floating Mini-Timer:** Always-on-top Document Picture-in-Picture mini-player.
- **Daily Cognitive Battery & 4×4 Cognitive Heatmap** inside the Insights drawer.

## [0.1.0] — 2026-12-16
### Added
- Initial MVP with Energy Check-in, Micro-Pomodoro (`10m / 3m`), Silent Flow Overtime (`+00:01`), proportional `5:1` breaks, Active Guided Breaks (60s Breathing Guide, 20-20-20 Eye Rule), Web Audio cues, and local-first IndexedDB storage.
