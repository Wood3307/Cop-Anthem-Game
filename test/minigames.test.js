import test from 'node:test';
import assert from 'node:assert/strict';
import { registry, startMinigame } from '../src/minigames/index.js';
import { playable } from '../src/story.js';

// Only the methods used by the adapter. No browser required for lifecycle tests.
class Element {
  children = [];
  style = {};
  ownerDocument = { createElement: () => new Element() };
  replaceChildren(...items) {
    for (const child of this.children) child.parent = null;
    this.children = items;
    for (const child of items) child.parent = this;
  }
  remove() { this.parent?.replaceChildren(); }
}

function setup(t, mount) {
  const original = registry.park;
  registry.park = mount;
  t.after(() => { registry.park = original; });
  const root = new Element(), events = [];
  const sound = { play() {} };
  const start = (id='park') => startMinigame(id, {
    sound, root,
    onComplete: value => events.push(['complete', value]),
    onSkip: () => events.push(['skip']),
    onCancel: () => events.push(['cancel']),
    onError: e => events.push(['error', e.message]),
  });
  return { start, root, sound, events };
}

test('registry covers the playable chapters only', () => {
  assert.deepEqual(Object.keys(registry), playable.map(chapter => chapter.id));
  for (const mount of Object.values(registry)) {
    assert.ok(mount === null || typeof mount === 'function');
  }
});

test('an empty slot skips synchronously and never displays a panel', t => {
  const { start, events, root } = setup(t, null);
  root.replaceChildren(new Element());
  const dispose = start();
  assert.deepEqual(events,[['skip']]);
  assert.equal(root.children.length,0);
  dispose();
  dispose();
  assert.equal(events.length,1);
});

test('a synchronous completion runs its returned cleanup before advancing', t => {
  const { start, events, root, sound } = setup(t, ctx => {
    assert.equal(ctx.root,root.children[0]);
    assert.equal(ctx.id,'park');
    assert.equal(ctx.sound,sound);
    ctx.signal.addEventListener('abort',ctx.cancel);
    ctx.complete({ score: 37 });
    ctx.skip();
    assert.equal(ctx.signal.aborted,true);
    return () => events.push(['cleanup']);
  });
  start()();
  assert.deepEqual(events,[['cleanup'],['complete',{ score: 37 }]]);
  assert.equal(root.children.length,0);
});

for (const action of ['skip','cancel','dispose']) {
  test(`${action} releases resources once and ignores stale events`, t => {
    let ctx, cleaned = 0;
    const { start, events, root } = setup(t, params => {
      ctx = params;
      return () => { ++cleaned; };
    });
    const dispose = start();
    if (action === 'dispose') dispose();
    else ctx[action]();
    dispose();
    ctx.complete();
    ctx.cancel();
    assert.equal(cleaned,1);
    assert.equal(ctx.signal.aborted,true);
    assert.equal(root.children.length,0);
    assert.deepEqual(events,action === 'dispose' ? [] : [[action]]);
  });
}

test('late async cleanup is isolated from a new session in the same host', async t => {
  let previous, resolve, cleaned=0;
  const { start, events, root } = setup(t, ctx => {
    previous = ctx;
    return new Promise(done => { resolve = done; });
  });
  const stopFirst = start();
  let current;
  registry.park = ctx => { current = ctx; };
  start();
  assert.equal(previous.signal.aborted,true);
  assert.notEqual(current.root,previous.root);
  const item = new Element();
  current.root.replaceChildren(item);
  resolve(() => {
    previous.root.replaceChildren();
    ++cleaned;
  });
  await Promise.resolve();
  previous.complete();
  stopFirst();
  assert.equal(cleaned,1);
  assert.equal(root.children[0].children[0],item);
  assert.deepEqual(events,[]);
  current.complete('new');
  assert.deepEqual(events,[['complete','new']]);
});

test('mount failures report once, and stale rejections stay silent', async t => {
  const { start, events, root } = setup(t, () => { throw Error('sync'); });
  start()();
  registry.park = async () => { throw Error('async'); };
  start()();
  start();
  await Promise.resolve();
  assert.deepEqual(events,[['error','sync'],['error','async']]);
  assert.equal(root.children.length,0);
});

test('unregistered or malformed games do not count as completions', async t => {
  const { start, events, root } = setup(t, () => 1);
  start('toString');
  start();
  await Promise.resolve();
  assert.deepEqual(events.map(([event]) => event),['error','error']);
  assert.equal(root.children.length,0);
});
