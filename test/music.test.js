import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, initial, point } from '../src/game.js';
import { playable } from '../src/story.js';
import { routes } from '../src/routes.js';
import { replayStart } from '../src/replay.js';
import { enterSide } from '../src/detour.js';
import { duration } from '../src/art/opening.js';
import { Sound } from '../src/sound.js';
import { scoreFor } from '../src/music/direction.js';
import { scores } from '../src/music/score.js';
import { hymn, marchBpm } from '../src/music/motifs.js';

test('each cue has playable, ordered notes and its own arrangement',()=>{
  const voices=new Set(['felt','piano','celesta','clarinet','strings','brass','organ','pizz','bass']);
  const rhythm=new Set(['kick','brush','snare']);
  const signatures=new Set();
  for (const [id,{length,events}] of Object.entries(scores)) {
    let previous=0;
    assert.ok(Number.isFinite(length) && length>5 && events.length>0,id);
    for (const [t,voice,midi,duration,gain] of events) {
      assert.ok(t>=previous && t<length,id);
      assert.ok(duration>0 && Number.isFinite(duration) && gain>0 && gain<.5,id);
      if (rhythm.has(voice)) assert.equal(midi,0);
      else assert.ok(voices.has(voice) && Number.isInteger(midi) && midi>=30 && midi<96,id);
      previous=t;
    }
    const melody=events.map(([,voice,pitch])=>voice+pitch).join(',');
    assert.ok(!signatures.has(melody),id);
    signatures.add(melody);
  }
});

test('organist, playable keyboard and single ending share the same phrases',()=>{
  const soprano=scores.church.events.filter(([,v,p])=>v==='organ' && p>=62)
    .map(([, ,p])=>p);
  assert.deepEqual(soprano,hymn.flat());
  const ending=scores.coda;
  assert.equal(ending.loop,false);
  assert.ok(ending.events[0][0]>=2);
  assert.deepEqual(ending.events.filter(([,v,p])=>v==='felt' && p>=62)
    .map(([, ,p])=>p),hymn.at(-1));
});

test('the drum accents stay in the perfect zone for every step, including the seam',()=>{
  const measure=120/marchBpm;
  const accents=scores.theater.events.filter(([,v])=>v==='snare');
  assert.ok(Math.abs(accents.length*measure-scores.theater.length)<1e-8);
  accents.forEach(([t],i)=>assert.ok(Math.abs(t/measure-i-.76)<.075));
});

function route(outcome) {
  const changes=[];
  const game=new Game({
    save(){}, sound(){}, music(){}, play(_,actions){actions[outcome]();},
    update(){
      const track=scoreFor(game);
      if (changes.at(-1)!==track) changes.push(track);
      if (game.cue==='arrest' || game.cue==='sentence') assert.equal(track,null);
      if (game.room.id==='church' && game.mode==='mini') assert.equal(track,null);
    }
  });
  assert.equal(scoreFor(game),'menu');
  game.start();
  const finish=()=>{while(game.mode==='talk') game.advance();};
  for (const {id} of playable) {
    finish();
    assert.equal(scoreFor(game),id);
    Object.assign(game.player,point.main);
    game.interact();
    if(game.mode==='route')game.chooseRoute(0);
    finish();
    if (id==='church') break;
    Object.assign(game.player,point.exit);
    game.interact();
  }
  assert.equal(scoreFor(game),'hope');
  for (const stage of ['crossed','written','arrest']) {
    game.hope();
    assert.equal(game.state.stage,stage);
    assert.equal(scoreFor(game),'hope');
  }
  game.advance();
  assert.equal(scoreFor(game),null);
  finish();
  assert.equal(game.mode,'end');
  return changes.filter(Boolean);
}

for(const action of ['onSkip','onComplete']) {
  test('the full story plays every cue in order via '+action,()=>{
    assert.deepEqual(route(action),[
      'park','plan','restaurant','shoes','window','chase','diner','pavement',
      'lady','arm','theater','stop','umbrella','dispute','home','church',
      'memory','present','hope','coda'
    ]);
  });
}

