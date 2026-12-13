# Architecture · 0.5.0

## Runtime

A static document, no server state, accounts, remote fonts or runtime APIs. Vite targets Safari 16 with a fixed project base. Node 24 runs TypeScript tests directly. TypeScript checks application code in strict mode before bundling. Phaser 3.90 is lazy loaded after a campaign is chosen to keep title startup small.

| Module | Responsibility | Dependencies |
| --- | --- | --- |
| src/world.ts | World size, fixed settlement data, geography helpers | None |
| src/terrain.ts | Terrain definitions, route cost and movement projection | world |
| src/realm.ts | Population, seeded decisions, pursuits, sight, clashes and event validation | terrain, world, campaign type |
| src/realm-panel.ts and src/realm.css | Seal rendering, local reports and encounter controls | art, realm, terrain, world, battle, simulation, company |
| src/company.ts | Definitions, roster, inventory, forecasts, upkeep, validation | world |
| src/hero.ts | Identity, progression, equipment, relationships, bonuses and validation | world, realm, company, campaign type |
| src/hero-panel.ts and src/hero.css | Origin selection, hero sheet, outfitter, companions and relationships | hero, realm, simulation, company, company-panel, art |
| src/battle.ts | Fixed-step field simulation and deterministic decisions | world, realm, hero, campaign and company types |
| src/results.ts | Battle history, validation, promotions and one-time settlement | battle, realm, hero, campaign and company types |
| src/simulation.ts | Campaign schema, clock, movement, hiring, purchases, escort pay, prisoner transfers, validation | world, company, terrain, realm, results, hero |
| src/battle-panel.ts | Encounter selection, commands, display loop, controls and report | battle, battle-view, realm |
| src/battle-view.ts and src/battle.css | Canvas projection, sprites, effects and responsive battlefield | battle, local artwork |
| src/company-panel.ts | Touch panels, warnings, acknowledgements and local actions | company, simulation, hero, art |
| src/saves.ts | Version migration and validated JSON persistence | world, realm, company, simulation, results, hero, browser storage |
| src/art.ts | Original inline SVG icons and building templates | world |
| src/map.ts | Phaser scene, projection, sight and route overlays, gesture handling | Phaser, world, realm, realm-panel, simulation, art |
| src/main.ts | Startup, commands, dialog lifecycle, HUD, autosave orchestration | above modules |
| index.html and src/style.css | Semantic controls, responsive layout, visual states | local Cinzel fonts, public artwork |

## Update and input flow

A single scene draws the 1536 × 1024 terrain with Phaser Canvas. DOM course dots, the sight ring and buttons over the canvas use the same camera transform so text stays crisp and hit areas are accessible. World coordinates are logical map units. Screen position equals viewport midpoint plus the offset from focus multiplied by zoom. Scale starts at the larger viewport-to-map ratio and increases to 3.5 times that ratio. Map edges clamp camera focus. A ResizeObserver fits the canvas to the final layout after rotation.

Native pointer events distinguish taps from drags at seven CSS pixels. Pinch uses distance ratio around the fingers' midpoint. Capture keeps ongoing gestures tied to their original target. Keyboard shortcuts and buttons dispatch to the same actions. The scene calls hooks for commands, readiness, errors and time. It never decides prices or moves the simulated party.

The campaign loop targets 30 frames per second (31 Hz limiter to tolerate jitter at two 60 Hz refresh intervals), with unsmoothed elapsed time capped at 500 ms per frame. Time stops when hidden, paused or in a modal. The simulation mutates the supplied campaign only. It splits elapsed time on midnight boundaries and stops at named arrivals to show interactions. Fractional minutes and positions persist. The UI updates minute text separately from status changes. No offline progression. For battles benchmark fixed steps, spatial indexing, pooling and culling before committing to population limits.

## Campaign simulation

