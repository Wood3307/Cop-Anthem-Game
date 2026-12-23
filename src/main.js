import { Game, initial, point, readCheckpoint, SAVE_KEY } from './game.js';
import { chapters, arcadeRooms } from './story.js';
import { mainEnding } from './routes.js';
import { choose, endings, enterSide, leaveSide, sidePlace } from './detour.js';
import { paint } from './scene.js';
import { Sound } from './sound.js';
import { activityScore, scoreFor } from './music/direction.js';
import { startMinigame } from './minigames/index.js';
import * as view from './view.js';
import { pages, notebook, drawIllustration } from './notebook.js';
import { achievements } from './night.js';
import { Reading } from './reading.js';
import { replayStart } from './replay.js';
import { drawSpring } from './art/spring.js';
import { collection, mountAlbum } from './album.js';
import { credits, drawOpening, duration, effects } from './art/opening.js';

const $ = id => document.getElementById(id);
const world = $('world'), ctx = world.getContext('2d', {alpha:false});
const ui = $('ui'), panel = $('overlay'), mini = $('mini');
const held = new Set();
const sound = new Sound();
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let reading=new Reading(still), watching=null;
let classroom=false, spring=false, reel=[], lineAt=0;
let musicRoom;
const demo = chapters.findIndex(s => s.id === new URLSearchParams(location.search).get('scene'));
let destination, popup, toastTimer, dispose, saved, lastNear;
let renderedRoom, lastCue, age = 0, t = 0, previous = 0, noStorage = false;
let closing=false, lastBadges=[], inkReady=0;
let film=null, albumKey=null;
const unlockKey='cop-anthem.arcade';
const endingKey='cop-anthem.endings.v1', seen=new Set();
// Viewing every ending is independent of the endings actually earned.
const albumKeyName='cop-anthem.album-open', allEndings=new Set(Object.keys(endings));
let allOpen=false;
const visibleEndings=()=>allOpen?allEndings:seen;
const springKey='cop-anthem.last-ending', seizedKey='cop-anthem.seized';
let lastEnding, seizedSave, previewEnding;
let unlocked=false, replay=null;
try {
  saved = readCheckpoint(localStorage.getItem(SAVE_KEY));
  unlocked = saved?.stage==='end' || localStorage.getItem(unlockKey)==='1';
  sound.mute(localStorage.getItem('cop-anthem.muted') === '1');
  if (demo===-1 && saved?.stage==='end') localStorage.setItem(unlockKey,'1');
} catch { noStorage = true; }
try {
  const ids=JSON.parse(localStorage.getItem(endingKey)||'[]');
  if(Array.isArray(ids))for(const id of Object.keys(endings))if(ids.includes(id))seen.add(id);
} catch { /* Invalid album data never invalidates the story. */ }
if(saved?.stage==='end')seen.add(mainEnding(saved));
if(unlocked&&!seen.has('grace')&&!seen.has('dawn'))seen.add('original');
if(saved?.side&&Object.hasOwn(endings,saved.side))seen.add(saved.side);
try {
  lastEnding=localStorage.getItem(springKey);
  seizedSave=localStorage.getItem(seizedKey);
  allOpen=localStorage.getItem(albumKeyName)==='1';
} catch { /* use the active session */ }
if(saved?.stage==='end')lastEnding=mainEnding(saved);
else if(!lastEnding)lastEnding=['dawn','grace','original'].find(id=>seen.has(id));
const sunny=()=> (previewEnding||lastEnding)==='grace';
function remember(id) {
  if(watching||classroom||demo!==-1)return;
  seen.add(id);
  if(game.mode==='end')lastEnding=id;
  if(id==='seized')seizedSave=JSON.stringify(game.state);
  try {
    localStorage.setItem(endingKey,JSON.stringify([...seen]));
    if(id===lastEnding)localStorage.setItem(springKey,id);
    if(id==='seized')localStorage.setItem(seizedKey,seizedSave);
  }catch {noStorage=true;}
}

