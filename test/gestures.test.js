import test from 'node:test';
import assert from 'node:assert/strict';
import { puzzle, fit, zoneAt, sheets, rack } from '../src/minigames/park/papers.js';
import { slotAt } from '../src/minigames/park/desk.js';
import { amount, fresh, hit, nextButton, score, stroke, target } from '../src/minigames/restaurant/dressing.js';

test('the unfolded edges and the three enlarged hit regions meet at the same seams',()=>{
  for (const [i,p] of sheets.entries()) {
    assert.equal(zoneAt(p.x+p.w/2,p.y-12),i);
    for (let y=0;y<p.h;y++) {
      for (let x=0;x<p.w;x++) {
        // Count the vertical edges to the right of the centre of each paper pixel.
        const right=p.edge.filter(([a,b],j)=>{
          const [u,v]=p.edge[(j+1)%p.edge.length];
          return a===u && a>x && (y<b)!==(y<v);
        });
        if(right.length%2) assert.equal(zoneAt(p.x+x,p.y+y),i);
      }
    }
  }
  assert.equal(zoneAt(128,0),-1);
  assert.equal(zoneAt(338,234),-1);
  rack.forEach((id,i)=>assert.equal(slotAt({x:58+i*83,y:226}),id));
  assert.equal(slotAt({x:432,y:223}),-1);
});

test('only the matching shape facing upright can be laid, and only once',()=>{
  for(const replay of [false,true]){
    const g=puzzle(replay);
    for(const id of rack) {
      g.selected=id;
      assert.equal(fit(g,-1),'blocked');
      if(!g.placed[(id+1)%3]) assert.equal(fit(g,(id+1)%3),'shape');
      for(let i=0;i<4;i++) {
        assert.equal(fit(g,id),g.turns[id]%4?'angle':'ok');
        g.turns[id]++;
      }
      g.placed[id]=true;
      assert.equal(fit(g,id),'blocked');
    }
  }
});

test('brim and hair remain independently accessible in either order',()=>{
  const state=fresh();
  assert.equal(hit(state,{x:221,y:85}),0);
  assert.equal(hit(state,{x:209,y:96}),1);
  assert.equal(hit({...state,hat:1},{x:207,y:86}),1);
  assert.equal(hit({...state,hair:1},{x:222,y:91}),0);
  assert.equal(hit(state,{x:176,y:126}),-1);
  assert.equal(hit(state,{x:183,y:159}),2);
  assert.equal(hit(state,{x:122,y:155}),3);
});

test('a downward tug cannot straighten a hat, and brushing back preserves progress',()=>{
  const a={x:100,y:100},b={x:130,y:100};
  assert.equal(amount(0,a,{x:98,y:125},0),0);
  assert.equal(amount(0,a,{x:100,y:75},0),1);
  assert.equal(amount(1,a,b,0),1);
  assert.equal(amount(2,{x:188,y:165},{x:178,y:152},0),1);
  const dust=amount(3,a,b,0);
  assert.equal(dust,.5);
  assert.equal(amount(3,b,a,dust),1);
  assert.equal(stroke(1,'arrowup'),false);
  assert.equal(stroke(1,'arrowright'),true);
});

test('the last 20 points require all three fasteners',()=>{
  const state={hat:1,hair:1,tie:1,dust:1,buttons:0};
  for(let i=0;i<3;i++){
    assert.equal(score(state),80);
    const pos=target(state,4);
    assert.equal(pos.y,186+13*i);
    assert.equal(hit(state,pos),4);
    state.buttons=nextButton(state.buttons);
  }
  assert.equal(score(state),100);
  assert.equal(hit(state,{x:170,y:199}),-1);
});
