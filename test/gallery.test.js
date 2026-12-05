import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
test('gallery scenes, pixel dimensions, scoring, skip floor and controls', () => {
  const nodes = {},
    articles = [];
  let tick;
  function control(value = '') {
    return {
      value,
      textContent: '',
      setAttribute(k, v) {
        this[k] = v;
      },
    };
  }
  for (const id of ['scene', 'penalty', 'status', 'ok', 'back', 'start', 'reset'])
    nodes['#' + id] = control(id === 'penalty' ? '1' : '');
  nodes.main = {
    append(a) {
      articles.push(a);
    },
  };
  const document = {
    querySelector: (s) => nodes[s],
    createElement() {
      const controls = { input: control(), '.size': control(), '.align': control() };
      const canvases = [control(), control()];
      canvases.forEach((c) => (c.getContext = () => ({ fillRect() {}, clearRect() {} })));
      return {
        set innerHTML(s) {
          this.html = s;
        },
        querySelector: (s) => controls[s],
        querySelectorAll: () => canvases,
        canvases,
      };
    },
  };
  vm.runInNewContext(readFileSync(new URL('../gallery/app.js', import.meta.url), 'utf8'), {
    document,
    setInterval: (f) => (tick = f),
  });
  assert.equal(articles.length, 3);
  for (const a of articles) {
    assert.match(a.html, /width="72" height="16"/);
    assert.match(a.html, /width="160" height="80"/);
  }
  nodes['#back'].onclick();
  assert.ok(nodes['#status'].textContent.includes('0 / 0'));
  nodes['#ok'].onclick();
  assert.ok(nodes['#status'].textContent.includes('1 / 0'));
  nodes['#penalty'].value = '0';
  nodes['#back'].onclick();
  assert.ok(nodes['#status'].textContent.includes('1 / 0'));
  for (const value of ['intro', 'setup', 'countdown', 'play', 'handoff', 'win', 'tie']) {
    nodes['#scene'].onchange({ target: { value } });
    assert.equal(nodes['#scene'].value, value);
    for (const a of articles) assert.ok(!a.canvases[0]['aria-label'].includes('ELEPHANT'));
  }
  nodes['#reset'].onclick();
  assert.equal(nodes['#scene'].value, 'intro');
  nodes['#scene'].onchange({ target: { value: 'countdown' } });
  tick();
  tick();
  tick();
  assert.equal(nodes['#scene'].value, 'play');
});