let game = new Game({
  save(raw) {
    if (demo !== -1 || classroom) return;
    saved = readCheckpoint(raw);
    if(saved.stage==='end') unlocked=true;
    try {
      localStorage.setItem(SAVE_KEY, raw);
      if(saved.stage==='end') localStorage.setItem(unlockKey,'1');
    }
    catch { noStorage = true; }
  },
  sound: fx => sound.play(fx),
  music: track => { musicRoom = track; },
  play(id, callbacks) {
    dispose = startMinigame(id, {
      root: mini, sound, ...callbacks,
      onError(e) { console.error('小游戏加载失败',id,e); callbacks.onError(e); }
    });
  },
  update: render
});

function stop() {
  held.clear(); destination = null; game.player.step = 0;
}
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2050);
}
function updateHint() {
  const near = game.nearest?.[0] || '';
  if (near !== lastNear) {
    lastNear = near;
    $('hint').innerHTML = view.hint(game);
  }
}
function fade() {
  world.classList.remove('fade');
  void world.offsetWidth;
  world.classList.add('fade');
}
function render() {
  stop();
  const { mode, cue, room } = game;
  const level = ['talk','decision','choice','route'].includes(mode) ? .76 : 1;
  // The original ending holds its silence through the receipt before the coda.
  const music = mode==='end' && mainEnding(game.state)==='original' ? null : scoreFor(game,spring||unlocked);
  sound.scene(mode==='epilogue' ? game.state.side : musicRoom, music, level);
  const place=mode==='title'?room.place:sidePlace(game);
  if (renderedRoom !== place || lastCue !== cue) {
    if (mode !== 'title' && (renderedRoom !== place || ['memory','merchant','present','dawn'].includes(cue))) fade();
    renderedRoom = place; lastCue = cue; age = 0;
  }
  $('game').dataset.mode = mode;
  $('game').dataset.room = room.id;
  $('toast').hidden = true;
  mini.hidden = mode !== 'mini';
  if(mode!=='talk')reading.auto=false;
  if (mode === 'title') {
    age=0;
    ui.innerHTML = view.title(saved,unlocked,spring||unlocked,visibleEndings().size);
  }
  else if(mode==='choice')ui.innerHTML=view.crossroads(game);
  else if(mode==='route')ui.innerHTML=view.routeChoice(game);
  else if(mode==='epilogue'){
    remember(game.state.side);
    ui.innerHTML=watching?view.replayEnd(watching.id):view.epilogue(game);
  }
  else if (mode === 'talk') {
    lineAt=t;
    view.showLine(ui,game);
    if(watching){
      ui.querySelector('[data-do=pause]').remove();
      ui.insertAdjacentHTML('beforeend','<button class="demo-tag" data-do="stopWatch">返回图鉴 · Esc</button>');
    }
    reading.begin(ui,game,t);
    if(room.id==='church' && game.lines===room.before && !game.index)sound.play('chime');
  }
  else if (mode === 'decision') {
    ui.innerHTML=view.plan(game);
    if(game.state.stage!=='written')bindDraft(ui.querySelector('.draft'));
    inkReady=t+({decision:.24,crossed:.55,written:1.15})[game.state.stage];
  }
  else if (mode === 'walk') {
    ui.innerHTML = view.hud(game);
    lastNear = null; updateHint();
    const earned=achievements(game.state).map(([name])=>name);
    const added=earned.filter(name=>!lastBadges.includes(name));
    if(added.length)toast('解锁成就　'+added.join('、'));
    lastBadges=earned;
  } else if (mode === 'end') {
    const ending=mainEnding(game.state);
    remember(ending);
    if(ending!=='original'){
      ui.innerHTML=watching?view.replayEnd(watching.id):view.churchEnding(ending,unlocked);
      return;
    }
    age=0;
    closing=true;
    $('utilities').hidden=true;
    ui.innerHTML=view.receipt();
  }
  else if (mode === 'error') ui.innerHTML = view.failed();
  else ui.replaceChildren();
  if(!watching && classroom && ['talk','walk','decision'].includes(mode))
    ui.insertAdjacentHTML('beforeend','<button class="demo-tag" data-do="classroom">演示 · P</button>');
}
// Keep the live session (including its branch and buttons) intact behind a film.
function watch(id) {
  if(watching||(!visibleEndings().has(id)&&!(game.mode==='epilogue'&&game.state.side===id)))return;
  const source=game.mode==='epilogue'&&game.state.side===id?JSON.stringify(game.state):seizedSave;
  openPanel(null);
  watching={id,game,reading,age,musicRoom,audio:[sound.id,sound.track,sound.level],nodes:[...ui.childNodes]};
  reading=new Reading(still);
  reading.speed=watching.reading.speed;
  reading.auto=true;
  game=new Game({...game.effects,save(){}});
  lastCue=null;
  game.start(replayStart(id,source));
}
function stopWatching() {
  if(!watching)return;
  const {id}=watching;
  closing=false;
  $('utilities').hidden=false;
  ({game,reading,age,musicRoom}=watching);
  sound.scene(...watching.audio);
  ui.replaceChildren(...watching.nodes);
  watching=null;
  $('game').dataset.mode=game.mode;
  $('game').dataset.room=game.room.id;
  renderedRoom=game.mode==='title'?game.room.place:sidePlace(game);
  lastCue=game.cue;
  if(game.mode==='title' && (spring||unlocked))drawSpring(ctx,age,still,sunny());
  else paint(ctx,game,t,age,null,still);
  showAlbum(id);
}
function showAlbum(preferred) {
  const visible=visibleEndings();
  openPanel('collection',collection(visible,allOpen));
  albumKey=mountAlbum(panel,visible,preferred,allOpen,setAllOpen);
}
function setAllOpen(enabled,preferred){
  allOpen=enabled;
  try {
    if(enabled)localStorage.setItem(albumKeyName,'1');
    else localStorage.removeItem(albumKeyName);
  }catch { /* Keep the switch usable for this session without storage. */ }
  if(game.mode==='title')ui.innerHTML=view.title(saved,unlocked,spring||unlocked,visibleEndings().size);
  showAlbum(preferred);
}
let notesPage=0;
function showNotes(index) {
  if(!pages[index])return;
  notesPage=index;
  openPanel('notes',notebook(index));
  drawIllustration(panel.querySelector('canvas'),index);
  sound.play('pencil');
}
function openPanel(name,content) {
  const leavingNotes=popup==='notes'&&!name;
  stop(); popup = name;
  albumKey=null;
  $('utilities').inert=name==='collection';
  panel.hidden = !name;
  ui.inert=!!name;
  panel.innerHTML = name ? content ?? view.overlay(name,game,noStorage,classroom||demo!==-1) : '';
  if(name==='history'){
    const log=panel.querySelector('.entries');
    log.scrollTop=log.scrollHeight;
  }
  $('toast').hidden = true;
  const focus=name==='notes'?panel.querySelector('.notes-copy'):
    leavingNotes?ui.querySelector('[data-do=notes]'):$('game');
  focus.focus({preventScroll:true});
}
// A replay owns the minigame mount only. The story and its checkpoint stay put.
function leaveReplay(result,error=false) {
  mini.hidden=true;
  sound.scene(musicRoom,game.mode==='title' ? scoreFor(game,spring||unlocked) : 'spring');
  if(result || error) openPanel('score',view.replayResult(replay,result,error));
  else openPanel('arcade');
}
function playAgain(room) {
  if (!unlocked || !room || !['title','end'].includes(game.mode)) return;
  openPanel(null);
  replay=room;
  ui.inert=true;
  mini.hidden=false;
  sound.scene(room.id,activityScore(room.id,room.variant));
  dispose=startMinigame(room.id,{
    root:mini,sound,variant:room.variant,onComplete:result=>leaveReplay(result??{}),
    onSkip:()=>leaveReplay(),onCancel:()=>leaveReplay(),
    onError:e=>{console.error('小游戏加载失败',room.id,e);leaveReplay(null,true);}
  });
}
function interact() {
  if(game.room.id==='church' && game.nearest?.[0]==='main') {
    openPanel('finale');
    panel.querySelector('[data-do="listen"]').focus({preventScroll:true});
    return true;
  }
  return game.interact();
}
function start(state,preview=false) {
  openPanel(null);
  previewEnding=null;
  classroom=preview;
  spring=false;
  reel=[];
  reading.reset();
  lastCue=null;
  lastBadges=achievements(state||{}).map(([name])=>name);
  game.start(state);
  if (noStorage&&!preview) toast('浏览器无法保存进度，关闭页面后需要重新开始。');
}

