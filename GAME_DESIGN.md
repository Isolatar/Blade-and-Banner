# Blade & Banner — game design

## Purpose and scope

An adventurer with no title crosses a contested river valley. A living realm should make a trader, hired captain, commander and eventual sovereign equally interesting to play. Let players see costs before acting, understand losses afterwards and recover from setbacks. Keep decisions readable at iPad scale. Prefer a few interconnected systems over decorative menus. All material after the current campaign section is a design target for later milestones.

## Current campaign · 0.3.0

Rowan starts between Amberholt and the river as a level-one, unaligned adventurer with 100 health, 120 gold and seven supplies. The sun shield marks the party. Health persists between encounters. Character level is still a starting statistic. The current loop combines exploration, courier income and optional battles. There is no final victory or defeat.

The Vale of Arven is divided by a ribbon of water. The two crowns maintain an uneasy truce through harvest gifts and sealed letters. Their colors distinguish ownership on the map. Geography is illustrative in this release.

| Crown | Culture | Town | Castle | Villages |
| --- | --- | --- | --- | --- |
| Valen, crimson | Grain growers, orchard keepers and upland shepherds | Amberholt | Kestrel Keep | Thornwick, Fallowden, Sunmead |
| Eastrill, blue | Weaver guilds, mountain guides and foresters | Bluehaven | Greyspire | Alderfen, Highmere, Bellfield |

Travel proceeds in a straight line at 90 map units per game hour. One real second equals 12 game minutes at normal speed. Midnight consumes one supply per person. Running out halves movement until resupplied. Nights run from 19:00 to 06:00. The clock runs while idle on the map, stops in menus or background tabs and never advances offline. A paused player may queue a trip. Arrival at a named destination opens the visit panel.

Each settlement has a local story, a food seller charging six gold, free eight-hour rest and courier work. Carry one letter at a time. The destination rotates among the opposite crown's five settlements, starting with the town. Pay 30 gold plus eligible escort bonuses only on delivery at the destination. This leaves a way to earn food even at zero gold. Travel and resource consequences survive save/load.

### Company rules

Rowan leads up to eight recruits. There are three roles. An escort earns the listed bonus only if present at both pickup and delivery. Dismissal and desertion remove eligibility. Recruiting an identical replacement cannot restore it. Participating soldiers can now earn a veteran specialisation.

| Unit | Role | Hire | Wage per day | Carrying bonus | Courier bonus |
| --- | --- | ---: | ---: | ---: | ---: |
| Vale Guard | Infantry | 12 gold | 2 gold | 4 kg | 4 gold |
| Pine Ranger | Archer | 18 gold | 3 gold | 5 kg | 6 gold |
| Hill Rider | Cavalry | 28 gold | 4 gold | 9 kg | 8 gold |

Local pools are independent. In the order above, towns have caps of 3/2/1, castles 2/1/2 and villages 3/1/0. Replenish one per offered role per midnight up to those caps. Each individual retains a serial number, origin and joining day. Dismissal has no refund.

**Food and belongings.** Rowan carries 18 kg plus the roster bonuses. One food costs six gold and weighs one kilogram. A two-kilogram honey cake costs nine gold and can be shared with recruits to restore up to ten morale. Cakes do not replace food. The letter weighs nothing. Reject purchases beyond capacity. Keep goods after a dismissal, desertion or v1 migration even if the pack becomes overloaded. Overload halves speed and stacks with the empty-food penalty. Excess items can be discarded with confirmation.

**Midnight.** Use available food and gold up to the amounts due, with no debt or negative stock. Morale starts at 75 and stays within 0–100. A shortage of food or wages costs 25 morale each, otherwise a company with recruits gains five. After a shortfall at 25 or below, the newest hire leaves. At most one recruit deserts per midnight. Being alone resets morale to 75. Solo couriers can still work while broke and hungry. Warnings and a daily report show the consequences.

### Battle contracts

The Blue Mantles are an independent company. Their blue livery does not represent a war with Eastrill. The map offers three opt-in encounters from anywhere, using one meadow arena with different opposing rosters. Each may be entered once per campaign day, even after a retreat. There are no random ambushes yet.

| Contract | Opponents | Gold | Food | Prisoners |
| --- | --- | ---: | ---: | ---: |
| Sunmead Road | One guard | 14 | 1 | 1 |
| Thornwick Trail | One guard, one archer and one rider | 38 | 2 | 1 |
| Crown Hill | Four guards, two archers and two riders | 90 | 4 | 3 |

