# Contributing to Pomodoro Adaptativo

Thank you for helping make **Pomodoro Adaptativo** a calm, free, and multiplatform focus copilot!

## Development Workflow

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies and run tests:
   ```bash
   npm install
   npm test
   ```
3. Make your changes following the Calm Tech principles:
   * **Zero-friction UX:** Never add unnecessary clicks before starting a session.
   * **100% Local-First:** Never send user session history or personal data to external servers.
   * **Pure Domain Logic:** Keep timer math, rules, and analytics in `src/domain/` with Vitest unit tests.
4. Ensure both tests and production build pass before opening a Pull Request:
   ```bash
   npm test && npm run build
   ```

## Adding or Improving a Language

All UI strings live in `src/i18n/translations.ts` behind a strict `TranslationDictionary` TypeScript interface. Adding a new language guarantees compile-time completeness across every screen.

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):
* `feat:` new user-facing capability
* `fix:` bug fix
* `docs:` documentation updates
* `refactor:` code cleanup without behavior change
* `test:` adding or updating tests