function home(showSpring=false) {
  if(showSpring && game.mode==='end' && (classroom||demo!==-1))
    previewEnding=mainEnding(game.state);
  spring=showSpring;
  classroom=false;
  reel=[];
  reading.reset();
  openPanel(null);
  game.title();
  render();
}
// Each clip uses the same scripted lines, staging and sound as the story.
function advance() {
  if(reel.length && game.index+1>=reel[0][1]) {
    reel.shift();
    lastCue=null;
    const chapter=reel[0]?.[0]??7;
    game.start({...initial(chapter),stage:!reel.length?'decision':chapter>=5?'bridge':'after'});
  } else game.advance();
}
// The pencil follows a horizontal stroke. A tap, Space or Enter works as well.
function bindDraft(button) {
  let pointer=null, startX=0, width=0, distance=0;
  button.onpointerdown=e=>{
    if(e.button!==0||pointer!==null||t<inkReady)return;
    pointer=e.pointerId;startX=e.clientX;width=button.getBoundingClientRect().width;
    button.setPointerCapture(pointer);
  };
  button.onpointermove=e=>{
    if(e.pointerId!==pointer)return;
    distance=(e.clientX-startX)/width;
    button.classList.toggle('tracing',distance>0);
    button.style.setProperty('--unwritten',100-clamp(distance*125,0,100)+'%');
  };
  button.onlostpointercapture=e=>{
    if(e.pointerId!==pointer)return;
    pointer=null;
    button.classList.remove('tracing');
    button.style.removeProperty('--unwritten');
    distance=0;
  };
  button.onpointerup=e=>{
    if(e.pointerId!==pointer)return;
    if((e.clientX-startX)/width>.48)act('hope');
    else if(Math.abs(e.clientX-startX)>8)inkReady=t+.12;
  };
}
function toggleMute(change) {
  if (change) {
    sound.mute(!sound.muted);
    try { localStorage.setItem('cop-anthem.muted', sound.muted ? '1':'0'); } catch { /* session only */ }
  }
  $('mute').innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/>'+
    (sound.muted ? '<path d="M16 9l6 6m0-6l-6 6"/>' : '<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>')+'</svg>';
  const label = sound.muted?'打开声音':'关闭声音';
  $('mute').title = label;
  $('mute').setAttribute('aria-label',label);
}
// Do not enter the story or touch its checkpoint until a new game's OP ends.
function beginOpening(preview) {
  openPanel(null);
  $('toast').hidden=true;
  $('game').dataset.mode='opening';
  ui.innerHTML=view.opening(preview);
  film={preview,time:0,beat:-1,line:ui.querySelector('p'),card:ui.querySelector('.op-card')};
  sound.scene('opening');
  playOpening(0);
}
function finishOpening() {
  const {preview}=film;
  film=null;
  if(preview)home(spring);
  else start();
}
function playOpening(dt) {
  const from=film.time, now=film.time+=dt;
  if(now>=duration)return finishOpening();
  const beat=Math.floor(now*2);
  if(beat!==film.beat) {
    sound.openingBeat(beat);
    film.beat=beat;
  }
  for(const [at,name] of effects)if(from<at && now>=at)sound.play(name);
  drawOpening(ctx,now,still);
  const [type,text,opacity]=credits(now);
  const {line,card}=film;
  card.hidden=type!=='title';
  line.hidden=!card.hidden;
  if(card.hidden) {
    if(line.textContent!==text)line.textContent=text;
    line.className=type;
    line.style.opacity=opacity;
  } else card.style.opacity=opacity;
}

