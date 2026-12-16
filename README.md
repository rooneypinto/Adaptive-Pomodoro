# Pomodoro Adaptativo — Flow & Energy Copilot

> **A free, privacy-first, multiplatform Adaptive Pomodoro Copilot** that replaces rigid timers and jarring alarms with energy-aware cycles, silent flow overtime, reactive rain soundscapes, and active restorative breaks.

[![CI](https://github.com/rooneypinto/Pomodoro-Adaptativo/actions/workflows/ci.yml/badge.svg)](https://github.com/rooneypinto/Pomodoro-Adaptativo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8.svg)](./LICENSE)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-5eead4.svg)](#installing-on-computer-tablet--smartphone)

---

## Why Pomodoro Adaptativo?

Most Pomodoro apps fall into two extremes: **heavy surveillance trackers** that watch your windows, or **blind countdown timers** that shatter deep flow with harsh alarms and leave breaks as dead space for doomscrolling.

**Pomodoro Adaptativo** takes a **Calm Tech, 100% Local-First** approach:

* **1–2 Click Energy Check-in:** Select your energy (`Low ~30%`, `Medium ~70%`, `High 100%`) and context (`Code`, `Study`, `Writing`, `Admin/Meetings`). Low energy automatically suggests a gentle **10m / 3m Micro-Pomodoro**.
* **Silent Overtime (Flow Protection):** At `00:00`, there is no harsh alarm—only a soft harmonic cue as the timer counts up (`+00:01`, `+00:02`...) to protect flow. Stopping manually scales your break proportionally (`5:1` ratio).
* **Active Guided Breaks (Anti-Doomscrolling):** Context-aware micro-missions including an animated **60s 4-4-6 Breathing Guide**, **20-20-20 Eye Rest countdown**, hydration, and posture stretches.
* **Reactive Generative Audio (100% Offline):** Pure Web Audio API synthesis with **3 Rain Textures** (*Light Rain*, *Heavy Rain*, *Rain & Distant Thunder*), *Brown Noise*, *Pink Noise*, and *Calm Pad*—subtly modulating warmth in the final 2 minutes to signal closure without checking the clock.
* **Free Focus Radio & Jango Links:** Commercial-free native SomaFM focus streams (*Groove Salad*, *Drone Zone*, *Deep Space One*) that auto-pause on breaks and layer with rain, plus 1-click **Jango** focus station launchers.
* **Thought Parking Lot (`Cmd/Ctrl + K`):** Capture stray thoughts in 2 seconds without breaking flow; they resurface only during your break.
* **Zero-Surveillance Self-Learning Copilot:** Tracks your **Daily Cognitive Battery** (sustainable capacity instead of hustle streaks), detects burnout & peak flow windows locally, and plots a **4×4 Cognitive Heatmap**.
* **Floating Mini-Timer (Picture-in-Picture):** Pop out an always-on-top mini-timer on desktop browsers.
* **3 Switchable Layouts:** Choose between **Calm** (classic minimalist ring), **Orbital HUD** (a peaceful Jarvis-inspired dynamic holographic core with concentric rotating rings in serene cyan/teal/amber tones), and **Zen** (ultra-minimal typography-only focus).
* **6 Languages Built-in:** Portuguese (`PT`), English (`EN`), French (`FR`), Spanish (`ES`), German (`DE`), and Luxembourgish (`LB`).

---

## Installing on Computer, Tablet & Smartphone

Pomodoro Adaptativo is built as an **installable offline-first PWA** today, with a clean architecture ready for native desktop (Tauri) and mobile store builds (Capacitor) — see [docs/MULTIPLATFORM_ROADMAP.md](./docs/MULTIPLATFORM_ROADMAP.md).

* **macOS / Windows / Linux (Chrome, Edge, Brave, Arc):** Open the app and click **"Install app"** in the top bar (or the install icon in the browser address bar). It launches as a standalone desktop window and works offline.
* **iPhone & iPad (Safari):** Tap **Share → Add to Home Screen** for a full-screen, offline-capable app experience.
* **Android (Chrome / Edge):** Tap **"Install app"** in the top bar or **Menu → Install app**.

---

## Quick Start (Local Development)

### Prerequisites
* Node.js `>= 20`
* npm `>= 10`

### Commands
```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Run unit test suite (Vitest)
npm test

# Type-check and build production PWA bundle
npm run build
```

---

## Project Structure

```text
├── .github/
│   ├── workflows/ci.yml           # Automated test + build CI
│   └── ISSUE_TEMPLATE/            # Bug & feature templates
├── docs/
│   └── MULTIPLATFORM_ROADMAP.md   # PWA -> Desktop (Tauri) -> iOS/Android (Capacitor)
├── public/
│   ├── favicon.svg
│   └── icons/                     # 192px, 512px & SVG multiplatform app icons
├── src/
│   ├── domain/                    # Pure TypeScript state machine, rules & insights
│   ├── i18n/                      # 6-language typed dictionary (PT, EN, FR, ES, DE, LB)
│   ├── services/                  # IndexedDB storage, Web Audio rain/cues & SomaFM radio
│   ├── hooks/                     # Timer, History, Parking Lot, PiP & PWA Install hooks
│   └── components/                # Calm Tech UI components
├── SPEC_POMODORO_COPILOT.md       # Original product specification
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE
```

---

## Contributing & License

Contributions—especially new languages, break micro-missions, and native packaging improvements—are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md).

Released under the [MIT License](./LICENSE).
