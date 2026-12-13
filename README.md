# Blade & Banner

A single-player medieval sandbox for iPad landscape and desktop. In version 0.5.0, choose a name and origin in the Vale of Arven. Follow caravans, earn the trust of towns, recruit companions and lead your company in real-time encounters.

**Play on GitHub Pages** [isolatar.github.io/Blade-and-Banner/](https://isolatar.github.io/Blade-and-Banner/). The site follows approved changes on main. A pull request preview can be ahead of the live version. See [Actions](https://github.com/Isolatar/Blade-and-Banner/actions/workflows/pages.yml) for current status.

## First journey

Open the game in Safari in landscape. Choose **New Game**, keep Rowan the Adventurer for this example and tap **Begin journey**. Tap **Amberholt**, west of your red shield, then **Travel here**. Select **4×** to speed up the journey. On arrival choose **Recruit & manage party**, hire one Vale Guard for 12 gold and return to Amberholt. Take a letter to Bluehaven and leave. Tap the blue town east of the river or find it in the folded map directory. Travel there and deliver your letter for 34 gold if your guard stayed for the trip. Travelling alone earns 30 gold.

- Tap land to travel. Tap the route at lower left to stop. Drag to pan and pinch to zoom. The compass finds your party.
- Tap your name to see your character. A plus sign means you can spend a point or choose a perk. The top counters show health, gold and individual food portions. Buy food at any settlement. Travel slows at zero supplies.
- Pause or adjust speed below the map. Opening a panel pauses time. Desktop controls include the mouse wheel, arrows or WASD for panning, C to center, + and − to zoom, Space to pause, 1/2/4 for speed and Esc for menus. Tab and Enter activate buttons.
- The upper-right menu saves and loads campaigns. Continue chooses the newest valid record. A new game replaces the autosave. Keep a manual slot for campaigns you want to revisit. Saves are local to this site, device and browser. Private browsing or clearing site data can erase progress.

## Make the hero your own

1. Pick a name and choose Adventurer to spend two points yourself. Gate warden starts with more power, Hill guide travels faster and Guild scribe earns more from letters. Tap your name or press **H** to review the effects.
2. Visit Amberholt. **Visit outfitter** lets you buy and wear a padded coat for 24 gold. **Bonds** lets you recruit Linn Farrow there for another 24. She costs three gold and one food each midnight. Tap **Return to map**.
3. Choose **Battles → Sunmead Road → Auto-resolve** or lead the battle yourself. A first visit earns two Wayfinding XP. A victory adds four Valor XP. Together these reach level two. Tap your name to spend a point, then choose **Skills** and learn either Iron will or Captain. Perks and attribute points are permanent.
4. Open **Equipment** to change outfits, footwear and charms. Buy at any settlement and switch owned items anywhere on the campaign map. Open **Bonds** to find other companions, check your renown, review trust earned on deliveries and see better offers from repeat roadside dealings. Dismissed, fallen or deserted companions cannot be rehired.

## Meet a travelling party

Tap **World** near the lower left or press **R**. The number on the button counts parties within sight. The illuminated circle around your shield shrinks at night. All ten settlements stay on the map. The chronicle lists the last 40 local events, and **Last seen** shows where you last saw a party.

1. Start a new campaign and open World promptly. Choose **Ash Fox** or tap the dark bandit seal on the river. Select **Intercept party** and wait for contact. If you paused the clock, tap play. Interception replaces the current route. Tap the route to stop. Losing sight also stops the chase.
2. Choose **Challenge bandits**, then **Lead battle** or **Auto-resolve**. You can also walk away. A win scatters the band for 8–12 game hours. Retreat or defeat gives you a three-hour truce with that band. Open World again to see your report.
3. Look for a green cart to buy food, a horse to hire a guard or a crown to collect prisoner bounties. If several seals overlap, select from the World list. A party may be elsewhere by the time you return.

Terrain changes travel time. Between Amberholt and Bluehaven, Willow Ford is the quickest river crossing. Hills, woods and mountains slow all parties. Select a settlement for an estimate at your current pace. Midnight food and payroll changes may affect arrival.

## Your first battle

Choose **Battles** on the map, then **Sunmead Road → Lead battle**. This is a one-on-one encounter if you travel alone. You can also choose **Auto-resolve** to let the computer command everyone. Crown Hill has eight opponents and carries a serious risk of permanent losses.

1. You start paused. Your hero wears a gold crown. Your company wears red and the Blue Mantles wear blue. Tap **Engage** to select the nearest rival or tap a specific rival. Tap **Fight**. Your hero pursues the target and fights automatically in range. Tap open ground to move freely.
2. With recruits, choose All or a troop group. Tap **Formation** to cycle line, wedge and spread. **Move** uses your next field tap. Other orders are Follow, Hold, Charge and Flank. Change orders while paused or during play.
3. Check the health and stamina bars. The rise increases power and the marsh slows movement. Pause to plan or confirm **Retreat** to leave. After two minutes an unfinished encounter ends in retreat.
4. Check the report for injuries, casualties and rewards. Hand prisoners over in a settlement for a base eight gold each. Eight hours of rest heals injured recruits and restores 20 hero health before bonuses, up to 100. Open **Party** to promote soldiers at four XP. A Warden gains 25 maximum health and a Vanguard gains five power.

The three Blue Mantle contracts refresh at midnight independently of roaming bandits. Campaign time stops during fights. Reloading in the middle of a battle returns to the pre-battle autosave if browser storage is available. After a result, the game autosaves the updated campaign. Viewing the report again never repeats the payout.

Keyboard controls include **B** to open Battles, **WASD** or arrows for movement, **E** to engage, **Space** to pause and **Esc** for the retreat prompt.

## Your company

Tap the **people icon** near the upper right. The number includes your hero. On a keyboard use P for Party and I for Inventory.

- **Party** lists each recruit, where they joined, their role, daily wage and carrying capacity. Dismissal is permanent and reduces carrying space. Your newest recruit leaves first if a shortage drops morale to 25 or lower.
- **Inventory** shows food, honey cakes and pack weight. In settlements, buy food individually or in packs of five. Sharing a cake restores up to ten morale. Overloading halves speed. Discarding always asks for confirmation.
- **Recruit** appears in settlements. Compare the available pool, how many you can hire, the price and the escort bonus. Hiring before accepting a letter earns extra gold if that recruit stays until delivery.
- **Midnight** consumes one food per person and charges all wages. Watch for a red warning. Tap it to review the company. Either shortfall costs 25 morale. A well-supplied day restores five morale. Check Party for the latest midnight report.

Saves from v0.1.0 through v0.4.0 load automatically. You keep your company, supplies, route, letters and battle records. A v0.4.0 campaign also keeps its travellers and chronicle. Earlier worlds gain a population at their saved time. Rowan starts as an Adventurer with two points to spend. Hero XP begins when you resume. Old manual slots keep their original data until you save over them. New saves require v0.5.0 or later. The private preview and GitHub Pages store progress separately.

## Publishing from an iPad

Pages is already configured for GitHub Actions.

1. Review the milestone pull request and merge when the checks pass. Every push to main runs tests and deploys the verified build. Pull requests only run checks. Approval remains a human review step.
2. Open the [workflow](https://github.com/Isolatar/Blade-and-Banner/actions/workflows/pages.yml) and follow the site link in the successful deploy job. If Pages was enabled after a failed attempt, open the run and select **Re-run all jobs**.

No local installation is needed to play. The address and Vite base path depend on the repository name.

## Developer checks

Use Node 24 and npm. Run these from the repository root.

```sh
npm ci
npm test
npm run build
npx playwright install --with-deps chromium webkit
npm run test:browser
```

Use `npm run dev` for development or `npm run preview` for the production build. Follow Vite's link ending in /Blade-and-Banner/. Browser tests start a preview server on port 4173. To repeat the optional performance check, keep the production preview running on that port and run `node tests/profile.mjs` separately.

Read [AGENTS](AGENTS.md), [design](GAME_DESIGN.md), [architecture](ARCHITECTURE.md), [roadmap](ROADMAP.md), [progress](PROGRESS.md) and [history](CHANGELOG.md).

## Credits

Original world, heraldry and settlement vectors. The title illustration, campaign terrain, battlefield meadow and character sprite sheet were generated for this project with OpenAI image generation and compressed to WebP. No generation service runs in the game. [Phaser](public/Phaser-LICENSE.txt) is MIT licensed. [Cinzel](public/Cinzel-LICENSE.txt) is distributed under SIL OFL 1.1 through Fontsource.
