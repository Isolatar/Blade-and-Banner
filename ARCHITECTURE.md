# Architecture · 0.1.0

## Runtime

A static document, no server state, accounts, remote fonts or runtime APIs. Vite targets Safari 16 with a fixed project base. Node 24 runs TypeScript tests directly. TypeScript checks application code in strict mode before bundling. Phaser 3.90 is lazy loaded after a campaign is chosen to keep title startup small.

| Module | Responsibility | Dependencies |
| --- | --- | --- |
| src/world.ts | World size, fixed settlement data, geography helpers | None |
| src/simulation.ts | Campaign schema, clock, movement, transactions, validation | world |
| src/saves.ts | Validated JSON persistence | simulation, browser storage |
| src/art.ts | Original inline SVG icons and building templates | world |
| src/map.ts | Phaser scene, projection, route drawing, gesture handling | Phaser, world, simulation, art |
| src/main.ts | Startup, commands, dialog lifecycle, HUD, autosave orchestration | above modules |
| index.html and src/style.css | Semantic controls, responsive layout, visual states | local Cinzel fonts, public artwork |

## Update and input flow

A single scene draws the 1536 × 1024 terrain and travel dots with Phaser Canvas. DOM buttons over the canvas use the same camera transform so text stays crisp and hit areas are accessible. World coordinates are logical map units. Screen position equals viewport midpoint plus the offset from focus multiplied by zoom. Scale starts at the larger viewport-to-map ratio and increases to 3.5 times that ratio. Map edges clamp camera focus. A ResizeObserver fits the canvas to the final layout after rotation.

Native pointer events distinguish taps from drags at seven CSS pixels. Pinch uses distance ratio around the fingers' midpoint. Capture keeps ongoing gestures tied to their original target. Keyboard shortcuts and buttons dispatch to the same actions. The scene calls hooks for commands, readiness, errors and time. It never decides prices or moves the simulated party.

The campaign loop targets at most 30 frames per second, with unsmoothed elapsed time capped at 500 ms per frame. Time stops when hidden, paused or in a modal. The simulation mutates the supplied campaign only. It splits elapsed time on midnight boundaries and stops at named arrivals to show interactions. Fractional minutes and positions persist. The UI updates minute text separately from status changes. No offline progression. For future AI, separate strategic ticks from movement, seed randomness in the state and iterate entities in stable order. For battles benchmark fixed steps, spatial indexing, pooling and culling before committing to population limits.

## Storage contract

Each origin has four localStorage keys beginning with `blade-banner:` and ending in Autosave, Slot 1, Slot 2 or Slot 3. Each value is JSON containing a millisecond timestamp in `time` and a `state` object. Version 1 contains position, optional destination and settlement name, minutes since day one at midnight, speed, gold, supplies, health, completed deliveries and an optional letter destination. Settlement names are durable identifiers in v1. Keep a mapping if names change. Pause, camera and dialogs are transient. Continue chooses the newest valid timestamp.

Autosave on start, about every ten seconds of active play, named arrival, settlement transaction, exit to title and page hide. Manual slots are only written by player action. Validate numeric bounds and destination membership. Ignore invalid records independently and catch storage failures. Do not insert unvalidated user strings into the DOM. Next schema change should dispatch by version before validation, migrate a copy in memory, retain manual slots and exercise old fixtures in tests.

## Delivery

Vite rewrites HTML and CSS paths. Dynamic asset loads use import.meta.env.BASE_URL. Files in public are copied to dist, including required attribution. A renamed repository requires a base change, test URL change and README update. Avoid absolute site-root links in runtime code.

.github/workflows/pages.yml uses npm ci, simulation tests, a checked production build and Playwright on the actual project subpath. Only main uploads dist and deploys through the github-pages environment. The verify job has read permission. Only the deploy job requests Pages write and OIDC. Re-run an approved main build by workflow dispatch. Pages source selection and branch review protections are repository settings independent of the workflow.
