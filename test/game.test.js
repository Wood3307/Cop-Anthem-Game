import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, initial, point, readCheckpoint } from '../src/game.js';
import { chapters } from '../src/story.js';

const route = ['park', 'restaurant', 'window', 'diner', 'lady', 'theater', 'umbrella', 'church'];
const church = route.indexOf('church');

// The story only sees the outcomes of minigames, never their implementation.
function session(outcome) {
  const runs = [], music = [], saves = [];
  const game = new Game({
    update() {}, sound() {},
    music: id => music.push(id),
    save: raw => saves.push(raw),
    play(id, callbacks) {
      runs.push(id);
      callbacks[outcome]();
    },
  });
  return { game, runs, music, saves };
}

function interact(game, id) {
  Object.assign(game.player, point[id]);
  assert.equal(game.nearest?.[0], id);
  assert.equal(game.interact(), true);
  if(game.mode==='route')game.chooseRoute(0);
}

function dialogue(game) {
  const lines = [];
  while (game.mode === 'talk') {
    assert.ok(lines.length < 100, 'dialogue loop did not terminate');
    assert.ok(game.line[1].trim());
    lines.push(game.line);
    game.advance();
  }
  return lines;
}

for (const outcome of ['onSkip', 'onComplete']) {
  test(`all eight activities lead to the same verdict via ${outcome}`, () => {
    const { game, runs, music, saves } = session(outcome);
    assert.equal(game.mode, 'title');
    game.start();
    for (const [i, id] of route.entries()) {
      const chapter = game.room;
      assert.equal(chapter.id, id);
      assert.deepEqual(dialogue(game), chapter.intro ?? []);
      assert.equal(game.state.stage, 'task');
      assert.equal(game.visit(i + 1), false);
      assert.ok(!game.targets.some(([target]) => target === 'exit'));
      interact(game, 'main');
      assert.equal(game.visit(i), false);
      const bridge = outcome === 'onSkip' ? chapter.bridge : [];
      assert.deepEqual(dialogue(game), [...chapter.before, ...bridge, ...chapter.after]);
      assert.deepEqual(game.records.map(c => c.id), route.slice(1, Math.min(i + 1, church)));
      if (i < church) {
        assert.equal(game.state.stage, 'exit');
        assert.ok(!game.targets.some(([target]) => target === 'main'));
        interact(game, 'exit');
      }
    }
    assert.deepEqual(runs, route);
    assert.equal(game.mode, 'decision');
    assert.equal(game.interact(), false);
    assert.equal(game.line, chapters[church].decision);
    assert.match(game.line[1], /车夫/);
    assert.match(chapters[church].resolve, /明天/);
    const fence = [game.player.x, game.player.y];
    assert.equal(game.visit(0), false);
    for(const stage of ['crossed','written']){
      game.hope();
      assert.equal(game.state.stage,stage);
      assert.equal(game.mode,'decision');
      assert.deepEqual([game.player.x,game.player.y],fence);
    }
    game.hope();
    assert.equal(game.mode, 'talk');
    assert.deepEqual([game.player.x, game.player.y], fence);
    assert.deepEqual(game.targets, []);
    assert.equal(game.visit(0), false);
    assert.equal(game.state.stage, 'arrest');
    assert.deepEqual(dialogue(game), [...chapters[church].arrest, ...chapters.at(-1).intro]);
    assert.deepEqual(music.slice(-3), ['church', 'silent', 'court']);
    assert.equal(game.mode, 'end');
    assert.equal(game.records.length, 6);
    assert.equal(game.room.id, 'court');
    assert.equal(game.room.intro.at(-1)[2], 'sentence');
    assert.deepEqual(readCheckpoint(saves.at(-1)), game.state);
    for (const raw of saves) assert.deepEqual(readCheckpoint(raw), JSON.parse(raw));
  });
}

test('a checkpoint resumes the narrative without relaunching a finished activity', () => {
  const scenarios = [
    [0, 'entry', 'talk'], [3, 'task', 'walk'], [3, 'bridge', 'talk'], [3, 'after', 'talk'], [5, 'exit', 'walk'],
    [church, 'decision', 'decision'], [church,'crossed','decision'], [church,'written','decision'],
    [church, 'hope', 'talk'], [church, 'arrest', 'talk'],
    [church + 1, 'entry', 'talk'], [church + 1, 'end', 'end'],
  ];
  for (const [chapter, stage, mode] of scenarios) {
    const { game, runs } = session('onComplete');
    const state = { chapter, stage, heard: [0] };
    game.start(readCheckpoint(JSON.stringify(state)));
    assert.equal(game.mode, mode);
    // A legacy 'hope' checkpoint now resumes the unfinished thought at the fence.
    assert.deepEqual(game.state, stage === 'hope' ? { ...state, stage:'arrest' } : state);
    assert.equal(game.location, chapter);
    dialogue(game);
    if (stage === 'after' || stage === 'bridge') assert.equal(game.state.stage, 'exit');
    if (stage === 'arrest' || stage === 'hope' || chapter > church) assert.equal(game.mode, 'end');
    assert.deepEqual(runs, []);
  }
});

test('invalid saves do not unlock chapters or inappropriate checkpoints', () => {
  for (const raw of [null, '', 'null', '{', '{}', '[]']) assert.equal(readCheckpoint(raw), null);
  for (const [chapter, stage] of [[-1, 'task'], [0.5, 'task'], ['4', 'entry'], [99, 'entry'],
    [0, 'end'], [3, 'hope'], [2, 'mini'], [church, 'exit'], [church + 1, 'task']]) {
    assert.equal(readCheckpoint(JSON.stringify({ chapter, stage, heard: [] })), null);
  }
  const raw = JSON.stringify({ chapter: 2, stage: 'entry', heard: [-1, 0, '1', 1.5, 3] });
  assert.deepEqual(readCheckpoint(raw).heard, [0]);
});

test('a visit and repeated NPC conversations do not advance or erase the current task', () => {
  const { game, saves, runs } = session('onSkip');
  game.start(initial(3));
  dialogue(game);
  interact(game, 'back');
  assert.equal(game.room.id, 'window');
  assert.ok(!game.targets.some(([id]) => id === 'npc'), 'the passenger has left');
  assert.equal(game.visit(0), true);
  assert.equal(game.visiting, true);
  assert.equal(game.targets.some(([id]) => id === 'main'), false);
  for (let i = 0; i < 2; ++i) {
    interact(game, 'npc');
    assert.deepEqual(dialogue(game), chapters[0].npc[2]);
  }
  assert.deepEqual(readCheckpoint(saves.at(-1)), { chapter: 3, stage: 'task', heard: [0] });
  for (let i = 0; i < 3; ++i) interact(game, 'exit');
  assert.equal(game.visiting, false);
  assert.equal(game.room.id, 'diner');
  assert.equal(game.state.stage, 'task');
  assert.equal(game.records.length, 2);
  assert.deepEqual(runs, []);
});

test('cancel leaves the same interaction available and does not award a record', () => {
  const { game, runs, saves } = session('onCancel');
  game.start(initial(1));
  dialogue(game);
  const checkpoint = saves.at(-1);
  for (let i = 0; i < 2; ++i) {
    interact(game, 'main');
    assert.deepEqual(dialogue(game), chapters[1].before);
    assert.equal(game.mode, 'walk');
    assert.equal(game.nearest[0], 'main');
    assert.equal(game.records.length, 0);
    assert.equal(saves.at(-1), checkpoint);
  }
  assert.deepEqual(runs, ['restaurant', 'restaurant']);
});