function act(action) {
  if(watching && (action==='stopWatch'||action==='pause'))return stopWatching();
  if(watching && action==='rewatch'){
    const {id}=watching;
    stopWatching();watch(id);return;
  }
  if(closing)return;
  if(film) {
    if(action==='skipOpening')finishOpening();
    return;
  }
  switch(action) {
    case 'route0':case 'route1':case 'route2':game.chooseRoute(Number(action.at(-1)));break;
    case 'rethink':if(game.mode==='route')game.walk();break;
    case 'choose0':case 'choose1':case 'choose2':choose(game,Number(action.at(-1)));break;
    case 'notes':showNotes(0);break;
    case 'collection':showAlbum(game.mode==='end'?mainEnding(game.state):game.state?.side);break;
    case 'retell':
      if(game.mode==='epilogue')watch(game.state.side);
      break;
    case 'street':if(game.state.side==='shop')leaveSide(game);break;
    case 'fork':
      if(game.mode==='epilogue'){
        if(game.state.side==='trade')leaveSide(game);
        else enterSide(game,'shop');
      }
      break;
    case 'classroom': openPanel('classroom');break;
    case 'sideDemo':
      start({...initial(2),stage:'task',found:['fountain','mat']},true);
      enterSide(game,'shop',true);
      break;
    case 'final': start({...initial(7),stage:'decision'},true);break;
    case 'graceDemo':case 'dawnDemo':
      start({...initial(7),stage:'decision',results:replayStart(action==='graceDemo'?'grace':'dawn').results},true);
      break;
    case 'reel':
      start({...initial(0),stage:'after'},true);
      reel=[[0,4],[1,3],[5,4],[6,9],[7,7]];
      reading.toggle(t);
      break;
    case 'preview': home(true);break;
    case 'spring': if(spring||unlocked){sound.play('pencil');openPanel('spring',view.springNote(previewEnding||lastEnding));}break;
    case 'history': openPanel('history',view.history(reading.log));break;
    case 'auto': reading.toggle(t);break;
    case 'speed': reading.faster(t);break;
    case 'arcade': if(unlocked) openPanel('arcade'); break;
    case 'again': playAgain(replay); break;
    case 'listen': if(popup==='finale'){openPanel(null);game.interact();} break;
    case 'continue': if (saved) start(saved); break;
    case 'opening': beginOpening(true); break;
    case 'new': if (saved) openPanel('restart'); else beginOpening(false); break;
    case 'restart': beginOpening(false); break;
    case 'home': home(game.mode==='end'); break;
    case 'close': openPanel(null); break;
    case 'details': case 'awards': case 'review':
    case 'help': case 'map': case 'journal': case 'bag': case 'pause': openPanel(action); break;
    case 'next':
      if(reading.skip(t))return;
      if(game.cue==='sentence'&&age<1.65 || game.cue==='arrest'&&age<.55 ||
         game.state.stage==='arrest' && game.index===0 && t-lineAt<1.1)return;
      advance();break;
    case 'act': if (!interact()) toast('走到标记旁再按一次，或直接点击标记。'); break;
    case 'retry': game.launch(game.variant); break;
    case 'skip': game.finishActivity(true); break;
    case 'hope': if(t>=inkReady)game.hope(); break;
  }
}
function go(id) {
  if (!game.targets.some(([key]) => key === id)) return;
  if (game.nearest?.[0] === id) { interact(); return; }
  const target = point[id];
  destination = { id, x:target.x + (id==='npc'||id==='main' ? (game.player.x<target.x?-20:20) : 0), y:target.y };
}

