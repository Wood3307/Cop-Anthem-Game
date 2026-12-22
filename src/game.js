import { chapters, attempts } from './story.js';
import { canRepair, openShop, readSide, enterSide, useSide, sidePoints, sideTargets } from './detour.js';
import { corners, detailLines, metrics, readNight, spotIds, umbrellaClue, yaleClue } from './night.js';

export const SAVE_KEY = 'cop-anthem.story.v1';
export const point = {
  ...sidePoints,
  main: { x: 300, y: 173 }, npc: { x: 132, y: 185 },
  leftDetail: { x: 203, y: 204 }, rightDetail: { x: 379, y: 202 },
  exit: { x: 451, y: 196 }, back: { x: 27, y: 196 }
};
export const initial = (chapter = 0) => ({ chapter, stage: 'entry', heard: [] });

// Checkpoints are narrative boundaries, never raw DOM state or minigame internals.
export function readCheckpoint(raw) {
  try {
    const data = JSON.parse(raw);
    const { chapter, stage, heard } = data;
    if (!Number.isInteger(chapter) || !chapters[chapter] || !Array.isArray(heard)) return null;
    const id = chapters[chapter].id;
    const stages = id === 'court' ? ['entry', 'end'] :
      ['entry', 'task', 'bridge', 'after', ...(id === 'church' ? ['decision','crossed','written','hope','arrest'] : ['exit'])];
    if (!stages.includes(stage)) return null;
    const state={ chapter, stage, heard: [...new Set(heard.filter(i => Number.isInteger(i) && i >= 0 && i <= chapter))],
      ...readNight(data, chapter) };
    const side=readSide(state,data.side);
    if(side)state.side=side;
    return state;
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
    if (this.visiting) return '回到' + this.chapter.place + '，接着往下走';
    if (this.state.stage === 'exit') return this.room.exit;
    return this.room.goal || this.room.title;
  }
  get targets() {
    if (this.mode !== 'walk') return [];
    if(this.state.side)return sideTargets(this.state);
    const t = [];
    if (this.done) t.push(['exit', this.visiting ? '前往' + chapters[this.location + 1].place : this.room.exit]);
    else t.push(['main', this.room.action]);
    if (this.location) t.push(['back', '返回' + chapters[this.location-1].place]);
    if (this.room.npc && !(this.done && this.room.id === 'window')) t.push(['npc', this.room.npc[1]]);
    for(const [i,[,name]] of corners[this.room.id].entries()) t.push([spotIds[i], '细看'+name]);
    if(!this.visiting && openShop(this.state))t.push(['lottery','彩票店']);
    if(!this.visiting && canRepair(this.state))t.push(['cart','帮车夫']);
    return t;
  }
  get nearest() {
    const { x, y } = this.player;
    return this.targets.find(([id]) => id === 'exit' || id === 'back' ?
      Math.abs(x - point[id].x) <= 29 : Math.hypot(x-point[id].x, y-point[id].y) < (spotIds.includes(id)?25:37));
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
    this.state = { ...state, heard: [...state.heard], ...readNight(state,state.chapter) };
    this.checkpoint(state.stage);
    this.enter(state.chapter);
  }
  enter(index) {
    const from = this.location;
    this.location = index;
    this.cue = '';
    this.line = null;
    const { id, intro } = this.room;
    this.player = { x: index < from ? 403 : 68, y: 190, dir: index < from ? 'left' : 'right', step: 0 };
    if(this.state.side)return enterSide(this,this.state.side);
    this.effects.music(!this.visiting&&this.state.stage==='exit'&&['theater','umbrella'].includes(id)?'homeward':id);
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
      case 'decision': case 'crossed': case 'written': return this.decide(this.state.stage);
      case 'hope': // Old saves made after the choice, before the walk away.
      case 'arrest': return this.arrest();
      case 'end': return this.end();
      default: return this.walk();
    }
  }
  walk(stage) {
    if (stage) this.checkpoint(stage);
    // The last clue may have been picked up on another street.
    const {found=[],heard,secrets=[]}=this.state;
    if(!this.state.side && this.room.id==='umbrella' && heard.includes(this.location) && found.includes('tag') &&
       found.includes('brass') && !secrets.includes('umbrella')) {
      return this.talk(umbrellaClue,()=>{
        this.award('umbrella');
        this.walk(this.state.stage);
      });
    }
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
    if(this.state.side||target==='lottery'||target==='cart'){
      useSide(this,target);
      return true;
    }
    if(spotIds.includes(target)) {
      const spot=corners[this.room.id][spotIds.indexOf(target)];
      this.talk(detailLines(this,spot),()=>{
        const found = this.state.found ??= [];
        if(!found.includes(spot[0]))found.push(spot[0]);
        if(spot[0]==='duck'&&this.done)this.award('duck');
        this.walk(this.state.stage);
      });
      return true;
    }
    if (target === 'back') this.enter(this.location - 1);
    if (target === 'exit') {
      if (this.visiting) this.enter(this.location + 1);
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
        this.walk(this.state.stage);
      });
    }
    if (target === 'main') {
      Object.assign(this.player, { x: 277, y: 172, dir: 'right' });
      this.talk(this.room.before, () => this.launch());
    }
    return true;
  }
  award(key) {
    const secrets = this.state.secrets ??= [];
    if(!secrets.includes(key))secrets.push(key);
  }
  finishActivity(skipped,result) {
    if(this.mode!=='mini'&&this.mode!=='error')return;
    if(this.state.stage==='after')return this.after(false);
    const id=this.room.id;
    const metric=result?.[metrics[id][0]];
    const results = this.state.results ??= {};
    results[id]=skipped?'skip':Number.isSafeInteger(metric)&&metric>=0?metric:'done';
    this.after(skipped);
  }
  cancelActivity() {
    if(this.mode!=='mini')return;
    if(this.state.stage==='after')this.after(false);
    else this.walk();
  }
  launch() {
    this.mode = 'mini';
    this.effects.update();
    this.effects.play(this.room.id, {
      // The glass is already broken during the slow-motion aftermath.
      // Escape or reloading here must not turn the ticket into a clean win.
      onImpact: shots=>{
        if(this.mode!=='mini'||this.room.id!=='window')return;
        (this.state.results??={}).window=shots;
        this.checkpoint('after');
      },
      onComplete: result => this.finishActivity(false,result), onSkip: () => this.finishActivity(true),
      onCancel: () => this.cancelActivity(), onError: () => { this.mode = 'error'; this.effects.update(); }
    });
  }
  after(bridge) {
    this.checkpoint(bridge ? 'bridge' : 'after');
    const { after, id } = this.room;
    if (bridge) return this.talk(this.room.bridge, () => this.after(false));
    const yale=id==='theater'&&this.state.heard.includes(0);
    this.talk(yale?[...after,yaleClue]:after, () => {
      if(yale)this.award('yale');
      if (id === 'church') return this.decide();
      if (id === 'theater'||id==='umbrella') this.effects.music('homeward');
      this.effects.sound('confirm');
      this.walk('exit');
    });
  }
  visit(index) {
    if (this.mode !== 'walk' || this.state.side ||
        !Number.isInteger(index) || index < 0 || index > this.state.chapter) return false;
    this.enter(index);
    return true;
  }
  decide(stage='decision') {
    this.checkpoint(stage); this.mode = 'decision';
    Object.assign(this.player, { x: 277, y: 172, dir: 'up' });
    this.line = this.room.decision;
    this.cue = this.line[2]; this.effects.update();
  }
  hope() {
    if (this.mode !== 'decision') return;
    if(this.state.stage==='decision') {
      this.effects.sound('pencil');
      return this.decide('crossed');
    }
    if(this.state.stage==='crossed') {
      this.award('tomorrow');
      this.effects.sound('pencil');
      return this.decide('written');
    }
    if(this.state.stage==='written')this.arrest();
  }
  arrest() {
    if (this.room.id !== 'church' || !['written', 'hope', 'arrest'].includes(this.state.stage)) return;
    // The officer interrupts him at the fence, before he takes another step.
    Object.assign(this.player, { x: 277, y: 172, dir: 'up', step: 0 });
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
