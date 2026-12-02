import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {createGame} from '../src/game.js';
import {frame, COLORS, secretId} from '../src/view.js';
import {WORDS} from '../src/words.js';
async function harness(extra={}) {
 let input, t=0; const timers=[];
 const code=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
 const context=vm.createContext({WORDS,createGame:(w,o)=>createGame(w,{...o,now:()=>t}),frame,COLORS,secretId,manifest:{id:'test'},Date:{now:()=>t},console,
 listen:(_,fn)=>(input=fn,()=>{}),setTimeout:fn=>(timers.push(fn),timers.length),clearTimeout:()=>{},fetch:async()=>({ok:true}),...extra});
 vm.runInContext(code,context);
 const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
 const send=async(key,action='short',delta)=>{input({key,action,delta});await flush();};
 await flush();return {send,at:n=>{t=n;},get:exp=>vm.runInContext(exp,context)};
}
test('device settings seed setup and in-game choices save back',async()=>{
 const saved=[];
 const h=await harness({Settings:{
  load:async()=>({values:{turn_seconds:'60',word_list:'animals',skip_penalty:false,word_screen:'front',rounds:'3',team_1_color:'GREEN',team_2_color:'PINK'}}),
  save:async v=>{saved.push(v);}}});
 assert.equal(h.get('durations[durationIndex]'),60);
 assert.equal(h.get('categories[categoryIndex]'),'animals');
 assert.equal(h.get('skipPenalty'),0);
 assert.equal(h.get('wordSide'),'front');
 assert.equal(h.get('roundOptions[roundsIndex]'),3);
 assert.equal(h.get("COLORS[colorIndex[0]].name"),'GREEN');
 assert.equal(h.get("COLORS[colorIndex[1]].name"),'PINK');
 await h.send('start');
 assert.equal(saved.length,1);
 assert.deepEqual(JSON.parse(JSON.stringify(saved[0])),{turn_seconds:'60',word_list:'animals',skip_penalty:false,
  word_screen:'front',rounds:'3',team_1_color:'GREEN',team_2_color:'PINK'});
});
test('conflicting stored team colors fall back safely',async()=>{
 const h=await harness({Settings:{load:async()=>({team_1_color:'RED',team_2_color:'RED'}),save:async()=>{}}});
 assert.notEqual(h.get('colorIndex[0]'),h.get('colorIndex[1]'));
 assert.equal(h.get('durations[durationIndex]'),30); // missing fields keep defaults
});
test('settings load over HTTP when the Settings global is absent',async()=>{
 const h=await harness({fetch:async url=>String(url).includes('apps/settings')
  ? {ok:true,json:async()=>({values:{turn_seconds:'90',team_1_color:'YELLOW',team_2_color:'GREEN'}})}
  : {ok:true}});
 assert.equal(h.get('durations[durationIndex]'),90);
 assert.equal(h.get("COLORS[colorIndex[0]].name"),'YELLOW');
 assert.equal(h.get("COLORS[colorIndex[1]].name"),'GREEN');
});
test('Back at setup only hints at the firmware quit gesture and stays alive',async()=>{
 const h=await harness();
 await h.send('back');
 assert.equal(h.get('setupHint'),true);
 assert.equal(h.get("frame(model()).find(e=>e.id==='f2').text"),'HOLD BACK TO QUIT');
 await h.send('ok'); // any other key dismisses the hint; the app keeps responding
 assert.equal(h.get('setupHint'),false);
 assert.equal(h.get('field'),1);
 await h.send('start'); // and a match can still start
 assert.equal(h.get('setup'),false);
});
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

