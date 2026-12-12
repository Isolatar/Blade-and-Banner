# Architecture · 0.3.0

## Runtime

A static document, no server state, accounts, remote fonts or runtime APIs. Vite targets Safari 16 with a fixed project base. Node 24 runs TypeScript tests directly. TypeScript checks application code in strict mode before bundling. Phaser 3.90 is lazy loaded after a campaign is chosen to keep title startup small.

| Module | Responsibility | Dependencies |
| --- | --- | --- |
| src/world.ts | World size, fixed settlement data, geography helpers | None |
| src/company.ts | Definitions, roster, inventory, forecasts, upkeep, validation | world |
| src/battle.ts | Fixed-step field simulation and deterministic decisions | world, campaign and company types |
| src/results.ts | Battle history, validation, promotions and one-time settlement | battle, campaign and company types |
| src/simulation.ts | Campaign schema, clock, movement, hiring, purchases, escort pay, prisoner transfers, validation | world, company, results |
| src/battle-panel.ts | Encounter selection, commands, display loop, controls and report | battle, battle-view |
| src/battle-view.ts and src/battle.css | Canvas projection, sprites, effects and responsive battlefield | battle, local artwork |
| src/company-panel.ts | Touch panels, warnings, acknowledgements and local actions | company, simulation, art |
| src/saves.ts | Version migration and validated JSON persistence | company, simulation, results, browser storage |
| src/art.ts | Original inline SVG icons and building templates | world |
| src/map.ts | Phaser scene, projection, route drawing, gesture handling | Phaser, world, simulation, art |
| src/main.ts | Startup, commands, dialog lifecycle, HUD, autosave orchestration | above modules |
| index.html and src/style.css | Semantic controls, responsive layout, visual states | local Cinzel fonts, public artwork |

## Update and input flow

A single scene draws the 1536 × 1024 terrain and travel dots with Phaser Canvas. DOM buttons over the canvas use the same camera transform so text stays crisp and hit areas are accessible. World coordinates are logical map units. Screen position equals viewport midpoint plus the offset from focus multiplied by zoom. Scale starts at the larger viewport-to-map ratio and increases to 3.5 times that ratio. Map edges clamp camera focus. A ResizeObserver fits the canvas to the final layout after rotation.

Native pointer events distinguish taps from drags at seven CSS pixels. Pinch uses distance ratio around the fingers' midpoint. Capture keeps ongoing gestures tied to their original target. Keyboard shortcuts and buttons dispatch to the same actions. The scene calls hooks for commands, readiness, errors and time. It never decides prices or moves the simulated party.

The campaign loop targets at most 30 frames per second, with unsmoothed elapsed time capped at 500 ms per frame. Time stops when hidden, paused or in a modal. The simulation mutates the supplied campaign only. It splits elapsed time on midnight boundaries and stops at named arrivals to show interactions. Fractional minutes and positions persist. The UI updates minute text separately from status changes. No offline progression. For future AI, separate strategic ticks from movement, seed randomness in the state and iterate entities in stable order. For battles benchmark fixed steps, spatial indexing, pooling and culling before committing to population limits.

## Company lifecycle

The simulation owns settlement checks and validates affordability, capacity and local stock when the transaction executes. The company module provides pure projections and deterministic mutations. The company panel uses the same forecasts as midnight and calls the main UI after successful changes to refresh counters and autosave. Only the simulation clock calls midnight. Rest and travel use the same elapsed-time helper. Replenishment, payroll, food, morale and desertion follow each day transition. The most recent report is for display only. Never replay it on load.

Definitions for guard, ranger and rider are stable role IDs. The ordered roster has strictly increasing IDs below nextId. Each letter records nextId at pickup as escortCutoff. Only surviving roster entries below that value qualify at delivery. A v1 letter has cutoff zero. Keep the ordering invariant if presentation sorting is added. Inventory counts use supplies and honey. Derive weight, food days, size and wages rather than duplicating them in storage.

## Encounter lifecycle

