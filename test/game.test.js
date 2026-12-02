import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, makeDeck } from '../src/game.js';
import { frame } from '../src/view.js';
import { WORDS } from '../src/words.js';
const words = ['apple', 'pear', 'plum'];
function fixture(options = {}) { let t = 0; const game = createGame(words, { now: () => t, random: () => .5, ...options }); return { game, at(n) { t = n; return game.tick(); } }; }
test('curated deck has at least 1000 unique readable words', () => {
 const all = Object.values(WORDS).flatMap(s => s.split(' '));
 assert.ok(all.length >= 1000); assert.equal(new Set(all).size, all.length);
 all.forEach(w => assert.match(w, /^[a-z]{2,12}$/));
});
test('no repeats until exhausted, including cycle boundary', () => {
 const d = makeDeck(words, () => .5); let last;
 for(let i=0;i<20;i++) { const cycle = [d.next(),d.next(),d.next()]; assert.equal(new Set(cycle).size,3); assert.notEqual(cycle[0],last); last=cycle[2]; }
});
test('countdown hides word and ignores scoring', () => {
 const {game,at}=fixture(); game.start(); assert.equal(game.state.word,''); assert.equal(game.answer(true),false);
 at(2999); assert.equal(game.state.phase,'countdown'); at(3000); assert.equal(game.state.phase,'playing'); assert.equal(game.state.remaining,30);
});
test('correct earns one, skip is free, deadline rejects score', () => {
 const {game,at}=fixture({skipPenalty:0}); game.start(); at(3000); game.answer(true); game.answer(false); assert.deepEqual(game.state.scores,[1,0]);
 at(32999); game.answer(true); at(33000); assert.equal(game.answer(true),false); assert.deepEqual(game.state.scores,[2,0]); assert.equal(game.state.word,''); assert.equal(game.state.team,1);
});
test('delayed callback does not extend turn or start next automatically', () => {
 const {game,at}=fixture(); game.start(); at(100000); assert.equal(game.state.phase,'ready'); assert.equal(game.state.word,''); at(200000); assert.equal(game.state.team,1);
});
test('five rounds gives each team five turns and finishes', () => {
 const {game,at}=fixture(); for(let i=0;i<10;i++) { assert.equal(game.state.team,i%2); assert.equal(game.state.round,Math.floor(i/2)+1); game.start(); at(i*33000+3000); game.answer(true); at((i+1)*33000); }
 assert.equal(game.state.phase,'finished'); assert.deepEqual(game.state.scores,[5,5]); game.start(); assert.equal(game.state.phase,'finished');
});
test('reset prompt blocks points but timer continues', () => {
 const {game,at}=fixture(); game.start(); at(3000); game.requestReset(); assert.equal(game.answer(true),false); at(33000); game.cancelReset(); assert.equal(game.state.phase,'ready'); assert.deepEqual(game.state.scores,[0,0]);
});
test('secret never appears on score side, in either orientation', () => {
 for(const wordSide of ['front','back']) { const {game,at}=fixture(); game.start(); at(3000); const elements=frame({game:game.state,setup:false,wordSide}); assert.equal(elements.filter(e=>e.text===game.state.word.toUpperCase()).length,1); assert.equal(elements.find(e=>e.text===game.state.word.toUpperCase()).display,wordSide); at(33000); assert.ok(frame({game:game.state,setup:false,wordSide}).every(e=>e.text!==game.state.word.toUpperCase())); }
});

test('clock rollback expires rather than extends a turn', () => {
 const {game,at}=fixture(); game.start(); at(4000); at(2000);
 assert.equal(game.state.phase,'ready'); assert.equal(game.answer(true),false);
});

test('default skip costs one with zero floor, late skip cannot deduct',()=>{
 const {game,at}=fixture();game.start();at(3000);game.answer(false);assert.equal(game.state.scores[0],0);
 game.answer(true);game.answer(true);game.answer(false);assert.equal(game.state.scores[0],1);
 at(33000);assert.equal(game.answer(false),false);assert.equal(game.state.scores[0],1);
});
test('clock rollback fails closed instead of extending turn',()=>{
 const {game,at}=fixture();game.start();at(4000);at(2000);assert.equal(game.state.phase,'ready');assert.equal(game.answer(true),false);
});

test('full 3000-word owned deck exhausts twice without duplicates or boundary repeat',()=>{
 const bank=Object.values(WORDS).flatMap(s=>s.split(' '));
 const deck=makeDeck(bank,()=>0.37);let last;
 for(let cycle=0;cycle<2;cycle++){const seen=new Set();for(let i=0;i<3000;i++){const w=deck.next();if(i===0)assert.notEqual(w,last);assert.ok(!seen.has(w));seen.add(w);last=w;}assert.equal(seen.size,3000);}
 assert.equal(bank.length,3000);
});
