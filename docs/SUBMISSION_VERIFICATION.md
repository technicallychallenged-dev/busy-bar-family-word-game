# Submission preparation verification — December 5, 2026

This is an app-repository review PR, **not a Catalog or contest submission**. All human declarations remain unchecked.

## Immutable source

- Latest remote default branch at start: main, d50a4c798f213fbe62621ccb17a9fcec134dbec4.
- Source/copy commit, pushed before preparing the manifest: **711f29880df3635f500343020351d61cd482972b**.
- Origin: https://github.com/jessepeterman/busy-bar-family-word-game.git (public).
- The later preparation commit adds only the manifest and preparation documents; it is deliberately not its own source pin. Preserve the pinned commit publicly even if the review PR is squash-merged.
- No runtime, dependency, gallery, version or release changes. Original v1.0.0 release remains untouched.

## Checks run

- Node 24.17.0; npm ci; npm test: **30/30 pass**; npm run build with locked @busy-app/cli 0.6.0: **pass**.
- Word tests: exactly **3,000 globally unique words in 13 categories**, 2–12 ASCII letters; two complete shuffle cycles tested.
- README and manifest controls manually compared to src/main.js and src/game.js: Mixed selects every category; reset returns to setup retaining settings; countdown/deadlines advance while confirmation is open; Back skips during play, requests reset at ready/countdown/static results, cancels the prompt, and exits setup; animations consume inputs.
- Current upstream Catalog checked at **d4fbe5740c12ad95ac48b26e15262415c1298002**: CONTRIBUTING, TERMS, official PR template and JSON schema.
- In an isolated local Catalog checkout, copied only applications/io.github.jessepeterman.relay/manifest.yml and ran python -m tools.validate_manifest: **12 checks passed**, including live category validation.
- Upstream tools.check_package on the freshly built archive: **pass, no findings**. Upstream Markdown validation: **pass**.
- Upstream PNG validation: play-front.png **72×16**, 175 bytes; play-back.png **160×80**, 334 bytes; front/back icons **8×8 / 11×11**. Structural checks and size limits passed.
- Unauthenticated HTTPS requests for both screenshots, both icons, LICENSE, package.json, package-lock.json, src/main.js, src/words.js and src/appmeta/manifest.json at the exact pin returned HTTP 200 and bytes matching local files.
- Package SHA-256 for this local build: 8fcd46eca56de416d69e96d537b5374d09f77a6751552845cf4acbdf860799fc. This is not the immutable release artifact; archive metadata can vary between builds.
- git diff --check passed. Reviewed the full diff for scope, stale counts, credential patterns and unintended files. Historical 2,277 counts remain only where explicitly describing the old baseline/retained vocabulary.

## Limits and remaining review

- Existing official firmware-WASM emulator evidence (firmware 1.5.1, three matches, peak 115,096 bytes) remains in VERIFICATION.md. No new emulator/hardware test is claimed for this documentation-only change. No physical device was installed or scanned.
- npm audit reports **two build-tool dependency entries: one low and one high**, through @busy-app/cli and Vite; fixAvailable is false. These are development dependencies, not native runtime dependencies. No upgrade, audit fix, or dev server exposure was introduced. Review separately; this is not a claim of a clean security scan.
- The local validators do not replace upstream CI, latest-firmware compatibility review, moderation, authorship checks, or Anthropic/code scanning. No upstream PR or remote CI was triggered for the Catalog.
- Human must verify eligibility, ownership/content rights, full AI-generated disclosure, testing/screenshot declarations, author terms and optional contest opt-in before opening an upstream PR. Hardware is optional under the rules.
- Live contest rules rechecked December 5: entry closes **December 7, 2026 23:59 UTC**; approval/publication required **by December 10**; winners announced December 11. See https://busy.app/pages/terms-of-js-apps-contest.

## Transfer after human review

Copy only the prepared manifest into a separate Catalog fork at the same applications/ path. Use CATALOG_PR.md as the review-ready PR text, personally resolving the unchecked declarations and AI-verification note. Do not submit this app-repository review PR as an entry. Do not copy these preparation documents to the Catalog.
