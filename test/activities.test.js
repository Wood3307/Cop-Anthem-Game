import test from 'node:test';
import assert from 'node:assert/strict';
import { startMinigame } from '../src/minigames/index.js';
import { hit, trajectory } from '../src/minigames/window.js';
import { aligned } from '../src/minigames/diner.js';
import { lines } from '../src/minigames/lady.js';
import { chapters } from '../src/story.js';
import { paint } from '../src/scene.js';
import { bitePose, pierce, swallow, duration } from '../src/minigames/diner/fork.js';

// A logical clock and the small subset of DOM used by these three games.
// Keep the real mounts, input handlers, scene drawing and host lifecycle.
const gradient = {addColorStop() {}};
const ctx = {save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(){},
  fillRect(){},beginPath(){},rect(){},clip(){},
  createRadialGradient:()=>gradient,createLinearGradient:()=>gradient};
class Element extends EventTarget {
  style={};
  ownerDocument={createElement:()=>new Element()};
  children=[];
  elements=new Map();
  classList={toggle(){},add(){}};
  focus(){}
  getContext(){return ctx;}
  getBoundingClientRect(){return {width:960};}
  setPointerCapture(){}
  replaceChildren(...children){this.children=children;}
  remove(){}
  set innerHTML(value) {
    this.children=Array.from(value.matchAll(/<button\b/g),()=>new Element());
  }
  querySelector(name){
    if(!this.elements.has(name))this.elements.set(name,new Element());
    return this.elements.get(name);
  }
  querySelectorAll(){return [];}
}

function play(t,id) {
  let clock=0,handler;
  const root=new Element(), events=[], sounds=[];
  const globals={window:new EventTarget(),document:{hidden:false},OffscreenCanvas:Element,
    HTMLButtonElement:Element,requestAnimationFrame:fn=>(handler=fn),cancelAnimationFrame:()=>{handler=null;}};
  const saved=new Map();
  let dispose;
  t.after(()=>{
    // Frame cancellation still needs the mock clock during disposal.
    dispose?.();
    for(const [key,descriptor] of saved){
      if(descriptor)Object.defineProperty(globalThis,key,descriptor);
      else delete globalThis[key];
    }
  });
  for(const key in globals){
    saved.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
    globalThis[key]=globals[key];
  }
  dispose=startMinigame(id,{root,sound:{play:fx=>sounds.push(fx)},
    onComplete:r=>events.push(r),onSkip:()=>events.push('skip'),onCancel:()=>events.push('cancel'),
    onError:error=>assert.fail(error.message)});
  const find=selector=>root.children[0].querySelector(selector);
  const fire=(element,type,fields)=>element.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),fields));
  const key=key=>fire(window,'keydown',{key});
  const tick=ms=>{for(let i=0;i<ms&&handler;i+=40)handler(clock+=40);};
  tick(40);
  return {events,sounds,tick,key,find,dispose,running:()=>!!handler,
    drag:(x,y)=>{
      for(const [type,dx,dy] of [['pointerdown',0,0],['pointermove',x,y],['pointerup',x,y]]) {
        fire(find('.playfield'),type,{pointerId:1,button:0,clientX:250+dx,clientY:150+dy});
      }
    }};
}

test('the initial throw misses, then the arrow keys put one shot through the glass',t=>{
  assert.equal(hit(trajectory(45,71)),false);
  assert.equal(hit(trajectory(51,87)),true);
  const g=play(t,'window');
  g.key(' ');g.tick(2000);
  assert.deepEqual(g.events,[]);
  for(let i=0;i<3;i++)g.key('ArrowUp');
  for(let i=0;i<8;i++)g.key('ArrowRight');
  g.key('Enter');g.key('Enter');g.tick(3000);
  assert.deepEqual(g.events,[{shots:2}]);
  assert.equal(g.sounds.filter(s=>s==='glass').length,1);
  assert.equal(g.running(),false);
});

test('a scaled drag throws once, a tap does not throw',t=>{
  const g=play(t,'window');
  g.drag(0,0);g.tick(2400);
  g.drag(-74,92);g.tick(2600);
  assert.deepEqual(g.events,[{shots:1}]);
});

test('four meals, including a dropped plate that can be retried without eating again',t=>{
  const g=play(t,'diner');
  assert.ok(aligned(301)&&aligned(337)&&!aligned(300)&&!aligned(338));
  for(let i=0;i<4;i++){
    for(let j=0;j<3;j++) {
      g.key('e');g.tick(320);
      g.key('e'); // Rapid presses must not skip the stab or start a second bite.
      assert.equal(g.find('.primary').disabled,true);
      g.tick(duration*1000-320);
    }
    assert.equal(g.sounds.filter(s=>s==='click').length,(i+1)*3);
    g.tick(600);
    if(i===0) {
      g.key(' ');g.tick(1120);
      assert.equal(g.find('.count').textContent,0);
    }
    g.tick(1000*Math.PI/2/(2+i*.38)*(i===0?1.32:1));
    g.key(' ');g.tick(1160);
    assert.equal(g.find('.count').textContent,i+1);
  }
  g.tick(800);
  assert.deepEqual(g.events,[{slips:1}]);
  assert.equal(g.running(),false);
});

