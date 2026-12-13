# Progress · 0.4.0 · 13 December 2026

## Release status

- Milestone 3 merged in [PR #3](https://github.com/Isolatar/Blade-and-Banner/pull/3) at 2ed774c. The [main workflow](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49091874939) succeeded. A clean touch-enabled WebKit session loaded [GitHub Pages](https://isolatar.github.io/Blade-and-Banner/) at v0.3.0. Rowan won a live Sunmead Road battle and returned to the map with 64 health, 134 gold and eight food.
- Milestone 4 is on codex/living-vale for review. After merge, verify the new main workflow and public v0.4.0 title. Intercept Ash Fox, win a roadside encounter and check the chronicle after a reload. Never use a player's own save for testing.

## On the milestone 4 branch

Twelve parties travel, patrol, hunt, clash, regroup and resupply while Rowan moves, waits or rests. The world pauses in menus and battles. Travel costs, the day and night sight circle and last sightings are described in GAME_DESIGN.md. Tap a seal or open World. Follow a party until contact, trade, hire, hand in prisoners or challenge bandits in real time or automatically. The existing courier routes and independent daily contracts remain available.

Version 4 stores world state and the latest 40 local events. Older campaigns get a new population at their saved time. Roster, route, courier eligibility, battle progress and manual saves are retained. Older game versions cannot load v4 data. Saves stay local to one origin and browser. Reloading during battle still uses the pre-battle snapshot when available.

## Verification

A clean install, strict production build and 31 simulation and save tests passed. The updated idle test checks positions, completed trips and recovery times because a lord completed five patrols and returned to the same coordinates at the daily sample. Over 365 days with seed 71 all parties completed at least 145 trips. The final campaign took 5,415 bytes of JSON. Replayed an active pursuit across a save, verified fog at dusk and checked that contract and roaming rewards do not duplicate.

Browser coverage includes legacy journeys, pinch in Chromium, tablet layout changes, active pursuit, live and automatic roadside battles, denied storage, caravan supply, terrain estimates and the chronicle across reload. A pursuit check now waits for the visible contact dialog before reading the autosave. The performance check found slow WebKit rendering during travel. The map now retains unchanged terrain and caches fog. See ARCHITECTURE.md for the measured intervals and reproduction.

## Limits and next steps

- Straight paths cross simplified terrain districts. Nearby seals can overlap other markers. The World list always offers visible parties. Sighting locations are approximate. No forced fights or offline progress.
- The AI uses a lightweight strength contest. Rowan uses the existing meadow with up to nine company members and eight rivals. Caravan deliveries restore travelling stock. Production, pricing and political changes belong to later milestones.
- WebKit emulation does not establish physical iPad performance. Pinch injection runs only in Chromium. A physical iPad was unavailable.
- After release verification, start milestone 5 from ROADMAP.md. Establish hero identity and origins, attributes, skills, perks, equipment, companions and reputation. Preserve older campaigns as Rowan, separate permanent effects from transient battle state and verify measurable outcomes, invalid equipment and relationships after reload.
