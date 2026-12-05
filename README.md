# Family Word Relay

[Source repository](https://github.com/jessepeterman/busy-bar-family-word-game) · [v1.0.0 download](https://github.com/jessepeterman/busy-bar-family-word-game/releases/download/v1.0.0/io.github.jessepeterman.relay.tgz)

An offline, native JavaScript party game for BUSY Bar: two teams, 3,000 unique family-friendly words, 13 categories, and a race against the clock. Describe the word without saying it, or act it out!

**Back = clue giver's secret word. Front = teammates' timer and both scores.** Keep the back hidden from guessers. Nothing is sent to the internet; no accounts, analytics, or personal data.

## Native emulator screenshots

Fresh captures on December 5, 2026 from the latest PR native build in the official BUSY Bar firmware-WASM emulator (1.5.1), not browser gallery concepts. Front images are 72×16; back images are 160×80. [Capture provenance and reproduction](docs/VERIFICATION.md#fresh-native-captures--2026-12-05).

| Scene | Front — teammates | Back — clue giver |
| --- | --- | --- |
| Opening reveal: WORDS | ![Opening WORDS on front](screenshots/opening-words-front.png) | ![Opening WORDS on back](screenshots/opening-words-back.png) |
| Gameplay: timer, scores and private clue | ![Gameplay timer and scores; no secret word](screenshots/play-front.png) | ![Private gameplay clue](screenshots/play-back.png) |
| Match result after ten turns | ![Winning team and final scores](screenshots/winner-result-front.png) | ![Winner and reset instructions](screenshots/winner-result-back.png) |

The clue appears **only on the back** during gameplay. Captures use normal input events; only the emulator wall clock is advanced to shorten waiting through complete matches.

## Play

On launch, a quiet two-second pixel reveal spells **FAMILY → WORDS** on both screens, then opens setup. Inputs during the intro are ignored; no turn time is used. It does not repeat between turns or on reset.

1. Setup: turn the wheel to select 30 (default), 45, 60, or 90 seconds. OK switches between time, category and skip penalty; wheel selects the value. Mixed (default) draws from all 13 categories; a named category uses only its own words. Skip penalty defaults to -1; choose Free for no penalty. Start creates a match. Back exits from setup.
2. Pass the bar to Team 1's clue giver. Press Start explicitly when everyone is ready. A three-second countdown precedes each turn.
3. The clue giver describes or acts the back-screen word. **OK = correct (+1); Back = skip (-1 by default, never below zero; optionally Free).** Start does not skip. Only short presses count. Inputs wait for the new word to be displayed.
4. At time-up the secret disappears and a pass screen waits for the next team to press Start. Alternate teams for five rounds each (ten turns total). Rotate clue givers socially.
5. At the final buzzer the secret clears, both screens show a brief falling-confetti celebration (1.6 seconds), then the front keeps **TEAM N WINS** or **TIE GAME!** and the final scores until reset. Celebration inputs cannot change scores. During ready/handoff, countdown, or static results, Back opens reset confirmation; OK confirms and returns to setup, Back cancels. During active play, Back skips instead. **Countdown and turn deadlines keep advancing during confirmation**; a countdown can enter play or expire while the prompt is open, with scoring blocked until dismissal. Reset clears the match but retains duration, category, skip penalty, and selected setup field. In setup, Back exits. Holding Back is the firmware's force-quit gesture.

## Build and install

Requires Node.js 24 and BUSY Bar firmware **1.4.1 or newer** (API 27.15.0). No browser or Node runtime is needed on the bar. Node 26 is not supported by the official build tools.


**Before installing over Wi-Fi:** open your BUSY Bar web UI → **HTTP API** → **Over Wi-Fi**, and enable **HTTP API access**. If **Password protection** is on, pass that password with `--password` to both install and run commands. HTTP 403 can mean Wi-Fi API access is disabled or the password is missing/incorrect; rebuilding will not fix that prerequisite. Keep the password local—do not post it in chat or commit it. USB does not require this password (default USB address `10.0.4.20`). These prerequisites and the `--password` option are confirmed by the pinned official CLI: `npx busy-cli app install --help`.

```sh
git pull --ff-only
nvm use
npm ci
npm test
npm run build
# Use your confirmed device hostname/address, not the placeholder:
npm run app:install -- --addr DEVICE_ADDRESS
npm run app:run -- --addr DEVICE_ADDRESS
```

The existing v1.0.0 release download above is unchanged; build the pulled source to test the animations. No version bump is needed: the official CLI successfully replaces an installed 1.0.0 with this same-version development build.

The package is `dist/io.github.jessepeterman.relay.tgz`. The official CLI installs it; do not upload source files as a browser app. For the [official emulator](https://github.com/busy-app/busybar-emulator), use its displayed loopback address in place of DEVICE_ADDRESS. The game remains fully offline after installation.

## Local design gallery

Three independent interactive proposals live in [`gallery/`](gallery/README.md): Quiet referee (closest to current layout), Split scoreboard, and Spotlight stage. Compare paired 72×16/160×80 pixel canvases, step all seven scenes, and adjust accent, lettering and placement. Browser glyphs are approximations; concepts are labeled and **no unchosen redesign is applied to the native app**. Run `node gallery/server.mjs` locally; see its README for LAN binding. Only that dedicated directory is served.

## Architecture and limits

- `src/game.js`: deterministic state machine and in-place Fisher–Yates shuffle deck (takes ownership of the match array); injectable clock/RNG. No repeated word until the selected pool is exhausted, including across turns.
- `src/animation.js`: absolute-time intro/celebration, at most five requested frames/second, two small XPM2 bitmaps and twelve 2×2 rectangles with fixed IDs; blanked/parked after animation. No dependencies or flashing.
- `src/view.js`: four stable native text elements (18 total with animation elements); 72×16 front and 160×80 back.
- `src/main.js`: native `listen`, timers and on-device `fetch` to `http://localhost/api/display/draw`. Category-at-a-time deck loading avoids a full-bank temporary string. One display request at a time; changed elements only; delayed retries; clean exit.
- `src/words.js`: compact original curated vocabulary strings; [provenance](docs/WORDS.md). No runtime dependencies. Build tooling has its own licenses and is not copied into the app.

Timing uses absolute deadlines, not callback counts. Late input is rejected. A detected backwards wall-clock change expires the turn conservatively; a forward jump can end it early. Avoid changing the device clock during a match. Display/API failures can temporarily leave stale pixels, but no undisplayed word is scoreable. Each team gets five turns; skip penalty is configurable before the match.

Validated in the official firmware-WASM emulator (1.5.1, normal BUSY speed), with native input and real display captures above. The default heap remains 128 KiB; see [verification](docs/VERIFICATION.md) for current measurements. Physical-device testing is still recommended; no physical device has been installed or scanned.

## License and contest

MIT is explicitly selected for this original project; see [LICENSE](LICENSE). AI generated implementation, tests, documentation, and vocabulary with human direction. The human submitter must verify the full AI disclosure and rights before submission. Individual ordinary words are not claimed as exclusive property. This is an independent game, not an official BUSY product.

[Submission checklist and important terms](docs/SUBMISSION.md). Publishing this source repository is **not** contest entry. No catalog PR has been opened and no contest/legal acceptance has been made.
