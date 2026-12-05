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
  { name: 'WHITE', hex: '#FFFFFFFF' },
];
const WHITE = '#FFFFFFFF';
const TRANSPARENT = '#00000000';
const SETUP_HINTS = [
  'Set up with the dial, OK next',
  'Wheel: a list, or ALL WORDS',
  'Wheel: -1 penalty or FREE',
  'Wheel: word on BACK/FRONT',
  'Wheel: rounds per team',
  'Wheel: team 1 color',
  'Wheel: team 2 color',
  'Wheel: beeps on/off',
];
const COLOR_FIELDS = [5, 6];
function hexOf(name) {
  const c = COLORS.find((c) => c.name === name);
  return c ? c.hex : WHITE;
}
// Scale an #RRGGBBAA color down so the time bar stays readable behind text.
function dim(hex, factor) {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(hex.slice(i, i + 2), 16) * factor)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase() +
    'FF'
  );
}
function label(id, display, text, y, font = 'small', color = WHITE, extra) {
  return Object.assign(
    {
      id,
      type: 'text',
      display,
      text: text || ' ',
      font,
      color,
      x: display === 'front' ? 36 : 80,
      y,
      align: 'center',
    },
    extra,
  );
}
// Big back-screen fonts for short words; long words fall back and scroll.
export function wordFont(word) {
  if (word.length <= 6) return 'extra_large';
  if (word.length <= 10) return 'large';
  return 'bold';
}
export function frame(model) {
  const {
    game: s,
    setup,
    field,
    duration = 30,
    category,
    skipPenalty = 1,
    rounds = 5,
    wordSide = 'back',
    colors = ['RED', 'BLUE'],
    flash = null,
    animTick = 0,
    setupHint = false,
    sound = true,
  } = model;
  // Setup always edits on the big back screen, even if the play screens are swapped.
  const effWordSide = setup ? 'back' : wordSide;
  const scoreSide = effWordSide === 'back' ? 'front' : 'back';
  const frontWord = effWordSide === 'front';
  const teamName = (i) => colors[i % colors.length];
  let title,
    detail,
    word = '',
    hint = '';
  let titleColor = WHITE,
    detailColor = WHITE,
    wordColor = WHITE,
    hintColor = WHITE;
  if (setup) {
    title = [
      'TIME ' + duration + 's',
      category === 'mixed'
        ? 'ALL WORDS'
        : category === 'young_kids'
          ? 'WORDS KIDS'
          : 'WORDS ' + category.replace(/_/g, ' ').slice(0, 4).toUpperCase(),
      'SKIP ' + (skipPenalty ? '-1' : 'FREE'),
      wordSide === 'back' ? 'SCRN BACK' : 'SCRN FRONT',
      'ROUNDS ' + rounds,
      'TEAM 1',
      'TEAM 2',
      sound ? 'SOUND ON' : 'SOUND OFF',
    ][field];
    detail = setupHint ? 'HOLD BACK TO QUIT' : 'PRESS START';
    if (field === 5) titleColor = hexOf(teamName(0));
    if (field === 6) titleColor = hexOf(teamName(1));
    word = title;
    hint = setupHint
      ? 'Hold Back to quit the app'
      : COLOR_FIELDS.includes(field)
        ? teamName(field - 5)
        : SETUP_HINTS[field];
  } else if (flash === 'go' && s.phase === 'ready') {
    title = 'GET READY!';
    titleColor = '#00FF00FF';
    detail = scoreSide === 'front' ? 'VS' : 'TEAM 1 VS TEAM 2';
    word = 'GET READY!';
    hint = 'Pass to ' + teamName(0);
  } else if (s.reset) {
    title = 'RESET GAME?';
    titleColor = '#FF0000FF';
    detail = 'OK YES BACK NO';
    word = 'RESET?';
    hint = 'Timer runs! OK yes / Back no';
  } else if (s.phase === 'playing') {
    detail = s.scores[0] + ' : ' + s.scores[1];
    title = String(s.remaining);
    word = s.word.toUpperCase();
    hint = 'OK/Start +1 / Back skip';
    if (flash === 'correct') {
      detail = '+1!';
      hint = 'NICE!';
    }
    if (flash === 'skip') {
      detail = 'SKIP';
      hint = 'SKIPPED';
    }
  } else if (s.phase === 'countdown') {
    const n = Math.min(3, Math.max(1, s.remaining));
    title = 'TEAM ' + (s.team + 1);
    titleColor = hexOf(teamName(s.team));
    detail = String(n);
    word = String(n);
    hint = 'Get ready!';
  } else if (s.phase === 'finished') {
    const tie = s.scores[0] === s.scores[1];
    const winner = tie ? -1 : s.scores[0] > s.scores[1] ? 0 : 1;
    title = tie ? 'TIE GAME!' : 'TEAM ' + (winner + 1) + ' WINS!';
    // Winner flashes its team color; a tie cycles a rainbow on the RGB front.
    titleColor = tie
      ? COLORS[animTick % (COLORS.length - 1)].hex
      : [hexOf(teamName(winner)), WHITE][animTick % 2];
    detail = s.scores[0] + ' : ' + s.scores[1];
    word = tie ? 'TIE GAME' : 'TEAM ' + (winner + 1) + ' WINS!';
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
  const bigClock =
    !setup && !flash && s && !s.reset && s.phase === 'playing' && scoreSide === 'back';
  // Element ids are bound to a display at first draw and can never move (HTTP 400),
  // so every id encodes its display: f1/f2 always front, b1/b2 always back.
  // Roles swap between the ids, displays never change.
  const titleId = frontWord ? 'b1' : 'f1',
    detailId = frontWord ? 'b2' : 'f2';
  const wordId = frontWord ? 'f1' : 'b1',
    hintId = frontWord ? 'f2' : 'b2';
  const barId = frontWord ? 'barb' : 'barf',
    wordBarId = frontWord ? 'wbarf' : 'wbarb';
  const showScores =
    !setup && s && !s.reset && !flash && (s.phase === 'playing' || s.phase === 'finished');
  const activeScoreRow = !setup && s && !s.reset && !flash && s.phase === 'playing';
  const titleY = scoreSide === 'front' ? 3 : bigClock ? 34 : 16;
  const detailY = scoreSide === 'front' ? (activeScoreRow ? 10 : 12) : bigClock ? 52 : 36;
  const elements = [
    label(
      titleId,
      scoreSide,
      title,
      titleY,
      scoreSide === 'front' ? 'small' : bigClock ? 'extra_large' : 'normal',
      titleColor,
    ),
    label(
      detailId,
      scoreSide,
      detail,
      detailY,
      scoreSide === 'front' ? 'small' : s && s.phase === 'countdown' ? 'extra_large' : 'normal',
      detailColor,
    ),
    label(
      wordId,
      effWordSide,
      word,
      frontWord ? 8 : 40,
      frontWord ? 'small' : wordFont(word),
      wordColor,
      !frontWord && word.length > 12
        ? { width: 160, scroll_rate: 600, scroll_start_delay: 800, scroll_repeat_delay: 1500 }
        : setup && COLOR_FIELDS.includes(field)
          ? { x: 58, align: 'mid_left' }
          : undefined,
    ),
    label(hintId, effWordSide, frontWord ? ' ' : hint, frontWord ? -30 : 68, 'small', hintColor),
  ];
  // Team names replace the old square markers. Separate front elements let
  // each name keep its team's color while the score stays centered between them.
  const showFrontTeamNames =
    !setup &&
    s &&
    !s.reset &&
    scoreSide === 'front' &&
    ((flash === 'go' && s.phase === 'ready') || showScores);
  const showBackTeamNames = !setup && s && !s.reset && scoreSide === 'back' && showScores;
  elements.push(
    label(
      'f3',
      'front',
      showFrontTeamNames ? 'TEAM 1' : ' ',
      activeScoreRow ? 10 : 12,
      'small',
      hexOf(teamName(0)),
      { x: 12 },
    ),
    label(
      'f4',
      'front',
      showFrontTeamNames ? 'TEAM 2' : ' ',
      activeScoreRow ? 10 : 12,
      'small',
      hexOf(teamName(1)),
      { x: 60 },
    ),
    label('b3', 'back', showBackTeamNames ? 'TEAM 1' : ' ', detailY, 'normal', WHITE, { x: 41 }),
    label('b4', 'back', showBackTeamNames ? 'TEAM 2' : ' ', detailY, 'normal', WHITE, { x: 119 }),
  );
  // Text elements do not expose underline styling, so draw a one-pixel rule
  // beneath the active team label on whichever screen carries the score row.
  const underlineFront = activeScoreRow && scoreSide === 'front';
  const underlineBack = activeScoreRow && scoreSide === 'back';
  elements.push(
    {
      id: 'uf',
      type: 'rectangle',
      display: 'front',
      x: underlineFront ? (s.team === 0 ? 0 : 48) : 0,
      y: underlineFront ? 15 : 0,
      width: underlineFront ? 24 : 1,
      height: 1,
      fill: 'solid',
      border_width: 0,
      fill_colors: [underlineFront ? hexOf(teamName(s.team)) : TRANSPARENT],
    },
    {
      id: 'ub',
      type: 'rectangle',
      display: 'back',
      x: underlineBack ? (s.team === 0 ? 23 : 101) : 0,
      y: underlineBack ? detailY + 10 : 0,
      width: underlineBack ? 36 : 1,
      height: 1,
      fill: 'solid',
      border_width: 0,
      fill_colors: [underlineBack ? WHITE : TRANSPARENT],
    },
  );
  // Time bars behind the text on BOTH sides: the guessers watch the score side,
  // the clue giver watches the word side. Full-height dim fill on the RGB front,
  // bottom strip on the monochrome back. Drawn first so text stays on top; each
  // bar times out on its own when updates stop, so nothing goes stale.
  if (!setup && s && !s.reset && (s.phase === 'playing' || s.phase === 'countdown')) {
    const frac = Math.max(
      0,
      Math.min(1, s.phase === 'countdown' ? s.remaining / 3 : s.remaining / duration),
    );
    // Kept dim so text stays readable over it; correct/skip flash the
    // whole background green/red instead of coloring the text.
    const flashBar = flash === 'correct' ? '#00FF00FF' : flash === 'skip' ? '#FF0000FF' : null;
    const barColor = dim(flashBar || hexOf(teamName(s.team)), flashBar ? 0.35 : 0.15);
    elements.unshift(
      {
        id: barId,
        type: 'rectangle',
        display: scoreSide,
        x: 0,
        y: scoreSide === 'front' ? 0 : 76,
        width: Math.max(1, Math.round((scoreSide === 'front' ? 72 : 160) * frac)),
        height: scoreSide === 'front' ? 16 : 4,
        fill: 'solid',
        border_width: 0,
        timeout: 1200,
        fill_colors: [scoreSide === 'front' ? barColor : WHITE],
      },
      {
        id: wordBarId,
        type: 'rectangle',
        display: effWordSide,
        x: 0,
        y: effWordSide === 'front' ? 0 : 76,
        width: Math.max(1, Math.round((effWordSide === 'front' ? 72 : 160) * frac)),
        height: effWordSide === 'front' ? 16 : 4,
        fill: 'solid',
        border_width: 0,
        timeout: 1200,
        fill_colors: [effWordSide === 'front' ? barColor : WHITE],
      },
    );
  }
  return elements;
}
// The id carrying the secret word for a given orientation (scoring guard).
export function secretId(wordSide) {
  return wordSide === 'front' ? 'f1' : 'b1';
}
