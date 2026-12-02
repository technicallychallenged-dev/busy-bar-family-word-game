// Native XPM2 title and six rectangle particles per display; no assets/dependencies.
export const OPENING_MS = 2000;
export const CELEBRATION_MS = 1600;
export const FRAME_MS = 200;
export function createAnimation(now = Date.now) {
  let kind = 'opening', started = now(), celebrated = false;
  return {
    sample(state) {
      const t = now();
      if (state && state.phase === 'finished' && !state.reset && !celebrated) {
        celebrated = true; kind = 'celebration'; started = t;
      }
      const elapsed = Math.max(0, t - started);
      if (elapsed >= (kind === 'opening' ? OPENING_MS : CELEBRATION_MS)) kind = null;
      return kind ? { kind, elapsed } : null;
    },
    clear() { kind = null; },
    newMatch() { kind = null; celebrated = false; }
  };
}
const glyphs = {
  F: '111100100110100100100', A: '010101101111101101101',
  M: '101111111101101101101', I: '111010010010010010111',
  L: '100100100100100100111', Y: '101101101010010010010',
  W: '101101101101111111101', O: '010101101101101101010',
  R: '110101101110101101101', D: '110101101101101101110',
  S: '011100100010001001110'
};
function titleBitmap(a, scale) {
  const word = a.elapsed < 1000 ? 'FAMILY' : 'WORDS';
  // Reveal columns progressively, then hold the complete word. Never blink.
  const columns = Math.min(24, 4 + Math.floor((a.elapsed % 1000) / 200) * 6);
  const rows = [];
  for (let y = 0; y < 7; y++) {
    let row = '';
    for (let x = 0; x < 24; x++) {
      const letter = word[Math.floor(x / 4)];
      const pixel = x < columns && letter && x % 4 < 3 && glyphs[letter][y * 3 + x % 4] === '1' ? '1' : '0';
      row += scale === 2 ? pixel + pixel : pixel;
    }
    rows.push(row);
    if (scale === 2) rows.push(row);
  }
  return '! XPM2\n' + (24 * scale) + ' ' + (7 * scale) + ' 2 1\n0 c none\n1 c #66CCFF\n' + rows.join('\n');
}
export function animationElements(a) {
  const out = [];
  for (const side of ['front', 'back']) {
    out.push({ id: 'intro-' + side, type: 'xpmbitmap', display: side, align: 'center',
      x: side === 'front' ? 36 : 80, y: side === 'front' ? 8 : 36, z_index: 2,
      data: a && a.kind === 'opening' ? titleBitmap(a, side === 'back' ? 2 : 1) : '! XPM2\n1 1 1 1\n0 c none\n0' });
    for (let i = 0; i < 6; i++) {
      const active = a && a.kind === 'celebration';
      out.push({ id: 'confetti-' + side + '-' + i, type: 'rectangle', display: side,
        align: 'top_left', x: side === 'front' ? 5 + i * 12 : 12 + i * 27,
        y: active ? Math.floor(a.elapsed / 200) * (side === 'front' ? 3 : 12) - i * 3 : -100,
        width: 2, height: 2, fill: 'solid', border_width: 0, fill_colors: [['#66CCFFFF', '#FFCC66FF', '#CC88FFFF'][i % 3]], z_index: 2 });
    }
  }
  return out;
}
