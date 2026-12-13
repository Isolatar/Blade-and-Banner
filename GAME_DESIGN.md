# Blade & Banner — game design

## Purpose and scope

An adventurer with no title crosses a contested river valley. A living realm should make a trader, hired captain, commander and eventual sovereign equally interesting to play. Let players see costs before acting, understand losses afterwards and recover from setbacks. Keep decisions readable at iPad scale. Prefer a few interconnected systems over decorative menus. All material after the current campaign section is a design target for later milestones.

## Current campaign · 0.5.0

Your hero starts between Amberholt and the river at level one with no allegiance, 100 health, 120 gold and seven supplies. The sun shield marks the party. Health persists between encounters. Exploration, courier work, meeting travellers and optional battles shape your character. There is no final victory or defeat.

The Vale of Arven is divided by a ribbon of water. The two crowns maintain an uneasy truce through harvest gifts and sealed letters. Their colors distinguish ownership on the map. Terrain districts change travel time. All ten settlements remain known.

| Crown | Culture | Town | Castle | Villages |
| --- | --- | --- | --- | --- |
| Valen, crimson | Grain growers, orchard keepers and upland shepherds | Amberholt | Kestrel Keep | Thornwick, Fallowden, Sunmead |
| Eastrill, blue | Weaver guilds, mountain guides and foresters | Bluehaven | Greyspire | Alderfen, Highmere, Bellfield |

Travel proceeds in a straight line at a base speed of 90 map units per game hour. One real second equals 12 game minutes at normal speed. Midnight consumes one supply per person. Running out halves movement until resupplied. Nights run from 19:00 to 06:00. The clock runs while idle on the map, stops in menus or background tabs and never advances offline. A paused player may queue a trip. Arrival at a named destination opens the visit panel.

Each settlement has a local story, a food seller charging six gold, free eight-hour rest and courier work. Carry one letter at a time. The destination rotates among the opposite crown's five settlements, starting with the town. Pay 30 gold plus eligible escort, hero and trust bonuses only on delivery at the destination. This leaves a way to earn food even at zero gold. Travel and resource consequences survive save/load.

### A name of your own

Name the hero in up to 18 characters. Rowan the Adventurer is the default for new and returning players. Adventurers can assign two points. Gate wardens have two Might, Hill guides have two Stride and Guild scribes have two Voice. These points are already assigned. Each six XP across all skills gains a level and a point until level 14. Each attribute caps at five including the origin bonus. A point of Might adds two power, Stride adds 5% travel and 3% field speed, and Voice adds three gold per letter.

Each skill grants a passive rank every six XP, up to three ranks. At four XP in a skill choose one of its two permanent perks. Attribute spending and perk choices require confirmation.

| Skill | How to earn XP | Per rank | Perk choices |
| --- | --- | --- | --- |
| Valor | 4 per victory against a band or in a contract | +1 hero power | Iron will reduces damage by 2 per hit. Captain adds 2 power to every recruit. |
| Wayfinding | 2 on first arrival by a named route to each settlement | +3% travel | Trailblazer adds 12% travel. Herbalist adds 20 health per rest. |
| Commerce | 4 per delivered letter, 1 for the first successful deal with each travelling group | +1 gold per letter | Envoy pays 10 more per letter. Keeper pays 4 more per prisoner. |

**Equipment.** Every settlement sells the same six items at fixed prices. A purchase equips the item. Swapping or removing an owned item is free outside battle and retains it in the collection. Equipment has no pack weight or resale value. Effects in a slot are exclusive. Add percentage bonuses together before applying terrain and supply modifiers. Subtract protection after rounding a hit, with at least one damage.

| Slot | First choice | Second choice |
| --- | --- | --- |
| Outfit | Padded coat, 24 gold, 2 protection | River mail, 54 gold, 4 protection and 5% slower travel |
| Footwear | Wayfarer boots, 18 gold, +10% travel speed | Red greaves, 32 gold, +15% field speed |
| Charm | Sun brooch, 28 gold, +4 power | Guild seal, 30 gold, +6 per letter |

**Standing.** Win a battle for two renown or deliver a letter for one. Trust is specific to the receiving settlement. Each previous letter there adds two gold on delivery up to ten. A purchase, hire or prisoner handover builds one goodwill with that particular travelling group. At two and four dealings, future sales to you cost one gold less per tier, or a lord pays one gold more per prisoner per tier. Meeting a party without a transaction earns nothing.

**Companions.** Each can join once through Bonds at their home. They are separate from local recruit pools. All roster limits, role wages, carrying bonuses, promotion, recovery, dismissal and mortality rules apply. Each victory they fight in and survive and each full courier trip adds one bond up to five. Each bond adds one power to that companion. A wound suspends battle service. Travel and settlement benefits last until departure, which is permanent.

