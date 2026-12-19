import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../test-support/play.js';
import { advance, start } from '../src/minigames/umbrella.js';
import { createFoley } from '../src/minigames/foley.js';

const click=(g,name)=>g.find('.'+name).dispatchEvent(new Event('click'));

test('dancing rejects early and wrong inputs, then waits for the right move in practice',t=>{
  const g=play(t,'theater');
  g.key('ArrowLeft');
  assert.match(g.find('.msg').textContent,/抢拍/);
  g.tick(800);
  g.key('ArrowRight');
  assert.match(g.find('.msg').textContent,/方向/);
  g.key('ArrowLeft');
  g.key('ArrowRight');
  assert.equal(g.find('.count').textContent,'舞步　1 / 8');
  g.key('t');
  for(const i of [2,1,3,2,3,1,0]) {
    g.tick(2200);click(g,'move'+i);
  }
  assert.deepEqual(g.events,[]);
  g.tick(2000);
  assert.deepEqual(g.events,[{perfect:8}]);
  assert.equal(g.running(),false);
});

test('every move can also be played on the regular beat after a missed cycle',t=>{
  const g=play(t,'theater');
  g.tick(2960);
  for(let i=0;i<8;i++){g.key(' ');g.tick(i%4===2?1040:1080);}
  g.tick(2000);
  assert.deepEqual(g.events,[{perfect:8}]);
});

test('umbrella: neither rushing nor waiting forever wins, the last tile can require a tap',()=>{
  const route=steps=>steps.reduce(advance,start());
  assert.equal(route([2]).result,'lost');
  assert.equal(route([0,0]).result,'caught');
  assert.equal(route([1,0,1,1,2,1]).result,'win');
  const edge=route([1,0,1,2,0,2]);
  assert.deepEqual([edge.pos,edge.gap,edge.result],[6,3,'walk']);
  assert.equal(advance(edge,0).result,'win');
});

test('umbrella retries both failures and ignores double input during a stride',t=>{
  const g=play(t,'umbrella');
  function use(k){g.key(k);g.key('2');g.tick(720);}
  g.key(' ');use('2');
  assert.match(g.find('.msg').textContent,/离得太远/);
  g.key('Enter');use('3');use('3');
  assert.match(g.find('.msg').textContent,/拦住/);
  click(g,'single');
  for(const k of '131232')use(k);
  assert.equal(g.find('.single').disabled,true);
  g.key(' ');g.tick(2100);
  assert.deepEqual(g.events,[{tries:3,turns:7}]);
  assert.equal(g.running(),false);
});

test('organ: lock input during demo, retain correct notes on mistakes and replay, finish with hints',t=>{
  const g=play(t,'church');
  g.key('1');g.tick(3000);
  assert.match(g.find('.phrase').textContent,/0 \/ 3/);
  click(g,'key1');g.key('2');
  assert.match(g.find('.msg').textContent,/走音/);
  g.key('r');g.key('3');g.tick(3000);
  assert.match(g.find('.phrase').textContent,/1 \/ 3/);
  g.key('ArrowRight');g.key('Enter');g.key('4');
  g.tick(5000);
  for(const k of '5432')g.key(k);
  g.tick(5600);click(g,'hint');
  for(let i=0;i<5;i++)g.key(' ');
  assert.deepEqual(g.events,[]);
  g.tick(2100);
  assert.deepEqual(g.events,[{mistakes:1}]);
  assert.equal(g.running(),false);
});

test('organ voices follow the church pitch and stop on exit, including during a demonstration',()=>{
  const controller=new AbortController();
  const voices=[];
  const ctx={
    currentTime:1,sampleRate:48000,
    createGain:()=>({connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}),
    createOscillator(){
      const voice={
        frequency:{setValueAtTime(hz){voice.hz=hz;},exponentialRampToValueAtTime(){}},
        connect(){},start(){},stop(time){voice.stopAt=time;},disconnect(){voice.detached=true;}
      };
      voices.push(voice);return voice;
    }
  };
  const sound={ctx,master:{},id:'organ'};
  const fx=createFoley(sound,controller.signal);
  fx('organ',-7);
  assert.deepEqual(voices.map(v=>Math.round(v.hz)),[294,587,881]);
  assert.ok(voices.every(v=>v.stopAt>1));
  sound.muted=true;fx('organ',0);
  controller.abort();
  sound.muted=false;fx('organ',0);
  assert.equal(voices.length,3);
  assert.ok(voices.every(v=>v.detached&&v.stopAt===undefined));
});

for(const id of ['theater','umbrella','church']) {
  for(const [action,event] of [['leave','cancel'],['pass','skip'],['dispose',null]]) {
    test(id+' clears listeners and frame on '+action,t=>{
      const g=play(t,id);
      g.tick(800);g.key(' ');
      if(event)click(g,action);else g.dispose();
      g.key('1');g.key(' ');g.tick(4000);click(g,'pass');
      assert.deepEqual(g.events,event?[event]:[]);
      assert.equal(g.running(),false);
    });
  }
}
