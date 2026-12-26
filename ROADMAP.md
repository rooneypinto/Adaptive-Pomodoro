# Roadmap — Adaptive Pomodoro

> **Free and non-commercial.** Adaptive Pomodoro stays free and open-source: no ads, no paid tier, no in-app purchases.

## Shipped (`v1.0.0`)
- [x] 1–2 click Pre-Session Energy Check-in & Context Tags
- [x] Micro-Pomodoro (`10m / 3m`) for low-energy days + custom standard cycles
- [x] Silent Overtime (`FLOW_OVERTIME` `+00:01...`) & `5:1` proportional breaks
- [x] 12 evidence-based ergonomic micro-break exercises with category filters & smart rotation
- [x] Offline Web Audio synthesis: 3 rain textures, brown noise, ocean waves
- [x] Focus radio via official-site links (Jango, FluxFM, SomaFM, Radio Paradise, France Musique, Classicals.de) & official Spotify embed
- [x] "My playlist": import your own audio files (stored on the device; plays during focus, pauses on breaks, layers with nature sounds)
- [x] Thought Parking Lot (`Cmd/Ctrl + K`), Daily Cognitive Battery, & 4×4 Cognitive Heatmap
- [x] 3 switchable layouts: Calm, Peaceful Orbital HUD, and Zen + Living Ambient Mist background
- [x] 6 languages: English, Portuguese, French, Spanish, German, Luxembourgish
- [x] Installable PWA + Tauri v2 desktop project + Capacitor iOS/Android configuration

## 🚧 Coming Soon — Native Mobile Apps (In Progress)

Native **Android** and **iOS / iPadOS** apps are on the way, built from the same local-first codebase via **Capacitor**. No tracking, no ads — same privacy guarantees as the web and desktop builds.

| Platform | Channel | Status |
| :--- | :--- | :---: |
| **Android** — sideload `.apk` | Attached to each [GitHub Release](https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest) | 🟡 Build pipeline wired up |
| **Android** — Google Play | Play Store listing | ⚪ Planned |
| **iOS / iPadOS** — App Store | App Store listing (TestFlight beta first) | 🟡 Build pipeline wired up |

> **Available right now on phones & tablets:** install the [Live Web App](https://rooneypinto.github.io/Adaptive-Pomodoro/app.html) as a PWA — **Share → Add to Home Screen** (iOS/iPadOS) or **Install app** (Android). It runs full-screen, offline-capable, with the same features.

## Next (`v1.1.x`)
- [ ] **GitHub Pages Live Hosting:** One-click public web app & explainer site (`https://rooneypinto.github.io/Adaptive-Pomodoro/`)
- [ ] **Automated Desktop Releases:** Enable GitHub Actions matrix builds for signed `.dmg`, `.msi`, and `.AppImage` downloads
- [ ] **System Menu Bar / Tray Timer (Tauri v2):** Live countdown and `+04:12 Flow` indicator directly in the macOS menu bar & Windows tray
- [ ] **Data Export / Import (JSON & CSV):** Local-first backup and portability for session history

## Future (`v1.2+`)
- [ ] **Native Mobile Background Audio & Lock-Screen Controls (Capacitor)** for iOS & Android
- [ ] **Calendar-Aware Energy Nudges (Optional, Local-Only):** Suggest Micro-Pomodoros right before meetings
- [ ] **Community Language Packs:** Additional translations contributed via `src/i18n/`
