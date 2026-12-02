import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {createGame} from '../src/game.js';
import {frame} from '../src/view.js';
import {createAnimation, FRAME_MS} from '../src/animation.js';
import {WORDS} from '../src/words.js';
async function harness(opening = false) {
 let input, t=0; const timers=[];
 const code=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
 const context=vm.createContext({WORDS,FRAME_MS,createAnimation:()=>createAnimation(()=>t),createGame:(w,o)=>createGame(w,{...o,now:()=>t}),frame,manifest:{id:'test'},Date:{now:()=>t},console,
 listen:(_,fn)=>(input=fn,()=>{}),setTimeout:fn=>(timers.push(fn),timers.length),clearTimeout:()=>{},fetch:async()=>({ok:true})});
 vm.runInContext(code,context);
 const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
 const send=async(key,action='short',delta)=>{input({key,action,delta});await flush();};
 await flush();if (!opening) { t=2000; await send('none','release'); t=0; } return {send,at:n=>{t=n;},get:exp=>vm.runInContext(exp,context)};
}
test('native Back skips with default penalty and held events never duplicate',async()=>{
 const h=await harness();await h.send('start');await h.send('start');h.at(3000);await h.send('encoder','rotate',1);
 await h.send('ok');assert.equal(h.get('game.state.scores[0]'),1);
 for(const action of ['press','long','repeat','release'])await h.send('ok',action);
 assert.equal(h.get('game.state.scores[0]'),1);
 await h.send('back');assert.equal(h.get('game.state.scores[0]'),0);assert.equal(h.get('game.state.reset'),false);
 await h.send('back');assert.equal(h.get('game.state.scores[0]'),0);
 h.at(33000);await h.send('ok');assert.equal(h.get('game.state.scores[0]'),0);assert.equal(h.get('game.state.word'),'');
});
test('setup exposes Free skip option',async()=>{
 const h=await harness();await h.send('ok');await h.send('ok');await h.send('encoder','rotate',1);
 assert.equal(h.get('skipPenalty'),0);await h.send('start');await h.send('start');h.at(3000);await h.send('encoder','rotate',1);
 await h.send('ok');await h.send('back');assert.equal(h.get('game.state.scores[0]'),1);
});

test('Start does not skip and held Back does not deduct', async()=>{
 const h=await harness();await h.send('start');await h.send('start');h.at(3000);await h.send('encoder','clockwise',1);
 await h.send('ok');const word=h.get('game.state.word');await h.send('start');
 assert.equal(h.get('game.state.word'),word);
 for(const action of ['press','long','repeat','release'])await h.send('back',action);
 assert.equal(h.get('game.state.scores[0]'),1);assert.equal(h.get('game.state.word'),word);
});
test('undisplayed word cannot score and late Back cannot deduct',async()=>{
 const h=await harness();await h.send('start');await h.send('start');h.at(3000);await h.send('encoder','clockwise',1);
 await h.send('ok');h.get('inFlight = true');await h.send('ok');assert.equal(h.get('game.state.scores[0]'),1);
 h.get('inFlight = false; sent = {}');await h.send('ok');assert.equal(h.get('game.state.scores[0]'),1);
 h.at(33000);await h.send('back');assert.equal(h.get('game.state.scores[0]'),1);assert.equal(h.get('game.state.word'),'');
});

test('opening consumes all controls and leaves full turn duration',async()=>{
 const h=await harness(true);
 for(const key of ['ok','start','back','encoder']) await h.send(key);
 assert.equal(h.get('game'),null);assert.equal(h.get('field'),0);
 h.at(1999);await h.send('start');assert.equal(h.get('game'),null);
 h.at(2000);await h.send('none','release');await h.send('start');
 assert.equal(h.get('game.state.phase'),'ready');
 await h.send('start');assert.equal(h.get('game.state.deadline'),5000);
 h.at(5000);await h.send('none','release');assert.equal(h.get('game.state.remaining'),30);
});
test('finish input cannot score/reset, result persists and reset clears animation',async()=>{
 const h=await harness();await h.send('start');
 h.get("game.state.phase='playing';game.state.team=1;game.state.round=5;game.state.word='secret';game.state.deadline=10;game.state.scores[0]=2");
 h.at(10);await h.send('ok');assert.equal(h.get('game.state.word'),'');
 for(const key of ['ok','back','start'])await h.send(key);
 assert.equal(h.get('game.state.reset'),false);assert.equal(h.get('game.state.scores[0]'),2);
 h.at(1610);await h.send('none','release');assert.match(h.get("sent['score-title']"),/TEAM 1 WINS/);
 h.at(5000);await h.send('start');assert.match(h.get("sent['score-title']"),/TEAM 1 WINS/);
 await h.send('back');await h.send('ok');assert.equal(h.get('setup'),true);
 assert.equal(h.get('animation.sample(null)'),null);
 await h.send('back');assert.equal(h.get('stopped'),true);
});

test('scheduler retains final cleanup when render crosses animation deadline',async()=>{
 const h=await harness(true);h.at(1999);h.get('draw()');
 h.at(2000);h.get('schedule()');assert.notEqual(h.get('timer'),undefined);
 h.get('inFlight=false;draw()');await h.send('none','release');
 assert.equal(h.get('animationVisible'),false);assert.match(h.get("sent['score-title']"),/TIME 30s/);
});
