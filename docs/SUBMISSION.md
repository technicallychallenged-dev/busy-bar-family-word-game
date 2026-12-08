# BUSY Catalog / contest submission guide

Verified against official rules updated November 13, 2026:

- Entry: November 13, 2026 00:00 UTC through **December 7, 2026 23:59 UTC**.
- First catalog submission during that window, approved and published **by December 10, 2026**.
- Winners announced **December 11, 2026** (December 10 is the publication cutoff, not results).
- Entrant must be 16+, legally resident at period start in US, Canada, UK, Australia or EU; minors need guardian permission. Employees/contractors, judges and their immediate families/households are excluded; sanctions restrictions apply. Eligibility is not assumed or verified here.

## Important terms for the human author

Catalog requires an open-source license, a permanently public source repository and retention of all published commits. You remain responsible for rights, content and data. Reviews include code scanning and Anthropic AI; GitHub profile, commit metadata, source and screenshots are processed by named providers. Moderators can reject/remove entries; replies to requested changes are due within 14 days.

You retain ownership. Contest entry additionally grants broad worldwide, royalty-free, perpetual, irrevocable, transferable and sublicensable rights over the entry and materials for evaluation, catalog operation and marketing; publicity permissions cover name/username/voice/image as included. Moral rights are waived where lawful. Entries are nonconfidential. Rules include third-party-claim compensation, tax obligations, claim deadlines and New York governing law. Read the complete terms, not only this summary.

Sources:

- https://busy.app/pages/terms-of-js-apps-contest
- https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md
- https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md
- https://docs.busy.app/bar/dev/js-apps
- https://docs.busy.app/bar/dev/js-apps/build
- https://developer.busy.app/javascript-applications.html

## Human submission checklist

- [ ] Confirm age/residence/affiliation eligibility and employer/content rights.
- [ ] Personally read and accept author and contest terms if desired.
- [ ] Review AI-assisted code and word selection; confirm MIT licensing.
- [ ] Play on hardware if available (official emulator testing is accepted).
- [ ] Pin the final public 40-character commit in the manifest below.
- [ ] Fork catalog; add only applications/dev.technicallychallenged.game/manifest.yml.
- [ ] Fill official PR template, including accurate AI disclosure and authorship; human decides legal/contest checkboxes.
- [ ] Open PR before December 7 23:59 UTC; allow review time before December 10 publication cutoff.

## Draft manifest (replace `COMMIT_SHA` after the final source change)

```yaml
sourcecode:
  type: git
  location:
    origin: https://github.com/technicallychallenged-dev/busy-bar-family-word-game.git
    commit_sha: COMMIT_SHA
category: games
short_description: Offline two-team word guessing with a private clue screen and timed turns.
description: |
  Family Word Game is an offline two-team word guessing game with 3,515 unique words
  in 14 lists, including 391 words for young readers. One teammate sees the secret
  word; guessers see the timer and scores. On launch, the app opens to setup. Turn the
  wheel to change the selected option, press OK to move to the next option, and press
  Start to begin. Defaults: all words, 30-second turns, five rounds per team, a
  one-point skip penalty, sound on, red versus blue teams, and the secret word on the
  back display. Setup lets you change the duration (30, 45, 60 or
  90 seconds), word list, skip rule (one point or free), word display, rounds per team
  (1, 2, 3, 5, 7 or 10), team colors and sound. Each turn starts with an audible
  3-2-1. During play, short beeps start at 10 seconds and repeat every second for the
  final five seconds; a distinct tone plays at time-up. Start or OK marks a correct
  word for one point; Back skips a word and deducts one point by default, never below
  zero. Teams alternate turns, and the screens can swap roles. The game does not use
  the status light, make external network requests, or collect personal data.
controls:
  start: Start a match or turn; during play, mark the word correct.
  encoder: Rotate to change the selected setup option.
  ok: Select the next setup option or mark the word correct.
  back: Skip a word or open/cancel reset; hold Back to quit.
changelog: First release.
screenshots:
  - screenshots/play-front.png
back_screenshots:
  - screenshots/play-back.png
```

## Draft PR text (complete the human checkboxes in GitHub)

Title: Add Family Word Game (Games)

Native offline two-team word guessing for BUSY Bar. Clue giver sees the secret word;
guessers see the timer and scores (screens optionally swapped). 3,515 curated words in
14 categories, including 391 Young Kids words. Defaults: all words, 30-second turns,
five rounds per team, -1 Back skips, sound on, red versus blue teams, and the word on
the back display. Sound cues beep at 3-2-1, at 10 seconds, every second for the final
five seconds, and with a distinct tone at time-up. Duration, rounds, word list, skip
penalty, screen side, colors, and sound can be changed in setup.
Verified with 36 Node tests and the official firmware-WASM emulator running firmware
1.5.1. Screenshots are captured from the official emulator. AI assisted implementation,
tests and word selection; original project licensed MIT. No personal data or external
network access. Source commit: `<final 40-character SHA>`.

Select the accurate AI-use option in the current template. The entrant must personally
decide whether to check the author-terms and contest-terms boxes.
