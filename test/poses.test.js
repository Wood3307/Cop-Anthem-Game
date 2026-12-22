import assert from 'node:assert/strict';
import test from 'node:test';
import { ctx } from '../test-support/play.js';
import { drawBench } from '../src/minigames/park/bench.js';
import { carryUmbrella } from '../src/art/actors.js';

// Record only the actor layers. We want the actual palm/seat contact pixels,
// independent of which gust, scarf or coat frame is drawn over them.
test('the supporting hand stays planted through all 19 bench poses and shivers', t=>{
  const previous=globalThis.document;
  t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;});
  globalThis.document={createElement(){
    const brush={...ctx,skin:[],
      clearRect(){this.skin=[];},
      fillRect(x,y,w,h){
        if(this.fillStyle==='#efab72' && x<80 && y>=140)this.skin.push([x,y,w,h]);
      }
    };
    return {getContext:()=>brush};
  }};
  let reference;
  for(let i=0;i<=18;i++){
    const contacts=[];
    drawBench({...ctx,drawImage(layer,dx,dy){
      for(const [x,y,w,h] of layer.getContext('2d').skin)
        contacts.push([x+dx,y+dy,w,h]);
    }},i*.14,{rise:i/18,gust:i/18});
    assert.ok(contacts.some(([x,y])=>x>51 && y>=149));
    reference??=contacts;
    assert.deepEqual(contacts,reference);
  }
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
