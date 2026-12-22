import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, initial, readCheckpoint } from '../src/game.js';
import { play } from '../test-support/play.js';
import { charges, endings } from '../src/detour.js';
import { mainEnding, routes } from '../src/routes.js';
import { alternatives, playable } from '../src/story.js';
import { inventory } from '../src/night.js';
import { replayStart } from '../src/replay.js';
import { springNote } from '../src/view.js';
import { caption } from '../src/album.js';

const moves={
  door:[520,' ',1360,' ',2040,' '],
  pave:[' ','ArrowRight','ArrowRight','ArrowRight','ArrowUp','r',' '],
  ask:['1','2',' ','1',' ','3'],
  listen:[' ',2800,' ',3500,' ',3500,' '],
  claim:['2','1',' ','3',' ','2'],
};
for(const {id,variant} of alternatives.filter(r=>r.variant!=='wash')){
  test(variant+' finishes once and reports retries',t=>{
    const m=play(t,id,variant);
    for(const move of moves[variant])typeof move==='number'?m.tick(move):m.key(move);
    m.tick(1400);m.key(' ');m.tick(2000);
    assert.deepEqual(m.events,[{mistakes:variant==='door'?0:1}]);
    assert.equal(m.running(),false);
  });
  for(const [selector,action] of [['.leave','cancel'],['.pass','skip']]){
    test(variant+' releases its frame on '+action,t=>{
      const m=play(t,id,variant);
      m.find(selector).dispatchEvent(new Event('click'));
      m.tick(1000);m.key(' ');
      assert.deepEqual(m.events,[action]);
      assert.equal(m.running(),false);
    });
  }
}

function session(state){
  let last,callbacks;
  const g=new Game({save(raw){last=raw;},play(id,cb){callbacks=cb;},sound(){},music(){},update(){}});
  g.start(state);
  function read(){
    for(let n=0;g.mode==='talk'&&n<60;n++)g.advance();
    assert.notEqual(g.mode,'talk');
  }
  return {g,read,action:()=>callbacks,checkpoint:()=>readCheckpoint(last)};
}
for(const [id,score] of [['window',1],['diner',0],['lady',0],['theater',undefined],['umbrella',undefined]]){
  test(id+' commits before the outro, cancellation and reload preserve the charge',()=>{
    const chapter=playable.findIndex(room=>room.id===id);
    const results=Object.fromEntries(playable.slice(1,chapter).map(room=>[room.id,'peace']));
    const s=session({...initial(chapter),results,stage:'task'});
    s.g.launch();s.action().onCancel();
    assert.deepEqual(charges(s.g.state),[]);
    s.g.launch();s.action().onImpact(score);
    const reload=session(s.checkpoint());
    s.action().onCancel();
    for(const run of [s,reload]){
      run.read();
      assert.equal(run.g.state.stage,'exit');
      assert.deepEqual(charges(run.g.state),[routes[id].charge]);
      assert.equal(run.g.state.results[id],score??'skip');
    }
  });
}

test('a partial performance keeps its real score on normal completion',()=>{
  const s=session({...initial(5),stage:'task'});
  s.g.launch();s.action().onImpact();s.action().onComplete({perfect:8});s.read();
  assert.equal(s.checkpoint().results.theater,8);
});
test('all seven album entries replay through the matching story scene',()=>{
  assert.equal(Object.keys(endings).length,7);
  for(const id of Object.keys(endings)){
    const s=session(replayStart(id));s.read();
    const result=s.g.state.side||mainEnding(s.g.state);
    assert.equal(result,id);
    assert.equal(s.g.mode,s.g.state.side?'epilogue':'end');
    assert.ok(caption(id,true).includes('data-watch="'+id+'"'));
    assert.doesNotMatch(caption(id,false),/data-watch/);
  }
  const seized={chapter:3,stage:'exit',heard:[],side:'seized',found:['mat','fountain'],
    results:{window:'peace',diner:0}};
  assert.deepEqual(charges(replayStart('seized',JSON.stringify(seized))),[routes.diner.charge]);
});
test('the receipt and bench reflect the actual outcome',()=>{
  const state={chapter:7,stage:'task',results:{umbrella:'peace'},found:['tag'],secrets:['umbrella']};
  assert.match(JSON.stringify(inventory(state)),/已领/);
  assert.doesNotMatch(JSON.stringify(inventory(state)),/谁也不肯认/);
  assert.match(springNote('grace'),/热煎饼/);
  assert.match(springNote('original'),/皮货行/);
  assert.match(springNote('dawn'),/明天见/);
});
