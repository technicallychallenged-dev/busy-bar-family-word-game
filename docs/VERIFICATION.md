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
