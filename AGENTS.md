# Working on Blade & Banner

The director uses an iPad and should never need a terminal. Handle setup, code, tests, deployment checks and routine decisions. Give direct GitHub links for any necessary intervention. Report verified facts, outstanding issues, what is playable, and the next task in plain English.

1. Read README.md, PROGRESS.md, ROADMAP.md, GAME_DESIGN.md, ARCHITECTURE.md and CHANGELOG.md before changing code. Inspect Git status and preserve user edits. Pick up from the latest approved milestone. Keep each change playable and avoid speculative rewrites.
2. Work on a feature branch from current main. Keep main for approved work. Open a pull request with scope, test evidence, save implications and limitations. Do not claim a deployment until the Pages job succeeds and the published game loads. Never commit secrets or build output.
3. Preserve Phaser, strict TypeScript, Vite and static hosting under /Blade-and-Banner/. Bundle all assets locally, document provenance and licenses, use original setting and art, and avoid paid dependencies and external AI services.
4. Keep simulation deterministic, independent from browser APIs and rendering. Use data definitions and stable identifiers. Persist durable state only. Validate loads, migrate old saves when practical and test compatibility before changing schemas.
5. Implement complete interactions. No fake controls, placeholder purchases or unsupported claims. Design touch first, support mouse and keyboard, and keep panels scrollable. Preserve all previous gameplay. Avoid per-frame DOM rebuilds and profile large populations before increasing limits.
6. Use Node 24. Run npm ci, npm test, npm run build, and npm run test:browser against the fresh build (browser setup in README). Add regression tests for changed rules and real browser flows. Check iPad landscape layouts, desktop, storage failures and the Pages base path. State exactly what did and did not run.
7. Update affected documentation and always refresh PROGRESS.md and CHANGELOG.md after a task. Keep package.json, package-lock.json, title version and release notes aligned. Record important decisions and unresolved risks for the next session.

## Campaign regression checks

Keep tests/fixtures/courier-v1.json as an unmodified legacy record. Maintain the full courier, recruitment, upkeep and reload journey alongside new scenarios. Do not reuse retired troop IDs or reorder the stored roster. Calculate costs and previews from the same definitions. Exercise time boundaries during both travel and settlement rest. Never test against a player's real browser saves.

## Battle regression checks

Preserve the v2 company fixture alongside the v1 courier. Keep battle state separate from campaign saves. Use the same fixed-step simulation for live and automatic play, and settle results once. Test interrupted encounters, retreat near midnight, roster changes, daily field locks, report replay and return to the map. When changing scale or rendering, run the repeatable profile described in ARCHITECTURE.md. Report browser measurements separately from actual device tests.

## Living world regression checks

Preserve tests/fixtures/battle-v3.json, the order of places, parties and battle fields, and the meaning of their saved numeric IDs. Migrate older saves when extending the population. Keep strategic decisions on whole campaign minutes and consume the seeded random stream only in the simulation. A hidden party must never update a sighting, identify an unseen target or generate a report about an unseen clash. Keep the 365-day idle check, interrupted pursuit replay, night visibility, terrain costs, roadside transactions and both battle paths in regression coverage. Check ordinary couriers and the daily contracts independently. Repeat the campaign and battle profile before increasing population or render work.

## Hero regression checks

Keep tests/fixtures/roads-v4.json as the active pursuit from v0.4.0. Protect old manual slots and do not infer hero progress from battle, visit or delivery history. Keep hero data IDs stable. Validate names and references before display, especially from storage. Derive effects from the hero, current roster and delivery cutoff, then snapshot modifiers once when creating battle units. Retain the tests for spending limits, slot validity, permanent choices, companion departure, repeat dealings and both battle modes. Use the existing roster ID and payroll for a companion. If pricing changes, share the quote with the actual transaction and cover shortages and goodwill together. Check the updated route, sight radius and touch targets on the Pages subpath. Do not use terrain draw count as the campaign frame rate. The scene can retain an entire frame while the party moves.
