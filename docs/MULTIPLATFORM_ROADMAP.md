# Multiplatform Distribution Roadmap

**Pomodoro Adaptativo** is architected with a clean separation between pure TypeScript domain logic (`src/domain/`), platform services (`src/services/`), and UI (`src/components/`). This allows shipping a single free codebase across **computers, tablets, and smartphones**.

## Stage 1 — Installable Progressive Web App (Current)
* **Targets:** macOS, Windows, Linux, iPadOS, iOS, Android.
* **Capabilities:** Offline service worker (`vite-plugin-pwa`), local `IndexedDB` persistence, Web Audio API offline rain & chimes, Document Picture-in-Picture floating mini-timer, 1-click install prompt.
* **Deployment:** Static hosting (GitHub Pages, Cloudflare Pages, or Vercel) with automatic HTTPS.

## Stage 2 — Native Desktop Apps via Tauri v2 (macOS, Windows, Linux)
* Wrap the existing Vite production build (`dist/`) in **Tauri v2** (~5–10 MB installer vs. ~120 MB Electron).
* **Native unlocks:**
  * System menu bar / tray countdown timer (`24:12 • Code` / `+04:30 Flow`).
  * True OS-level always-on-top mini-window across all virtual desktops.
  * Global system-wide shortcut for the **Thought Parking Lot** (`Cmd/Ctrl + Shift + K`) even when coding in an IDE.

## Stage 3 — Native Mobile & Tablet Apps via Capacitor (iOS & Android)
* Wrap `dist/` with **Capacitor** to publish free native builds on the Apple App Store and Google Play Store.
* **Native unlocks:**
  * Background audio session so reactive rain and focus radio keep playing with the screen locked.
  * iOS Live Activities / Android ongoing notification showing live countdown & silent flow overtime.
  * Haptic feedback for gentle, silent flow transitions on smartphones and tablets.