test('loading the decision, returning to the square and replaying the ending',()=>{
  const game=new Game({save(){}, sound(){}, music(){}, update(){}});
  const load=(chapter,stage)=>game.start({...initial(chapter),stage});
  load(6,'exit');
  assert.equal(scoreFor(game),'home');
  game.visit(0);
  assert.equal(scoreFor(game),'park');
  game.visit(6);
  assert.equal(scoreFor(game),'home');
  for (const stage of ['decision','crossed','written','arrest','hope']) {
    load(7,stage);
    assert.equal(scoreFor(game),'hope');
  }
  load(8,'entry');
  assert.equal(scoreFor(game),null);
  game.advance();
  assert.equal(scoreFor(game),'coda');
  game.title();
  assert.equal(scoreFor(game),'menu');
});

// A controlled audio clock exercises real scheduling without requiring a
// browser, sound device or wall-clock sleeps in the Node test suite.
function setup(t) {
  const ticks=new Set(), starts=[];
  const param=()=>({
    setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},
    setTargetAtTime(v){this.value=v;}
  });
  const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),
    start(time){starts.push(time);},stop(){}});
  const sound=new Sound();
  sound.ctx={createGain:node,createOscillator:node,currentTime:1,state:'running',
    sampleRate:48000,async close(){}};
  sound.master=node();
  t.mock.method(globalThis,'setInterval',fn=>{ticks.add(fn);return fn;});
  t.mock.method(globalThis,'clearInterval',fn=>ticks.delete(fn));
  t.mock.method(globalThis,'setTimeout',fn=>fn());
  t.after(()=>sound.dispose());
  return {sound,ticks,starts,advance(dt){
    sound.ctx.currentTime+=dt;
    for(const tick of ticks) tick();
  }};
}

test('talk ramps the current bus, mute and visibility do not stack or reset beats',t=>{
  const {sound,ticks,starts,advance}=setup(t);
  sound.scene('theater');
  assert.equal(ticks.size,1);
  const bus=sound.music;
  advance(1);
  const elapsed=sound.elapsed;
  sound.scene('theater','theater',.76);
  assert.equal(sound.music,bus);
  assert.equal(bus.gain.value,.76);
  assert.equal(sound.elapsed,elapsed);
  sound.mute(true);
  assert.equal(ticks.size,0);
  advance(1);
  sound.mute(false);
  assert.equal(ticks.size,1);
  assert.ok(Math.abs(sound.elapsed-elapsed-1)<1e-6);
  globalThis.document={hidden:true,removeEventListener(){}};
  try {
    sound.onVisible();
    advance(120);
    assert.equal(ticks.size,0);
    globalThis.document.hidden=false;
    sound.onVisible();
    assert.ok(Math.abs(sound.elapsed-elapsed-1)<1e-6);
    starts.length=0;
    advance(90);
    assert.ok(starts.length<32);
  } finally {delete globalThis.document;}
});

test('the organ game leaves effects active, the arrest cuts them, the coda ends once',t=>{
  const {sound,ticks,starts,advance}=setup(t);
  sound.scene('church');
  sound.cue(null);
  assert.equal(ticks.size,0);
  assert.equal(sound.master.gain.value,.55);
  sound.cue('hope');
  assert.equal(ticks.size,1);
  sound.scene('silent',null);
  assert.equal(ticks.size,0);
  assert.equal(sound.master.gain.value,0);
  sound.scene('court',null);
  assert.equal(ticks.size,0);
  starts.length=0;
  sound.scene('court','coda');
  advance(1);
  assert.equal(starts.length,0);
  for(let i=0;i<150;i++)advance(.1);
  assert.ok(starts.length>0);
  assert.equal(ticks.size,0);
  sound.mute(true);
  sound.mute(false);
  assert.equal(ticks.size,0);
  sound.scene('menu');
  assert.equal(ticks.size,1);
  sound.dispose();
  assert.equal(ticks.size,0);
});

