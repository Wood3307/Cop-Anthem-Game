import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters } from '../src/story.js';
import { portraitFor } from '../src/art/portrait.js';
import { camera } from '../src/art/direction.js';
import { springFrame } from '../src/art/spring.js';
import { lockedHints, achievements, badgeCount, newGoal } from '../src/night.js';
import { title, overlay } from '../src/view.js';
import { Reading } from '../src/reading.js';

test('camera holds a safe frame and never moves navigation targets',()=>{
  for(const cue of ['memory','friends','merchant','arrest','sentence','fall','arm','discard']) {
    const game={mode:'talk',cue};
    for(const age of [0,.1,.5,1,2,5]) {
      const {x,y,zoom}=camera(game,age);
      assert.ok(x<=0 && x+zoom*480>=479.5);
      assert.ok(y<=0 && y+zoom*270>=269.5);
    }
    assert.deepEqual(camera(game,0,true),camera(game,10));
    assert.equal(camera({...game,mode:'walk'},2),null);
  }
});

test('Soapy reacts to setbacks, pride, anger, resolve and the arrest',()=>{
  for(const [chapter,section,index,cue,expected] of [
    [1,'before',3,'','proud'],[1,'after',1,'turned','awkward'],[5,'after',3,'stop','low'],
    [6,'after',8,'discard','angry'],[7,'arrest',0,'present','relief'],[7,'arrest',1,'arrest','startled'],
  ]) {
    const room=chapters[chapter],lines=room[section];
    assert.deepEqual(portraitFor({room,lines,line:lines[index],cue,index}),{role:'soapy',mood:expected});
  }
});

test('spring melts gradually and the bench yields only the last line of the notebook',()=>{
  assert.deepEqual(springFrame(0),{snow:1,growth:0});
  assert.ok(springFrame(6).growth>0 && springFrame(6).snow>0);
  assert.deepEqual(springFrame(60),{snow:0,growth:1});
  assert.doesNotMatch(title(true,false),/data-do="spring"/);
  assert.match(title(true,true),/data-do="spring"/);
  assert.equal(overlay('spring').replace(/<[^>]*>/g,''),newGoal);
});

test('earned achievements replace their hints without spoiling other titles',()=>{
  const earned=achievements({results:{theater:8,umbrella:1}});
  const hints=lockedHints(earned);
  assert.equal(hints.length,badgeCount-2);
  assert.ok(hints.every(Boolean));
  assert.doesNotMatch(hints.join(''),/每一拍|第二次手/);
});

test('first input reveals a line, manual and automatic continuation respect the game clock',()=>{
  const node={textContent:'',setAttribute(){}};
  const host={querySelector:selector=>selector==='canvas'?null:selector==='.words p'?node:{setAttribute(){}}};
  const reading=new Reading();
  const game={room:chapters[0],line:chapters[0].intro[0]};
  reading.begin(host,game,0);
  assert.ok(node.textContent.length<game.line[1].length);
  assert.ok(reading.skip(.1));
  assert.equal(node.textContent,game.line[1]);
  assert.equal(reading.skip(.2),false);
  reading.toggle(10);
  assert.equal(reading.update(10),false);
  assert.equal(reading.update(20),true);
  reading.reset();
  assert.equal(reading.log.length,0);
  assert.equal(reading.auto,false);
});
