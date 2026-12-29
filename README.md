<p align="center">
  <img src="./public/assets/hero-banner.svg" alt="Adaptive Pomodoro — Calm Focus & Energy Companion" width="100%" />
</p>

# Adaptive Pomodoro — Calm Focus & Energy Companion

> **A free, open-source, privacy-first, multiplatform Adaptive Pomodoro Companion** that replaces rigid timers and jarring alarms with energy-aware cycles, silent flow overtime, dynamic offline nature soundscapes, focus radio links & Spotify embeds, and active restorative breaks.

[![CI](https://github.com/rooneypinto/Adaptive-Pomodoro/actions/workflows/ci.yml/badge.svg)](https://github.com/rooneypinto/Adaptive-Pomodoro/actions/workflows/ci.yml)
[![Release v1.5.0](https://img.shields.io/badge/Release-v1.5.0-10b981.svg)](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest)
[![Desktop App](https://img.shields.io/badge/Desktop_App-macOS_%7C_Win_%7C_Linux-5eead4.svg)](#quick-install-macos-linux--windows)
[![Languages: 7](https://img.shields.io/badge/Languages-PT%20%7C%20EN%20%7C%20FR%20%7C%20ES%20%7C%20DE%20%7C%20LB%20%7C%20ZH-a78bfa.svg)](#multilingual-support)
[![Local-First](https://img.shields.io/badge/Privacy-100%25%20Local--First-34d399.svg)](./docs/SAFETY_AND_ETHICS.md)
[![Stars](https://img.shields.io/github/stars/rooneypinto/Adaptive-Pomodoro?style=social)](https://github.com/rooneypinto/Adaptive-Pomodoro/stargazers)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8.svg)](./LICENSE)


**Website & Live Web App:** https://rooneypinto.github.io/Adaptive-Pomodoro/ · **Source:** [about.html](https://github.com/rooneypinto/Adaptive-Pomodoro/blob/main/about.html)

---

## App Views

| Home Dial & Automatic Energy | Peaceful Orbital HUD (Focus) |
| :---: | :---: |
| ![Home Dial](./public/assets/screenshots/view-home-dial.png) | ![Orbital HUD Focus](./public/assets/screenshots/view-orbital-focus.png) |

| Active Guided Break (12 Exercises) | Nature Audio, Radio Links & Spotify |
| :---: | :---: |
| ![Active Guided Break](./public/assets/screenshots/view-guided-break.png) | ![Audio Panel](./public/assets/screenshots/view-audio-panel.png) |

---

## Quick Install (macOS, Linux & Windows)

Download the standalone native desktop app (~9 MB on macOS, ~4 MB on Windows, built with **Tauri v2**, zero browser chrome):

| Platform | Direct Download (v1.5.0) | Size |
| :--- | :--- | :---: |
| **macOS** *(Apple Silicon & Intel)* | [**Download Universal `.dmg`**](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro_1.5.0_universal.dmg) | ~9.1 MB |
| **Windows** *(64-bit)* | [**Download `.exe` Installer**](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro_1.5.0_x64-setup.exe) · [`.msi`](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro_1.5.0_x64_en-US.msi) | ~3.9 MB |
| **Linux** *(x86\_64)* | [**Download `.deb`**](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro_1.5.0_amd64.deb) · [`.rpm`](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro-1.5.0-1.x86_64.rpm) · [`.AppImage`](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro_1.5.0_amd64.AppImage) | ~5.2 MB (`.deb`/`.rpm`) · ~80 MB (`.AppImage`) |
| **Android** *(sideload)* | [**Download `.apk`**](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/download/v1.5.0/Adaptive.Pomodoro_1.5.0_android.apk) | ~5.8 MB |
| **Verification** | [**`SHA256SUMS.txt`**](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest/download/SHA256SUMS.txt) · [All Releases](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest) | — |

* **macOS:** Open the `.dmg` and drag **Adaptive Pomodoro** into **Applications**. On first launch (unsigned open-source build), allow it via **System Settings → Privacy & Security → Open Anyway**, or run:
  ```bash
  xattr -dr com.apple.quarantine "/Applications/Adaptive Pomodoro.app"
  ```
* **Windows / Linux:** Run the downloaded `.exe`, `.msi`, `.deb`, `.rpm`, or `.AppImage` directly.
* **Web & Mobile (iOS / Android):** Open the [Live Web App](https://rooneypinto.github.io/Adaptive-Pomodoro/app.html) and tap **Share → Add to Home Screen** (iOS) or **Install app** (Android).

---

## 📱 Mobile

The **Android** app is available as an `.apk`; store listings and a native **iOS / iPadOS** app are planned. Both are built from this same privacy-first codebase with **Capacitor**.

| Platform | How to get it | Status |
| :--- | :--- | :---: |
| **Any phone / tablet** *(available today)* | [Open the Web App](https://rooneypinto.github.io/Adaptive-Pomodoro/app.html) → **Add to Home Screen** (iOS/iPadOS) or **Install app** (Android) | ✅ Live |
| **Android** *(sideload)* | Download the `.apk` attached to each [GitHub Release](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest) and open it (allow "install unknown apps") | ✅ Available |
| **Android** *(Google Play)* | Play Store listing | ⏳ Planned |
| **iOS / iPadOS** *(App Store)* | App Store listing — TestFlight beta first | ⏳ Planned |

> Same guarantee as every other build: **100% local-first, zero telemetry, zero ads.** See [docs/MOBILE_PUBLISHING.md](./docs/MOBILE_PUBLISHING.md) for how the mobile builds are produced and published.

---

## Highlights

* **Zero-Friction Automatic Energy Tracking (Default):** No mandatory check-in forms. Hit **Start** in 1 click—the app infers your energy passively from timer behavior (completion ratio, pauses, silent flow overtime, session chaining, and time-of-day patterns) and adapts your next block automatically. You can still tap **Adjust** on any break or switch back to manual 3-card check-ins in **Settings**.
* **Silent Overtime (Flow Protection):** At `00:00`, there is no harsh alarm—only a soft harmonic cue as the timer counts up (`+00:01`, `+00:02`...) to protect deep flow. Ending focus scales your break proportionally (`5:1` ratio).
* **3 Switchable Layouts:**
  * **Calm:** Classic minimalist single-ring Calm Tech interface.
  * **Orbital HUD:** Peaceful Jarvis-inspired dynamic holographic core with counter-rotating telemetry rings in serene cyan, bioluminescent teal, and warm amber tones (`prefers-reduced-motion` compliant).
  * **Zen:** Distraction-free typography-only focus view.
* **Dynamic Offline Nature & Ambient Audio (Web Audio API):**
  * **Forest (recorded)** field recordings, **Light Rain**, **Heavy Rain** (with distant thunder), **Soft Wind**, and **Ocean Waves**—all reacting subtly during the last 2 minutes and Flow Overtime.
  * Plus an optional **Forest (recorded)** layer built from **public-domain field recordings** (see [CREDITS.md](./CREDITS.md))—the one non-synthesized option, for when you want the real thing.
* **My playlist:** import your own audio files; they stay on your device, play during focus and pause on breaks.
* **Focus radio links & Spotify:**
  * Quick links to the official sites of **Jango**, **FluxFM**, **SomaFM**, **Radio Paradise**, **France Musique**, **Classicals.de**, and **RTHK Radio 4 (香港第四台)** (opened in a new tab; the app does not host or redistribute their audio, and it does not pause them on breaks).
  * Official **Spotify Focus Embed Player** (curated playlists + validated custom `open.spotify.com` links).
* **Active Guided Breaks (Anti-Doomscrolling):** Animated **60s 4-4-6 Breathing Guide**, **20-20-20 Eye Rest countdown**, hydration, and posture stretches.
* **Thought Parking Lot (`Cmd/Ctrl + K`):** Capture stray thoughts in 2 seconds without leaving flow; review them during your break.
* **Zero-Surveillance Self-Learning Insights:** Tracks your sustainable **Daily Cognitive Battery**, surfaces burnout & peak-flow nudges locally, and plots a **4×4 Cognitive Heatmap**.
* **Floating Mini-Timer (Picture-in-Picture):** Pop out an always-on-top mini-timer on desktop browsers.

---

## How Automatic Energy Tracking Works

Adaptive Pomodoro measures energy **100% locally from how you use the timer**—with zero wearables, zero camera/keyboard surveillance, and zero mandatory check-in chores:

1. **After each focus block (post-session inference):**
   * **Drained:** Stopping early (`< 70%` of planned time) or pausing **3+ times** during focus.
   * **Energized:** Riding **+5 min or more** in Silent Flow Overtime with `≤ 1` pause.
   * **Steady:** Completing the planned cycle cleanly without heavy friction.
2. **Before your next block (automatic adaptation):**
   * **Recent fatigue:** If your previous chained session (within 20 min) ended *Drained*, the app softens the next cycle to a **10m Micro-Pomodoro**.
   * **Momentum recovery:** Completing a short *Low* cycle cleanly and chaining another session smoothly steps you back up to a **25m Standard Cycle**.
   * **Sustained flow & peak windows:** Riding *Energized* flow—or working during a recurring time-of-day peak for that context—scales up to **Deep Focus (25–35m)**.
3. **Always optional, never locked in:** Every break shows a discreet **Auto** badge with a 1-tap **Adjust** override, and you can toggle back to the classic manual energy cards anytime in **Settings**.

---

## Multilingual Support

Full UI localization with automatic browser language detection and instant top-bar switching:

| Code | Language |
| :--- | :--- |
| `PT` | Português |
| `EN` | English |
| `FR` | Français |
| `ES` | Español |
| `DE` | Deutsch |
| `LB` | Lëtzebuergesch |
| `ZH` | 简体中文 (Simplified Chinese) |

---

## Safety, Ethics & Audio Licensing

We take hearing safety, copyright ethics, privacy, and cognitive wellbeing seriously:

* **Hearing Safety:** Conservative volume caps, smooth fade ramps, and zero jarring alarms.
* **Ethical Audio & Music:** Offline soundscapes are 100% mathematically synthesized via Web Audio API; other broadcasters are only linked to their official sites, never proxied or redistributed; Spotify uses its official Embed player.
* **100% Local-First Privacy:** Zero telemetry, zero analytics, zero screen monitoring.

Read the full policy in [docs/SAFETY_AND_ETHICS.md](./docs/SAFETY_AND_ETHICS.md) and [SECURITY.md](./SECURITY.md).

---

## Building Native Apps (Desktop, Tablet & Smartphone)

Adaptive Pomodoro runs as an installable PWA **and** includes first-class native packaging for **Tauri v2 (Desktop)** and **Capacitor (iOS & Android)**:

```bash
# Install dependencies (Node.js >= 20)
npm install

# Run web dev server (http://localhost:5173)
npm run dev

# Run unit tests & production build
npm test && npm run build

# Native Desktop App (requires Rust/Cargo: https://rustup.rs)
npm run desktop:dev       # Launch native desktop window
npm run desktop:build     # Build .dmg (macOS), .msi (Windows), .AppImage (Linux)

# Native iOS & Android Mobile/Tablet Apps (Capacitor)
npm run mobile:add:ios     # Generate native Xcode project (macOS)
npm run mobile:add:android # Generate native Android Studio project
npm run mobile:sync        # Build & sync web assets to native projects
```

See [docs/MULTIPLATFORM_ROADMAP.md](./docs/MULTIPLATFORM_ROADMAP.md) and [docs/release.yml.template](./docs/release.yml.template) for automated multi-OS release builds.

---

## Project Structure

```text
├── .github/ISSUE_TEMPLATE/        # Bug & feature request templates
├── docs/
│   ├── MULTIPLATFORM_ROADMAP.md   # PWA -> Tauri Desktop -> Capacitor Mobile
│   ├── SAFETY_AND_ETHICS.md       # Hearing safety, music licensing & privacy ethics
│   └── ci.yml.template            # GitHub Actions CI workflow template
├── public/
│   ├── assets/
│   │   ├── hero-banner.svg        # Animated SVG hero banner (README)
│   │   └── social-preview.png     # 1280x640 PNG OpenGraph & social card
│   ├── favicon.svg
│   └── icons/                     # 192px, 512px & SVG multiplatform app icons
├── src-tauri/                     # Native Desktop App (Tauri v2: macOS, Win, Linux)
├── capacitor.config.ts            # Native Mobile/Tablet config (Capacitor: iOS, Android)
├── ROADMAP.md                     # Product & multiplatform roadmap
├── src/
│   ├── domain/                    # Pure TypeScript state machine, rules & insights
│   ├── i18n/                      # 6-language typed dictionary (PT, EN, FR, ES, DE, LB)
│   ├── services/                  # IndexedDB storage, Web Audio synthesis & radio links
│   ├── hooks/                     # Timer, History, Parking Lot, PiP & PWA Install hooks
│   └── components/                # Calm Tech UI, Orbital HUD & Spotify Embed
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
└── SECURITY.md
```

---

## Contributing & License

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

> *Made using AI agents, supervised by [Rooney Pinto](https://github.com/rooneypinto).*

Released under the [MIT License](./LICENSE).

---

**If Adaptive Pomodoro helps you stay focused without burning out, consider giving it a ⭐ on GitHub — and [open an issue](https://github.com/rooneypinto/Adaptive-Pomodoro/issues/new/choose) with an idea, a new language, an audio suggestion or an accessibility improvement.**
