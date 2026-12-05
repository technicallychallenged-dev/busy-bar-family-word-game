const $ = (s) => document.querySelector(s);
const phases = ['intro', 'setup', 'countdown', 'play', 'handoff', 'win', 'tie'];
let phase = 'play',
  time = 45,
  team = 0,
  scores = [0, 0],
  word = 0;
const words = ['ELEPHANT', 'RAINBOW', 'PANCAKE', 'ROCKET', 'GUITAR'];
const glyphs = {
  A: '010101111101101',
  B: '110101110101110',
  C: '011100100100011',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101010',
  K: '101101110101101',
  L: '100100100100111',
  M: '101111111101101',
  N: '101111111111101',
  O: '010101101101010',
  P: '110101110100100',
  Q: '010101101111011',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  W: '101101111111101',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  0: '111101101101111',
  1: '010110010010111',
  2: '110001010100111',
  3: '110001010001110',
  4: '101101111001001',
  5: '111100110001110',
  6: '011100111101111',
  7: '111001010010010',
  8: '111101111101111',
  9: '111101111001110',
  ':': '000010000010000',
  '+': '000010111010000',
  '-': '000000111000000',
  '/': '001001010100100',
  '!': '010010010000010',
  ' ': '000000000000000',
};
function text(c, str, x, y, n = 1, color = '#ffffff', align = 'center') {
  str = String(str).toUpperCase();
  if (align === 'center') x -= Math.floor(((str.length * 4 - 1) * n) / 2);
  c.fillStyle = color;
  [...str].forEach((ch, i) => {
    const g = glyphs[ch] || glyphs[' '];
    for (let p = 0; p < 15; p++)
      if (g[p] === '1') c.fillRect(x + i * 4 * n + (p % 3) * n, y + Math.floor(p / 3) * n, n, n);
  });
}
const designs = [
  {
    name: '01 / Quiet referee',
    tag: 'NATIVE-SHIPPABLE APPROXIMATION',
    color: '#66ccff',
    size: 2,
    align: 'center',
    desc: 'Calm two-line public scoreboard and centered secret clue. Read → ready → relay. Closest to the existing fixed-label implementation.',
    note: 'Current native text: small front, bold back; centers x36 y3/12 and x80 y34/62. Browser glyph baselines are illustrative. Small/bold controls represent named fonts, not arbitrary native sizes.',
  },
  {
    name: '02 / Split scoreboard',
    tag: 'CONCEPT / NEW LAYOUT, EXISTING PRIMITIVES',
    color: '#ffcc66',
    size: 2,
    align: 'left',
    desc: 'Sports desk: timer at left, paired scores at right, a time rail, and left-aligned caller card. Handoff becomes a full team card before restarting.',
    note: 'Text and solid rectangles exist natively, but split layout and rail need new implementation and hardware verification. Pixel lettering size controls are concept bitmap scales.',
  },
  {
    name: '03 / Spotlight stage',
    tag: 'CONCEPT / CUSTOM BITMAP ARTWORK',
    color: '#cc88ff',
    size: 3,
    align: 'center',
    desc: 'Theatrical intro, oversized countdown, secret clue spotlight and result marquee. A quiet frame gives each stage its own entrance.',
    note: 'Large pixel type is artwork, not a native text-size promise. A native version would require custom bitmap assets; no gradients or vector fonts are assumed.',
  },
];
for (const [i, d] of designs.entries()) {
  const el = document.createElement('article');
  d.el = el;
  el.innerHTML =
    '<div class="copy"><small>' +
    d.tag +
    '</small><h2>' +
    d.name +
    '</h2><p>' +
    d.desc +
    '</p></div><div class="overflow"><div class="screens"><div><div class="caption">FRONT · 72 × 16 · PUBLIC</div><canvas width="72" height="16" role="img"></canvas></div><div><div class="caption">BACK · 160 × 80 · SECRET</div><canvas class="back" width="160" height="80" role="img"></canvas></div></div></div><div class="controls"><label>Accent <input type="color" value="' +
    d.color +
    '"></label><label>Clue lettering <select class="size"><option value="1">' +
    (i === 0 ? 'small approximation' : '1× bitmap') +
    '</option><option value="2">' +
    (i === 0 ? 'bold approximation' : '2× bitmap') +
    '</option>' +
    (i === 0 ? '' : '<option value="3">3× bitmap</option>') +
    '</select></label><label>Placement <select class="align"><option value="center">Centered</option><option value="left">Left / 8px inset</option></select></label></div><p class="note">' +
    d.note +
    '</p>';
  $('main').append(el);
  el.querySelector('.size').value = d.size;
  el.querySelector('.align').value = d.align;
  el.querySelector('input').oninput = (e) => {
    d.color = e.target.value;
    render();
  };
  el.querySelector('.size').onchange = (e) => {
    d.size = +e.target.value;
    render();
  };
  el.querySelector('.align').onchange = (e) => {
    d.align = e.target.value;
    render();
  };
}
function draw(d, i) {
  const [fc, bc] = d.el.querySelectorAll('canvas'),
    f = fc.getContext('2d'),
    b = bc.getContext('2d');
  f.clearRect(0, 0, 72, 16);
  b.clearRect(0, 0, 160, 80);
  const penalty = +$('#penalty').value;
  let title = '',
    detail = '',
    clue = '',
    hint = '';
  if (phase === 'intro') {
    title = 'FAMILY';
    detail = 'RELAY';
    clue = i === 2 ? 'SHOWTIME' : 'FAMILY RELAY';
    hint = 'START TO SET UP';
  }
  if (phase === 'setup') {
    title = 'TIME 45S';
    detail = 'SKIP ' + (penalty ? '-1' : 'FREE');
    clue = 'FAMILY RELAY';
    hint = 'OK NEXT / START PLAY';
  }
  if (phase === 'countdown') {
    title = 'READY ' + time;
    detail = 'TEAM ' + (team + 1);
    clue = time;
    hint = 'GET READY';
  }
  if (phase === 'play') {
    title = 'T' + (team + 1) + ' ' + time + 'S';
    detail = '1:' + scores[0] + ' 2:' + scores[1];
    clue = words[word % words.length];
    hint = 'OK +1 / BACK ' + (penalty ? '-1' : 'FREE');
  }
  if (phase === 'handoff') {
    title = 'PASS T' + (team + 1);
    detail = 'START READY';
    clue = 'TEAM ' + (team + 1);
    hint = 'PASS BAR / START';
  }
  if (phase === 'win' || phase === 'tie') {
    title = phase === 'tie' ? 'TIE GAME!' : 'TEAM ' + (scores[0] >= scores[1] ? 1 : 2) + ' WINS';
    detail = '1:' + scores[0] + ' 2:' + scores[1];
    clue = phase === 'tie' ? 'TOGETHER' : 'WELL PLAYED';
    hint = 'BACK NEW GAME';
  }
  if (i === 1 && phase === 'play') {
    text(f, time + 'S', 2, 2, 1, d.color, 'left');
    text(f, '1:' + scores[0], 34, 2, 1, '#ffffff', 'left');
    text(f, '2:' + scores[1], 34, 9, 1, '#ffffff', 'left');
    f.fillStyle = d.color;
    f.fillRect(2, 13, Math.floor((time / 45) * 25), 2);
  } else {
    text(f, title, 36, 1, 1, d.color);
    text(f, detail, 36, 10);
  }
  if (i === 1) {
    b.fillStyle = d.color;
    b.fillRect(0, 0, 4, 80);
    b.fillRect(8, 22, 144, 1);
    text(b, phase === 'play' ? 'CALLER T' + (team + 1) : phase, 8, 8, 1, d.color, 'left');
  }
  if (i === 2) {
    b.fillStyle = d.color;
    for (const x of [4, 146]) for (const y of [4, 72]) b.fillRect(x, y, 10, 2);
    text(b, phase === 'play' ? 'SECRET CLUE' : phase, 80, 10, 1, d.color);
  }
  const scale = Math.min(
    d.size,
    Math.max(1, Math.floor((d.align === 'left' ? 144 : 152) / (String(clue).length * 4 - 1))),
  );
  text(b, clue, d.align === 'left' ? 8 : 80, 34, scale, d.color, d.align);
  text(b, hint, 80, 62);
  fc.setAttribute('aria-label', 'Front: ' + title + ', ' + detail);
  bc.setAttribute('aria-label', 'Back secret: ' + clue + '. ' + hint);
}
function render() {
  designs.forEach(draw);
  $('#scene').value = phase;
  $('#status').textContent = 'Team ' + (team + 1) + ' · ' + scores.join(' / ') + ' · ' + time + 's';
}
function setPhase(p) {
  phase = p;
  if (p === 'countdown') time = 3;
  if (p === 'play') time = 45;
  if (p === 'win') scores = [4, 2];
  if (p === 'tie') scores = [3, 3];
  render();
}
function reset() {
  scores = [0, 0];
  team = 0;
  time = 45;
  word = 0;
  setPhase('intro');
}
$('#scene').onchange = (e) => setPhase(e.target.value);
$('#penalty').onchange = render;
$('#ok').onclick = () => {
  if (phase === 'play') {
    scores[team] = Math.min(99, scores[team] + 1);
    word++;
    render();
  } else if (phase === 'setup') setPhase('countdown');
};
$('#back').onclick = () => {
  if (phase === 'play') {
    scores[team] = Math.max(0, scores[team] - Number($('#penalty').value));
    word++;
    render();
  } else if (phase === 'win' || phase === 'tie') reset();
};
$('#start').onclick = () => {
  if (phase === 'handoff') setPhase('countdown');
  else if (phase === 'play') {
    team = 1 - team;
    setPhase('handoff');
  } else setPhase(phases[(phases.indexOf(phase) + 1) % phases.length]);
};
$('#reset').onclick = reset;
setInterval(() => {
  if (phase === 'countdown' || phase === 'play') {
    time--;
    if (time <= 0) {
      if (phase === 'countdown') setPhase('play');
      else {
        team = 1 - team;
        setPhase('handoff');
      }
    } else render();
  }
}, 1000);
render();
