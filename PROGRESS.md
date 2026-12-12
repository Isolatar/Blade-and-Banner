# Progress · 0.1.0 · 12 December 2026

## Milestone 1

The playable build is ready for review. Starting repository contained a starter README only. Branch codex/campaign-foundations introduces the project, campaign and release workflow. The first public release depends on Pages setup and merge approval. Check GitHub Actions and the published site before changing that status.

- Delivered a title, guide, Continue, save manager, original artwork and a responsive Phaser campaign. Two kingdoms own ten visitable locations.
- Rowan travels, pans, zooms, follows a route, takes letters, buys food and rests. Time, food and money persist. Menus pause time.
- Delivery infrastructure includes a lockfile, project-relative assets, pull request tests and a main-only deployment job. The connector received HTTP 403 when trying to enable Pages. In repository Settings → Pages choose GitHub Actions as Source. The account owner can do this from Safari. Approval is manual. No branch protection was configured.

## Evidence

A clean npm ci, four Node test cases, strict TypeScript check and production build passed. Seven Playwright checks passed on the production path, covering a complete delivery, manual slot restoration, reload, pause, movement, pan, zoom and layout changes. Chromium ran a two-touch injection test. That test is skipped on WebKit because it uses Chromium's DevTools protocol. WebKit ran simulated tablet taps and rotation. Visual review at 1024 × 768 covered the title, terrain and travel panel. The rotation regression now covers changing to portrait and back. No physical iPad or public deployment was verified during development.

## Limitations and next work

- Straight-line routes ignore terrain. The river and mountains are artwork. There is no AI, combat, recruitment, ownership change, equipment or political simulation yet. Level and health are starting values. Food costs are fixed and no time passes offline.
- Local saves can disappear when site data is cleared. Private previews and Pages have different origins. Avoid playing the same campaign in multiple tabs. Low frame rates can slow time. Physical Safari pinch, backgrounding and touch targets need a device smoke test.
- After confirming the release, implement milestone 2 from ROADMAP.md. Start with v1 fixtures, a schema migration, roster and inventory definitions, then recruit pools, upkeep and touch panels. Do not introduce battles in that milestone.
