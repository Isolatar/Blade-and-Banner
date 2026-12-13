# Progress · 0.5.0 · 13 December 2026

## Release status

- Milestone 4 merged in [PR #4](https://github.com/Isolatar/Blade-and-Banner/pull/4) at 9547010. The [main workflow](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49095114221) passed verification and deployment. A clean touch WebKit session on [GitHub Pages](https://isolatar.github.io/Blade-and-Banner/) showed v0.4.0. Rowan intercepted Ash Fox, won automatically and received 14 gold, one food and one prisoner. The chronicle entry persisted after reload.
- Milestone 5 is on codex/hero-progression for approval. The public version changes only after merge and successful Pages deployment. Verify that workflow and the public title, then try the named hero, companion, outfitter and reload journey from README.md in a clean browser.

## Playable on the milestone 5 branch

Create a named Adventurer, Gate warden, Hill guide or Guild scribe. Tap the hero or press H to open Character, Skills, Equipment and Bonds. First visits, battles, letter deliveries and new roadside dealings earn XP. Spend points and choose perks. Compare six items and equip one in each of three slots. Hero effects influence travel, rest, letters, bounties, direct battles and automatic outcomes.

Linn Farrow, Tor Alder and Sella Vale join through Bonds. Their roster entries participate in wages, injuries, promotions, loss and escort rules. Earn renown to attract recruits, build bonds on full courier trips or shared wins, and gain trust at destinations or goodwill with travelling parties. The twelve-party living world, fog, local reports and independent contracts remain active.

V5 reads v1–4 saves. Rowan begins with two unspent points and no retroactive rewards. Keep the old population, pursuit, chronicle, party, letter cutoff, resources, field locks and report when present. Manual slots stay intact until explicitly overwritten. Older builds cannot open v5. Progress is local to one browser and origin, so a private preview has separate saves. Reload during combat resumes the pre-battle snapshot when storage permits.

## Verification

- Clean dependency install, 40 Node simulation and save tests, strict TypeScript and production build. Coverage includes a 365-day idle campaign, v4 pursuit replay, XP and perk limits, invalid gear, companion eligibility and departure, relationship pricing and damage reductions in both battle modes.
- Browser suite against the built Pages path covers desktop Chromium, touch WebKit, older journeys, custom creation, a companion, a purchase, a win, levelling, reload, a legacy pursuit and denied storage. Pinch injection is Chromium-only. Consult the PR verification job for the release result.
- Updated the camera, route and sight display to retain terrain while the party moves across the center of the screen. In the four-second 4× sample neither browser repainted terrain after initial positioning. Median movement update intervals were 33.3 ms in Chromium and 59 ms in WebKit. See ARCHITECTURE.md for measurement changes, long frames and limitations.

## Limits and next steps

- WebKit still has long frames and misses a steady 30 fps in the cloud. A physical iPad was unavailable. Keep current limits of 12 parties and 17 battle units pending hardware tests.
- Routes still cross simplified terrain in straight lines. Use World when seals overlap. Fights remain optional. No offline progress. Personal equipment has fixed prices and no resale. Companions can be lost permanently. Relationships cover companions, individual travelling groups and delivery destinations. Political standing comes later.
- After release verification, start milestone 6 from ROADMAP.md. Link settlement production, demand, workshops, taxes, stock, trade goods, equipment and caravan transfers. Carry forward discounts and custody of goods. Test conservation, shortages, disruption, profitable routes, v5 migration and performance.
