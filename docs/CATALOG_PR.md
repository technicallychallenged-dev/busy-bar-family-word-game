<!-- Prepared for human review only. Suggested title: Add Family Word Relay (Games). This is not an upstream submission. -->

# Family Word Relay

Native offline two-team word guessing: 3,000 unique words across 13 categories; Mixed draws from all categories. The clue giver describes or acts the private back-screen word while teammates see the front timer and both scores. Choose 30/45/60/90-second turns and Free or -1 skips (default -1). Each team gets five turns, with a three-second countdown and explicit handoff. Includes opening reveal and final confetti; no gallery concept replaces the native layout.

- Source: https://github.com/jessepeterman/busy-bar-family-word-game/tree/711f29880df3635f500343020351d61cd482972b
- Exact source commit: `711f29880df3635f500343020351d61cd482972b`
- App ID: `io.github.jessepeterman.relay`; version 1.0.0; category games; MIT.
- Front screenshot (official emulator, 72×16): https://raw.githubusercontent.com/jessepeterman/busy-bar-family-word-game/711f29880df3635f500343020351d61cd482972b/screenshots/play-front.png
- Back screenshot (official emulator, 160×80): https://raw.githubusercontent.com/jessepeterman/busy-bar-family-word-game/711f29880df3635f500343020351d61cd482972b/screenshots/play-back.png
- Validation: Node 24.17.0, npm ci, 30/30 automated tests and busy-cli build. Existing official-emulator verification used firmware 1.5.1; no new hardware/emulator run is claimed for this copy-only preparation. See docs/VERIFICATION.md at the source commit.
- No personal data, accounts, analytics, or external network requests; runtime display requests go only to device localhost.
- Existing GitHub v1.0.0 release remains unchanged. First proposed Catalog publication, not a previously published Catalog update.
- Build-tool audit reports two dependency entries (one low, one high) through pinned @busy-app/cli 0.6.0 and Vite; no automated fix available. No runtime dependency or dependency upgrade is introduced. Human review is recommended before submission.

# Author checklist

- [ ] I've read the [terms for authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and my app follows them
- [ ] I'm the author of the app or have write access to its repository
- [ ] The app builds with `busy-cli build`, and its lock file is committed
- [ ] The manifest follows the Catalog manifest format
- [ ] I've described the buttons in `controls`, or my app does not use them
- [ ] I've tested the app on a BUSY Bar running the latest release firmware or using the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] All screenshots were captured from a BUSY Bar or the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] (optional) My app takes part in the BUSY JS Apps Contest, and I accept the [contest rules](https://go.busy.app/terms-of-js-apps-contest)

# AI usage

- Fully AI-generated: AI generated the native JavaScript game, state machine, timing and input handling, display rendering and animations, vocabulary selection, tests, documentation, and submission preparation under human direction. The code runs an offline two-team word-guessing game with private back-screen clues, a front timer and scores, configurable setup, countdowns, scoring/skips and explicit handoffs.

**Human verification required before posting:** confirm this disclosure against the full project history and contributions; do not downgrade it to partly assisted merely because a human directed development. Review all declarations above personally. None are accepted by this preparation.
