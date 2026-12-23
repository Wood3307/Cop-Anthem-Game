import test from 'node:test';
import assert from 'node:assert/strict';
import { ctx } from '../test-support/play.js';
import { collection, storyPage, validAlbumCode } from '../src/album.js';
import { drawPrint } from '../src/art/prints.js';
import { endings } from '../src/detour.js';

test('album code accepts the full phrase and never prints it in the album',()=>{
  for(const value of ['zhinengsiwei',' ZHINENGSIWEI '])assert.ok(validAlbumCode(value));
  for(const value of ['','zhineng','zhinengsiwei1','zhineng siwei'])assert.ok(!validAlbumCode(value));
  const locked=collection(new Set()), open=collection(new Set(Object.keys(endings)),true);
  assert.match(locked,/输入作弊码/);
  assert.doesNotMatch(locked,/zhinengsiwei/);
  assert.doesNotMatch(open,/尚未解锁/);
  assert.match(open,/恢复原进度/);
});

test('only collected postcards reveal their titles, epilogues and choices',()=>{
  for(const [id,[kind,title,copy]] of Object.entries(endings)){
    const seen=new Set([id]), album=collection(seen);
    for(const [other,[,label]] of Object.entries(endings)){
      assert.equal(album.includes(label),other===id);
    }
    const sealed=storyPage(id,false),open=storyPage(id,true);
    assert.match(sealed,/街角线索/);
    for(const text of [title,kind,copy,'<h4>关键选择</h4>','<ol>']){
      assert.ok(!sealed.includes(text));
      assert.ok(open.includes(text));
    }
    assert.equal(open.match(/<li>/g).length,3);
    assert.deepEqual([...seen],[id]);
  }
});

test('the cover and every ending have distinct prints with balanced drawing state',()=>{
  const signatures=new Set();
  for(const id of [null,...Object.keys(endings)]){
    let depth=0,hash=0;
    drawPrint({...ctx,save(){depth++;},restore(){assert.ok(--depth>=0);},
      fillRect(...values){
        for(const v of values){
          assert.ok(Number.isFinite(v));
          hash=Math.imul(hash,31)+Math.round(v);
        }
      }
    },id);
    assert.equal(depth,0);
    assert.ok(!signatures.has(hash));
    signatures.add(hash);
  }
});
