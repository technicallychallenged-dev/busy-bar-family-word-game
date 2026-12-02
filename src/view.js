// Fixed element IDs avoid growing display state. Secret text is sent to one side only.
// Front is a 72x16 RGB matrix (colors work); back is a 160x80 monochrome OLED.
export const COLORS = [
  { name: 'RED', hex: '#FF0000FF' },
  { name: 'ORANGE', hex: '#FF8000FF' },
  { name: 'YELLOW', hex: '#FFFF00FF' },
  { name: 'GREEN', hex: '#00FF00FF' },
  { name: 'BLUE', hex: '#00A0FFFF' },
  { name: 'PURPLE', hex: '#A000FFFF' },
  { name: 'PINK', hex: '#FF00AAFF' },
  { name: 'WHITE', hex: '#FFFFFFFF' }
];
const WHITE = '#FFFFFFFF';
const CLEAR = '#00000000';
const SETUP_HINTS = [
  'Set up with the dial, OK next',
  'Wheel: a list, or ALL WORDS',
  'Wheel: -1 penalty or FREE',
  'Wheel: word on BACK/FRONT',
  'Wheel: rounds per team',
  'Wheel: team 1 color',
  'Wheel: team 2 color',
  'Wheel: beeps on/off'
];
const COLOR_FIELDS = [5, 6];
function hexOf(name) {
  const c = COLORS.find(c => c.name === name);
  return c ? c.hex : WHITE;
}
// Scale an #RRGGBBAA color down so the time bar stays readable behind text.
function dim(hex, factor) {
  return '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * factor)
    .toString(16).padStart(2, '0')).join('').toUpperCase() + 'FF';
}
function label(id, display, text, y, font = 'small', color = WHITE, extra) {
  return Object.assign({ id, type: 'text', display, text: text || ' ', font, color,
    x: display === 'front' ? 36 : 80, y, align: 'center' }, extra);
}
// Score dot: a small circle. mode 'fill' = solid, 'outline' = ring, 'hide' = invisible.
// Filled dots get a black ring so they never blend into the background time bar.
function dot(id, display, x, y, size, mode, hex) {
  return { id, type: 'rectangle', display, x, y, width: size, height: size,
    fill: mode === 'outline' ? 'none' : 'solid',
    fill_colors: [mode === 'fill' ? hex : CLEAR],
    border_width: mode === 'hide' ? 0 : 1,
    border_color: mode === 'outline' ? hex : (mode === 'fill' ? '#000000FF' : CLEAR) };
}
// Big back-screen fonts for short words; long words fall back and scroll.
export function wordFont(word) {
  if (word.length <= 6) return 'extra_large';
  if (word.length <= 10) return 'large';
  return 'bold';
}
export function frame(model) {
  const { game: s, setup, field, duration = 30, category, skipPenalty = 1, rounds = 5,
    wordSide = 'back', colors = ['RED', 'BLUE'], flash = null, animTick = 0, setupHint = false,
    sound = true } = model;
  // Setup always edits on the big back screen, even if the play screens are swapped.
  const effWordSide = setup ? 'back' : wordSide;
  const scoreSide = effWordSide === 'back' ? 'front' : 'back';
  const frontWord = effWordSide === 'front';
  const teamName = i => colors[i % colors.length];
  let title, detail, word = '', hint = '';
  let titleColor = WHITE, detailColor = WHITE, wordColor = WHITE, hintColor = WHITE;
  if (setup) {
    title = ['TIME ' + duration + 's',
      category === 'mixed' ? 'ALL WORDS' : 'WORDS ' + category.replace(/_/g, ' ').slice(0, 4).toUpperCase(),
      'SKIP ' + (skipPenalty ? '-1' : 'FREE'),
      wordSide === 'back' ? 'SCRN BACK' : 'SCRN FRONT',
      'ROUNDS ' + rounds,
      'TEAM 1',
      'TEAM 2',
      sound ? 'SOUND ON' : 'SOUND OFF'][field];
    detail = setupHint ? 'HOLD BACK TO QUIT' : 'PRESS START';
    if (field === 5) titleColor = hexOf(teamName(0));
    if (field === 6) titleColor = hexOf(teamName(1));
    word = title; hint = setupHint ? 'Hold Back to quit the app'
      : COLOR_FIELDS.includes(field) ? teamName(field - 5) : SETUP_HINTS[field];
  } else if (flash === 'go' && s.phase === 'ready') {
    title = 'GET READY!'; titleColor = '#00FF00FF';
    detail = 'VS';
    word = 'GET READY!'; hint = 'Pass to ' + teamName(0);
  } else if (s.reset) {
    title = 'RESET GAME?'; titleColor = '#FF0000FF'; detail = 'OK YES BACK NO';
    word = 'RESET?'; hint = 'Timer runs! OK yes / Back no';
  } else if (s.phase === 'playing') {
    detail = s.scores[0] + ' : ' + s.scores[1];
    if (scoreSide === 'back') {
      // Swapped layout: the big back screen becomes the countdown clock.
      title = String(s.remaining);
    } else {
      title = s.remaining + 's RD' + s.round; // team dot drawn separately (tdf)
    }
    word = s.word.toUpperCase(); hint = 'OK/Start +1 / Back skip';
    if (flash === 'correct') { detail = '+1!'; hint = 'NICE!'; }
    if (flash === 'skip') { detail = 'SKIP'; hint = 'SKIPPED'; }
  } else if (s.phase === 'countdown') {
    const n = Math.min(3, Math.max(1, s.remaining));
    title = 'READY ' + n;
    detail = frontWord ? teamName(s.team) + ' UP' : 'UP!';
    word = String(n); hint = 'Get ready!';
  } else if (s.phase === 'finished') {
    const tie = s.scores[0] === s.scores[1];
    const winner = tie ? -1 : (s.scores[0] > s.scores[1] ? 0 : 1);
    title = tie ? 'TIE GAME!' : (frontWord ? teamName(winner) + ' WINS!' : 'WINS!');
    // Winner flashes its team color; a tie cycles a rainbow on the RGB front.
    titleColor = tie ? COLORS[animTick % (COLORS.length - 1)].hex
      : [hexOf(teamName(winner)), WHITE][animTick % 2];
    detail = s.scores[0] + ' : ' + s.scores[1];
    word = tie ? 'TIE GAME' : teamName(winner) + ' WINS!';
    wordColor = tie ? WHITE : hexOf(teamName(winner));
    hint = 'Back: new game';
  } else {
    title = 'PASS TO TEAM ' + (s.team + 1);
    titleColor = hexOf(teamName(s.team));
    detail = 'PRESS START';
    word = frontWord ? title : teamName(s.team) + ' TEAM';
    if (frontWord) wordColor = hexOf(teamName(s.team));
    hint = 'Round ' + s.round + ' - pass the bar';
  }
  const bigClock = !setup && !flash && s && !s.reset && s.phase === 'playing' && scoreSide === 'back';
  // Element ids are bound to a display at first draw and can never move (HTTP 400),
  // so every id encodes its display: f1/f2 always front, b1/b2 always back.
  // Roles swap between the ids, displays never change.
  const titleId = frontWord ? 'b1' : 'f1', detailId = frontWord ? 'b2' : 'f2';
  const wordId = frontWord ? 'f1' : 'b1', hintId = frontWord ? 'f2' : 'b2';
  const dotId1 = frontWord ? 'd1b' : 'd1f', dotId2 = frontWord ? 'd2b' : 'd2f';
  const barId = frontWord ? 'barb' : 'barf', wordBarId = frontWord ? 'wbarf' : 'wbarb';
  // Bullet rows share a fixed left edge: text must not be centered independently
  // from the dot, or the two appear to drift apart as the title changes.
  const bullet = (setup && COLOR_FIELDS.includes(field)) || (!setup && s && !s.reset && scoreSide === 'front' &&
    flash !== 'go' && (s.phase === 'playing' || s.phase === 'countdown' ||
    (s.phase === 'finished' && s.scores[0] !== s.scores[1])));
  // Center the whole dot + title row, rather than pinning the dot to the left
  // edge and centering (or left-aligning) the title separately.
  const bulletDotX = bullet && scoreSide === 'front'
    ? Math.max(1, Math.round((72 - (6 + 3 + title.length * 4)) / 2)) : 5;
  // Center-aligned front text clips at y=0, so keep it at y=3. Left-aligned
  // dot/title rows render fully at y=0 and need the extra room above line two.
  const titleY = scoreSide === 'front' ? (bullet ? 0 : 3)
    : (bigClock ? 34 : 16);
  const detailY = scoreSide === 'front' ? 12 : (bigClock ? 52 : 36);
  const bulletExtra = bullet && scoreSide === 'front'
    ? { x: bulletDotX + 9, align: 'top_left', y: titleY } : undefined;
  const elements = [
    label(titleId, scoreSide, title, titleY,
      scoreSide === 'front' ? 'small' : (bigClock ? 'extra_large' : 'normal'), titleColor, bulletExtra),
    label(detailId, scoreSide, detail, detailY,
      scoreSide === 'front' ? 'small' : 'normal', detailColor),
    label(wordId, effWordSide, word, frontWord ? 8 : 40, frontWord ? 'small' : wordFont(word), wordColor,
      !frontWord && word.length > 12 ? { width: 160, scroll_rate: 600, scroll_start_delay: 800, scroll_repeat_delay: 1500 }
        : (setup && COLOR_FIELDS.includes(field) ? { x: 58, align: 'mid_left' } : undefined)),
    label(hintId, effWordSide, frontWord ? ' ' : hint, frontWord ? -30 : 68, 'small', hintColor)
  ];
  // Time bars behind the text on BOTH sides: the guessers watch the score side,
  // the clue giver watches the word side. Full-height dim fill on the RGB front,
  // bottom strip on the monochrome back. Drawn first so text stays on top; each
  // bar times out on its own when updates stop, so nothing goes stale.
  if (!setup && s && !s.reset && (s.phase === 'playing' || s.phase === 'countdown')) {
    const frac = Math.max(0, Math.min(1,
      s.phase === 'countdown' ? s.remaining / 3 : s.remaining / duration));
    // Kept dim so text and dots stay readable over it; correct/skip flash the
    // whole background green/red instead of coloring the text.
    const flashBar = flash === 'correct' ? '#00FF00FF' : flash === 'skip' ? '#FF0000FF' : null;
    const barColor = dim(flashBar || hexOf(teamName(s.team)), flashBar ? 0.35 : 0.15);
    elements.unshift(
      { id: barId, type: 'rectangle', display: scoreSide,
        x: 0, y: scoreSide === 'front' ? 0 : 76,
        width: Math.max(1, Math.round((scoreSide === 'front' ? 72 : 160) * frac)),
        height: scoreSide === 'front' ? 16 : 4,
        fill: 'solid', border_width: 0, timeout: 1200,
        fill_colors: [scoreSide === 'front' ? barColor : WHITE] },
      { id: wordBarId, type: 'rectangle', display: effWordSide,
        x: 0, y: effWordSide === 'front' ? 0 : 76,
        width: Math.max(1, Math.round((effWordSide === 'front' ? 72 : 160) * frac)),
        height: effWordSide === 'front' ? 16 : 4,
        fill: 'solid', border_width: 0, timeout: 1200,
        fill_colors: [effWordSide === 'front' ? barColor : WHITE] });
  }
  // Colored dots flank the score while playing or on the win screen. Team 1 filled,
  // team 2 filled on the RGB front but an outline ring on the monochrome back.
  // Always sent (transparent when unused) so they never go stale.
  const scoreText = s ? s.scores[0] + ' : ' + s.scores[1] : '0 : 0';
  const showScores = !setup && s && !s.reset && !flash &&
    (s.phase === 'playing' || s.phase === 'finished');
  const CW = scoreSide === 'front' ? 6 : 8, center = scoreSide === 'front' ? 36 : 80;
  const size = scoreSide === 'front' ? 6 : 8, gap = scoreSide === 'front' ? 5 : 4;
  const dy = scoreSide === 'front' ? 10 : (bigClock ? detailY - 3 : 32);
  let d1x, d2x;
  if (scoreSide === 'front') {
    const half = Math.round(scoreText.length * CW / 2);
    d1x = center - half - size - gap; d2x = center + half + gap;
  } else {
    const startX = center - Math.round(detail.length * CW / 2);
    d1x = startX - size - gap; d2x = startX + scoreText.length * CW + gap;
  }
  const frontDots = scoreSide === 'front';
  // Setup color fields: dot bullet left of TEAM n on the front in the team's color,
  // full color name in the back hint. ALL dots are always sent (others hidden) so
  // none can get stuck on screen.
  if (setup && COLOR_FIELDS.includes(field)) {
    const team = field - 5;
    elements.push(dot('d1f', 'front', bulletDotX, 5, 4, team === 0 ? 'fill' : 'hide', hexOf(teamName(0))));
    elements.push(dot('d2f', 'front', bulletDotX, 5, 4, team === 1 ? 'fill' : 'hide', hexOf(teamName(1))));
    elements.push(dot('d1b', 'back', 44, 36, 8, team === 0 ? 'fill' : 'hide', WHITE));
    elements.push(dot('d2b', 'back', 44, 36, 8, team === 1 ? 'outline' : 'hide', WHITE));
    elements.push(dot('tdf', 'front', 0, 0, 6, 'hide', CLEAR));
    return elements;
  }
  // Inline team dot on the RGB front wherever a team would otherwise be named with
  // a cryptic abbreviation. Only on the score side; the back uses full names.
  let td = null;
  if (!setup && s && !s.reset && frontDots && flash !== 'go') {
    if (s.phase === 'playing' || s.phase === 'countdown')
      td = { hex: hexOf(teamName(s.team)), x: bullet ? bulletDotX : 5, y: 5 };
    else if (s.phase === 'ready')
      td = null;
    else if (s.phase === 'finished' && s.scores[0] !== s.scores[1])
      td = { hex: hexOf(teamName(s.scores[0] > s.scores[1] ? 0 : 1)), x: bullet ? bulletDotX : 5, y: 5 };
  }
  elements.push(dot('tdf', 'front', td ? td.x : 0, td ? td.y : 0, 6, td ? 'fill' : 'hide', td ? td.hex : CLEAR));
  // During the GET READY splash the score dots flank the VS text.
  const vsDots = flash === 'go' && s && s.phase === 'ready' && frontDots;
  elements.push(dot(dotId1, scoreSide, vsDots ? 20 : d1x, vsDots ? 9 : dy, size,
    vsDots || showScores ? 'fill' : 'hide', frontDots ? hexOf(teamName(0)) : WHITE));
  elements.push(dot(dotId2, scoreSide, vsDots ? 46 : d2x, vsDots ? 9 : dy, size,
    vsDots ? 'fill' : (showScores ? (frontDots ? 'fill' : 'outline') : 'hide'),
    frontDots ? hexOf(teamName(1)) : WHITE));
  // The back color-picker dots are only used in setup; never let them go stale.
  if (dotId1 !== 'd1b') {
    elements.push(dot('d1b', 'back', 0, 0, 8, 'hide', CLEAR));
    elements.push(dot('d2b', 'back', 0, 0, 8, 'hide', CLEAR));
  }
  return elements;
}
// The id carrying the secret word for a given orientation (scoring guard).
export function secretId(wordSide) { return wordSide === 'front' ? 'f1' : 'b1'; }
