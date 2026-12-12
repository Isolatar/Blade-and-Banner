# Blade & Banner

A single-player medieval sandbox for iPad landscape and desktop. Version 0.2.0 takes place in the Vale of Arven. Hire a company, carry letters between rival crowns and keep your people paid and fed.

**Play on GitHub Pages** [isolatar.github.io/Blade-and-Banner/](https://isolatar.github.io/Blade-and-Banner/). The site follows approved changes on main. A pull request preview can be ahead of the live version. See [Actions](https://github.com/Isolatar/Blade-and-Banner/actions/workflows/pages.yml) for current status.

## First journey

Open the game in Safari in landscape. Choose **New Game**. Tap **Amberholt**, west of your red shield, then **Travel here**. Select **4×** to speed up the journey. On arrival choose **Recruit & manage party**, hire one Vale Guard for 12 gold and return to Amberholt. Take a letter to Bluehaven and leave. Tap the blue town east of the river or find it in the folded map directory. Travel there and deliver your letter for 34 gold if your guard stayed for the trip. Travelling alone earns 30 gold.

- Tap land to travel. Tap the route at lower left to stop. Drag to pan and pinch to zoom. The compass finds your party.
- Tap Rowan for statistics. The top counters show health, gold and individual food portions. Buy food at any settlement. Travel slows at zero supplies.
- Pause or adjust speed below the map. Opening a panel pauses time. Desktop controls include the mouse wheel, arrows or WASD for panning, C to center, + and − to zoom, Space to pause, 1/2/4 for speed and Esc for menus. Tab and Enter activate buttons.
- The upper-right menu saves and loads campaigns. Continue chooses the newest valid record. A new game replaces the autosave. Keep a manual slot for campaigns you want to revisit. Saves are local to this site, device and browser. Private browsing or clearing site data can erase progress.

## Your company

Tap the **people icon** near the upper right. The number includes Rowan. On a keyboard use P for Party and I for Inventory.

- **Party** lists each recruit, where they joined, their role, daily wage and carrying capacity. Dismissal is permanent and reduces carrying space. Your newest recruit leaves first if a shortage drops morale to 25 or lower.
- **Inventory** shows food, honey cakes and pack weight. In settlements, buy food individually or in packs of five. Sharing a cake restores up to ten morale. Overloading halves speed. Discarding always asks for confirmation.
- **Recruit** appears in settlements. Compare the available pool, how many you can hire, the price and the escort bonus. Hiring before accepting a letter earns extra gold if that recruit stays until delivery.
- **Midnight** consumes one food per person and charges all wages. Watch for a red warning. Tap it to review the company. Either shortfall costs 25 morale. A well-supplied day restores five morale. Check Party for the latest midnight report.

Saves from v0.1.0 load automatically with Rowan travelling alone and all existing food, gold and progress. Old manual slots keep their original data until you save over them. New saves require v0.2.0 or later. The private preview and GitHub Pages store progress separately.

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

Use `npm run dev` for development or `npm run preview` for the production build. Follow Vite's link ending in /Blade-and-Banner/. Browser tests start a preview server on port 4173.

Read [AGENTS](AGENTS.md), [design](GAME_DESIGN.md), [architecture](ARCHITECTURE.md), [roadmap](ROADMAP.md), [progress](PROGRESS.md) and [history](CHANGELOG.md).

## Credits

Original world, heraldry and settlement vectors. The title illustration and terrain were generated for this project with OpenAI image generation and compressed to WebP. No generation service runs in the game. [Phaser](public/Phaser-LICENSE.txt) is MIT licensed. [Cinzel](public/Cinzel-LICENSE.txt) is distributed under SIL OFL 1.1 through Fontsource.
