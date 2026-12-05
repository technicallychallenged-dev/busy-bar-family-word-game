import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
if (!process.env.EMULATOR_SOURCE) throw Error('Set EMULATOR_SOURCE to the official busybar-emulator checkout');
const {encodeScreenPng}=await import(pathToFileURL(resolve(process.env.EMULATOR_SOURCE,'packages/server/capture/png.mjs')));
const base=process.env.EMULATOR_URL || 'http://127.0.0.1:18640',root=resolve('screenshots')+'/';
if(new URL(base).hostname!=='127.0.0.1')throw Error('This test changes emulator time; loopback only.');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function post(p){const r=await fetch(base+'/api/'+p,{method:'POST'});if(!r.ok)throw Error(await r.text());}
const key=async k=>{await post('input?'+new URLSearchParams({key:k}));await sleep(550);};
async function state(label){const s=await(await fetch(base+'/_emu/state')).json();if(!s.running)throw Error('App stopped '+label);console.log(label,JSON.stringify(s.running));return s;}
async function jump(ms){await state('before jump');const clock=await(await fetch(base+'/api/time')).json();await post('time/timestamp?timestamp='+encodeURIComponent(new Date(Date.parse(clock.timestamp)+ms).toISOString().slice(0,19)+'Z'));await sleep(450);}
async function capture(name){for(const [side,d]of [['front',0],['back',1]]){const r=await fetch(base+'/api/screen?display='+d);writeFileSync(root+name+'-'+side+'.png',encodeScreenPng(side,Buffer.from(await r.text(),'base64')));}}
if((await(await fetch(base+'/_emu/state')).json()).running)await post('apps/quit');await post('apps/launch?app_id=io.github.jessepeterman.relay');await sleep(1050);await capture('opening-family');await sleep(950);await capture('opening-words');await sleep(1500);await state('setup');await capture('setup');
for(let match=0;match<3;match++){
 await key('start');await state('match '+match+' allocated');
 for(let turn=0;turn<10;turn++){
  await key('start');await jump(4000);await key('up');
  if(match!==1&&turn===0){for(let n=0;n<12;n++)await key('ok');await key('back');}
  if(match===0&&turn===0)await capture('play');
  await state('match '+match+' turn '+turn);await jump(31000);if(match===0&&turn===0)await capture('handoff');if(turn<9)await key('up');
 }
 await capture(match===1?'tie-confetti':'winner-confetti');await sleep(2200);await capture(match===1?'tie-result':'winner-result');await state('result '+match);
 await key('back');await key('ok');await state('reset '+match);await capture('reset-3000');
}
await key('back');await sleep(600);const final=await(await fetch(base+'/_emu/state')).json();if(final.running)throw Error('Setup Back did not exit');console.log('exit',JSON.stringify(final));