- New Game obtains a 32-bit seed once from the browser. Tests can supply it directly to start. Campaign randomness uses an unsigned 32-bit linear congruential generator with multiplier 1664525 and increment 1013904223. Save both the initial seed and the current state. Calls to the generator occur on destination choice, AI contests and regrouping. Preserve stable iteration order.
- simulation.elapse advances the player up to each whole minute or earlier arrival. At midnight apply daily upkeep and reset contract locks. Then realm.worldMinute advances the population in party ID order. Reconsider pursuits every ten minutes, resolve clashes after movement, record witnessed events and update the player's intercept. Rest runs the same clock with player movement suspended. Campaign time stays frozen throughout a live or automatic battle.
- terrain.traverse splits a straight route at district boundaries, samples the open intervals and spends a distance budget according to the local speed fraction. An unlimited budget returns the full cost for estimates. Districts are ordered so Willow Ford overrides the river. Settle crossings before checking for contact. Estimates assume unchanged food and carrying penalties.
- The four AI roles move by 1.22 (lords), 1.12 (mercenaries), 1 (bandits) or 0.72 (caravans) plain units per minute. Each active pursuer checks its current target for contact within 18 units. Each side scores three times its tier plus a seeded integer from zero to five, with ties favouring the pursuer. Remove the losing group and clear hunts against it. Restore it after a bounded delay. Bandits can fight the hero only when visible, within 48 units and outside a truce.
- Scene markers are allocated once. The camera projects the same sight radius as the simulation and hidden buttons drop out of navigation. Only visible groups update their last observations. Remembered locations derive from stored observations and reports retain settlement IDs. Never resolve a historical event against the current position. Use the World panel for overlapping markers.
- advance returns a settlement name on arrival, a numeric party ID on contact (including zero), −1 on lost contact, or undefined while no interaction is due. A fresh route replaces any pursuit. Roads and the World panel use the same commands as tapping seals on the map.

## Hero lifecycle

Creation validates the normalized name before creating a campaign. Closing the form leaves the previous autosave intact. The form and every saved record must pass validName before use in the UI. Character, Skills, Equipment and Bonds use the same modal lifecycle as settlements. Successful actions refresh the HUD and autosave. Purchase and enlistment prompts forecast imminent shortages on a temporary copy.

hero.ts exposes stable definition keys. Skill XP is the only source of level, ranks and earned points. Origins and allocated points determine final attributes. The simulation grants discovery on named arrivals, trade credit on successful exchanges and letter credit after calculating the current payout. The settlement or travelling party that benefits from a transaction gets the relationship increment. Earlier transactions determine this price. Keep transaction checks, quoted bonuses and hire limits in the simulation.

Each companion contract stores the service ID and bond. Missing service IDs represent a permanent departure. serving looks up the current roster for active benefits, including wounded escorts. At letter delivery, require IDs below escortCutoff for bonds and Sella's extra pay. At battle creation, snapshot power, protection, speed and command once into units, including companion power for eligible recruits. After removing the fallen, only participating survivors gain battle bonds. Both battle paths award Valor and renown through results.settle. The optional heroXP field distinguishes new wins from old reports.

## Company lifecycle

The simulation owns settlement checks and validates affordability, capacity and local stock when the transaction executes. The company module provides pure projections and deterministic mutations. The company panel uses the same forecasts as midnight and calls the main UI after successful changes to refresh counters and autosave. Only the simulation clock calls midnight. Rest and travel use the same elapsed-time helper. Replenishment, payroll, food, morale and desertion follow each day transition. The most recent report is for display only. Never replay it on load.

Definitions for guard, ranger and rider are stable role IDs. The ordered roster has strictly increasing IDs below nextId. Each letter records nextId at pickup as escortCutoff. Only surviving roster entries below that value qualify at delivery. A v1 letter has cutoff zero. Keep the ordering invariant if presentation sorting is added. Inventory counts use supplies and honey. Derive weight, food days, size and wages rather than duplicating them in storage.

## Encounter lifecycle