| Companion | Home | Role | Renown | Fee | Benefit |
| --- | --- | --- | ---: | ---: | --- |
| Linn Farrow | Amberholt | Ranger | 0 | 24 | +5% travel |
| Tor Alder | Kestrel Keep | Guard | 1 | 18 | +10 health per rest |
| Sella Vale | Bluehaven | Rider | 2 | 34 | +5 gold for a full escort trip |

### Roads in motion

New campaigns share a starting scene. The seed determines later destinations, outcomes of encounters between travellers and regrouping times. Each party travels independently while the hero moves, waits or rests.

| Travellers | Objective | Base terms with the hero |
| --- | --- | --- |
| Lady Merewen of Valen, Lord Oswin and Lady Iseld of Eastrill | Patrol their own crown’s settlements and pursue bandits | Pay eight gold per prisoner |
| Copper Lances and Flint Company | Patrol either kingdom and pursue bandits | Offer one Vale Guard per stop, at the normal price and wage |
| Honey Cart, Juniper Guild and Salt Train | Deliver goods to the other kingdom, then choose a return stop | Sell up to five spare food at six gold each per stop |
| Ash Fox, Hollow Men, Moor Crows and Reed Jackals | Roam on both banks and hunt caravans | Fight on request, with one, three, eight and three rivals respectively |

Patrols react within 155 map units and bandits pursue caravans within 125. Reconsider targets every ten game minutes. When a pursuer reaches 18 units, resolve a quick contest based on strength and a seeded roll. The loser leaves the map and regroups at its starting point 8–12 hours later. Patrols return to their travel objectives after the chase. Caravan deliveries restore roadside stock. Town prices, political control and war remain unchanged.

**Terrain and sight.** Plains use full pace, hills 80%, forests 70% and mountains 55%. The Arven costs half speed except for 85% at Willow Ford. Costs apply to every traveller, on top of the player’s supply and pack penalties. Terrain districts approximate the painted geography. No part of the map is impassable. The hero sees moving parties within 265 units, reduced to 155 from 19:00 until 06:00. A sighting retains only its date and last observed position. The chronicle remembers the last 40 witnessed events with their nearest settlement. Moving the camera reveals nothing.

**Interception.** Select a visible seal or the World list to replace the current route with a pursuit. Recalculate it once per minute. Stop at contact within 48 units, on loss of sight or when cancelled. All roadside interactions are optional. Only bandits offer combat. Their strength chooses the corresponding roster and payout from the table below. The same battle rules, command options and lasting consequences apply. Disperse defeated bandits as above. A loss or retreat prevents another challenge for three hours. No daily contract is consumed.

### Company rules

The hero leads up to eight recruits. There are three roles. An escort earns the listed bonus only if present at both pickup and delivery. Dismissal and desertion remove eligibility. Recruiting an identical replacement cannot restore it. Participating soldiers can now earn a veteran specialisation.

| Unit | Role | Hire | Wage per day | Carrying bonus | Courier bonus |
| --- | --- | ---: | ---: | ---: | ---: |
| Vale Guard | Infantry | 12 gold | 2 gold | 4 kg | 4 gold |
| Pine Ranger | Archer | 18 gold | 3 gold | 5 kg | 6 gold |
| Hill Rider | Cavalry | 28 gold | 4 gold | 9 kg | 8 gold |

Local pools are independent. In the order above, towns have caps of 3/2/1, castles 2/1/2 and villages 3/1/0. Replenish one per offered role per midnight up to those caps. Each individual retains a serial number, origin and joining day. Dismissal has no refund.

**Food and belongings.** The hero carries 18 kg plus the roster bonuses. One food costs six gold and weighs one kilogram. A two-kilogram honey cake costs nine gold and can be shared with recruits to restore up to ten morale. Cakes do not replace food. The letter weighs nothing. Reject purchases beyond capacity. Keep goods after a dismissal, desertion or v1 migration even if the pack becomes overloaded. Overload halves speed and stacks with the empty-food penalty. Excess items can be discarded with confirmation.

**Midnight.** Use available food and gold up to the amounts due, with no debt or negative stock. Morale starts at 75 and stays within 0–100. A shortage of food or wages costs 25 morale each, otherwise a company with recruits gains five. After a shortfall at 25 or below, the newest hire leaves. At most one recruit deserts per midnight. Being alone resets morale to 75. Solo couriers can still work while broke and hungry. Warnings and a daily report show the consequences.

### Battle contracts

