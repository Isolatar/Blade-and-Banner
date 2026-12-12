# Progress · 0.2.0 · 12 December 2026

## Release status

- Milestone 1 merged in [PR #1](https://github.com/Isolatar/Blade-and-Banner/pull/1) at 21a6453. [GitHub Actions](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49033920015) passed verification and deployment. WebKit loaded the public v0.1.0 title, all ten settlements and the Amberholt travel panel at [the Pages site](https://isolatar.github.io/Blade-and-Banner/).
- Milestone 2 is implemented on codex/company-management. At handoff the director's approval and merge to main are pending. No Pages setting changes are needed. Verify the main deployment job and the v0.2.0 title after merging.

## Playable now on the review branch

Rowan can hire up to eight local recruits, inspect and dismiss each member, earn escort pay on full courier trips, carry food and honey cakes, share cakes and discard goods. Midnight pays wages, consumes supplies, replenishes local pools and updates morale. The newest recruit can desert after a shortage. A warning shows what is missing before midnight. Party shows the most recent charges. Travel remains possible even at zero gold and food.

The four save keys are unchanged. Existing v1 records migrate in memory with solo Rowan, previous progress and exact food counts. Overweight packs remain intact and slow travel. Manual slots are untouched until the player overwrites them. New v2 records are incompatible with the earlier game. See ARCHITECTURE.md for durable identifiers and migration.

## Verification

A clean npm ci, 12 Node simulation/storage cases and a strict TypeScript production build passed. Eleven Playwright checks passed locally. Both Chromium and touch-enabled WebKit completed the original delivery and a migrated courier journey including recruitment, inventory, travel across midnight, save/load, dismissal and a separate shortage and desertion scenario. WebKit ran simulated tablet taps and rotation. The two-touch injection check runs only in Chromium and is skipped on WebKit. Reviewed the new panels at 1024 × 690 and fixed the party counter layout. At 820 × 620 the zoom controls now sit in a row to keep the Bellfield label clear when centered on Rowan. An additional 311-day simulation completed 499 deliveries and 500 JSON save round trips. No physical iPad was available.

## Limits and next steps

- Saves stay with their browser origin. Clearing site data, private mode or conflicting tabs can lose progress. The private preview is separate from Pages.
- Travel is straight-line. Terrain is illustrative. There are no autonomous armies, battles, troop experience, equipment or political simulation yet. The inventory currently contains two goods. Party size and costs are early balance choices.
- After release verification, start milestone 3 with a small opt-in battle and a campaign result that applies once. Keep stable troop IDs, protect v1 and v2 saves, test retreat and return to the map, and measure frame times before scaling battles. See ROADMAP.md.
