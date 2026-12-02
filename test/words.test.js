import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../src/words.js';
const counts = { animals:212, small_creatures:216, nature:232, weather_space:232, food:279, home:285, clothing:149, actions:347, places_travel:189, sports_games:143, arts_learning:216, people_feelings:239, qualities:261 };
const all = Object.values(WORDS).flatMap(value => value.split(' '));
test('exactly 3000 globally unique curated words', () => {
  assert.equal(all.length, 3000);
  const seen = new Set();
  for (const word of all) {
    assert.ok(!seen.has(word), 'duplicate: ' + word);
    seen.add(word);
  }
  assert.equal(seen.size, 3000);
});
test('category counts and canonical single-space format', () => {
  assert.deepEqual(Object.keys(WORDS).sort(), Object.keys(counts).sort());
  for (const [category, expected] of Object.entries(counts)) {
    assert.equal(typeof WORDS[category], 'string');
    assert.match(WORDS[category], /^[a-z]+(?: [a-z]+)*$/, category);
    assert.equal(WORDS[category].split(' ').length, expected, category);
  }
});
test('all words satisfy native display readability constraints', () => {
  for (const word of all) {
    assert.match(word, /^[a-z]{2,12}$/, word);
    assert.match(word, /[aeiouy]/, word + ' needs a vowel');
    assert.doesNotMatch(word, /(.)\1\1/, word + ' repeated-letter artifact');
    assert.equal(word.toUpperCase().length, word.length, word);
  }
});
test('recognizable expansion examples remain in their intended topics', () => {
  const examples = { animals:['alpaca','kitten','puppy'], small_creatures:['axolotl','honeybee','feather'], nature:['redwood','sapling','glacier'], weather_space:['aurora','spacecraft','thermometer'], food:['asparagus','baguette','hummus'], home:['doorbell','fireplace','laptop'], actions:['admire','cuddle','encourage'] };
  for (const [category, list] of Object.entries(examples)) {
    const entries = new Set(WORDS[category].split(' '));
    for (const word of list) assert.ok(entries.has(word), category + ': ' + word);
  }
});