The Blue Mantles are an independent company. Their blue livery does not represent a war with Eastrill. The map offers three opt-in encounters from anywhere, using one meadow arena with different opposing rosters. Each may be entered once per campaign day, even after a retreat. The player chooses when to fight.

| Contract | Opponents | Gold | Food | Prisoners |
| --- | --- | ---: | ---: | ---: |
| Sunmead Road | One guard | 14 | 1 | 1 |
| Thornwick Trail | One guard, one archer and one rider | 38 | 2 | 1 |
| Crown Hill | Four guards, two archers and two riders | 90 | 4 | 3 |

**Command.** The player can send the hero to a point, pursue a selected rival or engage the nearest rival. The hero counters automatically in range. Recruits default to following. Issue orders to all or to infantry, archers or riders separately. Formation changes regroup the selection in place. Move takes a point then becomes Hold. Charge pursues opponents, Flank sends units on a side approach, and Follow tracks the hero. If the hero falls, the player retains command of surviving soldiers. Auto-resolve runs the same rules with Charge and nearest-rival decisions. Time expires after 120 seconds of active battle play.

**Field rules.** The gold rise gives 20% extra power. The marsh reduces movement to 52%. Nearby allies give a cohesion bonus of 14% damage reduction, shown by a light tick beside the bars. A flank hit gains 30%. Stamina drains while moving or fighting and recovers while stationary. Below 20 it reduces speed and power by 30%. Soldiers start with company morale. Each fallen ally reduces battle morale by 12. Below 40 morale reduces power by 20%. These values are early balance choices.

**Resolution.** One standing side wins. On timeout or voluntary retreat there is no loot or experience and losses stand. Victory adds five campaign morale and defeat costs ten for parties with recruits. Solo morale resets to 75. The hero keeps remaining health or recovers to ten after falling. A downed recruit is lost permanently when the battle serial plus their service ID is divisible by three. Other participants at or below 30% health are wounded. Wounded recruits stay on the payroll, carry supplies and count for courier service but sit out subsequent battles until settlement rest. Removed soldiers lose escort eligibility. Loot can overload a pack. Prisoners can be handed over for a base eight gold each at any settlement.

**Progression.** Surviving recruits earn two XP per victory and one XP for landing a hit during a completed victory or defeat. At four XP choose one permanent branch for any role. Warden adds 25 health. Vanguard adds five power. Changes apply in the next battle. The party panel identifies soldiers by persistent ID and shows readiness and XP.

## Long-term play

### The company

Extend the existing roster with longer service histories and individual morale, then expand the two veteran branches into deeper role-specific choices. Separate dismissed, injured, captured and fallen soldiers. Named companions have skills, equipment, relationships and opinions on command decisions. Overdue wages and hunger depress morale before desertion. A small party should remain useful through speed and reduced upkeep.

Extend personal reputation into politics. Track clan standing separately from local trust, party goodwill and companion bonds. Grow the skill system as new careers open. Avoid a single mandatory career path.

### Conflict

Expand the range of encounters with local battlefields. Support negotiation where plausible, then offer withdrawal, simulated resolution or a real-time battlefield. Keep campaign results idempotent. Increase scale only after profiling.

### The living realm

Extend the existing travel objectives and dated sightings with budgets, supplies and political consequences. Preserve repeatable campaign simulation across saves.

Settlements produce, consume and store goods. Prices respond to stocks and demand. Caravans move actual goods and face wartime risk. Workshops transform inputs. Disruption creates shortages, higher food costs and contract opportunities. Taxes, wages and trade should move value between named accounts. Players see expected profit, carrying cost and travel risk before committing.

### Rule and legacy

Rulers negotiate alliances, war and treaties. Contracts can lead to vassalage, offices, grants and an independent crown. Keep obligations, political consequences and claims visible. Castles shelter garrisons. Towns collect taxes and support construction. Siege duration depends on supply, garrison, defensive works and siege investment. Transfers affect local prosperity, loyalty, ownership and revenue together.

Clans pursue marriages, succession and inheritance. Ageing creates turnover. Contested claims and disloyal vassals can produce rebellion or civil war. Permit continuation through an heir and preserve a chronicle of past rulers. Avoid irreversible surprises by showing likely heirs, disputed holdings and consequences before decisions.

## Presentation

Use painted terrain, parchment lettering, contrasting heraldry, gold trim and dark panels. Preserve map visibility, readable names and large hit areas. Pair color with labels or icons. Avoid hover-only actions. Give clear feedback for insufficient funds, blocked actions and unsaved progress. Future playtests should measure time to a first delivery, food pressure, value of different careers and how often setbacks end a campaign.
