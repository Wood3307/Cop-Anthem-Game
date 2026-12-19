import { Game, initial, point, readCheckpoint, SAVE_KEY } from './game.js';
import { chapters } from './story.js';
import { paint } from './scene.js';
import { Sound } from './sound.js';
import { startMinigame } from './minigames/index.js';
import * as view from './view.js';

const $ = id => document.getElementById(id);
const world = $('world'), ctx = world.getContext('2d', {alpha:false});
const ui = $('ui'), panel = $('overlay'), mini = $('mini');
const held = new Set();
const sound = new Sound();
const demo = chapters.findIndex(s => s.id === new URLSearchParams(location.search).get('scene'));
let destination, popup, toastTimer, dispose, saved, lastNear;
let renderedRoom, lastCue, age = 0, t = 0, previous = 0, noStorage = false;
try {
  saved = readCheckpoint(localStorage.getItem(SAVE_KEY));
  sound.mute(localStorage.getItem('cop-anthem.muted') === '1');
} catch { noStorage = true; }

const game = new Game({
  save(raw) {
    if (demo !== -1) return; // A chapter preview never touches the regular checkpoint.
    saved = readCheckpoint(raw);
    try { localStorage.setItem(SAVE_KEY, raw); }
    catch { noStorage = true; }
  },
  sound: fx => sound.play(fx),
  music: track => sound.scene(track),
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
  if (renderedRoom !== room.id || lastCue !== cue) {
    if (mode !== 'title' && (renderedRoom !== room.id || ['memory','merchant','present'].includes(cue))) fade();
    renderedRoom = room.id; lastCue = cue; age = 0;
  }
  $('game').dataset.mode = mode;
  $('game').dataset.room = room.id;
  $('toast').hidden = true;
  mini.hidden = mode !== 'mini';
  if (mode === 'title') ui.innerHTML = view.title(saved);
  else if (mode === 'talk') view.showLine(ui,game);
  else if (mode === 'walk') {
    ui.innerHTML = view.hud(game);
    lastNear = null; updateHint();
  } else if (mode === 'decision') ui.innerHTML = view.decision();
  else if (mode === 'end') {
    ui.innerHTML = view.ending();
    // Finish the phrase after the verdict, only while the ending remains visible.
    const ending = ui.firstElementChild;
    [67,69,65,62,60].forEach((midi,i) => setTimeout(() => {
      if (ending.isConnected && !document.hidden) sound.coda(midi);
    },4300 + i * 440));
  }
  else if (mode === 'error') ui.innerHTML = view.failed();
  else ui.replaceChildren();
}
function openPanel(name) {
  stop(); popup = name;
  panel.hidden = !name;
  panel.innerHTML = name ? view.overlay(name,game,noStorage) : '';
  $('toast').hidden = true;
  $('game').focus({preventScroll:true});
}
function start(state) {
  openPanel(null);
  game.start(state);
  if (noStorage) toast('无法写入本地存档，请保持本页打开。');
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
function act(action) {
  switch(action) {
    case 'continue': if (saved) start(saved); break;
    case 'new': if (saved) openPanel('restart'); else start(); break;
    case 'restart': start(); break;
    case 'home': openPanel(null); game.title(); render(); break;
    case 'close': openPanel(null); break;
    case 'help': case 'map': case 'journal': case 'bag': case 'pause': openPanel(action); break;
    case 'next': game.advance(); break;
    case 'act': if (!game.interact()) toast('靠近标记，或直接点击标记。'); break;
    case 'retry': game.launch(); break;
    case 'skip': game.after(true); break;
    case 'hope':
      if (game.mode === 'decision') {
        sound.play('confirm'); game.hope(); toast('新任务　明天一早，去皮货行应聘车夫。');
      }
      break;
  }
}
function go(id) {
  if (!game.targets.some(([key]) => key === id)) return;
  if (game.nearest?.[0] === id) { game.interact(); return; }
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
    if (game.state.stage === 'hope' && Math.hypot(p.x-277,p.y-172) > 34) {
      p.y=Math.min(183,p.y);
      game.arrest(); return;
    }
  } else p.step=0;
  if (destination && dist <= stride+.01) {
    const id = destination.id;
    destination=null;
    p.step=0;
    if (id && game.nearest?.[0]===id) { game.interact(); return; }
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
  if (!popup && game.mode!=='mini') {
    age+=dt; t+=dt;
    if(game.mode==='walk') move(dt);
    paint(ctx,game,t,age,destination);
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
  const b=e.target.closest('[data-do],[data-go],[data-visit]');
  if (!b || (popup && !panel.contains(b))) return;
  if (b.dataset.go) go(b.dataset.go);
  else if (b.dataset.visit!==undefined) {
    openPanel(null); game.visit(Number(b.dataset.visit));
  } else act(b.dataset.do);
});

const movement=['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'];
window.addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  sound.unlock();
  const k=e.key.toLowerCase();
  if(game.mode==='mini') {
    if(k==='escape') { e.preventDefault(); dispose?.(); game.walk(); }
    return;
  }
  if(k==='tab') return;
  const confirm=[' ','enter','e'].includes(k);
  if ((k==='enter'||k===' ') && e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible') &&
      (!popup || panel.contains(e.target))) return;
  if(movement.includes(k)||confirm||k==='escape') e.preventDefault();
  if(e.repeat) return;
  if(popup) {
    if(k==='escape'||(['m','j','i'].includes(k))||confirm) openPanel(null);
    return;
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
    else if(['j','i','m'].includes(k)) act({j:'journal',i:'bag',m:'map'}[k]);
  } else if(confirm) {
    if(game.mode==='title') act(saved?'continue':'new');
    else if(game.mode==='talk') game.advance();
    else if(game.mode==='decision') act('hope');
    else if(game.mode==='error') act('skip');
    else if(game.mode==='end' && age>3) act('journal');
  }
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',stop);
document.addEventListener('visibilitychange',stop);
toggleMute(false);
if (demo!==-1) start(initial(demo)); else render();
requestAnimationFrame(frame);
