import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, point, readCheckpoint } from '../src/game.js';
import { charges, choose, enterSide, leaveSide, readSide } from '../src/detour.js';

const atWindow={chapter:2,stage:'task',heard:[],found:['mat','fountain']};
function play(state=atWindow){
  let save,mini;
  const game=new Game({
    save:raw=>{save=readCheckpoint(raw);assert.deepEqual(save,JSON.parse(raw));},
    update(){},music(){},sound(){},play:(id,callbacks)=>{mini=callbacks;}
  });
  game.start(state);
  function read(){
    const log=[];
    while(game.mode==='talk'){
      assert.ok(log.length<25);
      log.push(game.line[1]);
      game.advance();
    }
    return log.join(' ');
  }
  function use(id){
    Object.assign(game.player,point[id]);
    assert.equal(game.nearest?.[0],id);
    assert.ok(game.interact());
    if(game.mode==='route')game.chooseRoute(0);
    return read();
  }
  function buy(){
    use('lottery');use('queue');choose(game,0);
    assert.equal(save.side,'purchase');
    return read();
  }
  return {game,read,use,buy,restore:()=>play(save),action:()=>mini};
}

test('a pair of clues unlocks the shop in either order, even on a return visit',()=>{
  for(const order of [[0,1],[1,0]]){
    const {game,use}=play({...atWindow,found:[]});
    for(const chapter of order){
      assert.ok(!game.targets.some(([id])=>id==='lottery'));
      game.visit(chapter);use('rightDetail');use('rightDetail');game.visit(2);
    }
    assert.equal(game.state.found.length,2);
    use('lottery');assert.equal(game.visit(0),false);
    use('queue');choose(game,1);use('child');choose(game,1);use('back');
    assert.equal(game.state.stage,'task');
    assert.equal(game.state.side,undefined);
    assert.equal(game.room.id,'window');
  }
});

test('the child leads to the steady job even after a wrong door and a reload',()=>{
  const first=play();
  first.use('lottery');first.use('child');choose(first.game,0);
  assert.equal(first.game.state.side,'escort');
  const second=first.restore();
  assert.equal(second.game.visit(2),false);
  for(const id of ['redDoor','greenDoor'])second.use(id);
  const script=second.use('blueDoor');
  assert.match(script,/洗衣妇/);assert.match(script,/信差/);
  assert.equal(second.game.state.side,'job');
  assert.equal(second.restore().game.mode,'epilogue');
});

test('a single clean purchase wins and survives reload without processing another ticket',()=>{
  const clean=play();
  assert.match(clean.buy(),/领走了五万元/);
  const restored=clean.restore().game;
  assert.equal(restored.state.side,'rich');
  assert.equal(restored.mode,'epilogue');
  choose(restored,0);
  assert.equal(restored.interact(),false);
  assert.deepEqual(charges(restored.state),[]);
});

test('a skip still breaks the window, but backing out before the hit leaves the slate clean',()=>{
  for(const cancel of [true,false]){
    const p=play();
    p.use('main');
    if(cancel)p.action().onCancel();
    else p.action().onSkip();
    p.read();
    p.buy();assert.equal(p.game.state.side,cancel?'rich':'seized');
  }
});

test('leaving during the glass animation or reloading cannot evade the consequences',()=>{
  const p=play();p.use('main');p.action().onImpact(1);
  const r=p.restore();
  p.game.cancelActivity();
  for(const run of [p,r]){
    run.read();
    assert.match(run.buy(),/砸坏帽店橱窗/);
    assert.equal(run.game.state.side,'seized');
    enterSide(run.game,'shop');leaveSide(run.game);
    assert.equal(run.game.state.stage,'exit');
    assert.deepEqual(run.game.state.results,{window:1});
  }
});

test('charges follow the completed story, never the location being revisited',()=>{
  const run=play({...atWindow,chapter:3,stage:'exit'});
  run.game.visit(0);assert.equal(charges(run.game.state).length,2);
  run.game.visit(3);assert.match(run.buy(),/砸坏帽店橱窗、吃饭拒付账款/);
  assert.equal(run.game.state.side,'seized');
});

test('the cart repair needs both clues and leaves the original ending available',()=>{
  const p=play({...atWindow,chapter:7,found:['wheel']});
  assert.ok(!p.game.targets.some(([id])=>id==='cart'));
  p.game.visit(6);p.use('rightDetail');p.game.visit(7);p.use('cart');
  choose(p.game,1);p.read();assert.equal(p.game.mode,'choice');
  choose(p.game,0);p.read();assert.equal(p.game.state.side,'trade');
  leaveSide(p.game);p.use('main');p.action().onSkip();p.read();
  assert.equal(p.game.mode,'decision');
});

test('legacy and inconsistent saves cannot fabricate a lottery outcome',()=>{
  for(const fields of [{chapter:1},{found:['mat']},{stage:'entry'},{chapter:7,stage:'decision'}]){
    assert.equal(readSide({...atWindow,...fields},'shop'),undefined);
  }
  for(const id of ['trade','original','seized','__proto__','toString',true,{}]){
    assert.equal(readCheckpoint(JSON.stringify({...atWindow,side:id})).side,undefined);
  }
  assert.equal(readSide({...atWindow,chapter:3},'rich'),undefined);
});
