# side-effects

[Play Side Effects](https://jayjonesvip.github.io/side-effects/play.html) · [Read the origin comic](https://jayjonesvip.github.io/side-effects/story.html)

Fight across Cleveland to Morbigen HQ. Tap to attack. Wait for the white glow when an enemy is guarding.

GitHub Pages serves the root of `main`. Edit the game and page templates in `src/`, then run `node src/build.cjs` from the repository root with Node.js 18 or newer. Commit the generated pages alongside the source. Serve the repo over HTTP for local web testing. The game loads the lossless `src/sprites.webp` sheet and the font at startup, the score on first play, and ending art when viewed.

For a standalone copy, run `node src/build.cjs --offline`. Open `play-offline.html` locally to play with all music and endings embedded. This optional build leaves the web pages unchanged. The separate landing page and origin comic still require the site files.
