import test from 'node:test';
import assert from 'node:assert/strict';
import { ctx, Element } from '../test-support/play.js';
import { credits, drawOpening, duration, effects } from '../src/art/opening.js';
import { Sound } from '../src/sound.js';

test('the cold open ends at dusk and gives each line time to read',()=>{
  const lines=new Map();
  for(let i=0;i<duration*30;i++){
    const [type,text,alpha]=credits(i/30);
    assert.ok(alpha>=0 && alpha<=1);
    if(alpha===1)lines.set(text,(lines.get(text)||0)+1);
    if(type==='title')assert.equal(text,'警察与赞美诗');
  }
  assert.equal(lines.size,5);
  assert.match([...lines.keys()][0],/要是/);
  for(const count of lines.values())assert.ok(count>=45);
  assert.match([...lines.keys()].at(-1),/麦迪逊广场/);
  assert.equal(credits(duration)[2],0);
  assert.ok(effects.every(([time],i)=>time<duration && time>(effects[i-1]?.[0]??0)));
});

test('all OP shots balance canvas transforms with and without camera movement',t=>{
  const prior=globalThis.document;
  t.after(()=>{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;});
  globalThis.document={createElement:()=>new Element()};
  let depth=0;
  const c={...ctx,save(){depth++;},restore(){assert.ok(--depth>=0);},
    fillRect(...coords){assert.ok(coords.every(Number.isFinite));}};
  for(const still of [true,false])for(const time of [0,1.3,1.5,3,5,6.5,7.2,9,10,11,13,16.8,19.98]){
    drawOpening(c,time,still);
    assert.equal(depth,0);
  }
});

test('the one-shot score cannot leak into the park or play without an audio bus',()=>{
  const s=new Sound(), notes=[];
  s.scene('opening');
  s.openingBeat(0);
  s.ctx={currentTime:0};
  s.music={};
  s.tone=(hz,at,duration,gain,type,bus)=>{
    assert.ok(hz>0 && duration>0 && gain>0);
    assert.equal(bus,s.music);
    notes.push(hz);
  };
  for(let i=0;i<duration*2;i++)s.openingBeat(i);
  const size=notes.length;
  assert.ok(size>0);
  s.openingBeat(duration*2);
  s.id='park';
  s.openingBeat(0);
  assert.equal(notes.length,size);
});
