# Adaptive Pomodoro — Lean Agent Team & Token Playbook

This project uses a **4-role lean agent architecture** designed to deliver native desktop engineering, visual UX polish, and security/QA rigor while keeping token usage low.

## Team Roster

| Role | Ownership | Model Tier | When to Invoke |
| :--- | :--- | :--- | :--- |
| **Orchestrator (Lead Architect)** | Task breakdown, architectural decisions, diff review, integration, release sign-off. | Main (`inherit`) | Always leads; never delegates trivial 1-file edits. |
| **Desktop & Release Engineer** | `src-tauri/` (Rust core, tray/menu bar, shortcuts, CSP, entitlements), `.github/workflows/`, signing & distribution docs. | Main (`inherit`) | Desktop native features, CI/CD, signing, installers. |
| **UI/UX & Frontend Specialist** | `src/components/`, `src/services/desktopBridge.ts`, `src/index.css`, `about.html`, desktop window ergonomics & download UX. | Main (`inherit`) | Visual polish, layout refinements, frontend-to-desktop bridge. |
| **QA & Security Reviewer** | `npm test`, `npm run build`, version-sync checks, CSP/capability audits, YAML & release checklist verification. | Fast/Light (`flash`) | End of each milestone or before tagging a release. |

## Token-Efficiency Rules

1. **Scoped Briefs Only:** The Orchestrator passes exact file paths, interface contracts (e.g., Tauri IPC command names), and acceptance criteria—never asks workers to re-scan the entire repository.
2. **Parallel Independent Tracks:** Run Desktop/Rust (`src-tauri/`) and Frontend/UI (`src/`) in parallel with zero overlapping file edits.
3. **Right-Sized Models:** Reserve the main model for architecture, Rust/Tauri, and UX engineering; route mechanical QA, test runs, and config audits to a lightweight model (`flash`).
4. **No Speculative Refactors:** Keep every ticket tightly scoped to measurable user value.