test('the film uses exactly forty half-second beats driven only by the shot clock',t=>{
  assert.equal(scores.opening.length,duration);
  assert.ok(scores.opening.events.every(([at])=>Number.isInteger(at*2)));
  const {sound,ticks,starts}=setup(t);
  sound.scene('opening');
  assert.equal(ticks.size,0);
  sound.openingBeat(0);
  assert.ok(starts.length>0);
  sound.mute(true);
  const before=starts.length;
  sound.openingBeat(2);
  assert.equal(starts.length,before);
  sound.mute(false);
  sound.scene('park');
  const after=starts.length;
  sound.openingBeat(4);
  assert.equal(starts.length,after);
});

test('peaceful choices never cue the rejection, chase, scuffle or theft',()=>{
  let mini;
  const game=new Game({save(){},music(){},sound(){},update(){},play:(_,handlers)=>{mini=handlers;}});
  const finish=()=>{while (game.mode==='talk') game.advance();};
  for (const [i,track] of ['courtesy','courtesy','morning','courtesy','busker','courtesy'].entries()) {
    game.start({...initial(i+1),stage:'task'});
    Object.assign(game.player,point.main);
    game.interact();
    game.chooseRoute(1);
    if (game.room.id==='diner') assert.equal(scoreFor(game),'wash');
    finish();
    assert.equal(game.mode,'mini');
    assert.equal(scoreFor(game),['courtesy','courtesy','wash','courtesy',null,'courtesy'][i]);
    mini.onSkip();
    assert.equal(scoreFor(game),track);
    finish();
    assert.equal(scoreFor(game),i===5?'home':track);
  }
});

test('replaying either peaceful ending carries the morning music through the last card',()=>{
  for (const id of ['dawn','grace']) {
    const game=new Game({save(){}, music(){}, sound(){}, update(){}});
    game.start(replayStart(id));
    const cues=new Map();
    while (game.mode==='talk') {
      cues.set(game.cue,scoreFor(game));
      game.advance();
    }
    assert.equal(cues.get('arrest'),null);
    assert.equal(cues.get('answer'),'church');
    assert.equal(cues.get(id==='dawn'?'dawn':'morning'),'morning');
    assert.equal(game.mode,'end');
    assert.equal(scoreFor(game),'morning');
  }
});

test('a job offer brings back the organ and the kitchen theme, without the verdict',()=>{
  const game=new Game({save(){},music(){},sound(){},update(){},play(){}});
  game.start({...initial(7),stage:'written',results:Object.fromEntries(Object.keys(routes).map(id=>[id,'peace']))});
  game.hope();
  const tracks=new Set();
  while (game.mode==='talk') {
    tracks.add(scoreFor(game));
    game.advance();
  }
  assert.deepEqual([...tracks],['hope',null,'church','morning']);
  assert.equal(scoreFor(game),'morning');
  game.title();
  assert.equal(scoreFor(game,true),'spring');
});

test('the side stories follow the actual ticket, child and wheel, even on reload',()=>{
  const game=new Game({save(){},music(){},sound(){},update(){},play(){}});
  const go=(chapter,stage,side)=>{
    game.start({...initial(chapter),stage,found:['mat','fountain','pit','wheel']});
    enterSide(game,side);
    const changes=[];
    while (game.mode==='talk') {
      const track=scoreFor(game);
      if (track!==changes.at(-1)) changes.push(track);
      game.advance();
    }
    const ending=scoreFor(game);
    assert.equal(game.mode,'epilogue');
    game.start(game.state);
    assert.equal(scoreFor(game),ending);
    return [...changes,ending];
  };
  assert.deepEqual(go(2,'task','purchase'),['lottery','jackpot','jackpot']);
  assert.deepEqual(go(2,'exit','purchase'),['lottery','jackpot',null,'seized']);
  assert.deepEqual(go(2,'task','late'),['escort','lottery','jackpot','hope','spring']);
  assert.deepEqual(go(7,'task','fix'),['work','work']);
});
