# Architecture · 0.2.0

## Runtime

A static document, no server state, accounts, remote fonts or runtime APIs. Vite targets Safari 16 with a fixed project base. Node 24 runs TypeScript tests directly. TypeScript checks application code in strict mode before bundling. Phaser 3.90 is lazy loaded after a campaign is chosen to keep title startup small.

| Module | Responsibility | Dependencies |
| --- | --- | --- |
| src/world.ts | World size, fixed settlement data, geography helpers | None |
| src/company.ts | Definitions, roster, inventory, forecasts, upkeep, validation | world |
| src/simulation.ts | Campaign schema, clock, movement, hiring, purchases, escort pay, validation | world, company |
| src/company-panel.ts | Touch panels, warnings, acknowledgements and local actions | company, simulation, art |
| src/saves.ts | Version migration and validated JSON persistence | company, simulation, browser storage |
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

## Storage contract

Each origin has four localStorage keys beginning with `blade-banner:` and ending in Autosave, Slot 1, Slot 2 or Slot 3. Each value is JSON containing a millisecond timestamp in `time` and a `state` object. Version 1 contains position, optional destination and settlement name, minutes since day one at midnight, speed, gold, supplies, health, completed deliveries and an optional letter destination. Settlement names are durable identifiers in v1. Keep a mapping if names change. Pause, camera and dialogs are transient. Continue chooses the newest valid timestamp.

Version 2 replaces the top-level supplies field with inventory.supplies and adds inventory.honey, roster, nextId, morale, per-settlement pools, report and escortCutoff. The v1 migration constructs a fresh company and preserves existing position, destination, resources, letter, time, delivery count, health and speed. It does not write to storage. Manual slots remain v1 until explicitly overwritten. Validate the result, including pool caps, IDs, allowed roles and numeric bounds. Ignore unknown versions. tests/fixtures/courier-v1.json is a travelling courier record generated with the original simulation. Keep this fixture for future migrations.

Autosave after company mutations, midnight, start, about every ten seconds of active play, named arrival, settlement transaction, exit to title and page hide. Manual slots are only written by player action. Validate numeric bounds and destination membership. Ignore invalid records independently and catch storage failures. Do not insert unvalidated user strings into the DOM. Next schema change should dispatch by version before validation, migrate a copy in memory, retain manual slots and exercise old fixtures in tests.

## Delivery

Vite rewrites HTML and CSS paths. Dynamic asset loads use import.meta.env.BASE_URL. Files in public are copied to dist, including required attribution. A renamed repository requires a base change, test URL change and README update. Avoid absolute site-root links in runtime code.

.github/workflows/pages.yml uses npm ci, simulation tests, a checked production build and Playwright on the actual project subpath. Only main uploads dist and deploys through the github-pages environment. The verify job has read permission. Only the deploy job requests Pages write and OIDC. Re-run an approved main build by workflow dispatch. Pages source selection and branch review protections are repository settings independent of the workflow.
