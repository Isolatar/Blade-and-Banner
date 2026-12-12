# Blade & Banner — game design

## Purpose and scope

An adventurer with no title crosses a contested river valley. A living realm should make a trader, hired captain, commander and eventual sovereign equally interesting to play. Let players see costs before acting, understand losses afterwards and recover from setbacks. Keep decisions readable at iPad scale. Prefer a few interconnected systems over decorative menus. All material after the current campaign section is a design target for later milestones.

## Current campaign · 0.2.0

Rowan starts between Amberholt and the river as a level-one, unaligned adventurer with 100 health, 120 gold and seven supplies. The sun shield marks the party. Health and level are starting statistics only. The aim is open-ended exploration and earning money through courier work. There is no final victory or defeat.

The Vale of Arven is divided by a ribbon of water. The two crowns maintain an uneasy truce through harvest gifts and sealed letters. Their colors distinguish ownership on the map. Geography is illustrative in this release.

| Crown | Culture | Town | Castle | Villages |
| --- | --- | --- | --- | --- |
| Valen, crimson | Grain growers, orchard keepers and upland shepherds | Amberholt | Kestrel Keep | Thornwick, Fallowden, Sunmead |
| Eastrill, blue | Weaver guilds, mountain guides and foresters | Bluehaven | Greyspire | Alderfen, Highmere, Bellfield |

Travel proceeds in a straight line at 90 map units per game hour. One real second equals 12 game minutes at normal speed. Midnight consumes one supply per person. Running out halves movement until resupplied. Nights run from 19:00 to 06:00. The clock runs while idle on the map, stops in menus or background tabs and never advances offline. A paused player may queue a trip. Arrival at a named destination opens the visit panel.

Each settlement has a local story, a food seller charging six gold, free eight-hour rest and courier work. Carry one letter at a time. The destination rotates among the opposite crown's five settlements, starting with the town. Pay 30 gold plus eligible escort bonuses only on delivery at the destination. This leaves a way to earn food even at zero gold. Travel and resource consequences survive save/load.

### Company rules

Rowan leads up to eight recruits. There are three roles. An escort earns the listed bonus only if present at both pickup and delivery. Dismissal and desertion remove eligibility. Recruiting an identical replacement cannot restore it. There are no experience upgrades until battles arrive.

| Unit | Role | Hire | Wage per day | Carrying bonus | Courier bonus |
| --- | --- | ---: | ---: | ---: | ---: |
| Vale Guard | Infantry | 12 gold | 2 gold | 4 kg | 4 gold |
| Pine Ranger | Archer | 18 gold | 3 gold | 5 kg | 6 gold |
| Hill Rider | Cavalry | 28 gold | 4 gold | 9 kg | 8 gold |

Local pools are independent. In the order above, towns have caps of 3/2/1, castles 2/1/2 and villages 3/1/0. Replenish one per offered role per midnight up to those caps. Each individual retains a serial number, origin and joining day. Dismissal has no refund.

**Food and belongings.** Rowan carries 18 kg plus the roster bonuses. One food costs six gold and weighs one kilogram. A two-kilogram honey cake costs nine gold and can be shared with recruits to restore up to ten morale. Cakes do not replace food. The letter weighs nothing. Reject purchases beyond capacity. Keep goods after a dismissal, desertion or v1 migration even if the pack becomes overloaded. Overload halves speed and stacks with the empty-food penalty. Excess items can be discarded with confirmation.

**Midnight.** Use available food and gold up to the amounts due, with no debt or negative stock. Morale starts at 75 and stays within 0–100. A shortage of food or wages costs 25 morale each, otherwise a company with recruits gains five. After a shortfall at 25 or below, the newest hire leaves. At most one recruit deserts per midnight. Being alone resets morale to 75. Solo couriers can still work while broke and hungry. Warnings and a daily report show the consequences.

## Long-term play

### The company

Extend the existing roster with experience, wounds, individual morale and service. Split progression into infantry, archers and mounted roles with visible choices and costs. Separate dismissed, injured, captured and fallen soldiers. Named companions have skills, equipment, relationships and opinions on command decisions. Overdue wages and hunger depress morale before desertion. A small party should remain useful through speed and reduced upkeep.

Character creation will give origins, attributes and tradeoffs. Award experience for leadership, exploration, trade and battle. Skills unlock perks and equipment choices. Reputation is personal and political, with settlement trust, clan standing and relationships recorded separately. Avoid a single mandatory career path.

### Conflict

On contact, allow negotiation where plausible, withdrawal, simulated resolution or a real-time battlefield. Carry campaign participants and terrain into an encounter snapshot. Control Rowan directly and issue group orders with selection, movement, formations, charges and retreat. Individual agents manage movement, melee, ranged and mounted actions, fatigue, cohesion and morale. Terrain, approach direction and formation integrity matter. Resolve with one auditable report of injury, losses, prisoners, loot and experience. Apply results once. Start small and increase scale only after profiling.

### The living realm

Advance independent nobles, bandits, caravans and mercenaries through timed decisions. Parties need objectives, budgets, supplies and believable travel. Add terrain speed, crossings, fog of war and dated event history. Explain stale information by showing when a party was last seen. Record state and random seeds for repeatable tests.

Settlements produce, consume and store goods. Prices respond to stocks and demand. Caravans move actual goods and face wartime risk. Workshops transform inputs. Disruption creates shortages, higher food costs and contract opportunities. Taxes, wages and trade should move value between named accounts. Players see expected profit, carrying cost and travel risk before committing.

### Rule and legacy

Rulers negotiate alliances, war and treaties. Contracts can lead to vassalage, offices, grants and an independent crown. Keep obligations, political consequences and claims visible. Castles shelter garrisons. Towns collect taxes and support construction. Siege duration depends on supply, garrison, defensive works and siege investment. Transfers affect local prosperity, loyalty, ownership and revenue together.

Clans pursue marriages, succession and inheritance. Ageing creates turnover. Contested claims and disloyal vassals can produce rebellion or civil war. Permit continuation through an heir and preserve a chronicle of past rulers. Avoid irreversible surprises by showing likely heirs, disputed holdings and consequences before decisions.

## Presentation

Use painted terrain, parchment lettering, contrasting heraldry, gold trim and dark panels. Preserve map visibility, readable names and large hit areas. Pair color with labels or icons. Avoid hover-only actions. Give clear feedback for insufficient funds, blocked actions and unsaved progress. Future playtests should measure time to a first delivery, food pressure, value of different careers and how often setbacks end a campaign.