1. The map opens an encounter selector without advancing time. Starting saves the pre-battle campaign, hides its controls and sleeps the Phaser loop. The battle copies eligible members by ID. Unit zero is the hero, recruits have positive service IDs and rivals have negative encounter-local IDs.
2. battle.ts advances at 30 fixed steps per second in a 1000 × 520 logical field. Live play uses a bounded 250 ms accumulator per animation frame. Automatic play repeatedly runs the same step with nearest-target engagement and a company charge. The 3,600-step limit guarantees termination. Both paths compute damage, cohesion, morale, fatigue, casualties and victories in stable order.
3. A transient Canvas 2D overlay draws the sprite sheet over the painted ground. Pointer coordinates convert from the current field bounds. ResizeObserver adapts the projection after rotation. The canvas pixel ratio is capped at 1.25. Order controls update only on changes. Blur and tab hiding pause battles. Aborting the encounter listeners, cancelling the animation frame and removing the overlay precede the return to Phaser.
4. Only results.settle applies an outcome to the campaign. It requires a finished battle with the next serial and either an unused contract or an eligible nearby bandit with the matching strength tier. It updates survivors, rewards and prisoner counts, then stores the report. The UI retains the time guard through Phaser's synchronous wake frame and saves the campaign. Opening the previous report reads data only. A roaming outcome records its party ID and applies dispersal or a truce without using a daily contract. The field lock clears at midnight but the serial never resets. A page reload before settlement resumes the pre-battle campaign when storage is available.

## Small-battle performance

The cap is 17 active units including the hero. Target acquisition, cohesion checks and separation use bounded pairwise loops. For the present cap keep allocations and render work small. Consider spatial bins and pooling for larger encounters only after comparison. Character and terrain textures are local assets. A separate live canvas avoids re-rendering the campaign underneath.

Use Node 24 with a production preview on 4173 and run `node tests/profile.mjs`. This samples 25 simulated battles per size after warm-up and four seconds of canvas draw intervals for a 17-unit starting encounter in fresh 1024 × 768, 2× browser contexts. On 12 December 2026, median / 95th percentile simulation step durations in ms were 0.001 / 0.013 for 2 units, 0.004 / 0.008 for 8 and 0.007 / 0.011 for 17. Headless Chromium draw intervals were 33.3 / 33.7 ms. WebKit intervals were 33 / 49 ms. These are cloud observations. Browser draw timing does not measure physical presentation, battery usage or sustained iPad performance.

### Campaign and battle measurements for 0.4.0

Run the same profile command above. The campaign sample times 9,000 Node simulation frames at 4× after 1,000 warm-up frames with twelve parties. The browser sample draws a four-second trip toward Bluehaven at 4× before the 17-unit battle. Median and 95th percentile durations in milliseconds from 13 December 2026 follow.

| Sample | Median | 95th percentile |
| --- | ---: | ---: |
| Campaign simulation per frame | 0.004 | 0.013 |
| Battle simulation per step, 17 units | 0.007 | 0.013 |
| Headless Chromium terrain draw interval | 49.8 | 51.5 |
| Headless Chromium battle draw interval | 33.3 | 35.1 |
| Headless WebKit terrain draw interval | 131 | 206 |
| Headless WebKit battle draw interval | 60 | 255 |

The two-core cloud WebKit run fell short of the 30 fps target in motion. Its battle timing also varied considerably from the earlier run. Keep the current size limits and profile on hardware before increasing them. In v0.4.0 the scene cached a viewport-sized sight texture, redrawing the terrain when sight, course or projection changed.

### Campaign and battle measurements for 0.5.0

The scene now retains the opaque canvas when the clamped camera projection is unchanged. A compass tap or ordered journey centers on the hero where possible, then follows at the edge of the central half of the viewport. Manual panning releases follow. Only projection changes reposition the static labels. The terrain must stay opaque while clearBeforeRender is disabled. The moving sight indicator is a 480 CSS pixel gradient with a gold boundary at 200 pixels scaled to the simulated radius. The dotted course is a rotated strip. Only moving elements request transform layers. Hidden groups still use the same visibility checks.

Repeat `node tests/profile.mjs` with the same preview. A four-second 4× Bluehaven journey now samples changes to the course style through MutationObserver and counts terrain paints separately. Earlier terrain paints coincided with moving frames. Both metrics indicate update cadence, not displayed frames. On 13 December 2026, neither browser repainted terrain during the sampled moving interval.

| Sample in milliseconds | Median | 95th percentile |
| --- | ---: | ---: |
| Campaign simulation per frame | 0.005 | 0.015 |
| Battle simulation per step, 2 / 8 / 17 units | 0.001 / 0.005 / 0.009 | 0.004 / 0.010 / 0.016 |
| Chromium course updates | 33.3 | 35.1 |
| Chromium battle draws | 33.4 | 37.5 |
| WebKit course updates | 59 | 172 |
| WebKit battle draws | 59 | 262 |

