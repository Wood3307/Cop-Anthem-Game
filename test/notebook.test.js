import test from 'node:test';
import assert from 'node:assert/strict';
import { title } from '../src/view.js';
import { notebook, pages } from '../src/notebook.js';

test('the notebook is available before starting, after saving and after the credits',()=>{
  for(const screen of [title(false),title(true),title(true,true)]){
    assert.match(screen,/data-do="notes"/);
    assert.match(screen,/创作手记/);
  }
});

test('all six notebook pages are reachable and the last page returns home',()=>{
  assert.equal(pages.length,6);
  for(const [index,page] of pages.entries()){
    const html=notebook(index);
    assert.ok(html.includes(page.title));
    assert.ok(html.includes(`data-page="${index}" aria-current="page"`));
    for(const item of pages)assert.ok(html.includes(item.label));
    const footer=html.split('<footer>')[1];
    if(index===0)assert.match(footer,/disabled/);
    else assert.ok(footer.includes(`data-page="${index-1}"`));
    if(index===pages.length-1)assert.match(footer,/data-do="close">返回首页/);
    else assert.ok(footer.includes(`data-page="${index+1}"`));
  }
  assert.equal(notebook(pages.length-1).match(/class="byline"/g).length,3);
});
