import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chapters, attempts, cast } from '../src/story.js';
import { ending, overlay, receipt } from '../src/view.js';
import { oldGoal,newGoal } from '../src/night.js';

test('the rehearsal script follows a continuous playthrough through the verdict',()=>{
  const printed=readFileSync(new URL('../剧本.md',import.meta.url),'utf8').trim();
  const headings=printed.split('\n').filter(x=>x.startsWith('## '));
  assert.equal(headings.length,chapters.length);
  let pos=0;
  for(const [i,room] of chapters.entries()) {
    assert.ok(headings[i].includes(room.place));
    const lines=[...room.intro||[],...room.before||[]];
    if(room.id==='lady') lines.push(...room.bridge);
    lines.push(...room.after||[]);
    if(room.decision) lines.push(room.decision,['苏比心想',room.resolve],...room.arrest);
    for(const [speaker,text] of lines) {
      if(speaker) assert.ok(cast[speaker],speaker);
      const next=printed.indexOf(text,pos);
      assert.ok(next>=pos,`Missing line in ${room.id}. Run node tools/script.mjs to refresh the reading script.`);
      pos=next+text.length;
    }
  }
  const last=chapters.at(-1).intro.at(-1);
  assert.equal(last[0],'法官');
  assert.equal(pos,printed.length);
  // The verdict is still the last spoken line. Only the silent intertitle
  // should announce completion, and it must refer to the discarded goal.
  assert.ok(receipt().includes(oldGoal));
  assert.ok(!receipt().includes(newGoal));
  assert.match(receipt(),/任务完成/);
  assert.doesNotMatch(ending(),/任务成功|任务完成|任务失败|失去自由/);
});

test('the journal displays all six entries as written, with no extra punctuation',()=>{
  const journal=overlay('journal',{mode:'end',records:attempts});
  assert.equal(attempts.length,6);
  for(const {record} of attempts) {
    assert.equal(typeof record,'string');
    assert.ok(journal.includes(`<p>${record}</p>`));
  }
});
