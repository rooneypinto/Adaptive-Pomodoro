# Security Policy

## Supported Versions

Security updates are applied to the latest release on the `main` branch.

## Security Architecture

* **Local-First Data:** All user data (`IndexedDB` and `localStorage`) remains strictly on the user's device; there is no backend database or user account credential store.
* **Strict Embed Validation:** Custom Spotify URLs entered in the Spotify Focus Player are strictly parsed and allowlisted to `https://open.spotify.com/(playlist|album|track)/...` before rendering inside an iframe.
* **Zero Arbitrary Script Execution:** No `eval()`, no remote script injection, and strict TypeScript compilation.

## Reporting a Vulnerability

If you discover a security or privacy issue, please report it privately via GitHub Security Advisories or open a minimal issue without posting sensitive exploit details publicly. We will review and respond promptly.
