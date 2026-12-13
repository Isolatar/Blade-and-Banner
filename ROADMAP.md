# Release roadmap

Every milestone ends in a playable build. Keep previous campaigns working, test the new rules, rerun all previous checks, update documentation, review on a feature branch and deploy only after approval on main. Each version below is a target, subject to playtesting.

## 1 · 0.1.0 · The Vale of Arven

Released on GitHub Pages. [Deployment verification](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49033920015) passed.

Launch, start a campaign, explore two kingdoms with two towns, two castles and six villages, inspect a location, travel and interact there. Display status, food, gold and a clock with pause and 1×/2×/4×. Pan and zoom with touch and desktop input. Keep an autosave and three manual slots. Verify reload and a full journey in WebKit and Chromium. Build and test through GitHub Actions and verify the public Pages link after first deployment.

## 2 · 0.2.0 · A company of travellers

Released on GitHub Pages. [Deployment verification](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49035892806) passed.

1. Add stable troop and item definitions plus persistent roster and inventory entries. Migrate v1 campaigns with Rowan alone, retaining all existing assets, location, travel, time and active deliveries.
2. Put priced recruits in local pools with capped replenishment. Allow inspecting, hiring and dismissing. Show affordable counts and enforce funds and party capacity at purchase.
3. Display party roles, food, wages, morale and carrying capacity. Implement item quantities, weight and discard confirmation. Keep supply purchases and consumption consistent with the inventory.
4. Charge upkeep at a documented time. Warn before shortages, make morale and desertion predictable and permit recovery as a solo traveller. Reserve earned troop upgrades for battle experience.

Pass when a player can hire, inspect, carry items, travel across midnight, pay wages, see a shortage consequence, dismiss and save/reload. Check migration, negative balances, zero recruits, insufficient funds, duplicate charges, full inventory and frame-rate independence. Run a touch journey with a party.

## 3 · 0.3.0 · Battlefield command

Released on GitHub Pages. [Deployment verification](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49091874939) passed. Three optional contracts share a single battlefield. Maximum tested configuration is nine versus eight. Repeat the checks in ARCHITECTURE.md before increasing that limit, using device data when available.

Offer opt-in encounters, direct character movement, individual agents, infantry, archers, cavalry, terrain, fatigue, cohesion, formation orders, charges, flanking and retreat. Add auto-resolution, prisoners, injuries, persistent soldier experience, branching upgrades and loot. Pass when both battle modes return one consistent result to the campaign without duplicated rewards. Measure performance at small sizes and record the safe limit before expanding.

## 4 · 0.4.0 · Roads in motion

Released on GitHub Pages. [Deployment verification](https://github.com/Isolatar/Blade-and-Banner/actions/runs/49095114221) passed. Confirmed v0.4.0, an Ash Fox victory and its chronicle entry after reload in a clean WebKit session.

Add seeded objectives for lords, bandits, mercenaries and caravans. Expand geography, route costs, fog of war and dated events. Pass when factions act without player intervention, terrain changes arrival times, unseen movements stay hidden and identical seeds replay across save/load. Run a long idle campaign to detect stranded parties.

## 5 · 0.5.0 · A name of your own

Implemented on codex/hero-progression for review. The release check after merge is to start a named hero on the public site, recruit Linn at Amberholt, buy a coat, win Sunmead Road and retain the perk, equipment and bond through Continue.

Create a hero and origins, attributes, skill experience, perks, equipment, companions and reputation. Pass when a perk and equipment change produce measurable outcomes, invalid equipment is rejected and relationships and progress survive reload.

## 6 · 0.6.0 · The caravan economy

Link production, consumption, shortages, workshops, equipment, trade goods, taxes and caravan exchange. Pass when scarce stock raises prices, a player can profit from transport, a disrupted route alters supply and transactions conserve inventory and funds.

## 7 · 0.7.0 · Oaths and crowns

Add autonomous rulers, diplomacy, war, peace, alliances, contracts, vassalage and kingdom creation. Model territorial control and ownership transitions. Pass when an unaffiliated character can take a contract, join or found a realm, change territory and conclude peace. Check treaty consistency and hostile actions against allies.

## 8 · 0.8.0 · Walls and stewardship

Resolve sieges of towns and castles with preparation, supplies, defensive works and garrisons. Add construction, prosperity, loyalty and tax choices. Pass when both defence and capture update ownership, recruitment, local accounts and the chronicle once. Verify interrupted sieges across saves.

## 9 · 0.9.0 · Houses and heirs

Introduce family trees, clans, ageing, inheritance, claims, rebellions and civil wars. Pass when the player can continue through an heir, disputed claims produce explainable conflicts and multi-generation simulations preserve legal relationships and holdings.

## 10 · 1.0.0 · Release candidate

Refine art, guidance, balance, accessibility and input. Profile pathfinding, rendering, memory and save latency on representative iPads. Increase battle sizes toward hundreds only where measured frame times support them. Publish tested limits. Pass full regression, long-campaign, migration, and deployment checks. Record real-device results separately from emulation.