const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
const any = (...keys) => keys.some(k => held.has(k));
function move(dt) {
  const p = game.player;
  let dx = Number(any('d','arrowright'))-Number(any('a','arrowleft'));
  let dy = Number(any('s','arrowdown'))-Number(any('w','arrowup'));
  if (destination) { dx = destination.x-p.x; dy = destination.y-p.y; }
  const dist = Math.hypot(dx,dy);
  const speed = held.has('shift') ? 160 : 92;
  const stride = destination ? Math.min(dist,speed*dt) : speed*dt;
  if (dist > 0) {
    p.dir = Math.abs(dx)>Math.abs(dy) ? (dx>0?'right':'left') : dy>0?'down':'up';
    p.x=clamp(p.x+dx/dist*stride,13,467);
    p.y=clamp(p.y+dy/dist*stride,164,233);
    p.step = 1+Math.floor(t*(speed/11))%2;
    sound.play('step');
  } else p.step=0;
  if (destination && dist <= stride+.01) {
    const id = destination.id;
    destination=null;
    p.step=0;
    if (id && game.nearest?.[0]===id) { interact(); return; }
  }
  if ((p.x>=465 && dx>0 && game.nearest?.[0]==='exit') ||
      (p.x<=15 && dx<0 && game.nearest?.[0]==='back')) {
    game.interact(); return;
  }
  updateHint();
}
function frame(ms) {
  const dt=previous?Math.min(.05,(ms-previous)/1000):0;
  previous=ms;
  if(film) {
    if(!document.hidden)playOpening(dt);
  } else if (!popup && mini.hidden && !document.hidden) {
    age+=dt; t+=dt;
    if(game.mode==='walk') move(dt);
    if(game.mode==='talk') {
      const elapsed=t-lineAt;
      const crossed=at=>elapsed>=at && elapsed-dt<at;
      if(game.cue==='sentence'&&crossed(.95))sound.play('gavel');
      if(game.state.stage==='arrest' && !game.index){
        if(crossed(.24))sound.play('boot');
        if(crossed(.81))sound.play('bootNear');
      }
      if(reading.update(t))advance();
    }
    if(game.mode==='title' && (spring||unlocked))drawSpring(ctx,age,still,sunny());
    else paint(ctx,game,t,age,destination,still,t-lineAt);
    if(closing) {
      // Keep the court, wish, and silent punchline separate even with animations disabled.
      if(age>=7.4) {
        closing=false;
        $('utilities').hidden=false;
        ui.innerHTML=watching?view.replayEnd(watching.id):view.ending(unlocked);
        sound.cue(scoreFor(game));
      } else {
        const curtain=ui.firstElementChild;
        curtain.style.opacity=clamp(age/.75,0,1);
        curtain.querySelector('.wish').style.opacity=clamp((age-1.05)/.95,0,1);
        curtain.querySelector('.fulfilled').style.opacity=clamp((age-3.15)/1.05,0,1);
        curtain.style.color='rgba(255,234,197,'+clamp((7.2-age)/1.15,0,1)+')';
      }
    }
  }
  requestAnimationFrame(frame);
}