WebKit still misses the 33 ms target and shows spikes. This headless sample does not cover sustained zoomed scrolling, battery use or native Safari. Keep the 12-party and 17-unit limits pending device tests.

## Storage contract

Each origin has four localStorage keys beginning with `blade-banner:` and ending in Autosave, Slot 1, Slot 2 or Slot 3. Each value is JSON containing a millisecond timestamp in `time` and a `state` object. Version 1 contains position, optional destination and settlement name, minutes since day one at midnight, speed, gold, supplies, health, completed deliveries and an optional letter destination. Settlement names are durable identifiers in v1. Keep a mapping if names change. Pause, camera and dialogs are transient. Continue chooses the newest valid timestamp.

Version 2 replaces the top-level supplies field with inventory.supplies and adds inventory.honey, roster, nextId, morale, per-settlement pools, report and escortCutoff. The v1 migration constructs a fresh company and preserves existing position, destination, resources, letter, time, delivery count, health and speed. It does not write to storage. Manual slots remain v1 until explicitly overwritten. Validate the result, including pool caps, IDs, allowed roles and numeric bounds. Ignore unknown versions. tests/fixtures/courier-v1.json is a travelling courier record generated with the original simulation. Keep this fixture for future migrations.

Version 3 adds battles, prisoners, fought (field indices used today) and lastBattle, plus xp, wounded and speciality per roster entry. Keep the field array order stable or migrate its indices. Validate self-contained reports and role data before rendering. Load versions 1 and 2 into new objects with empty battle history and novice soldiers. tests/fixtures/company-v2.json was generated from the approved v0.2.0 simulation with a letter and four paid recruits. A promotion is permanent. Never infer experience from prior courier work.

Version 4 adds realm with seed, random, actors and up to 40 events. Each actor stores coordinates, goal, hunt target, return and truce times, supply or recruitment stock, trip and win counts and a nullable seen snapshot. Preserve the order of parties, places and fields. A destination can store a party ID with its last visible coordinates. A roaming report has a party ID in addition to the field tier. Validate IDs, bounds, observations, timestamps, event codes, stock and pursuit coordinates. Only trusted definitions supply display names. Load older campaigns through the v3 schema then create the population with seed 1729 at the saved minute. Never simulate missed time. The v3 fixture was created from the approved version by migrating company-v2 and resolving Sunmead Road.

Version 5 adds hero. A v4 campaign gains Rowan with Adventurer origin, two unspent points, zero progress, empty slots and no inferred relationships. Keep every v4 campaign field, including pursuit, seed, letter, roster and history. Validate names, known IDs, spending limits, perk eligibility and exclusivity, unique equipment ownership and slot membership, visits, relationship keys and unique historical companion IDs. The roads-v4 fixture was generated with the approved v0.4.0 simulation from the previous battle fixture during pursuit of Honey Cart. Versions 1–3 still migrate through the previous stages. Never overwrite old manual slots on load.

Autosave after hero changes, before and after battles, on pursuit orders and outcomes, roadside exchanges, company mutations, midnight, start, about every ten seconds of active play, named arrival, settlement transaction, exit to title and page hide. Manual slots are only written by player action. Validate numeric bounds and destination membership. Ignore invalid records independently and catch storage failures. Do not insert unvalidated user strings into the DOM. Next schema change should dispatch by version before validation, migrate a copy in memory, retain manual slots and exercise old fixtures in tests.

## Delivery

Vite rewrites HTML and CSS paths. Dynamic asset loads use import.meta.env.BASE_URL. Files in public are copied to dist, including required attribution. A renamed repository requires a base change, test URL change and README update. Avoid absolute site-root links in runtime code.

.github/workflows/pages.yml uses npm ci, simulation tests, a checked production build and Playwright on the actual project subpath. Only main uploads dist and deploys through the github-pages environment. The verify job has read permission. Only the deploy job requests Pages write and OIDC. Re-run an approved main build by workflow dispatch. Pages source selection and branch review protections are repository settings independent of the workflow.
