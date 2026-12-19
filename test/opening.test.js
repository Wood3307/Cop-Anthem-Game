import test from 'node:test';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { play } from '../test-support/play.js';

const papers = ['ArrowLeft',' ','r',' ','r','r',' '];
const dress = ['ArrowUp','ArrowRight','ArrowUp','ArrowLeft','ArrowRight',' ',' ',' '];

test('park warms the bench, then the gust finishes before the player can leave', t => {
  const g = play(t,'park');
  const warmth = () => Number(g.find('.warmth strong').textContent);
  assert.equal(warmth(),32);
  g.drag(0,0); // Tap the shoulder with the ankle sheet. The hint corrects the cursor.
  g.key('h');
  papers.slice(1).forEach(g.key);
  g.tick(1000);
  assert.equal(warmth(),100);
  g.key('Enter');
  assert.deepEqual(g.events,[]);
  g.tick(3500);
  assert.equal(warmth(),32);
  g.key('Enter');
  assert.deepEqual(g.events,[{misses:1,hints:1}]);
  assert.equal(g.running(),false);
});

test('park replay resets the board and uses the new paper orientations', t => {
  const g = play(t,'park');
  papers.forEach(g.key);
  g.tick(4500);
  assert.equal(g.find('.retry').hidden,false);
  g.find('.retry').dispatchEvent(new Event('click'));
  assert.equal(g.find('.wind').hidden,true);
  ['ArrowLeft','r',' ','r','r',' ',' '].forEach(g.key);
  g.tick(4500);
  g.key('Enter');
  assert.deepEqual(g.events,[{misses:0,hints:0}]);
  assert.equal(g.running(),false);
});

test('restaurant starts on the first gesture, grants extra time and opens the door once', t => {
  const g = play(t,'restaurant');
  const seconds = () => Number(g.find('.clockface strong').textContent);
  const score = () => Number(g.find('.polish strong').textContent);
  g.tick(16000);
  assert.equal(seconds(),15);
  g.key('ArrowUp');
  assert.equal(score(),20);
  g.tick(15500);
  assert.equal(seconds(),0);
  g.key('Enter');
  assert.equal(seconds(),20);
  assert.equal(score(),0);
  dress.slice(0,-1).forEach(g.key);
  assert.equal(score(),80); // Two buttons fastened out of three.
  g.key(' ');
  assert.equal(score(),100);
  g.key('Enter');
  assert.ok(!g.sounds.includes('door'));
  g.tick(1000);
  g.key('Enter');
  g.key('Enter');
  assert.equal(g.sounds.filter(name=>name==='door').length,1);
  assert.deepEqual(g.events,[]);
  g.tick(2800);
  assert.deepEqual(g.events,[{score:100,remaining:20,retries:1}]);
  assert.equal(g.running(),false);
});

test('restaurant can continue untimed after timeout without losing progress', t => {
  const g = play(t,'restaurant');
  g.drag(0,-40); // Pull the brim up 20 logical pixels at 2x scale.
  g.tick(16000);
  g.key('t');
  g.tick(16000);
  assert.equal(Number(g.find('.polish strong').textContent),20);
  dress.slice(1).forEach(g.key);
  g.tick(1000);
  g.key('Enter');
  g.tick(2800);
  assert.deepEqual(g.events,[{score:100,remaining:null,retries:0}]);
});

test('paper drops distinguish a bad angle from a bad position on a scaled stage', t => {
  const g=play(t,'park');
  const drop=(x,y,u,v)=>g.drag(2*(u-x),2*(v-y),2*x,2*y);
  drop(58,226,335,133);
  drop(141,226,147,127);
  assert.match(g.find('.instruction').textContent,/转/);
  g.key('r');
  drop(141,226,147,127);
  g.key('r');g.key('r');
  drop(224,226,257,107);
  g.tick(4500);g.key('Enter');
  assert.deepEqual(g.events,[{misses:1,hints:0}]);
});

test('mirror gestures work out of order and skipping the shoe shot cannot repeat the door', t => {
  const g=play(t,'restaurant');
  const move=(x,y,u=x,v=y)=>g.drag(2*(u-x),2*(v-y),2*x,2*y);
  move(202,96,227,94);
  move(108,166,141,166);
  move(141,166,108,166);
  move(188,165,178,152);
  move(222,85,222,70);
  move(170,212);
  move(170,186);move(170,199);
  assert.equal(Number(g.find('.polish strong').textContent),80);
  move(170,212);
  assert.equal(Number(g.find('.polish strong').textContent),100);
  g.tick(1100);g.key('Enter');g.tick(500);
  g.find('.pass').dispatchEvent(new Event('click'));
  assert.deepEqual(g.events,[{score:100,remaining:15,retries:0}]);
  assert.deepEqual(g.sounds,['door']);
  assert.equal(g.running(),false);
});

for (const id of ['park','restaurant']) {
  for (const action of ['.leave','.pass','dispose']) {
    test(`${id} releases frame and input on ${action}`, t => {
      const g = play(t,id);
      if (id==='park') papers.forEach(g.key);
      else g.key('ArrowUp');
      g.tick(1800); // During the gust or countdown.
      if (action==='dispose') g.dispose();
      else g.find(action).dispatchEvent(new Event('click'));
      assert.equal(g.running(),false);
      assert.equal(getEventListeners(window,'keydown').length,0);
      g.tick(20000);
      g.key('Enter');
      assert.deepEqual(g.events,action==='dispose'?[]:[action==='.pass'?'skip':'cancel']);
    });
  }
}
