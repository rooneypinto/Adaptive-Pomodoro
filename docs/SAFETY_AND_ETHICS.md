# Safety, Ethics & Audio Licensing

**Adaptive Pomodoro** is designed as a free, Calm Tech tool that respects your **hearing, attention, privacy, and creative rights**. This document outlines the safety and ethical principles governing our audio, music integrations, and behavioral design.

---

## 1. Hearing & Audio Safety
* **No Jarring Alarms:** Reaching `00:00` never triggers loud sirens or abrupt buzzers. Transitions use soft, low-gain harmonic sine chimes with gentle attack/decay envelopes.
* **Capped Output & Smooth Fades:** All Web Audio API generative soundscapes (Rain, Distant Thunder, Brown Noise, Ocean Waves) use conservative internal gain caps and smooth fade-in / fade-out ramps (`0.45s–0.9s`) to prevent sudden volume spikes or speaker pops.
* **Responsible Listening:** When using headphones for long focus blocks, we recommend keeping device volume at a comfortable, low-to-moderate background level (≤ 60%) and taking the proportional `5:1` breaks to rest both ears and eyes.

---

## 2. Music, Radio & Copyright Ethics
We strictly respect artists, broadcasters, and platform terms of service:

* **Offline Generative Soundscapes (100% Original Synthesis):** *Light Rain*, *Heavy Rain*, *Rain & Distant Thunder*, *Brown Noise*, and *Ocean Waves* are generated mathematically in real time via the browser's Web Audio API. No audio is bundled for these. The *Forest (recorded)* soundscape uses the public-domain recordings listed in `CREDITS.md`.
* **Forest (recorded) Soundscape — Public-Domain Field Recordings:** The optional *Forest (recorded)* soundscape is the one exception to pure synthesis: it layers genuine field recordings that are **Public Domain / CC0** (no NonCommercial, no ShareAlike), sourced from Wikimedia Commons and license-verified per file. Full source, author, license, and SHA-256 inventory is in [CREDITS.md](../CREDITS.md). No ripped, DRM-protected, or streaming-platform audio is ever bundled.
* **My Music:** Files you import are stored only in your browser (IndexedDB). The app does not upload, share or redistribute them. You are responsible for having the right to use them.
* **Focus Radio:** The app has no built-in radio stream. *Jango*, *FluxFM*, *SomaFM*, *Radio Paradise*, *France Musique*, *Classicals.de*, and *RTHK Radio 4* are reached only through links that open their official sites in a new tab, with a notice that this app is not affiliated with them. *SomaFM*'s terms of service expressly forbid embedding or restreaming its content without permission.
* **Spotify Integration:** Uses Spotify's official, hosted Embed iframe (`open.spotify.com/embed/...`) strictly validated against `open.spotify.com` URLs. Playback, licensing, and artist royalties are handled entirely by Spotify.
* **Jango Integration:** Opens Jango's official web pages in a new browser tab without scraping or circumventing Jango's player.

---

## 3. Privacy & Anti-Surveillance Ethics
* **100% Local-First:** All session history, energy check-ins, intentions, thought parking-lot notes, and preferences stay exclusively on your device (`IndexedDB` and `localStorage`).
* **Zero Tracking & Zero Window Spying:** Unlike surveillance-based productivity trackers, Adaptive Pomodoro does not monitor your active windows, keystrokes, or browsing history, and includes zero third-party analytics or ad trackers.
* **External Network Calls Only When You Ask:** No external audio or media connection is made unless you explicitly open the Spotify Embed player, or click an external radio or Spotify link.

---

## 4. Cognitive Wellbeing & Accessibility
* **Anti-Burnout Design:** Instead of coercive daily streaks that reward overwork, the app tracks a sustainable **Daily Cognitive Battery**, honors low-energy days with 10-minute Micro-Pomodoros, and surfaces gentle burnout guardrails after consecutive drained sessions.
* **Motion Sensitivity:** The dynamic **Orbital HUD** layout honors the OS-level `prefers-reduced-motion` accessibility setting.
* **Wellness Disclaimer:** The 60-second guided breathing exercise, eye-rest reminders, and stretch prompts are general productivity and relaxation aids—not medical advice or therapeutic devices.
