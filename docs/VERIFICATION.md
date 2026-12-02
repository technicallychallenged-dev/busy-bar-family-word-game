# Verification — 2026-12-02

Recovery rechecked the interrupted working tree against remote main (4ec8fdb); none of these changes had been committed or pushed. Node 24.17.0 tests and build passed again. The recovered completed emulator stress log covers three full matches (30 turns), winner/tie, resets and clean setup exit: peak 115,096 bytes within the unchanged 131,056-byte available heap. Fresh recovery run on 2026-12-02 also completed all three matches, resets and clean exit successfully, with the same 115,096-byte peak (about 112.4 KiB).

Development package SHA-256: `349240487fee890fa6d1662b42a2a3db4acbb45e99811a1f7bd09b3c54800359`. This is not the immutable release artifact.

- Node 24.17.0 and pinned official @busy-app/cli 0.6.0: 30 tests pass; native package builds. Exactly 3,000 globally unique 2–12-letter entries, 13 categories; strict count/dedup tests.
- Recovered prior opening/celebration implementation rather than replacing it. Two-second FAMILY → WORDS reveal, 1.6-second winner/tie confetti, fixed element IDs and cleanup. Animation input locks, final-frame cleanup, score/skip/clock behavior and two complete 3,000-word shuffle cycles have automated coverage.
- Official emulator firmware 1.5.1 (API 27.16.0), normal BUSY speed, default 128 KiB heap. Naive 3,000-word full-string split caused OOM; category-at-a-time loading fixed that transient allocation, and in-place owned-array shuffling removed the duplicate bag that caused first-turn OOM. No heap limit increase.
- Native captures in screenshots/ cover opening, winner/tie and reset. The emulator harness scripts/verify-emulator.mjs runs only on loopback, advances the emulated device wall clock (not performance clock), and checks the app remains running. It never contacts hardware.
- Gallery: three designs, paired exact-size canvas backing stores, all seven scenes, scoring/skip-floor controls and configurable colors/lettering/placement. Node VM interaction smoke test and real HTTP route/security regression test pass. LAN HTTP returned 200; traversal returned 404; listener bound only the selected LAN interface, serving gallery/ only. Browser navigation was blocked by browser policy, so browser screenshot/visual interaction verification is not claimed. MacBook reachability awaits opening the URL on that MacBook.
- README Wi-Fi API prerequisite and --password option confirmed from installed official CLI help. No device configuration, password collection, physical installation, catalog PR or contest acceptance performed. Existing v1.0.0 release remains unchanged.

## Prior baseline (historical)

# Verification — 2026-11-30

- Node 24.17.0, pinned @busy-app/cli 0.6.0: `npm test` passed 15/15; `npm run build` passed.
- 2,277 globally unique words, 13 categories; format and uniqueness checked automatically.
- Tests cover deadline rejection, delayed countdown, ten alternating turns, floor-zero default -1 skip and Free mode, ignored held/repeat inputs, Start not skipping, undisplayed-word scoring lock, secret-side separation and clock rollback.
- Input contract checked against official BUSY-tools template types: encoder clockwise/counterclockwise with delta +/-1; buttons press/release/short/long/repeat. Only short button events score. Reference commit e0f77a7187fb15b2e0a8b3b4d5712a8d05160088.
- Installed and launched the packaged native JS in official firmware-WASM emulator 1.5.1 (API 27.16.0), normal BUSY speed. Emulator source dc97750700d5a8921d7b34a598b786bbd9381139.
- Actual API input: Start setup, Start countdown, OK correct, Back skip. Captured play and skip screens; score returned from 1 to 0. Waited for expiry, captured Team 2 handoff and verified secret cleared. Screenshots are native 72x16 and 160x80 PNGs.
- Package contains native scripts, manifest and icons only; no web application or runtime network dependency.
- Git whitespace checks passed; tracked source scanned for credentials, local home paths and private keys, none found. Commit identity uses contributor noreply address.
- No physical device address was provided: hardware installation and hardware button/long-hold testing remain pending.
- Catalog contribution guide and author terms reviewed; publishing this repository does not accept contest terms or submit a catalog PR. Human checklist: SUBMISSION.md.

Build artifact: `dist/io.github.jessepeterman.relay.tgz` (approximately 11.2 KB).
SHA-256: `33d4608eb29e63735aebd408286dd97f5bae77ed0f7e5d596c122effdd045c00`.
