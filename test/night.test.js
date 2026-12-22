import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, initial, readCheckpoint, point } from '../src/game.js';
import { achievements, allDetails, inventory, newGoal, oldGoal, spotIds, yaleClue } from '../src/night.js';
import { overlay, plan, ending, title, replayResult } from '../src/view.js';
import { playable, arcadeRooms } from '../src/story.js';

function run(state,skip=false,result={mistakes:0}) {
  const saves=[];
  const game=new Game({music(){},sound(){},update(){},
    save:raw=>saves.push(raw),
    play:(id,actions)=>skip?actions.onSkip():actions.onComplete(result)
  });
  game.start(state);
  function read(){
    const lines=[];
    while(game.mode==='talk'){
      assert.ok(lines.length<50);
      lines.push(game.line);game.advance();
    }
    return lines;
  }
  read();
  function use(id){
    Object.assign(game.player,point[id]);
    assert.equal(game.nearest?.[0],id);
    game.interact();
    if(game.mode==='route')game.chooseRoute(0);
    return read();
  }
  return {game,saves,use,read};
}

test('all 16 street details can be found without completing an activity or double counting a revisit',()=>{
  const {game,use,saves}=run(initial(7));
  for(let i=7;i>=0;i--){
    assert.ok(game.visit(i));
    for(const id of spotIds) {
      use(id);use(id);
      assert.equal(game.mode,'walk');
    }
  }
  assert.equal(game.state.stage,'task');
  assert.equal(game.state.chapter,7);
  assert.equal(allDetails.length,16);
  assert.equal(game.state.found.length,16);
  assert.ok(achievements(game.state).some(([name])=>name==='纽约夜班记者'));
  assert.deepEqual(readCheckpoint(saves.at(-1)),game.state);
});

test('the duck dances only after the rejection and the newspaper changes the theater scene',()=>{
  const {game,use}=run(initial(1));
  assert.notEqual(use('leftDetail')[0][2],'duck');
  use('main');
  assert.equal(use('leftDetail')[0][2],'duck');
  use('leftDetail');
  assert.deepEqual(game.state.secrets,['duck']);
  const news=run(initial(5));
  news.game.visit(0);news.use('npc');news.game.visit(5);
  assert.deepEqual(news.use('main').at(-1),yaleClue);
  assert.deepEqual(news.game.state.secrets,['yale']);
  assert.ok(!run(initial(5)).use('main').includes(yaleClue));
});

test('all six clue orders unlock the umbrella scene once, including backtracking from church',()=>{
  for(const chapter of [6,7])for(const order of ['ntb','nbt','btn','bnt','tnb','tbn']) {
    const {game,use,read,saves}=run(initial(chapter));
    const lines=[];
    for(const clue of order) {
      assert.equal(game.state.secrets,undefined);
      game.visit(clue==='t'?3:6);
      lines.push(...use(clue==='n'?'npc':'leftDetail'));
    }
    if(game.location===3) {
      assert.equal(game.state.secrets,undefined);
      game.visit(6);
      lines.push(...read());
    }
    assert.match(lines.at(-1)[1],/这伞比我还忙/);
    assert.deepEqual(readCheckpoint(saves.at(-1)).secrets,['umbrella']);
    game.visit(3);game.visit(6);
    assert.equal(game.mode,'walk');
    assert.ok(!use('npc').some(([,text])=>text.includes('这伞比我还忙')));
    assert.deepEqual(game.state.secrets,['umbrella']);
    assert.match(JSON.stringify(inventory(game.state)),/三个认领/);
  }
});

