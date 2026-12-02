import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnimation,animationElements} from '../src/animation.js';
import {frame} from '../src/view.js';
test('absolute animation deadlines and one celebration per match',()=>{
 let t=0;const a=createAnimation(()=>t);
 assert.equal(a.sample().kind,'opening');t=2000;assert.equal(a.sample(),null);
 const state={phase:'finished'};assert.equal(a.sample(state).kind,'celebration');
 t=3600;assert.equal(a.sample(state),null);t=9999;assert.equal(a.sample(state),null);
 a.newMatch();assert.equal(a.sample(state).kind,'celebration');a.clear();assert.equal(a.sample(state),null);
});
test('pixel reveal changes without unbounded element IDs, cleanup blanks and parks',()=>{
 const ids=animationElements(null).map(e=>e.id);
 for(const kind of ['opening','celebration'])for(let elapsed=0;elapsed<2000;elapsed+=200){
  const es=animationElements({kind,elapsed});assert.equal(es.length,14);assert.deepEqual(es.map(e=>e.id),ids);
 }
 assert.notEqual(animationElements({kind:'opening',elapsed:0})[0].data,animationElements({kind:'opening',elapsed:800})[0].data);
 for(const e of animationElements(null))if(e.type==='rectangle')assert.equal(e.y,-100);else assert.match(e.data,/1 1 1 1/);
});
for(const scores of [[4,1],[1,4],[3,3]])test('celebration hides secret then preserves result '+scores,()=>{
 const game={phase:'finished',scores,word:'SECRET'};
 const during=frame({game,wordSide:'back',animation:{kind:'celebration',elapsed:400}});
 assert.ok(during.slice(0,4).every(e=>e.text===' '));assert.ok(!JSON.stringify(during).includes('SECRET'));
 const after=frame({game,wordSide:'back'});
 assert.equal(after[0].text,scores[0]===scores[1]?'TIE GAME!':'TEAM '+(scores[0]>scores[1]?1:2)+' WINS');
 assert.equal(after[1].text,'1:'+scores[0]+' 2:'+scores[1]);
});
