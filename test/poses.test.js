import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ctx } from '../test-support/play.js';
import { drawBench } from '../src/minigames/park/bench.js';
import { sheets } from '../src/minigames/park/papers.js';
import { prepareMirror, drawMirror } from '../src/minigames/restaurant/mirror.js';
import { carryUmbrella } from '../src/art/actors.js';

test('the sleeper and the waking figure share one unscaled seat position', t=>{
  const previous=globalThis.document;
  t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;});
  const image={};
  globalThis.document={createElement(tag){
    if(tag==='img') return image;
    return {getContext:()=>ctx};
  }};
  const draws=[];
  const stage={...ctx,drawImage(source,...rect){
    if(source===image)draws.push(rect);
  }};
  drawBench(stage,0);
  // The first tick can precede decode. Use the actual PNG header for the
  // dimensions reported by the browser on every subsequent tick.
  const png=readFileSync(new URL('../'+image.src,import.meta.url));
  image.naturalWidth=png.readUInt32BE(16);
  image.naturalHeight=png.readUInt32BE(20);
  const w=image.naturalWidth,h=image.naturalHeight/2;
  assert.ok(Number.isInteger(h));
  assert.ok(w>=350 && 56+w<=425 && 90+h>=153 && 90+h<=158);
  assert.ok(sheets[0].x-sheets[0].w*.06>127,'paper must clear the face even during the landing bounce');
  for(const reduceMotion of [false,true]){
    for(const gust of [0,.25,.5,.75,1,0]){
      draws.length=0;
      drawBench(stage,3*gust,{gust,reduceMotion});
      assert.deepEqual(draws,[[0, gust<.5?0:h, w,h, 56,90,w,h]]);
    }
  }
});

test('mirror expressions and blinks stay aligned without stretching the face', async t=>{
  const previous=globalThis.document;
  t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;});
  const draws=[];
  const image={async decode(){
    const png=readFileSync(new URL('../'+this.src,import.meta.url));
    this.naturalWidth=png.readUInt32BE(16);
    this.naturalHeight=png.readUInt32BE(20);
  }};
  const brush={...ctx,drawImage(source,...rect){
    if(source===image)draws.push(rect);
  }};
  globalThis.document={createElement:tag=>tag==='img'?image:{getContext:()=>brush}};
  await prepareMirror();
  const s=image.naturalHeight;
  assert.equal(image.naturalWidth,3*s);
  drawMirror(ctx,0);
  drawMirror(ctx,2.9);
  drawMirror(ctx,4,{hat:1,hair:1,tie:1,dust:1,buttons:1});
  assert.deepEqual(draws,[
    [0,0,s,s,121,42,s,s],
    [0,0,s,s,121,42,s,s],
    [s+35,52,44,11,156,94,44,11],
    [2*s,0,s,s,121,42,s,s],
  ]);
});

test('the umbrella grip follows the shaft through both directions, strides and taps',()=>{
  const stack=[];
  let x=0,y=0,sign=1;
  const hands=[];
  const c={...ctx,
    save(){stack.push([x,y,sign]);},
    restore(){[x,y,sign]=stack.pop();},
    translate(dx,dy){x+=dx*sign;y+=dy;},
    scale(s){sign*=s;},
    fillRect(u,v,w,h){
      if(this.fillStyle==='#f0ac73' && w===2 && h===2)
        hands.push([x+(u+1)*sign,y+v+1]);
    }
  };
  for(const dir of ['left','right'])for(const step of [0,1,2])for(const lift of [0,2,4]){
    hands.length=0;
    const [tipX,tipY]=carryUmbrella(c,175,181,dir,step,1,lift);
    assert.equal(tipY,181-lift);
    assert.deepEqual(hands,[[tipX,tipY-15]]);
    assert.equal(stack.length,0);
  }
});
