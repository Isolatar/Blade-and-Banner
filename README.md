# Blade & Banner

A single-player medieval sandbox for iPad landscape and desktop. Version 0.1.0 takes place in the Vale of Arven. Carry letters between rival crowns, earn gold and keep food in your pack.

**Planned Pages address** [isolatar.github.io/Blade-and-Banner/](https://isolatar.github.io/Blade-and-Banner/). Availability depends on the first successful deployment. See [Actions](https://github.com/Isolatar/Blade-and-Banner/actions/workflows/pages.yml) for current status.

## First journey

Open the game in Safari in landscape. Choose **New Game**. Tap **Amberholt**, west of your red shield, then **Travel here**. Select **4×** to speed up the journey. On arrival take a letter to Bluehaven and leave. Tap the blue town east of the river or find it in the folded map directory. Travel there and deliver your letter for 30 gold.

- Tap land to travel. Tap the route at lower left to stop. Drag to pan and pinch to zoom. The compass finds your party.
- Tap Rowan for statistics. The top counters show health, gold and days of food. Buy food at any settlement. Travel slows at zero supplies.
- Pause or adjust speed below the map. Opening a panel pauses time. Desktop controls include the mouse wheel, arrows or WASD for panning, C to center, + and − to zoom, Space to pause, 1/2/4 for speed and Esc for menus. Tab and Enter activate buttons.
- The upper-right menu saves and loads campaigns. Continue chooses the newest valid record. A new game replaces the autosave. Keep a manual slot for campaigns you want to revisit. Saves are local to this site, device and browser. Private browsing or clearing site data can erase progress.

## Publishing from an iPad

1. In [Pages settings](https://github.com/Isolatar/Blade-and-Banner/settings/pages), set **Build and deployment → Source** to **GitHub Actions** once.
2. Review the milestone pull request and merge when the checks pass. Every push to main runs tests and deploys the verified build. Pull requests only run checks. Approval remains a human review step.
3. Open the [workflow](https://github.com/Isolatar/Blade-and-Banner/actions/workflows/pages.yml) and follow the site link in the successful deploy job. If Pages was enabled after a failed attempt, open the run and select **Re-run all jobs**.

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
