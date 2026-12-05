import { WORDS } from './words.js';
import { createGame } from './game.js';
import { frame, COLORS, secretId } from './view.js';
import manifest from './appmeta/manifest.json';

const categories = ['mixed'].concat(Object.keys(WORDS));
const durations = [30, 45, 60, 90];
const roundOptions = [1, 2, 3, 5, 7, 10];
const FIELDS = 8; // TIME, WORDS, SKIP, SCRN, ROUNDS, TEAM 1, TEAM 2, SOUND
const TICK_SOUND = 'sounds/countdown_tick.snd';
const FINISH_SOUND = 'sounds/countdown_finish.snd';
let categoryIndex = 0,
  durationIndex = 0,
  wordSide = 'back',
  field = 0,
  skipPenalty = 1,
  roundsIndex = 3;
let colorIndex = [0, 4]; // RED vs BLUE by default; kept distinct
let soundOn = true;
let setup = true,
  game = null,
  timer,
  inFlight = false,
  dirty = false,
  displayCleared = false;
let sent = {},
  retryTimer;
let flash = null,
  flashTimer,
  animTick = 0;
let setupHint = false,
  setupHintTimer;
const beeped = new Set();
let lastPhase = '';

// Device settings (src/appmeta/settings.json) seed the setup screen at launch.
// Never touches a game in progress: loading happens once, before setup.
function applySettings(v) {
  const d = durations.indexOf(Number(v.turn_seconds));
  if (d >= 0) durationIndex = d;
  const c = categories.indexOf(String(v.word_list));
  if (c >= 0) categoryIndex = c;
  if (typeof v.skip_penalty === 'boolean') skipPenalty = v.skip_penalty ? 1 : 0;
  if (typeof v.countdown_sound === 'boolean') soundOn = v.countdown_sound;
  if (v.word_screen === 'back' || v.word_screen === 'front') wordSide = v.word_screen;
  const r = roundOptions.indexOf(Number(v.rounds));
  if (r >= 0) roundsIndex = r;
  const c1 = COLORS.findIndex((c) => c.name === v.team_1_color);
  const c2 = COLORS.findIndex((c) => c.name === v.team_2_color);
  if (c1 >= 0) colorIndex[0] = c1;
  if (c2 >= 0) colorIndex[1] = c2;
  // Device settings allow identical team colors; the game never does.
  if (colorIndex[0] === colorIndex[1]) colorIndex[1] = (colorIndex[0] + 1) % COLORS.length;
}
function loadSettings() {
  const apply = (result) => {
    if (!result) return;
    applySettings((result && result.values) || result || {});
    draw();
  };
  const fallback = () => {
    // Fall back to the Settings global on runtimes that provide it.
    try {
      if (typeof Settings !== 'undefined' && Settings.load)
        Settings.load()
          .then(apply)
          .catch(() => {});
    } catch (error) {
      /* settings unavailable: keep code defaults */
    }
  };
  // HTTP first: documented for JS apps and confirmed on firmware 1.5.x.
  fetch('http://localhost/api/apps/settings?app_id=' + encodeURIComponent(manifest.id))
    .then((r) => (r.ok && typeof r.json === 'function' ? r.json() : null))
    .then((result) => {
      if (result) apply(result);
      else fallback();
    })
    .catch(fallback);
}
function model() {
  return {
    game: game && game.tick(),
    setup,
    field,
    duration: durations[durationIndex],
    category: categories[categoryIndex],
    skipPenalty,
    rounds: roundOptions[roundsIndex],
    wordSide,
    sound: soundOn,
    colors: [COLORS[colorIndex[0]].name, COLORS[colorIndex[1]].name],
    flash,
    animTick,
    setupHint,
  };
}
// Countdown ticks lead into each turn and repeat in its final five seconds.
function beep(path) {
  fetch('http://localhost/api/audio/play', {
    method: 'POST',
    body: JSON.stringify({ application_name: manifest.id, path }),
  })
    .then((response) => {
      if (!response.ok) throw new Error('Audio HTTP ' + response.status);
    })
    .catch((error) => console.error('family-word-game: ' + String(error) + ' for ' + path));
}
function soundCheck() {
  if (!game || setup) return;
  const s = game.state;
  if (
    soundOn &&
    s.phase === 'countdown' &&
    s.remaining >= 1 &&
    s.remaining <= 3 &&
    !beeped.has('ready-' + s.remaining)
  ) {
    beeped.add('ready-' + s.remaining);
    beep(TICK_SOUND);
  }
  if (soundOn && s.phase === 'playing') {
    if (s.remaining <= 10 && s.remaining > 5 && !beeped.has(10)) {
      beeped.add(10);
      beep(TICK_SOUND);
    }
    if (s.remaining <= 5 && s.remaining > 0 && !beeped.has(s.remaining)) {
      beeped.add(s.remaining);
      beep(TICK_SOUND);
    }
  }
  if (soundOn && lastPhase === 'playing' && s.phase !== 'playing') {
    beep(FINISH_SOUND);
  }
  if (s.phase !== 'playing' && s.phase !== 'countdown') beeped.clear();
  lastPhase = s.phase;
}
function draw() {
  if (!displayCleared || retryTimer !== undefined) return;
  if (inFlight) {
    dirty = true;
    return;
  }
  const elements = frame(model());
  soundCheck();
  const changed = elements.filter((e) => JSON.stringify(e) !== sent[e.id]);
  if (!changed.length) return;
  inFlight = true;
  dirty = false;
  fetch('http://localhost/api/display/draw', {
    method: 'POST',
    body: JSON.stringify({
      application_name: manifest.id,
      priority: 50,
      elements: changed,
    }),
  })
    .then((response) => {
      if (!response.ok) throw new Error('Display HTTP ' + response.status);
      changed.forEach((e) => {
        sent[e.id] = JSON.stringify(e);
      });
    })
    .catch((error) => {
      console.error(
        'family-word-game: ' + String(error) + ' payload=' + JSON.stringify(changed).slice(0, 300),
      );
      retryTimer = setTimeout(() => {
        retryTimer = undefined;
        draw();
      }, 2000);
    })
    .then(() => {
      inFlight = false;
      if (dirty) draw();
    });
}
function setFlash(type, ms) {
  if (flashTimer !== undefined) clearTimeout(flashTimer);
  flash = type;
  draw();
  flashTimer = setTimeout(() => {
    flash = null;
    flashTimer = undefined;
    draw();
  }, ms);
}
function schedule() {
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
  }
  if (!setup && (game.state.phase === 'playing' || game.state.phase === 'countdown')) {
    const wait = Math.max(1, Math.min(1000, game.state.deadline - Date.now()));
    timer = setTimeout(() => {
      timer = undefined;
      game.tick();
      draw();
      schedule();
    }, wait);
  } else if (!setup && game.state.phase === 'finished') {
    // Winner animation: flash the winning color until reset.
    timer = setTimeout(() => {
      timer = undefined;
      animTick++;
      draw();
      schedule();
    }, 350);
  }
}
function begin() {
  const category = categories[categoryIndex];
  const text =
    category === 'mixed'
      ? Object.keys(WORDS)
          .map((k) => WORDS[k])
          .join(' ')
      : WORDS[category];
  game = createGame(text, {
    duration: durations[durationIndex],
    skipPenalty,
    rounds: roundOptions[roundsIndex],
  });
  setup = false;
  animTick = 0;
  beeped.clear();
  lastPhase = 'ready';
  setFlash('go', 900);
}
function main() {
  // Clear first: elements from older builds (different ids) otherwise linger forever.
  fetch('http://localhost/api/display/draw', {
    method: 'DELETE',
    body: JSON.stringify({ application_name: manifest.id }),
  })
    .then((response) => {
      if (!response.ok) throw new Error('Display clear HTTP ' + response.status);
    })
    .catch((error) => {
      console.error('family-word-game: could not clear old display elements: ' + String(error));
    })
    .then(() => {
      // Do not race the first draw against DELETE: otherwise an old marker can
      // reappear when the clear reaches firmware after the new frame.
      displayCleared = true;
      draw();
    });
  listen('input', (event) => {
    if (setupHint && event.key !== 'back') {
      setupHint = false;
      clearTimeout(setupHintTimer);
      setupHintTimer = undefined;
    }
    if (setup) {
      if (event.key === 'encoder') {
        const delta = event.delta > 0 ? 1 : -1;
        if (field === 0)
          durationIndex = (durationIndex + delta + durations.length) % durations.length;
        else if (field === 1)
          categoryIndex = (categoryIndex + delta + categories.length) % categories.length;
        else if (field === 2) skipPenalty = 1 - skipPenalty;
        else if (field === 3) wordSide = wordSide === 'back' ? 'front' : 'back';
        else if (field === 4)
          roundsIndex = (roundsIndex + delta + roundOptions.length) % roundOptions.length;
        else if (field === 7) soundOn = !soundOn;
        else {
          const team = field - 5,
            other = colorIndex[1 - team];
          let next = colorIndex[team];
          do {
            next = (next + delta + COLORS.length) % COLORS.length;
          } while (next === other);
          colorIndex[team] = next;
        }
      } else if (event.action === 'short') {
        if (event.key === 'ok') field = (field + 1) % FIELDS;
        if (event.key === 'start') begin();
        if (event.key === 'back') {
          // No self-exit: a stopped app stays resident and relaunches as a frozen
          // zombie. Point at the firmware's quit gesture instead (hold Back).
          setupHint = true;
          if (setupHintTimer !== undefined) clearTimeout(setupHintTimer);
          setupHintTimer = setTimeout(() => {
            setupHint = false;
            setupHintTimer = undefined;
            draw();
          }, 1600);
        }
      }
    } else if (event.action === 'short') {
      game.tick();
      if (game.state.reset) {
        if (event.key === 'ok') {
          setup = true;
          game = null;
          animTick = 0;
          if (flashTimer !== undefined) {
            clearTimeout(flashTimer);
            flashTimer = undefined;
            flash = null;
          }
        } else if (event.key === 'back') game.cancelReset();
      } else if (event.key === 'back' && game.state.phase !== 'playing') game.requestReset();
      else if (game.state.phase === 'ready' && event.key === 'start') game.start();
      else if (
        game.state.phase === 'playing' &&
        !inFlight &&
        sent[secretId(wordSide)] ===
          JSON.stringify(frame(model()).find((e) => e.id === secretId(wordSide)))
      ) {
        // Start and OK both mean "guessed it": point for the active team, next word.
        if ((event.key === 'ok' || event.key === 'start') && game.answer(true))
          setFlash('correct', 450);
        else if (event.key === 'back' && game.answer(false)) setFlash('skip', 450);
      }
    }
    draw();
    schedule();
  });
  loadSettings();
}
main();
