import { stage, clamp } from './stage.js';
import { touch } from './touch.js';
import { createFoley } from './foley.js';
import { prepareBench, drawBench } from './park/bench.js';
import { sheets, rack, puzzle, fit, zoneAt } from './park/papers.js';
import { slotAt, drawPapers } from './park/desk.js';

const content=`
  <div class="warmth"><span>暖意</span><i><em></em></i><strong></strong></div>
  <div class="paper-tags" aria-hidden="true">
    ${sheets.map((p,i)=>`<span class="patch-${i}" style="left:${(p.x+p.w/2)/4.8}%;top:${(p.y-12)/2.7}%">${p.zone}</span>`).join('')}
  </div>
  <div class="paper-controls">
    ${rack.map((id,i)=>`<kbd style="left:${(21+i*83)/4.8}%">${i+1}</kbd>`).join('')}
    <section class="tools">
      <p class="instruction" aria-live="polite"></p>
      <div><button class="btn primary turn">顺时针旋转 <kbd>R</kbd></button>
        <button class="btn hint-paper">提示 <kbd>H</kbd></button></div>
      <p class="keys">1–3 选报纸　← → 选位置　空格 放下</p>
    </section>
  </div>
  <section class="deck wind" hidden>
    <div class="row">
      <div><b></b><p class="msg"></p></div>
      <button class="btn retry push">再试一次</button>
      <button class="btn primary onward">继续 <kbd>空格</kbd></button>
    </div>
  </section>`;

const css=`
.warmth,.paper-tags span {position:absolute;pointer-events:none;color:var(--paper);background:#151929f2;
  border:1px solid #d7b16d;box-shadow:0 .3cqw #140f1c8a}
.warmth {display:flex;align-items:center;gap:1.25cqw;left:40%;top:3.5%;padding:.75cqw 1.45cqw;font-size:1.44cqw}
.warmth i {width:12cqw;height:1.18cqw;background:#38364a;box-shadow:0 0 0 .16cqw #776252;overflow:hidden;position:relative}
.warmth em {display:block;background:linear-gradient(90deg,#79bedb,#faad5e 62%,#ffe28e);width:100%;height:100%}
.warmth i:after {content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 9%,#161629 9% 10%)}
.warmth strong {color:var(--gold);font:700 1.83cqw Georgia;min-width:2.75cqw;text-align:right}
.paper-tags span {padding:.38cqw 1.16cqw;transform:translate(-50%,-50%);font-size:1.53cqw;letter-spacing:.12em}
.paper-tags .active {color:#312032;background:var(--gold);font-weight:bold;border-color:#fff8d3}
.paper-tags .active:before {content:"";position:absolute;width:.96cqw;height:.96cqw;bottom:-.5cqw;
  left:calc(50% - .48cqw);transform:rotate(45deg);background:var(--gold)}
.paper-controls {position:absolute;inset:0;pointer-events:none}
.paper-controls>kbd {position:absolute;top:74%;font-size:1.18cqw;min-width:1.44em}
.paper-controls .tools {position:absolute;left:57.5%;top:73.4%;width:37.9%;text-align:center}
.paper-controls .tools>div {display:flex;gap:1.5cqw}
.paper-controls .tools button {flex:1;min-height:4.4cqw;padding:.38cqw .6cqw;font-size:1.55cqw}
.paper-controls .tools .turn {flex:1.34;font-weight:bold}
.paper-controls .tools kbd {font-size:1.25cqw}
.paper-controls .turn kbd {background:#efb767;color:#452d24;border-color:#ab7748}
.paper-controls .instruction {height:3.32cqw;font-size:1.63cqw;line-height:1.45;color:#ffebc4}
.paper-controls .keys {font-size:1.27cqw;color:#dbc9b0;margin-top:1.07cqw}
.wind .msg {margin-top:.55cqw}`;

export default function mount(host) {
  // Wait for the whole figure before exposing the puzzle on the first frame.
  const ready=prepareBench();
  return ready ? ready.then(()=>{if(!host.signal.aborted) return play(host);}) : play(host);
}

