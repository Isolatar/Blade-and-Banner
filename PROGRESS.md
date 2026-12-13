# Progress · 0.3.0 · 12 December 2026

## Release status

- Milestone 2 merged in [PR #2](https://github.com/Isolatar/Blade-and-Banner/pull/2) at 86a9d8e. The [main workflow](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49035892806) built, tested and deployed successfully. A fresh touch-enabled WebKit session loaded v0.2.0 from [GitHub Pages](https://isolatar.github.io/Blade-and-Banner/), visited Amberholt and hired a guard for 12 gold.
- Milestone 3 is on codex/battlefield-command. Approval and main deployment are pending. Verify the next main run, live version and a complete battle before marking the public release complete.

## On the milestone 3 branch

Open Battles from the map. Three optional contracts support direct control of Rowan or automatic resolution. Infantry, archers and riders act independently. Issue group orders, arrange line, wedge or spread, reposition, charge, flank, pause or retreat. The painted meadow contains a rise and a marsh. Fatigue, cohesion and morale affect results.

Campaign outcomes include persistent health, injuries, casualties, XP, two veteran branches, prisoners, gold, food and a recent report. Recruits retain their IDs. Old saves upgrade in memory and manual slots are untouched until overwritten. A pre-battle autosave preserves a recovery point. Returning from a battle applies results once and writes a new autosave. Versions 1 and 2 cannot read the new saves.

## Verification

A clean dependency install, strict TypeScript production build, 21 simulation and save tests, and 17 browser checks passed locally. Production checks cover the original campaign and party journeys plus live victory, tactical orders, pause, tablet viewport resizing, retreat, automatic battles, prisoner transfer, healing and promotion. The suite uses v1 and v2 save fixtures. Simulation tests compare automatic decisions with live equivalents and cover a retreat at 23:59. Fixed mismatched starting positions and prevented a synchronous wake tick from advancing campaign time. See ARCHITECTURE.md for timing measurements and reproduction.

## Limits and next steps

- These are optional encounters on one battlefield. No roaming armies or dynamic world encounters yet. The current cap is nine company members versus eight rivals. Tight groups can overlap visually. A two-minute timeout counts as retreat. Combat progresses by target selection with automatic attacks in range.
- No mid-battle saves. Browser storage remains local to each origin. Closing a tab during a battle returns to the pre-battle snapshot when saving is available. Avoid concurrent tabs.
- WebKit tablet emulation does not establish physical iPad performance. Pinch injection runs only in Chromium. No physical iPad was available.
- After release verification, start milestone 4 with seeded autonomous parties, timed objectives and world events. Connect encounters to the existing battle snapshot and result path. Keep deterministic replay, daily company upkeep and save migrations covered. Use ROADMAP.md for the full scope.
