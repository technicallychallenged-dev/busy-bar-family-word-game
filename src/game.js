// Pure game rules. Inject time and randomness; never count timer callbacks.
export function makeDeck(words, random = Math.random) {
  const packed = typeof words === 'string';
  let starts, count;
  if (packed) {
    starts = [];
    for (let i = 0; i < words.length; i++)
      if (i === 0 || words.charCodeAt(i - 1) === 32) starts.push(i);
    count = starts.length;
  } else count = words.length;
  let bag = [],
    last = -1;
  return {
    next() {
      if (!bag.length) {
        bag = new Array(count);
        for (let i = 0; i < count; i++) bag[i] = i;
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          const v = bag[i];
          bag[i] = bag[j];
          bag[j] = v;
        }
        if (bag.length > 1 && bag[bag.length - 1] === last) {
          const v = bag[0];
          bag[0] = bag[bag.length - 1];
          bag[bag.length - 1] = v;
        }
      }
      last = bag.pop();
      if (!packed) return words[last];
      const start = starts[last],
        end = last + 1 < count ? starts[last + 1] - 1 : words.length;
      return words.slice(start, end);
    },
  };
}
export function createGame(
  words,
  { duration = 30, rounds = 5, skipPenalty = 1, now = Date.now, random = Math.random } = {},
) {
  if (!words.length || !(duration > 0) || !(rounds > 0)) throw new Error('Invalid game options');
  const deck = makeDeck(words, random);
  const s = {
    phase: 'ready',
    team: 0,
    round: 1,
    scores: [0, 0],
    word: '',
    remaining: duration,
    deadline: 0,
    reset: false,
  };
  let lastTime = now();
  // Fail closed on clock rollback; no monotonic clock is documented.
  function clock() {
    const t = now();
    if (t < lastTime && (s.phase === 'playing' || s.phase === 'countdown'))
      s.deadline = t - duration * 1000;
    lastTime = t;
    return t;
  }
  function tick() {
    const t = clock();
    if (s.phase === 'countdown' && t >= s.deadline) {
      s.phase = 'playing';
      s.deadline += duration * 1000;
      s.word = deck.next();
    }
    if (s.phase === 'playing' && t >= s.deadline) {
      s.word = '';
      s.remaining = 0;
      if (s.team === 1 && s.round === rounds) s.phase = 'finished';
      else {
        if (s.team === 1) s.round++;
        s.team = 1 - s.team;
        s.phase = 'ready';
      }
    } else if (s.phase === 'countdown' || s.phase === 'playing') {
      s.remaining = Math.max(0, Math.ceil((s.deadline - t) / 1000));
    }
    return s;
  }
  return {
    state: s,
    tick,
    start() {
      tick();
      if (s.phase !== 'ready' || s.reset) return;
      s.phase = 'countdown';
      s.deadline = clock() + 3000;
      s.remaining = 3;
    },
    answer(correct) {
      tick();
      if (s.phase !== 'playing' || s.reset) return false;
      if (correct) s.scores[s.team]++;
      else s.scores[s.team] = Math.max(0, s.scores[s.team] - skipPenalty);
      s.word = deck.next();
      return true;
    },
    requestReset() {
      tick();
      s.reset = true;
    },
    cancelReset() {
      tick();
      s.reset = false;
    },
  };
}
