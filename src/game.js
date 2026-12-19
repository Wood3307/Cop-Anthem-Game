import { chapters, attempts } from './story.js';

export const SAVE_KEY = 'cop-anthem.story.v1';
export const point = {
  main: { x: 300, y: 173 }, npc: { x: 132, y: 185 },
  exit: { x: 451, y: 196 }, back: { x: 27, y: 196 }
};
export const initial = (chapter = 0) => ({ chapter, stage: 'entry', heard: [] });

// Checkpoints are narrative boundaries, never raw DOM state or minigame internals.
export function readCheckpoint(raw) {
  try {
    const { chapter, stage, heard } = JSON.parse(raw);
    if (!Number.isInteger(chapter) || !chapters[chapter] || !Array.isArray(heard)) return null;
    const id = chapters[chapter].id;
    const stages = id === 'court' ? ['entry', 'end'] :
      ['entry', 'task', 'bridge', 'after', ...(id === 'church' ? ['decision','hope','arrest'] : ['exit'])];
    if (!stages.includes(stage)) return null;
    return { chapter, stage, heard: heard.filter(i => Number.isInteger(i) && i >= 0 && i <= chapter) };
  } catch { return null; }
}

export class Game {
  constructor({ save, music, sound, update, play }) {
    this.effects = { save, music, sound, update, play };
    this.state = initial();
    this.title();
  }
  get room() { return chapters[this.location]; }
  get chapter() { return chapters[this.state.chapter]; }
  get visiting() { return this.location !== this.state.chapter; }
  get done() { return this.visiting || ['exit','decision','hope','arrest','end'].includes(this.state.stage); }
  get records() {
    const n = this.state.chapter + Number(this.state.stage === 'exit');
    return attempts.filter(a => chapters.indexOf(a) < n);
  }
  get goal() {
    if (this.visiting) return '回到' + this.chapter.place + '继续主线';
    if (this.state.stage === 'exit') return this.room.exit;
    if (this.state.stage === 'hope') return '往前走，明早去皮货行';
    return this.room.goal || this.room.title;
  }
  get targets() {
    if (this.mode !== 'walk') return [];
    const t = [];
    if (this.state.stage === 'hope') return [['exit', '离开教堂']];
    if (this.done) t.push(['exit', this.visiting ? '前往' + chapters[this.location + 1].place : this.room.exit]);
    else t.push(['main', this.room.action]);
    if (this.location) t.push(['back', '返回' + chapters[this.location-1].place]);
    if (this.room.npc && !(this.done && this.room.id === 'window')) t.push(['npc', this.room.npc[1]]);
    return t;
  }
  get nearest() {
    const { x, y } = this.player;
    return this.targets.find(([id]) => id === 'exit' || id === 'back' ?
      Math.abs(x - point[id].x) <= 29 : Math.hypot(x-point[id].x, y-point[id].y) < 37);
  }
  title() {
    this.location = 0;
    this.player = { x: 300, y: 159, dir: 'right', step: 0 };
    this.mode = 'title';
    this.cue = ''; this.line = null;
    this.effects.music('menu');
  }
  checkpoint(stage) {
    this.state.stage = stage;
    this.effects.save(JSON.stringify(this.state));
  }
  start(state = initial()) {
    this.state = { ...state, heard: [...state.heard] };
    this.checkpoint(state.stage);
    this.enter(state.chapter);
  }
  enter(index) {
    const from = this.location;
    this.location = index;
    this.cue = '';
    this.line = null;
    const { id, intro, arrest } = this.room;
    this.player = { x: index < from ? 403 : 68, y: 190, dir: index < from ? 'left' : 'right', step: 0 };
    this.effects.music(id);
    if (this.visiting) return this.walk();
    switch (this.state.stage) {
      case 'entry':
        if (id === 'court') {
          return this.talk(intro, () => this.end());
        }
        if (id === 'park') Object.assign(this.player, { x: 253, y: 176 });
        return this.talk(intro || [], () => this.walk('task'));
      case 'bridge':
      case 'after':
        Object.assign(this.player, { x: 277, y: 174 });
        return this.after(this.state.stage === 'bridge');
      case 'decision': return this.decide();
      case 'hope': return this.hope();
      case 'arrest':
        this.player.x = 325; this.player.y = 172;
        return this.talk(arrest, () => this.court());
      case 'end': return this.end();
      default: return this.walk();
    }
  }
  walk(stage) {
    if (stage) this.checkpoint(stage);
    this.mode = 'walk';
    this.line = null;
    this.cue = '';
    this.effects.update();
  }
  talk(lines, then) {
    this.lines = lines;
    this.onFinish = then;
    this.index = -1; this.mode = 'talk'; this.player.step = 0;
    this.advance();
  }
  advance() {
    if (this.mode !== 'talk') return;
    if (++this.index === this.lines.length) {
      const done = this.onFinish;
      this.onFinish = null;
      this.line = null;
      done();
      return;
    }
    this.line = this.lines[this.index];
    const cue = this.line[2];
    if (cue) {
      this.cue = cue;
      if (cue === 'arrest') this.effects.music('silent');
      if (['glass','wind','fall','note','door','coin','bell','discard'].includes(cue))
        this.effects.sound(cue === 'discard' ? 'fall' : cue === 'wind' ? 'step' : cue);
    }
    this.effects.update();
  }
  interact() {
    const target = this.nearest?.[0];
    if (!target) return false;
    this.player.step = 0;
    if (target === 'back') this.enter(this.location - 1);
    if (target === 'exit') {
      if (this.visiting) this.enter(this.location + 1);
      else if (this.state.stage === 'hope') this.arrest();
      else {
        this.state.chapter++;
        this.checkpoint('entry');
        this.enter(this.state.chapter);
      }
    }
    if (target === 'npc') {
      this.player.dir = this.player.x < point.npc.x ? 'right' : 'left';
      this.talk(this.room.npc[2], () => {
        if (!this.state.heard.includes(this.location)) this.state.heard.push(this.location);
        this.checkpoint(this.state.stage);
        this.walk();
      });
    }
    if (target === 'main') {
      Object.assign(this.player, { x: 277, y: 172, dir: 'right' });
      this.talk(this.room.before, () => this.launch());
    }
    return true;
  }
  launch() {
    this.mode = 'mini';
    this.effects.update();
    this.effects.play(this.room.id, {
      onComplete: () => this.after(false), onSkip: () => this.after(true),
      onCancel: () => this.walk(), onError: () => { this.mode = 'error'; this.effects.update(); }
    });
  }
  after(bridge) {
    this.checkpoint(bridge ? 'bridge' : 'after');
    const { after, id } = this.room;
    if (bridge) return this.talk(this.room.bridge, () => this.after(false));
    this.talk(after, () => {
      if (id === 'church') return this.decide();
      this.effects.sound('confirm');
      this.walk('exit');
    });
  }
  visit(index) {
    if (this.mode !== 'walk' || this.state.stage === 'hope' ||
        !Number.isInteger(index) || index < 0 || index > this.state.chapter) return false;
    this.enter(index);
    return true;
  }
  decide() {
    this.checkpoint('decision'); this.mode = 'decision';
    this.cue = ''; this.effects.update();
  }
  hope() {
    if (this.room.id !== 'church' || this.state.stage !== 'decision' && this.state.stage !== 'hope') return;
    Object.assign(this.player, { x: 277, y: 172, dir: 'right' });
    this.walk('hope');
  }
  arrest() {
    if (this.state.stage !== 'hope' || this.mode !== 'walk') return;
    this.player.step = 0;
    this.checkpoint('arrest');
    this.talk(this.room.arrest, () => this.court());
  }
  court() {
    this.state.chapter++;
    this.checkpoint('entry'); this.enter(this.state.chapter);
  }
  end() {
    this.checkpoint('end'); this.mode = 'end'; this.cue = '';
    this.effects.update();
  }
}
