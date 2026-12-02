import { WORDS } from './words.js';
import { createGame } from './game.js';
import { createAnimation, FRAME_MS } from './animation.js';
import { frame } from './view.js';
import manifest from './appmeta/manifest.json';

const categories = ['mixed'].concat(Object.keys(WORDS));
const durations = [30, 45, 60, 90];
let categoryIndex = 0, durationIndex = 0, wordSide = 'back', field = 0, skipPenalty = 1;
let setup = true, game = null, timer, inFlight = false, dirty = false;
const animation = createAnimation();
let animationVisible = false;
let sent = {}, retryTimer, stopped = false;

function draw() {
  if (stopped || retryTimer !== undefined) return;
  if (inFlight) { dirty = true; return; }
  const state = game && game.tick();
  const currentAnimation = animation.sample(state);
  animationVisible = !!currentAnimation;
  const elements = frame({ game: state, setup, field,
    duration: durations[durationIndex], category: categories[categoryIndex], skipPenalty, wordSide, animation: currentAnimation });
  const changed = elements.filter(e => JSON.stringify(e) !== sent[e.id]);
  if (!changed.length) return;
  inFlight = true; dirty = false;
  fetch('http://localhost/api/display/draw', { method: 'POST', body: JSON.stringify({
    application_name: manifest.id, priority: 50, elements: changed
  }) }).then(response => {
    if (!response.ok) throw new Error('Display HTTP ' + response.status);
    changed.forEach(e => { sent[e.id] = JSON.stringify(e); });
  }).catch(error => {
    console.error('relay: ' + String(error));
    if (!stopped) retryTimer = setTimeout(() => { retryTimer = undefined; draw(); }, 2000);
  }).then(() => { inFlight = false; if (dirty) draw(); });
}
function schedule() {
  if (timer !== undefined) { clearTimeout(timer); timer = undefined; }
  if (stopped) return;
  if (animationVisible || animation.sample(game && game.state)) {
    timer = setTimeout(() => { timer = undefined; draw(); schedule(); }, FRAME_MS);
  } else if (!setup && (game.state.phase === 'playing' || game.state.phase === 'countdown')) {
    const wait = Math.max(1, Math.min(1000, game.state.deadline - Date.now()));
    timer = setTimeout(() => { timer = undefined; game.tick(); draw(); schedule(); }, wait);
  }
}
function begin() {
  const category = categories[categoryIndex];
  // Split one category at a time: never allocate a second full-bank string.
  const words = [];
  const selected = category === 'mixed' ? Object.keys(WORDS) : [category];
  for (const name of selected) {
    const part = WORDS[name].split(' ');
    for (const word of part) words.push(word);
  }
  game = createGame(words, { duration: durations[durationIndex], skipPenalty });
  animation.newMatch();
  setup = false;
}
function main() {
  const unbind = listen('input', event => {
    if (stopped) return;
    // Animation inputs are consumed, never forwarded to gameplay.
    if (animation.sample(game && game.tick()) || animationVisible) { draw(); schedule(); return; }
    if (setup) {
      if (event.key === 'encoder') {
        const delta = event.delta > 0 ? 1 : -1;
        if (field === 0) durationIndex = (durationIndex + delta + durations.length) % durations.length;
        if (field === 2) skipPenalty = 1 - skipPenalty;
        if (field === 1) categoryIndex = (categoryIndex + delta + categories.length) % categories.length;

      } else if (event.action === 'short') {
        if (event.key === 'ok') field = (field + 1) % 3;
        if (event.key === 'start') begin();
        if (event.key === 'back') {
          stopped = true; animation.clear(); clearTimeout(timer); clearTimeout(retryTimer);
          setTimeout(unbind, 0); return;
        }
      }
    } else if (event.action === 'short') {
      game.tick();
      if (game.state.reset) {
        if (event.key === 'ok') { setup = true; game = null; animation.clear(); }
        else if (event.key === 'back') game.cancelReset();
      } else if (event.key === 'back' && game.state.phase !== 'playing') game.requestReset();
      else if (game.state.phase === 'ready' && event.key === 'start') game.start();
      else if (game.state.phase === 'playing' && !inFlight &&
        sent['secret-word'] === JSON.stringify(frame({ game: game.state, setup: false, wordSide })[2])) {
        if (event.key === 'ok') game.answer(true);
        if (event.key === 'back') game.answer(false);
      }
    }
    draw(); schedule();
  });
  draw(); schedule();
}
main();
