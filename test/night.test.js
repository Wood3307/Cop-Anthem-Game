import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, initial, readCheckpoint, point } from '../src/game.js';
import { achievements, allDetails, inventory, newGoal, oldGoal, spotIds, yaleClue } from '../src/night.js';
import { overlay, plan } from '../src/view.js';

function run(state,skip=false) {
  const saves=[];
  const game=new Game({music(){},sound(){},update(){},
    save:raw=>saves.push(raw),
    play:(id,actions)=>skip?actions.onSkip():actions.onComplete({mistakes:0})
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

test('the umbrella clue requires both streets and the shop assistant, in either order',()=>{
  for(const order of [['npc','leftDetail'],['leftDetail','npc']]){
    const {game,use}=run(initial(6));
    game.visit(3);use('leftDetail');game.visit(6);
    use(order[0]);assert.equal(game.state.secrets,undefined);
    const last=use(order[1]);
    assert.match(last.at(-1)[1],/这伞比我还忙/);
    use('npc');
    assert.deepEqual(game.state.secrets,['umbrella']);
    assert.match(JSON.stringify(inventory(game.state)),/三个认领/);
  }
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
