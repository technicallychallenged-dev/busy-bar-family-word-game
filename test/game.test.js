import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, makeDeck } from '../src/game.js';
import { frame, wordFont, COLORS } from '../src/view.js';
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
test('one round gives each team one turn and finishes',()=>{
 const {game,at}=fixture({rounds:1});
 game.start();at(3000);at(33000);assert.equal(game.state.team,1);assert.equal(game.state.phase,'ready');
 game.start();at(36000);at(66000);assert.equal(game.state.phase,'finished');
});
test('secret word font scales down as words grow',()=>{
 assert.equal(wordFont('cat'),'extra_large');
 assert.equal(wordFont('elephant'),'large');
 assert.equal(wordFont('chrysanthemum'),'bold');
});
test('frames render for every setup field, phase and orientation',()=>{
 const names=COLORS.map(c=>c.name);
 for(const wordSide of ['front','back']) for(let field=0;field<8;field++) {
  const els=frame({setup:true,field,duration:30,category:'mixed',skipPenalty:1,rounds:5,wordSide,colors:names});
  assert.equal(els.length,9);els.forEach(e=>assert.ok(e.id.length));
 }
 const {game,at}=fixture();game.start();
 for(const t of [0,1500,3000,4000]) { at(t);
  for(const flash of [null,'correct','skip','go']) {
   const els=frame({game:game.state,setup:false,wordSide:'back',colors:names,flash});
   assert.equal(els.length,11);els.forEach(e=>assert.ok(e.id.length));
  }
 }
});
test('color picker dots never get stuck after leaving the color fields',()=>{
 const names=['GREEN','PINK'];
 const onColor=frame({setup:true,field:5,duration:30,category:'mixed',colors:names});
 assert.equal(onColor.find(e=>e.id==='d1b').fill_colors[0],'#FFFFFFFF'); // visible on field 5
 for(const wordSide of ['back','front']) {
  const off=frame({setup:true,field:0,duration:30,category:'mixed',wordSide,colors:names});
  assert.equal(off.find(e=>e.id==='d1b').fill_colors[0],'#00000000');
  assert.equal(off.find(e=>e.id==='d2b').border_color,'#00000000');
 }
 // and they stay hidden through a whole default-mode match
 const {game,at}=fixture();game.start();
 for(const t of [0,3000,33000]) { at(t);
  const els=frame({game:game.state,setup:false,wordSide:'back',colors:names});
  assert.equal(els.find(e=>e.id==='d1b').fill_colors[0],'#00000000');
 }
});
test('score dots follow team colors and hide outside play',()=>{
 const names=['RED','BLUE'];
 const {game,at}=fixture();game.start();at(3000);
 let els=frame({game:game.state,setup:false,wordSide:'back',colors:names});
 const d1=els.find(e=>e.id==='d1f'), d2=els.find(e=>e.id==='d2f');
 assert.equal(d1.display,'front');
 assert.equal(d1.fill_colors[0],'#FF0000FF');
 assert.equal(d2.fill_colors[0],'#00A0FFFF');
 assert.ok(d1.x < d2.x);
 at(33000); els=frame({game:game.state,setup:false,wordSide:'back',colors:names});
 assert.equal(els.find(e=>e.id==='d1f').fill_colors[0],'#00000000');
 // Swapped screens: team 2's dot is an outline ring on the monochrome back.
 const g2=fixture();g2.game.start();g2.at(3000);
 els=frame({game:g2.game.state,setup:false,wordSide:'front',colors:names});
 const b2=els.find(e=>e.id==='d2b');
 assert.equal(b2.display,'back');assert.equal(b2.fill,'none');assert.equal(b2.border_color,'#FFFFFFFF');
 assert.equal(els.find(e=>e.id==='d1b').fill,'solid');
});
test('setup edits stay on the back even when play screens are swapped',()=>{
 for(let field=0;field<7;field++) {
  const els=frame({setup:true,field,duration:30,category:'mixed',wordSide:'front'});
  assert.equal(els.find(e=>e.id==='b1').display,'back');
  assert.equal(els.find(e=>e.id==='b2').display,'back');
  assert.equal(els.find(e=>e.id==='f1').display,'front');
 }
});
test('setup color fields show team dots instead of name abbreviations',()=>{
 const els=frame({setup:true,field:5,duration:30,category:'mixed',colors:['GREEN','PINK']});
 assert.equal(els.find(e=>e.id==='f1').text,'TEAM 1');
 assert.equal(els.find(e=>e.id==='b2').text,'GREEN'); // full name in the back hint
 const d=els.find(e=>e.id==='d1f');
 assert.equal(d.display,'front');assert.equal(d.fill_colors[0],'#00FF00FF');
 assert.equal(els.find(e=>e.id==='d2f').fill_colors[0],'#00000000'); // other dot hidden
 const els2=frame({setup:true,field:6,duration:30,category:'mixed',colors:['GREEN','PINK']});
 assert.equal(els2.find(e=>e.id==='f1').text,'TEAM 2');
 assert.equal(els2.find(e=>e.id==='b2').text,'PINK');
 assert.equal(els2.find(e=>e.id==='d2f').fill_colors[0],'#FF00AAFF');
 assert.equal(els2.find(e=>e.id==='d1f').fill_colors[0],'#00000000');
 assert.equal(els2.find(e=>e.id==='d2b').fill,'none'); // outline ring on the mono back
});
test('inline team dot replaces abbreviations on the front score side',()=>{
 const names=['GREEN','PINK'];
 const {game,at}=fixture();game.start();
 const td=()=>frame({game:game.state,setup:false,wordSide:'back',colors:names}).find(e=>e.id==='tdf');
 at(0); assert.equal(td().fill_colors[0],'#00FF00FF'); // countdown
 at(3000); assert.equal(td().fill_colors[0],'#00FF00FF'); // playing
 at(33000); assert.equal(td().fill_colors[0],'#FF00AAFF'); // pass screen, team 2 up
 assert.equal(frame({game:game.state,setup:false,wordSide:'front',colors:names})
  .find(e=>e.id==='tdf').fill_colors[0],'#00000000'); // hidden when score side is back
 // Pass and playing titles carry no abbreviations
 const pass=frame({game:game.state,setup:false,wordSide:'back',colors:names});
 assert.equal(pass.find(e=>e.id==='f1').text,'PASS TO');
 assert.equal(pass.find(e=>e.id==='b1').text,'PINK TEAM');
});
test('element ids never change display when screens swap',()=>{
 // The firmware rejects moving an element id between displays (HTTP 400).
 const names=['RED','BLUE'];
 const sides={};
 for(const wordSide of ['back','front']) {
  for(const els of [frame({setup:true,field:0,duration:30,category:'mixed',wordSide,colors:names}),
    frame({game:{phase:'playing',team:0,round:1,scores:[1,2],word:'cat',remaining:20,deadline:20000,reset:false},
      setup:false,wordSide,colors:names,duration:30})])
   for(const e of els) {
    if (sides[e.id]) assert.equal(sides[e.id],e.display,'id '+e.id+' moved displays');
    sides[e.id]=e.display;
   }
 }
});
test('time bar shrinks with the clock and runs on both sides',()=>{
 const names=COLORS.map(c=>c.name);
 const {game,at}=fixture();game.start();
 const barAt=(t,wordSide='back')=>frame({game:game.state,setup:false,wordSide,colors:names,duration:30})
  .find(e=>e.id===(wordSide==='back'?'barf':'barb'));
 const wordBarAt=(t,wordSide='back')=>frame({game:game.state,setup:false,wordSide,colors:names,duration:30})
  .find(e=>e.id===(wordSide==='back'?'wbarb':'wbarf'));
 at(0); assert.equal(barAt(0).width,72); assert.equal(barAt(0).display,'front');
 at(3000); assert.equal(barAt(3000).width,72);
 at(18000); assert.equal(barAt(18000).width,36);
 assert.equal(wordBarAt(18000).width,80); // clue giver gets a bar too (back, 160px)
 at(32000); assert.ok(barAt(32000).width<=3);
 assert.equal(barAt(32000,'front').display,'back'); // swapped: bar follows the score side
 assert.equal(barAt(32000,'front').y,76);
 assert.equal(wordBarAt(32000,'front').display,'front'); // swapped: word bar on the front
 at(33000); assert.equal(barAt(33000),undefined); // time-up: no bars on the pass screen
 assert.equal(wordBarAt(33000),undefined);
});
