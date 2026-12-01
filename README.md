# Family Word Relay

[Source repository](https://github.com/jessepeterman/busy-bar-family-word-game) · [v1.0.0 download](https://github.com/jessepeterman/busy-bar-family-word-game/releases/download/v1.0.0/io.github.jessepeterman.relay.tgz)

An offline, native JavaScript party game for BUSY Bar: two teams, 2,277 unique family-friendly words, 13 categories, and a race against the clock. Describe the word without saying it, or act it out!

**Back = clue giver's secret word. Front = teammates' timer and both scores.** Keep the back hidden from guessers. Nothing is sent to the internet; no accounts, analytics, or personal data.

![Front display captured in official emulator](screenshots/play-front.png)
![Clue giver display captured in official emulator](screenshots/play-back.png)

## Play

1. Setup: turn the wheel to select 30 (default), 45, 60, or 90 seconds. OK switches between time, category and skip penalty; wheel selects the value. Skip penalty defaults to -1; choose Free for no penalty. Start creates a match. Back exits from setup.
2. Pass the bar to Team 1's clue giver. Press Start explicitly when everyone is ready. A three-second countdown precedes each turn.
3. The clue giver describes or acts the back-screen word. **OK = correct (+1); Back = skip (-1 by default, never below zero; optionally Free).** Start does not skip. Only short presses count. Inputs wait for the new word to be displayed.
4. At time-up the secret disappears and a pass screen waits for the next team to press Start. Alternate teams for five rounds each (ten turns total). Rotate clue givers socially.
5. The highest total wins; equal totals show a tie. Outside active play, Back opens reset confirmation; OK confirms, Back cancels. **The timer keeps running during confirmation** so it cannot be used to gain extra thinking time. After reset, Back exits. Holding Back is the firmware's force-quit gesture.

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

The package is `dist/io.github.jessepeterman.relay.tgz`. The official CLI installs it; do not upload source files as a browser app. For the [official emulator](https://github.com/busy-app/busybar-emulator), use its displayed loopback address in place of DEVICE_ADDRESS. The game remains fully offline after installation.

## Architecture and limits

- `src/game.js`: deterministic state machine and Fisher–Yates shuffle bag; injectable clock/RNG. No repeated word until the selected pool is exhausted, including across turns.
- `src/view.js`: four stable native text elements; 72×16 front and 160×80 back.
- `src/main.js`: native `listen`, timers and on-device `fetch` to `http://localhost/api/display/draw`. One display request at a time; changed elements only; delayed retries; clean exit.
- `src/words.js`: compact original curated vocabulary strings; [provenance](docs/WORDS.md). No runtime dependencies. Build tooling has its own licenses and is not copied into the app.

Timing uses absolute deadlines, not callback counts. Late input is rejected. A detected backwards wall-clock change expires the turn conservatively; a forward jump can end it early. Avoid changing the device clock during a match. Display/API failures can temporarily leave stale pixels, but no undisplayed word is scoreable. Each team gets five turns; skip penalty is configurable before the match.

Validated in the official firmware-WASM emulator (1.5.1, normal BUSY speed), with native input and real display captures above. Initial mixed-deck gameplay peaked near 95 KiB of the default 128 KiB heap. Physical-device testing is still recommended; no physical device has been installed or scanned.

## License and contest

MIT is explicitly selected for this original project; see [LICENSE](LICENSE). AI assisted implementation and original word selection. Individual ordinary words are not claimed as exclusive property. This is an independent game, not an official BUSY product.

[Submission checklist and important terms](docs/SUBMISSION.md). Publishing this source repository is **not** contest entry. No catalog PR has been opened and no contest/legal acceptance has been made.