for(const [chapter,field,score,name] of [
  [2,'shots',1,'一石破窗'],
  [3,'slips',0,'端得稳，付不起'],
  [4,'mistakes',0,'无礼得恰到好处'],
  [5,'perfect',8,'再来一场'],
  [6,'tries',1,'顺手牵伞'],
]) {
  test(playable[chapter].id+' awards only a perfect story result, including on reload',()=>{
    for(const [skip,result,expected] of [
      [false,{[field]:score},[name]],
      [false,{[field]:score+1},[]],
      [false,{},[]],
      [true,{[field]:score},[]],
    ]) {
      const {game,use,saves}=run(initial(chapter),skip,result);
      assert.deepEqual(achievements(game.state),[]);
      use('main');
      const restored=readCheckpoint(saves.at(-1));
      for(const state of [game.state,restored]) {
        assert.deepEqual(achievements(state).map(([title])=>title),expected);
      }
    }
  });
}

test('all eleven achievements appear together in the notebook and review',()=>{
  const {game}=run({chapter:8,stage:'end',heard:[],found:allDetails.map(([id])=>id),
    secrets:['duck','yale','umbrella','tomorrow'],results:{window:1,diner:0,lady:0,theater:8,umbrella:1,church:0}});
  assert.equal(new Set(achievements(game.state).map(([name])=>name)).size,11);
  for(const page of ['awards','review'])assert.match(overlay(page,game),/11 \/ 11/);
});

test('the church reminder shows current progress and both ways out',()=>{
  const {game,use}=run(initial(7));
  use('leftDetail');
  const page=overlay('finale',game);
  assert.match(page,/1 \/ 16/);
  assert.match(page,/0 \/ 11/);
  assert.match(page,/再走走/);assert.match(page,/听听赞美诗/);
  assert.equal(game.state.stage,'task');
  assert.ok(game.visit(3));
});

test('replay menu lists all activities and can show a zero score',()=>{
  for(const page of [title(true,false),ending(false)])assert.doesNotMatch(page,/小游戏选关/);
  for(const page of [title(true,true),ending(true)])assert.match(page,/小游戏选关/);
  const html=overlay('arcade');
  assert.deepEqual([...html.matchAll(/data-play="(\w+)"/g)].map(m=>m[1]),arcadeRooms.map(r=>r.variant||r.id));
  assert.ok(title(true,true).includes('01 – '+arcadeRooms.length));
  assert.match(replayResult(playable[4],{mistakes:0}),/0 次改口/);
});

test('reload after each stroke keeps the promise and never relaunches the hymn',()=>{
  const first=run(initial(7));
  first.use('main');
  assert.equal(first.game.state.stage,'decision');
  assert.ok(plan(first.game).includes(oldGoal));
  assert.ok(!plan(first.game).includes(newGoal));
  first.game.hope();
  const second=run(readCheckpoint(first.saves.at(-1)));
  assert.equal(second.game.state.stage,'crossed');
  second.game.hope();
  const third=run(readCheckpoint(second.saves.at(-1)));
  assert.equal(third.game.state.stage,'written');
  assert.ok(plan(third.game).includes(newGoal));
  third.game.hope();third.read();
  assert.equal(third.game.mode,'end');
  assert.ok(overlay('journal',third.game).includes(newGoal));
  assert.ok(overlay('review',third.game).includes('0 次走音'));
  assert.deepEqual(achievements(third.game.state).map(([n])=>n),['明天一早','一音不差']);
});

test('skipping the hymn keeps the story but cannot earn a perfect performance',()=>{
  const {game,use}=run(initial(7),true);
  use('main');game.hope();game.hope();
  assert.equal(game.state.results.church,'skip');
  assert.equal(achievements(game.state).length,1);
});

test('v1 saves ignore corrupt labels, repeated IDs and unvisited streets',()=>{
  const state=readCheckpoint(JSON.stringify({...initial(1),stage:'task',heard:[0,0],
    found:['duck','duck','leaf','brass','<img>'],secrets:['duck','yale','toString'],
    results:{park:0,restaurant:'<script>',church:0}}));
  assert.deepEqual(state.found,['duck','leaf']);
  assert.deepEqual(state.heard,[0]);
  assert.deepEqual(state.secrets,['duck']);
  assert.deepEqual(state.results,{park:0});
});