1. The map opens an encounter selector without advancing time. Starting saves the pre-battle campaign, hides its controls and sleeps the Phaser loop. The battle copies eligible members by ID. Unit zero is Rowan, recruits have positive service IDs and rivals have negative encounter-local IDs.
2. battle.ts advances at 30 fixed steps per second in a 1000 × 520 logical field. Live play uses a bounded 250 ms accumulator per animation frame. Automatic play repeatedly runs the same step with nearest-target engagement and a company charge. The 3,600-step limit guarantees termination. Both paths compute damage, cohesion, morale, fatigue, casualties and victories in stable order.
3. A transient Canvas 2D overlay draws the sprite sheet over the painted ground. Pointer coordinates convert from the current field bounds. ResizeObserver adapts the projection after rotation. The canvas pixel ratio is capped at 1.25. Order controls update only on changes. Blur and tab hiding pause battles. Aborting the encounter listeners, cancelling the animation frame and removing the overlay precede the return to Phaser.
4. Only results.settle applies an outcome to the campaign. It requires a finished battle with the next serial and an unused field. It updates survivors, rewards and prisoner counts, then stores the report. The UI retains the time guard through Phaser's synchronous wake frame and saves the campaign. Opening the previous report reads data only. The field lock clears at midnight but the serial never resets. A page reload before settlement resumes the pre-battle campaign when storage is available.

## Small-battle performance

The cap is 17 active units including Rowan. Target acquisition, cohesion checks and separation use bounded pairwise loops. For the present cap keep allocations and render work small. Consider spatial bins and pooling for larger encounters only after comparison. Character and terrain textures are local assets. A separate live canvas avoids re-rendering the campaign underneath.

Use Node 24 with a production preview on 4173 and run `node tests/profile.mjs`. This samples 25 simulated battles per size after warm-up and four seconds of canvas draw intervals for a 17-unit starting encounter in fresh 1024 × 768, 2× browser contexts. On 12 December 2026, median / 95th percentile simulation step durations in ms were 0.001 / 0.013 for 2 units, 0.004 / 0.008 for 8 and 0.007 / 0.011 for 17. Headless Chromium draw intervals were 33.3 / 33.7 ms. WebKit intervals were 33 / 49 ms. These are cloud observations. Browser draw timing does not measure physical presentation, battery usage or sustained iPad performance.

## Storage contract

Each origin has four localStorage keys beginning with `blade-banner:` and ending in Autosave, Slot 1, Slot 2 or Slot 3. Each value is JSON containing a millisecond timestamp in `time` and a `state` object. Version 1 contains position, optional destination and settlement name, minutes since day one at midnight, speed, gold, supplies, health, completed deliveries and an optional letter destination. Settlement names are durable identifiers in v1. Keep a mapping if names change. Pause, camera and dialogs are transient. Continue chooses the newest valid timestamp.

Version 2 replaces the top-level supplies field with inventory.supplies and adds inventory.honey, roster, nextId, morale, per-settlement pools, report and escortCutoff. The v1 migration constructs a fresh company and preserves existing position, destination, resources, letter, time, delivery count, health and speed. It does not write to storage. Manual slots remain v1 until explicitly overwritten. Validate the result, including pool caps, IDs, allowed roles and numeric bounds. Ignore unknown versions. tests/fixtures/courier-v1.json is a travelling courier record generated with the original simulation. Keep this fixture for future migrations.

Version 3 adds battles, prisoners, fought (field indices used today) and lastBattle, plus xp, wounded and speciality per roster entry. Keep the field array order stable or migrate its indices. Validate self-contained reports and role data before rendering. Load versions 1 and 2 into new objects with empty battle history and novice soldiers. tests/fixtures/company-v2.json was generated from the approved v0.2.0 simulation with a letter and four paid recruits. A promotion is permanent. Never infer experience from prior courier work.

Autosave before and after battles, company mutations, midnight, start, about every ten seconds of active play, named arrival, settlement transaction, exit to title and page hide. Manual slots are only written by player action. Validate numeric bounds and destination membership. Ignore invalid records independently and catch storage failures. Do not insert unvalidated user strings into the DOM. Next schema change should dispatch by version before validation, migrate a copy in memory, retain manual slots and exercise old fixtures in tests.

## Delivery

Vite rewrites HTML and CSS paths. Dynamic asset loads use import.meta.env.BASE_URL. Files in public are copied to dist, including required attribution. A renamed repository requires a base change, test URL change and README update. Avoid absolute site-root links in runtime code.

.github/workflows/pages.yml uses npm ci, simulation tests, a checked production build and Playwright on the actual project subpath. Only main uploads dist and deploys through the github-pages environment. The verify job has read permission. Only the deploy job requests Pages write and OIDC. Re-run an approved main build by workflow dispatch. Pages source selection and branch review protections are repository settings independent of the workflow.
