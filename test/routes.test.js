import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, point, readCheckpoint } from '../src/game.js';
import { charges, choose, readSide } from '../src/detour.js';
import { mainEnding, routes } from '../src/routes.js';
import { inventory } from '../src/night.js';
import { play } from '../test-support/play.js';

const alleys=Object.keys(routes);
const clean=Object.fromEntries(alleys.map(id=>[id,'peace']));
function story(state,activity=(_id,cb)=>cb.onSkip()){
  const log=[];
  const game=new Game({music(){},sound(){},update(){},play:activity,save(raw){
    assert.deepEqual(readCheckpoint(raw),JSON.parse(raw));
  }});
  game.start(state);
  function read(){
    for(let i=0;i<55&&game.mode==='talk';i++){
      log.push(game.line[1]);game.advance();
    }
    assert.notEqual(game.mode,'talk');
  }
  function go(id){
    Object.assign(game.player,point[id]);
    assert.equal(game.nearest?.[0],id);
    assert.equal(game.interact(),true);
    read();
  }
  function take(index){
    go('main');assert.equal(game.mode,'route');
    game.chooseRoute(index);read();
  }
  return {game,read,go,take,log};
}

test('all 144 combinations preserve the chosen acts, charges and church outcome',()=>{
  let total=0;
  function visit(path){
    if(path.length<6){
      const id=alleys[path.length];
      for(const n of routes[id].pass?[0,1,2]:[0,1])visit([...path,n]);
      return;
    }
    total++;
    const {game,read,go,take,log}=story({chapter:1,stage:'task',heard:[],found:['fountain']});
    go('rightDetail');
    const expected=[];
    for(const [i,index] of path.entries()){
      const r=routes[alleys[i]];
      take(index);assert.equal(game.state.stage,'exit');
      if(index===0&&r.charge)expected.push(r.charge);
      assert.deepEqual(charges(game.state),expected);
      const record=game.records.at(-1).record;
      if(i===2&&index===0){
        assert.match(record,/五分钱/);
        assert.ok(log.some(line=>line.includes('只有五分钱')));
        assert.ok(!log.some(line=>line.includes('连一个子儿也没有')));
      }else assert.equal(record,index===0?game.room.record:index===1?r.record:r.passing);
      go('exit');
      assert.equal(readSide(game.state,expected.length?'seized':'rich'),expected.length?'seized':'rich');
    }
    const invited=!expected.length&&path[2]===1&&path[5]===1;
    const ending=expected.length?'original':invited?'grace':'dawn';
    assert.equal(mainEnding(game.state),ending);
    go('main');assert.equal(game.mode,'decision');
    game.hope();game.hope();game.hope();read();
    assert.equal(game.mode,'end');
    assert.equal(game.state.chapter,expected.length?8:7);
    assert.equal(log.some(text=>text.includes('关三个月')),ending==='original');
    assert.equal(log.some(text=>text.includes('明天还来不来')),invited);
    assert.equal(log.includes('明天见，先生。'),ending==='dawn');
    assert.equal(log.some(text=>text.includes('还缺吗')),ending==='dawn');
    const restored=story(readCheckpoint(JSON.stringify(game.state))).game;
    assert.equal(restored.mode,'end');
    assert.equal(mainEnding(restored.state),ending);
    assert.equal(restored.cue,game.cue);
  }
  visit([]);assert.equal(total,144);
});

test('a clean player can cash out at church, but skipping only the original meal still counts',()=>{
  for(const meal of ['peace','pass','skip',0]){
    const {go,game,read,log}=story({chapter:7,stage:'task',heard:[],found:['fountain','mat'],results:{...clean,diner:meal}});
    const unpaid=meal==='skip'||meal===0;
    assert.ok(game.visit(2));
    go('lottery');go('queue');choose(game,0);read();
    assert.equal(game.state.side,unpaid?'seized':'rich');
    assert.equal(log.some(line=>line.includes('吃饭拒付账款')),unpaid);
    assert.ok(!log.some(line=>line.includes('砸坏帽店橱窗')));
  }
});

test('backing out of washing gives neither dinner nor charges and permits a new choice',()=>{
  const {game,take}=story({chapter:3,stage:'task',heard:[],results:{window:'peace'}},(_,cb)=>{
    assert.equal(cb.variant,'wash');cb.onCancel();
  });
  take(1);assert.equal(game.mode,'walk');assert.equal(game.state.results.diner,undefined);
  take(2);assert.equal(game.state.results.diner,'pass');assert.deepEqual(charges(game.state),[]);
});

test('completed alternate actions survive reload, map travel and NPC conversations',()=>{
  const {game,go,log}=story({chapter:7,stage:'task',heard:[],results:clean});
  for(const [i,id] of alleys.entries()){
    game.visit(i+1);go('npc');
    assert.equal(log.at(-1),routes[id].reply[1]);
    assert.ok(!game.targets.some(([id])=>id==='main'));
  }
  assert.ok(!JSON.stringify(inventory(game.state)).includes('丢进坑'));
  game.visit(7);assert.equal(mainEnding(game.state),'grace');
});

test('passing the diner is lawful on reload, even if Soapy also walks past the umbrella',()=>{
  for(const umbrella of ['peace','pass']){
    const state={chapter:7,stage:'arrest',heard:[],results:{...clean,diner:'pass',umbrella}};
    const {game,read,log}=story(readCheckpoint(JSON.stringify(state)));
    read();
    assert.deepEqual(charges(game.state),[]);
    assert.equal(game.cue,'dawn');
    assert.ok(log.includes('明天见。'));
    assert.ok(!log.includes('那就跟我走吧。'));
    const old=readCheckpoint(JSON.stringify({...state,chapter:8,stage:'end'}));
    assert.equal(mainEnding(old),'original');
  }
});

test('old checkpoints retain the original story and impossible peaceful flags are ignored',()=>{
  const restore=s=>readCheckpoint(JSON.stringify({chapter:3,stage:'task',heard:[],...s}));
  assert.deepEqual(charges(restore({})),['砸坏帽店橱窗']);
  assert.deepEqual(restore({results:{window:'pass',diner:'peace',park:'peace'}}).results,{});
  assert.equal(restore({chapter:7,stage:'end'}),null);
  assert.equal(restore({chapter:7,stage:'end',results:clean}).stage,'end');
});

test('the washing game cleans three plates, only completing once',t=>{
  const w=play(t,'diner','wash');
  for(let i=0;i<3;i++){
    w.key(' ');w.key('Enter');w.key('e');w.key(' ');
    assert.equal(w.events.length,0);w.tick(800);
  }
  assert.deepEqual(w.events,[{washed:3}]);assert.equal(w.running(),false);
});
