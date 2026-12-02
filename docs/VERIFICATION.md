# Verification — 2026-12-01

- Node 24, pinned @busy-app/cli 0.6.0: `npm test` passed 20/20; `npm run build` passed.
- Renamed to Family Word Game before first publication; app id `jessepeterman.family-word-game` (32-character id limit; was `io.github.jessepeterman.relay` in development). Repository URL unchanged. Version stays 1.0.0.
- Covered by tests: seven-field setup (time, word list or MIXED, skip FREE/-1, screen swap, rounds 1/2/3/5/7/10, two distinct team colors from 8), Start as a second correct button, big back word fonts by length with scrolling, color-coded countdown, correct/skip flashes, GET READY splash, flashing winner / rainbow tie animation, swapped layout with big back countdown clock.
- 2,277 globally unique words, 13 categories; format and uniqueness checked automatically.
- Tests cover deadline rejection, delayed countdown, alternating turns, configurable rounds, floor-zero default -1 skip and Free mode, ignored held/repeat inputs, Start scoring like OK, undisplayed-word scoring lock, secret-side separation in both orientations, all setup fields, color distinctness, font selection and clock rollback.
- Input contract checked against official BUSY-tools template types: encoder clockwise/counterclockwise with delta +/-1; buttons press/release/short/long/repeat. Only short button events score.
- Color notes: the 72x16 front is an RGB matrix (colors render); the 160x80 back is a monochrome OLED, so color names appear there as text only. Fonts used: small, normal, bold, large, extra_large.
- Current build checked on both the official emulator (firmware 1.5.1) and the physical device at 10.0.4.20. The RGB screen renders the team label in its configured color; the monochrome screen renders white team labels. Setup and active play were captured in both orientations. Startup now waits for the old display elements to clear before drawing the first frame, preventing stale markers or content from reappearing.
- Package contains native scripts, manifest and icons only; no web application or runtime network dependency.

Build artifact: `dist/jessepeterman.family-word-game.tgz` (approximately 12.2 KB).
SHA-256: `0869927807c996960f8ee645f0a8fdcc89afc43518f4a85ca506c2a06dae509a`.

- Earlier hardware verification on device (firmware 1.5.1): settings load via HTTP and seed setup, swapped screens play correctly (word on front, big clock/team labels/bar on back), and Back at setup shows the hold-to-quit hint instead of self-exiting. Firmware quirk found: element ids may not move between displays (HTTP 400), so ids are display-pinned and the app clears its elements at startup.

## Earlier emulator results (2026-11-30, pre-rename build)

- Installed and launched the packaged native JS in official firmware-WASM emulator 1.5.1 (API 27.16.0), normal BUSY speed. Emulator source dc97750700d5a8921d7b34a598b786bbd9381139.
- Actual API input: Start setup, Start countdown, OK correct, Back skip. Captured play and skip screens; score returned from 1 to 0. Waited for expiry, captured Team 2 handoff and verified secret cleared. Screenshots are native 72x16 and 160x80 PNGs.
- Initial mixed-deck gameplay peaked near 95 KiB of the default 128 KiB heap.
- Git whitespace checks passed; tracked source scanned for credentials, local home paths and private keys, none found. Commit identity uses contributor noreply address.
- No physical device address was provided: hardware installation and hardware button/long-hold testing remain pending.
- Catalog contribution guide and author terms reviewed; publishing this repository does not accept contest terms or submit a catalog PR. Human checklist: SUBMISSION.md.
