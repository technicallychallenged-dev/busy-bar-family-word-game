# Verification — 2026-12-05

- `npm test`: 36 tests passed, including gallery interaction and HTTP route/security checks. `npm run build` and `npm run format:check` passed with Node 24 and pinned `@busy-app/cli` 0.6.0.
- App ID `dev.technicallychallenged.game` follows the Catalog's reverse-domain format. Version is 1.0.0 for first publication.
- Word bank: 3,562 globally unique words in 14 categories, including 391 early-reader words. Tests check count, uniqueness, format, examples, and exclusion of “kingfisher” from Young Kids.
- Countdown tests verify 3–2–1 start ticks, the 10-second warning, each of the final five seconds, the separate finish tone, and sound-off behavior.
- The small back screen renders the countdown number in the extra_large font when screens are swapped. Game and view tests cover deadlines, alternating turns, rounds, scoring, reset, screen swaps, secret-side separation, selected team colors, active-team underlines, and timer bars on both displays.
- The catalog ID `dev.technicallychallenged.game` built, installed and launched in the official emulator with firmware 1.5.1 (API 27.16.0). The earlier development ID was tested on physical hardware; the renamed catalog ID has not been tested on physical hardware.
- A full mixed-deck game previously started in the emulator without a heap error; emulator logs recorded all three 3–2–1 tick sounds. Front and back gameplay screenshots in `screenshots/` were captured from the tested game build.
- Icons meet the documented dimensions: front 8×8 with orange/pink pixels and transparency; back 11×11 with transparent background and a single `#888888` gray. Screenshots are 72×16 RGB (front) and 160×80 grayscale (back).
- The official Catalog checker reported 53 of 66 checks passing and none failing. Six checks cannot be determined in this local checkout because they require a pushed source commit or a pull request; seven apply only to the Catalog repository or removal requests.
- Screen layout and the enlarged countdown on the swapped back display were checked on a physical BUSY Bar under the earlier development ID.

The package builds to `dist/dev.technicallychallenged.game.tgz`.