**Command.** The player can send Rowan to a point, pursue a selected rival or engage the nearest rival. Rowan counters automatically in range. Recruits default to following. Issue orders to all or to infantry, archers or riders separately. Formation changes regroup the selection in place. Move takes a point then becomes Hold. Charge pursues opponents, Flank sends units on a side approach, and Follow tracks Rowan. If Rowan falls, the player retains command of surviving soldiers. Auto-resolve runs the same rules with Charge and nearest-rival decisions. Time expires after 120 seconds of active battle play.

**Field rules.** The gold rise gives 20% extra power. The marsh reduces movement to 52%. Nearby allies give a cohesion bonus of 14% damage reduction, shown by a light tick beside the bars. A flank hit gains 30%. Stamina drains while moving or fighting and recovers while stationary. Below 20 it reduces speed and power by 30%. Soldiers start with company morale. Each fallen ally reduces battle morale by 12. Below 40 morale reduces power by 20%. These values are early balance choices.

**Resolution.** One standing side wins. On timeout or voluntary retreat there is no loot or experience and losses stand. Victory adds five campaign morale and defeat costs ten for parties with recruits. Solo morale resets to 75. Rowan keeps remaining health or recovers to ten after falling. A downed recruit is lost permanently when the battle serial plus their service ID is divisible by three. Other participants at or below 30% health are wounded. Wounded recruits stay on the payroll, carry supplies and count for courier service but sit out subsequent battles until settlement rest. Removed soldiers lose escort eligibility. Loot can overload a pack. Prisoners can be handed over for eight gold each at any settlement.

**Progression.** Surviving participants earn two XP per victory and one XP for landing a hit during a completed victory or defeat. At four XP choose one permanent branch for any role. Warden adds 25 health. Vanguard adds five power. Changes apply in the next battle. The party panel identifies soldiers by persistent ID and shows readiness and XP.

## Long-term play

### The company

Extend the existing roster with longer service histories and individual morale, then expand the two veteran branches into deeper role-specific choices. Separate dismissed, injured, captured and fallen soldiers. Named companions have skills, equipment, relationships and opinions on command decisions. Overdue wages and hunger depress morale before desertion. A small party should remain useful through speed and reduced upkeep.

Character creation will give origins, attributes and tradeoffs. Award experience for leadership, exploration, trade and battle. Skills unlock perks and equipment choices. Reputation is personal and political, with settlement trust, clan standing and relationships recorded separately. Avoid a single mandatory career path.

### Conflict

Connect the existing battle simulation to autonomous campaign parties and local geography. Support negotiation where plausible, then offer withdrawal, simulated resolution or a real-time battlefield. Keep campaign results idempotent. Increase scale only after profiling.

### The living realm

Advance independent nobles, bandits, caravans and mercenaries through timed decisions. Parties need objectives, budgets, supplies and believable travel. Add terrain speed, crossings, fog of war and dated event history. Explain stale information by showing when a party was last seen. Record state and random seeds for repeatable tests.

Settlements produce, consume and store goods. Prices respond to stocks and demand. Caravans move actual goods and face wartime risk. Workshops transform inputs. Disruption creates shortages, higher food costs and contract opportunities. Taxes, wages and trade should move value between named accounts. Players see expected profit, carrying cost and travel risk before committing.

### Rule and legacy

Rulers negotiate alliances, war and treaties. Contracts can lead to vassalage, offices, grants and an independent crown. Keep obligations, political consequences and claims visible. Castles shelter garrisons. Towns collect taxes and support construction. Siege duration depends on supply, garrison, defensive works and siege investment. Transfers affect local prosperity, loyalty, ownership and revenue together.

Clans pursue marriages, succession and inheritance. Ageing creates turnover. Contested claims and disloyal vassals can produce rebellion or civil war. Permit continuation through an heir and preserve a chronicle of past rulers. Avoid irreversible surprises by showing likely heirs, disputed holdings and consequences before decisions.

## Presentation

Use painted terrain, parchment lettering, contrasting heraldry, gold trim and dark panels. Preserve map visibility, readable names and large hit areas. Pair color with labels or icons. Avoid hover-only actions. Give clear feedback for insufficient funds, blocked actions and unsaved progress. Future playtests should measure time to a first delivery, food pressure, value of different careers and how often setbacks end a campaign.
