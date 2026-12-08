# Family Word Game

[Source repository](https://github.com/technicallychallenged-dev/busy-bar-family-word-game)

An offline, native JavaScript party game for BUSY Bar: two teams, 3,515 unique words across 14 categories, including a 391-word early-reader list, and a race against the clock. Describe the word without saying it, or act it out!

**By default, Back = clue giver's secret word. Front = teammates' timer and both scores.** Keep the word side hidden from guessers. The screens can be swapped in setup: then the front shows the word and the big back screen shows the countdown clock. Nothing is sent to the internet; no accounts, analytics, or personal data.

![Front display captured in official emulator](screenshots/play-front.png)
![Clue giver display captured in official emulator](screenshots/play-back.png)

## Play

1. Setup: the game always opens on its setup screen; OK cycles the fields and the wheel changes the value. Fields: **TIME** (30 default, 45, 60, 90 seconds), **ALL WORDS** or one of 14 word lists, **SKIP** (-1 default, or FREE for no penalty), **SCRN** (word on BACK default, or FRONT to swap screens), **ROUNDS** (5 default; 1, 2, 3, 5, 7 or 10), **TEAM 1 / TEAM 2** colors (RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK or WHITE; RED vs BLUE by default, and the two teams can never match), and **SOUND** (on by default). Device app settings also seed this screen on launch; choices made in setup apply to the current session. Press Start to create a match. Back shows how to quit (hold Back).
2. A short GET READY! splash appears; pass the bar to the first clue giver. Press Start explicitly when everyone is ready. With sound on, each turn begins with a 3–2–1 beep; during the turn, beeps start at 10 seconds and repeat each second for the final five seconds, followed by a distinct time-up tone.
3. The clue giver describes or acts the word. **OK or Start = correct (+1, green flash, next word); Back = skip (-1 by default, never below zero, red flash; optionally Free).** Only short presses count. Inputs wait for the new word to be displayed. Team names appear in their colors beside the scores; a dim team-colored bar drains behind **both** screens so everyone sees the time left.
4. At time-up the secret disappears and a pass screen waits for the next team to press Start. Teams alternate for the configured number of rounds each. Rotate clue givers socially.
5. The highest total wins; the winner's color flashes (ties cycle a rainbow). Outside active play, Back opens reset confirmation; OK confirms, Back cancels. **The timer keeps running during confirmation** so it cannot be used to gain extra thinking time. After reset, Back exits and clears the displays. Holding Back is the firmware's force-quit gesture.

## Build and install

Requires Node.js 24 and BUSY Bar firmware **1.4.1 or newer** (API 27.15.0). No browser or Node runtime is needed on the bar. Node 26 is not supported by the official build tools.

```sh
nvm use
npm ci
npm test
npm run build
# Use your confirmed device hostname/address, not the placeholder:
npm run app:install -- --addr DEVICE_ADDRESS
npm run app:run -- --addr DEVICE_ADDRESS
```

The package is `dist/dev.technicallychallenged.game.tgz`. The official CLI installs it; do not upload source files as a browser app. For the [official emulator](https://github.com/busy-app/busybar-emulator), use its displayed loopback address in place of DEVICE_ADDRESS. The game remains fully offline after installation. The catalog app ID is `dev.technicallychallenged.game`; uninstall any older development build if it is installed.

## Local design gallery

Three interactive layout concepts are available in [`gallery/`](gallery/README.md): Quiet referee, Split scoreboard, and Spotlight stage. They compare both display sizes across seven scenes and allow adjustment of color, lettering, and placement. The browser gallery is a prototype; it does not change the native app. Run `node gallery/server.mjs` from the repository root and follow the gallery README for local or LAN access.

## Architecture and limits

- `src/game.js`: deterministic state machine and Fisher–Yates shuffle bag; injectable clock/RNG. No repeated word until the selected pool is exhausted, including across turns.
- `src/view.js`: stable native text and rectangle elements; 72×16 RGB front (color) and 160×80 monochrome back (grayscale only). Element ids are pinned to one display each (firmware rejects ids that move), which is what makes the screen swap safe. The secret word uses extra_large/large/bold fonts by length on the back; long words scroll. In swapped play, the 3–2–1 countdown uses the extra_large font on the back screen. Team labels use the team color on the front and white on the back; the team-colored time bar and win/skip/correct flashes live here.
- `src/main.js`: native `listen`, timers and on-device `fetch` to `http://localhost/api/display/draw`. One display request at a time; changed elements only; delayed retries; clean exit. Device settings load once at launch; a game in progress is never reset by settings.
- `src/words.js`: compact original curated vocabulary strings; [provenance](docs/WORDS.md). No runtime dependencies. Build tooling has its own licenses and is not copied into the app.

Timing uses absolute deadlines, not callback counts. Late input is rejected. A detected backwards wall-clock change expires the turn conservatively; a forward jump can end it early. Avoid changing the device clock during a match. Display/API failures can temporarily leave stale pixels, but no undisplayed word is scoreable. Team colors render on the RGB front display; the monochrome back shows color names as text. Each team gets the configured number of turns; skip penalty is configurable before the match.

Validated in the official firmware-WASM emulator (1.5.1, normal BUSY speed), with native input and display captures above. The gallery is a separate browser prototype; see its README for its scope and limitations. Physical-device testing is also recommended.

## License and contest

MIT is explicitly selected for this original project; see [LICENSE](LICENSE). AI assisted implementation and original word selection. Individual ordinary words are not claimed as exclusive property. This is an independent game, not an official BUSY product.

[Catalog submission checklist and important terms](docs/SUBMISSION.md). Publishing this source repository alone is **not** a Catalog submission or contest entry.
