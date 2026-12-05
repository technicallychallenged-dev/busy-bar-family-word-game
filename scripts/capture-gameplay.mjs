// Focused capture after verify-emulator.mjs; genuine input/API frames, never injected state.
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
if(!process.env.EMULATOR_SOURCE)throw Error('Set EMULATOR_SOURCE to the pinned official emulator checkout');
const {encodeScreenPng}=await import(pathToFileURL(resolve(process.env.EMULATOR_SOURCE,'packages/server/capture/png.mjs')));
const base=process.env.EMULATOR_URL||'http://127.0.0.1:18640';
if(new URL(base).hostname!=='127.0.0.1')throw Error('Loopback emulator only');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function post(path){const r=await fetch(base+'/api/'+path,{method:'POST'});if(!r.ok)throw Error(await r.text());}
async function key(k){await post('input?key='+k);await sleep(800);}
async function capture(name){for(const [side,d]of [['front',0],['back',1]]){const r=await fetch(base+'/api/screen?display='+d);if(!r.ok)throw Error(await r.text());writeFileSync(resolve('screenshots',name+'-'+side+'.png'),encodeScreenPng(side,Buffer.from(await r.text(),'base64')));}}
if((await(await fetch(base+'/_emu/state')).json()).running)await post('apps/quit');
await post('apps/launch?app_id=io.github.jessepeterman.relay');await sleep(3500);
await key('start');await key('start');await sleep(3500);
for(let i=0;i<3;i++)await key('ok');
await capture('score-before-skip');await key('back');await capture('play');
const clock=await(await fetch(base+'/api/time')).json();
await post('time/timestamp?timestamp='+encodeURIComponent(new Date(Date.parse(clock.timestamp)+31000).toISOString().slice(0,19)+'Z'));
await sleep(800);await capture('handoff');
await key('back');await key('ok');await key('back');
const state=await(await fetch(base+'/_emu/state')).json();if(state.running)throw Error('Setup exit failed');console.log('Focused score/skip/handoff/reset/exit completed');