world.addEventListener('pointerdown',e=>{
  if(game.mode!=='walk'||popup||e.button!==0) return;
  const b=world.getBoundingClientRect();
  const x=(e.clientX-b.left)/b.width*480, y=(e.clientY-b.top)/b.height*270;
  const target=game.targets.find(([id])=>{
    const pt=point[id];
    return Math.abs(pt.x-x)<20 && Math.abs(pt.y-y-12)<34;
  });
  if(target) go(target[0]);
  else destination={x:clamp(x,14,466),y:clamp(y,164,233)};
});
document.addEventListener('pointerdown',()=>sound.unlock(),{capture:true});
// A tap on mute/fullscreen must not divert the next Space from the game.
// Keyboard users can still Tab to either utility and activate it repeatedly.
for (const button of [$('mute'), $('screen')]) {
  button.addEventListener('mousedown', e=>{ if(e.button===0)e.preventDefault(); });
}
$('mute').onclick=()=>toggleMute(true);
$('screen').onclick=async()=>{
  try { if(document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch {toast('当前浏览器无法全屏，可使用浏览器的全屏功能。');}
};
$('game').addEventListener('click',e=>{
  if (mini.contains(e.target)) return;
  const b=e.target.closest('[data-do],[data-go],[data-visit],[data-play],[data-scene],[data-watch],.notebook [data-page]');
  if (!b || (popup && !panel.contains(b))) return;
  if(b.dataset.page!==undefined)showNotes(Number(b.dataset.page));
  else if(b.dataset.watch)watch(b.dataset.watch);
  else if(b.dataset.scene!==undefined)start(initial(Number(b.dataset.scene)),true);
  else if (b.dataset.play) playAgain(arcadeRooms.find(room=>(room.variant||room.id)===b.dataset.play));
  else if (b.dataset.go) go(b.dataset.go);
  else if (b.dataset.visit!==undefined) {
    openPanel(null); game.visit(Number(b.dataset.visit));
  } else act(b.dataset.do);
});

const movement=['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'];
window.addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  sound.unlock();
  const k=e.key.toLowerCase();
  if(watching&&!popup&&k==='escape'){e.preventDefault();stopWatching();return;}
  if(closing){e.preventDefault();return;}
  if(!mini.hidden) {
    if(k==='escape') {
      e.preventDefault();
      if(e.repeat)return;
      dispose?.();
      if(game.mode==='mini') game.cancelActivity();
      else leaveReplay();
    }
    return;
  }
  if(k==='tab') return;
  const confirm=[' ','enter','e'].includes(k);
  if ((k==='enter'||k===' ') && e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible') &&
      (!popup || panel.contains(e.target))) return;
  if(movement.includes(k)||confirm||k==='escape') e.preventDefault();
  if(e.repeat) return;
  if(film) {
    if(k==='escape'||confirm)finishOpening();
    return;
  }
  if(popup) {
    if(albumKey?.(k))return;
    if(popup==='notes'){
      if(k==='escape')openPanel(null);
      else if(k==='arrowleft')showNotes(notesPage-1);
      else if(k==='arrowright'||confirm)showNotes(notesPage+1);
      else if(k==='arrowdown'||k==='arrowup'){
        const copy=panel.querySelector('.notes-copy');
        copy.scrollTop+=copy.clientHeight*(k==='arrowdown' ? .6 : -.6);
      }
      return;
    }
    if(popup==='classroom'&&/^[1-9]$/.test(k)){start(initial(Number(k)-1),true);return;}
    if((popup==='classroom'&&k==='p')||(popup==='history'&&k==='l')){openPanel(null);return;}
    if(popup==='arcade' && /^[1-9]$/.test(k)) {playAgain(arcadeRooms[Number(k)-1]);return;}
    if(popup==='score') {if(k==='escape')act('arcade');else if(confirm)act('again');return;}
    if(popup==='finale' && confirm) {act('listen');return;}
    if(k==='escape'||(['m','j','i'].includes(k))||confirm) openPanel(null);
    return;
  }
  if(watching && game.mode!=='talk'){if(confirm)stopWatching();return;}
  if(k==='p'&&!watching){act('classroom');return;}
  if(game.mode==='route'){
    if(/^[1-3]$/.test(k))game.chooseRoute(Number(k)-1);
    if(k==='escape')game.walk();
    return;
  }
  if(game.mode==='epilogue'){
    if(k==='escape')act('home');
    return;
  }
  if(game.mode==='choice'){
    if(/^[1-3]$/.test(k))choose(game,Number(k)-1);
    if(k==='escape')openPanel('pause');
    return;
  }
  if(game.mode==='talk'&&['a','v','l'].includes(k)){
    act({a:'auto',v:'speed',l:'history'}[k]);return;
  }
  if(k==='escape') {
    if(game.mode==='talk'||game.mode==='walk'||game.mode==='decision') openPanel('pause');
    else if(game.mode==='end') act('home');
    return;
  }
  if(game.mode==='walk') {
    if(movement.includes(k)) {
      if(k!=='shift') destination=null;
      held.add(k);
    } else if(confirm) act('act');
    else if(!game.state.side&&['j','i','m'].includes(k)) act({j:'journal',i:'bag',m:'map'}[k]);
  } else if(confirm) {
    if(game.mode==='title') act(saved?'continue':'new');
    else if(game.mode==='talk') act('next');
    else if(game.mode==='decision') act('hope');
    else if(game.mode==='error') act('skip');
    else if(game.mode==='end') act('review');
  }
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',stop);
document.addEventListener('visibilitychange',stop);
toggleMute(false);
if (demo!==-1) start(initial(demo)); else render();
requestAnimationFrame(frame);