test('Start scores a point and deals a new word; held Back does not deduct', async()=>{
 const h=await harness();await h.send('start');await h.send('start');h.at(3000);await h.send('encoder','clockwise',1);
 const first=h.get('game.state.word');await h.send('start');
 assert.equal(h.get('game.state.scores[0]'),1);assert.notEqual(h.get('game.state.word'),first);
 for(const action of ['press','long','repeat','release'])await h.send('back',action);
 assert.equal(h.get('game.state.scores[0]'),1);assert.equal(h.get('game.state.word'),h.get('game.state.word'));
});
test('undisplayed word cannot score and late Back cannot deduct',async()=>{
 const h=await harness();await h.send('start');await h.send('start');h.at(3000);await h.send('encoder','clockwise',1);
 await h.send('ok');h.get('inFlight = true');await h.send('ok');assert.equal(h.get('game.state.scores[0]'),1);
 h.get('inFlight = false; sent = {}');await h.send('ok');assert.equal(h.get('game.state.scores[0]'),1);
 h.at(33000);await h.send('back');assert.equal(h.get('game.state.scores[0]'),1);assert.equal(h.get('game.state.word'),'');
});
test('setup cycles all eight fields and configures rounds and screens',async()=>{
 const h=await harness();
 for(let i=0;i<4;i++)await h.send('ok');assert.equal(h.get('field'),4);
 await h.send('encoder','clockwise',1);assert.equal(h.get('roundOptions[roundsIndex]'),7);
 for(let i=0;i<4;i++)await h.send('ok');assert.equal(h.get('field'),0);
 await h.send('ok');await h.send('ok');await h.send('ok');assert.equal(h.get('field'),3);
 await h.send('encoder','clockwise',1);assert.equal(h.get('wordSide'),'front');
 await h.send('start');
 assert.equal(h.get("frame(model()).find(e=>e.id===secretId(wordSide)).display"),'front');
});
test('countdown beeps at 10 and 5 seconds and at time-up',async()=>{
 const audio=[];
 const h=await harness({fetch:async(url,opts)=>{
  if(String(url).includes('audio/play'))audio.push(JSON.parse(opts.body).stock_path);
  return {ok:true};}});
 await h.send('start');await h.send('start');
 h.at(21000);await h.send('encoder','clockwise',1);assert.equal(audio.length,0); // 12s left
 h.at(23000);await h.send('encoder','clockwise',1); // 10s left
 assert.deepEqual(audio,['busy/sounds/countdown_tick.snd']);
 h.at(24000);await h.send('encoder','clockwise',1);assert.equal(audio.length,1); // no repeat
 h.at(28500);await h.send('encoder','clockwise',1); // 5s left
 assert.equal(audio.length,2);
 h.at(33000);await h.send('encoder','clockwise',1); // time-up
 assert.equal(audio.length,3);
 assert.equal(audio[2],'busy/sounds/countdown_finish.snd');
});
test('beeps can be disabled in setup',async()=>{
 const audio=[];
 const h=await harness({fetch:async(url,opts)=>{
  if(String(url).includes('audio/play'))audio.push(1);
  return {ok:true};}});
 for(let i=0;i<7;i++)await h.send('ok');assert.equal(h.get('field'),7);
 await h.send('encoder','clockwise',1);assert.equal(h.get('soundOn'),false);
 await h.send('start');await h.send('start');
 h.at(23000);await h.send('encoder','clockwise',1);
 h.at(28500);await h.send('encoder','clockwise',1);
 h.at(33000);await h.send('encoder','clockwise',1);
 assert.equal(audio.length,0);
});
test('team colors are selectable and never match',async()=>{
 const h=await harness();
 for(let i=0;i<5;i++)await h.send('ok');assert.equal(h.get('field'),5);
 await h.send('encoder','clockwise',1);assert.equal(h.get('colorIndex[0]'),1);
 // Team 2 holds index 4; cycling team 1 onto it must skip past.
 for(let i=0;i<3;i++)await h.send('encoder','clockwise',1);
 assert.equal(h.get('colorIndex[0]'),5);
 assert.notEqual(h.get('colorIndex[0]'),h.get('colorIndex[1]'));
 await h.send('ok');await h.send('encoder','counterclockwise',-1);
 assert.equal(h.get('colorIndex[1]'),3);
 assert.equal(h.get("COLORS[colorIndex[1]].name"),'GREEN');
});