test('the fork comes down empty, lifts the portion, and returns empty after the bite',()=>{
  for(let dish=0;dish<4;dish++)for(let bite=0;bite<3;bite++){
    const pose=t=>bitePose(t,dish,bite,178,175);
    const above=pose(.48), contact=pose(pierce), raised=pose(.89), mouth=pose(1.02);
    assert.equal(above.x,contact.x);
    assert.ok(above.y<contact.y && !above.carrying);
    assert.ok(!contact.lifted && !contact.carrying);
    assert.ok(raised.lifted && raised.carrying && raised.y<contact.y);
    assert.ok(mouth.open && mouth.carrying && mouth.x<raised.x);
    assert.ok(!pose(swallow).carrying && pose(swallow).lifted);
    assert.equal(pose(duration).reach,0);
  }
});

test('the seated pose keeps two visible hands and fixed arm lengths throughout a meal',t=>{
  const g=play(t,'diner');
  let hands=0;
  const original=ctx.fillRect;
  ctx.fillRect=()=>{if(ctx.fillStyle==='#ffd898')hands++;};
  t.after(()=>{ctx.fillRect=original;});
  function frame() {
    hands=0;
    g.tick(40);
    assert.equal(hands,2);
  }
  frame();
  g.key('e');
  for(let i=0;i<duration*1000;i+=40)frame();
  frame();
  for(let dish=0;dish<4;dish++)for(let bite=0;bite<3;bite++) {
    const rest=bitePose(0,dish,bite,178,175);
    const arm=p=>[Math.hypot(p.shoulder-p.elbowX,p.shoulderY-p.elbowY),
      Math.hypot(p.handX-p.elbowX,p.handY-p.elbowY)];
    const lengths=arm(rest);
    for(let i=0;i<=152;i++) {
      const p=bitePose(i/100,dish,bite,178,175);
      arm(p).forEach((len,j)=>assert.ok(Math.abs(len-lengths[j])<.001));
    }
    const end=bitePose(duration,dish,bite,178,175);
    assert.deepEqual([end.handX,end.handY],[rest.handX,rest.handY]);
  }
});

test('all six imagined exchanges can be explored and the final line is spoken only once',t=>{
  const g=play(t,'lady');
  const replies=new Set();
  let sentence='';
  for(const [index,round] of lines.entries()) {
    const correct=round.options.findIndex(o=>o.length===1);
    for(const [i,[phrase,script]] of round.options.entries()){
      if(i===correct)continue;
      g.key(String(i+1));g.tick(720);
      assert.ok(g.find('.msg').textContent.includes(phrase));
      for (const [speaker,text] of script){
        assert.ok(g.find('.dialogue b').textContent.includes(speaker));
        assert.equal(g.find('.speech').textContent,text);
        replies.add(text);
        g.key('Enter');g.tick(720);
      }
      assert.ok(g.find('.dialogue b').textContent.includes((index+1)+' / 3'));
      assert.equal(g.find('.choices').children.length,3);
      if(sentence)assert.equal(g.find('.speech').textContent,sentence);
      assert.deepEqual(g.events,[]);
    }
    sentence+=round.options[correct][0];
    g.key(String(correct+1));g.tick(640);
  }
  assert.equal(replies.size,18);
  assert.equal(g.find('.speech').textContent,chapters.find(c=>c.id==='lady').bridge[0][1]);
  assert.deepEqual(g.events,[]);
  g.key('Enter');
  assert.deepEqual(g.events,[{mistakes:6}]);
  assert.equal(g.running(),false);
});

test('the green pedestrian keeps his lane and uses the same depth order as stationary NPCs',t=>{
  const player={x:230,y:222,dir:'right',step:0};
  const game={room:chapters[2],mode:'walk',player,state:{stage:'task'}};
  let feet,order;
  t.mock.method(ctx,'translate',(x,y)=>{if(y>1)feet=[x,y];});
  t.mock.method(ctx,'fillRect',()=>{
    // Scarf, green coat and top hat identify the three actors in this street.
    const actor={'#d04c39':'soapy','#597052':'friend','#8f7771':'gent'}[ctx.fillStyle];
    if(actor)order.set(actor,feet);
  });
  const canvas=globalThis.OffscreenCanvas;
  globalThis.OffscreenCanvas=Element;
  t.after(()=>{if(canvas)globalThis.OffscreenCanvas=canvas;else delete globalThis.OffscreenCanvas;});
  for(const y of [164,185,205,221,222,233])for(const dx of [-63,-12,0,12,63]) {
    player.y=y;
    const x=player.x+dx;
    const time=(x+90-74*game.room.id.length+660)/17;
    order=new Map();
    paint(ctx,game,time,0,null);
    assert.deepEqual(order.get('friend'),[x,222]);
    assert.deepEqual(order.get('gent'),[132,185]);
    const roles=[...order.keys()];
    assert.ok(roles.includes('soapy'));
    assert.equal(roles.indexOf('soapy')>roles.indexOf('friend'),y>=222);
    assert.equal(roles.indexOf('soapy')>roles.indexOf('gent'),y>=185);
  }
});

for(const id of ['window','diner','lady']) {
  for(const action of ['.pass','.leave','dispose']) {
    test(`${id} stops its frame and input on ${action}`,t=>{
      const g=play(t,id);
      g.key(' ');g.tick(240);
      if(action==='dispose')g.dispose();
      else g.find(action).dispatchEvent(new Event('click'));
      const count=g.sounds.length;
      g.tick(5000);g.key('e');g.key('1');
      assert.equal(g.sounds.length,count);
      assert.deepEqual(g.events,action==='dispose'?[]:[action==='.pass'?'skip':'cancel']);
      assert.equal(g.running(),false);
    });
  }
}
