# Relay design gallery

From project root run `node gallery/server.mjs` and open http://127.0.0.1:4173.
Stop with Ctrl-C. Optionally set PORT=4174. Opening index.html directly also works.
For LAN sharing, set `HOST` to this computer’s LAN interface address and `PORT` to an available port. Keep the process running; other computers use that same address and port. No tunnel or public hosting is required.

By default the server binds loopback and serves only gallery files. No directory listings;
traversal, null bytes, backslashes, non-public extensions, and symlinks escaping
this directory are rejected. It does not serve the repository root.

## Options and controls

1. Quiet referee: current-native-layout approximation.
2. Split scoreboard: sports-desk layout, progress rail and left caller card.
3. Spotlight stage: oversized pixel lettering, stage framing and marquee results.

Every option simultaneously shows a 72×16 front and 160×80 back at integer 3×.
Narrow screens scroll the pair without distorting pixels. All seven scenes are
selectable: intro, setup, countdown, play, handoff, win, tie. Countdown runs three
seconds; play runs 45 then switches team and hands off. Start advances scenes or
starts the next countdown. OK adds one and changes the clue during play; Back
skips for Free or -1 clamped to zero. Reset clears all state. Scores cap at 99 for
tiny-screen fit. Win/tie are seeded result fixtures (4–2 / 3–3), not a full match
engine. Scene/time/game state is shared so designs remain directly comparable.
Each option independently adjusts accent color, clue lettering and placement.
Clue lettering reduces to an integer scale when necessary to fit.

## Native fidelity

Inspected src/view.js and src/animation.js. Native text uses named small/bold
fonts, fixed IDs and centered anchors: front x36 y3/12; back x80 y34/62.
Existing animation uses XPM2 and solid rectangles. Browser 3×5 glyphs are only
illustrative; they do not claim native font metrics or baseline equivalence.
Quiet referee approximates the existing structure; its small/bold controls are
named-font approximations. Split scoreboard requires new native element layout.
Spotlight artwork requires custom XPM2 glyphs, not arbitrary native text sizes.
Both concepts have an achievable small/bold fallback; hardware validation is still
required. Front play shows timer and both scores; secret clues appear only on back.
Browser UI is a presentation shell, not proposed device chrome.

The gallery itself does not modify native source and uses no packages, remote resources, or build steps.
Custom work was explicitly requested; built-in Canvas and Node HTTP avoid frameworks.
No server is started automatically.

## Syntax validation

node --check gallery/app.js

node --check gallery/server.mjs