function play(host) {
  const field=stage(host,'昨夜，苏比用三份旧报纸御寒',content,css);
  const {find,canvas,on,run}=field;
  const fx=createFoley(host.sound,host.signal);
  const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const labels=sheets.map((_,i)=>find('.patch-'+i));
  const note=find('.instruction'),bar=find('.warmth em'),meter=find('.warmth strong');
  let g,ui,phase,t=0,finish=0,heat=0,replay=false;

  function reset() {
    g=puzzle(replay);
    ui={reduceMotion,angles:[...g.turns],laid:[],focus:false,hint:false,drag:null,over:-1,hover:-1};
    phase='play';heat=0;
    host.sound.cue?.('park');
    find('.hud p').hidden=false;
    find('.paper-controls').hidden=false;
    find('.wind').hidden=true;
    find('.episode').focus({preventScroll:true});
    note.textContent='旋转报纸，对准折角拖进虚线框';
  }

  function describe() {
    const id=g.selected,steps=(4-g.turns[id]%4)%4;
    if(ui.hint) {
      const placement=['塞进大衣','盖在膝上','裹住脚踝'][id];
      return steps?`顺时针转 ${steps} 次，再${placement}`:`把这份报纸${placement}`;
    }
    return steps?'转动报纸，让报头朝上':'把报纸拖到折角相同的虚线框里';
  }
  function select(id) {
    if(g.placed[id]) return;
    g.selected=id;
    ui.hint=false;
    fx('pick',id);
    note.textContent=describe();
  }
  function rotate() {
    if(phase!=='play') return;
    g.turns[g.selected]++;
    fx('turn');
    note.textContent=describe();
  }
  function hint() {
    if(phase!=='play') return;
    ui.hint=true;ui.focus=true;ui.hover=-1;
    g.cursor=g.selected;
    g.hints++;
    note.textContent=describe();
    fx('shine');
  }
  function caption(title,line,ready=false) {
    find('.wind').hidden=false;
    find('.wind b').textContent=title;
    find('.wind .msg').textContent=line;
    find('.retry').hidden=find('.onward').hidden=!ready;
  }
  function place(id) {
    if(phase!=='play' || id<0) return;
    const match=fit(g,id);
    if(match==='blocked'){ note.textContent='这里已经放过报纸了。';return; }
    if(match!=='ok') {
      g.misses++;
      ui.error=id;ui.errorAt=t;
      note.textContent=match==='angle'?'位置对了，再把报头转到上方。':'折角对不上，换个位置试试。';
      fx('miss');
      return;
    }
    ui.laid[id]=t;
    g.placed[id]=true;
    ui.hint=false;
    const next=rack.find(n=>!g.placed[n]);
    fx('lay',g.placed.filter(Boolean).length*2);
    if(next===undefined) {
      phase='warm';
      finish=t;
      fx('win');
      find('.hud p').hidden=true;
      find('.paper-controls').hidden=true;
      canvas.style.cursor='default';
      caption('昨夜的麦迪逊广场','苏比掖好报纸，闭上了眼。');
      return;
    }
    g.selected=next;
    g.cursor=g.placed.indexOf(false);
    note.textContent=describe();
  }
  function advance() {
    if(phase==='end') host.complete({misses:g.misses,hints:g.hints});
  }

  on(find('.turn'),'click',rotate);
  on(find('.hint-paper'),'click',hint);
  on(find('.retry'),'click',()=>{replay=!replay;reset();fx('pick');});
  on(find('.onward'),'click',advance);
  on(canvas,'contextmenu',e=>{e.preventDefault();rotate();});
  function clearPointer() {
    ui.drag=null;ui.over=ui.hover=-1;
    canvas.style.cursor='default';
  }
  touch(field,{
    start(pos) {
      if(phase!=='play') return false;
      const id=slotAt(pos);
      if(id>=0 && !g.placed[id]) select(id);
      else if(zoneAt(pos.x,pos.y)<0) return false;
      ui.focus=false;
      ui.drag={...pos,origin:pos,moving:false};
      ui.hover=zoneAt(pos.x,pos.y);
      canvas.style.cursor='grabbing';
      return true;
    },
    move(pos) {
      const d=ui.drag;
      if(!d) return;
      if(Math.hypot(pos.x-d.origin.x,pos.y-d.origin.y)>3) d.moving=true;
      Object.assign(d,pos);ui.hover=zoneAt(pos.x,pos.y);
    },
    end(pos) {
      if(!ui.drag) return;
      const id=zoneAt(pos.x,pos.y);
      clearPointer();
      place(id);
    },
    cancel:clearPointer,
    hover(pos) {
      if(phase!=='play') return;
      ui.over=pos?slotAt(pos):-1;
      ui.hover=pos?zoneAt(pos.x,pos.y):-1;
      if(ui.hover>=0 || ui.over>=0) ui.focus=false;
      canvas.style.cursor=ui.over>=0&&!g.placed[ui.over]?'grab':ui.hover>=0?'pointer':'default';
    }
  });

  function input(k,ok,repeat) {
    if(phase==='end' && ok){advance();return true;}
    if(phase!=='play'||repeat) return false;
    if(k==='r') rotate();
    else if(k==='h') hint();
    else if(ui.drag) return false;
    else if(['1','2','3'].includes(k)) {
      ui.focus=true;ui.hover=-1;select(rack[Number(k)-1]);
    }
    else if(['arrowleft','arrowright','a','d'].includes(k)){
      const step=k==='a'||k==='arrowleft'?-1:1;
      do g.cursor=(g.cursor+step+3)%3; while(g.placed[g.cursor]);
      ui.focus=true;ui.hover=-1;
      fx('pick',g.cursor);
    } else if(ok) {
      ui.focus=true;ui.hover=-1;place(g.cursor);
    } else return false;
    return true;
  }

  reset();
  return run((c,time,dt)=>{
    t=time;
    const elapsed=t-finish;
    if(phase==='warm' && elapsed>=1.5) {
      phase='gust';host.sound.cue?.(null);fx('gust');
      caption('昨夜的麦迪逊广场','一阵冷风掀起了报纸，直往大衣里钻。');
    }
    if(phase==='gust' && elapsed>=3.4) {
      phase='end';
      caption('昨夜的麦迪逊广场','苏比冻得一夜也没睡好。',true);
    }
    const gust=phase==='gust'?clamp((elapsed-1.5)/1.9,0,1):phase==='end'?1:0;
    const target=g.placed.filter(Boolean).length/3*Math.max(0,1-gust*2);
    heat+=(target-heat)*Math.min(1,dt*7);
    const value=Math.round(32+68*heat);
    if(meter.textContent!==String(value)){
      meter.textContent=value;
      bar.style.clipPath=`inset(0 ${100-value}% 0 0)`;
    }
    labels.forEach((label,id)=>{
      label.hidden=g.placed[id];
      label.classList.toggle('active',ui.hover===id || ui.focus && g.cursor===id || ui.hint && g.selected===id);
      ui.angles[id]+=(g.turns[id]-ui.angles[id])*(reduceMotion?1:Math.min(1,dt*19));
    });
    drawBench(c,t,{warmth:heat,gust,reduceMotion});
    drawPapers(c,g,ui,t,gust);
  },input);
}
