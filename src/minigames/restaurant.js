import { stage, clamp } from './stage.js';
import { touch } from './touch.js';
import { createFoley } from './foley.js';
import { prepareMirror, drawMirror, drawReveal } from './restaurant/mirror.js';
import { amount, fresh, hit, nextButton, score, stroke, target, tasks } from './restaurant/dressing.js';
import { content, css, feedback } from './restaurant/callboard.js';

export default function mount(host) {
  const ready=prepareMirror();
  return ready ? ready.then(()=>{if(!host.signal.aborted) return play(host);}) : play(host);
}

function play(host) {
  const field=stage({...host,skip:()=>{
    if(view.phase==='door') finish();
    else host.skip();
  }},'对着玻璃整理仪表，每项 20 分',content,css);
  const {canvas,find,on,run}=field;
  const fx=createFoley(host.sound,host.signal);
  const clock=find('.clockface'),number=find('.clockface strong'),hand=find('.clockface .hand');
  const heading=find('.mirror-deck b'),detail=find('.mirror-deck .msg');
  const action=find('.action'),practice=find('.practice');
  const duties=tasks.map((_,i)=>find('.duty-'+i));
  const pose=fresh();
  const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const view={state:fresh(),phase:'ready',selected:0,over:-1,flashes:[]};
  let drag=null, t=0, openedAt=0, creaked=false, limit=15, remaining=15, untimed=false, retries=0;
  const playing=()=>view.phase==='ready'||view.phase==='playing';

  function clockText() {
    const seconds=untimed?'∞':view.phase==='won'?(limit-remaining).toFixed(1):
      (Math.ceil(remaining*10)/10).toFixed(1);
    if(number.textContent!==seconds) number.textContent=seconds;
    hand.style.transform=`rotate(${360*(1-remaining/limit)}deg)`;
    clock.classList.toggle('urgent',remaining<=5 && !untimed && view.phase!=='won');
  }

  function refresh(message) {
    const {state,phase,selected}=view;
    const total=score(state);
    find('.polish strong').textContent=total;
    for(let i=0;i<tasks.length;i++) {
      const v=state[tasks[i].name],b=duties[i];
      b.disabled=v===1 || !playing();
      b.classList.toggle('current',playing() && selected===i);
      b.classList.toggle('done',v===1);
      find(`.polish i:nth-child(${i+1})`).classList.toggle('full',total>i*20);
      const partial=i===4?Math.round(v*3)+'/3':Math.round(v*100)+'%';
      find('.duty-'+i+' em').textContent=v===1?'✓':v>0?partial:selected===i?'◆':'';
    }
    clockText();
    find('.clockface span').textContent=phase==='won'?(untimed?'已完成':'秒完成'):phase==='timeout'?'时间到':
      untimed?'不限时':phase==='ready'?'开始整理后计时':'秒后超时';
    practice.hidden=phase!=='timeout' && phase!=='ready' && phase!=='won';
    action.disabled=false;
    if(phase==='won') {
      heading.textContent='苏比';
      detail.textContent='“好了，该进去吃饭了。”';
      practice.innerHTML='再来一次 <kbd>T</kbd>';
      action.innerHTML='推门入内 <kbd>空格</kbd>';
      action.disabled=t-view.wonAt<.85;
    } else if(phase==='timeout'){
      heading.textContent='苏比还没收拾妥当。';
      detail.textContent='可以保留进度继续整理，也可以从头再来。';
      practice.innerHTML='不限时继续 <kbd>T</kbd>';
      action.innerHTML=`重试（${Math.min(limit+5,30)} 秒）<kbd>空格</kbd>`;
    } else {
      const task=tasks[selected];
      heading.textContent=message||task.verb;
      detail.textContent=`也可按 ${task.key} 或点右侧按钮。按 1–5 切换部位。`;
      practice.innerHTML=(untimed?'开启计时':'不限时')+' <kbd>T</kbd>';
      action.innerHTML=task.title+' <kbd>'+task.key+'</kbd>';
    }
  }

  function choose(i) {
    if(!playing() || view.state[tasks[i].name]===1 || drag) return;
    view.selected=i;view.over=-1;
    refresh();
  }

  function start() {
    if(view.phase!=='ready') return;
    view.phase='playing';
    refresh();
  }

  function switchMode() {
    if(view.phase==='won') {
      if(t-view.wonAt>=.85) reset(15);
    } else if(view.phase==='ready' || view.phase==='timeout') {
      untimed=!untimed;
      if(view.phase==='timeout') {
        view.phase='playing';remaining=limit;
      }
      fx('shine');refresh();
    }
  }
  function reset(seconds) {
    view.state=fresh();view.phase='ready';view.selected=0;view.over=-1;view.flashes=[];
    untimed=false;limit=remaining=seconds;retries++;
    find('.episode').focus({preventScroll:true});
    fx('tick');refresh();
  }

  function apply(i,value) {
    const task=tasks[i],state=view.state;
    const old=state[task.name];
    const pos=target(state,i);
    const full=value>=.99;
    state[task.name]=full?1:value;
    if(value===old) {
      fx('miss');
      refresh('再试一次，'+task.verb);
      return;
    }
    if(full || i===3 || i===4) {
      fx(task.sound,i===4?Math.round(old*9):0);
      view.flashes.push({...pos,time:t,full,dust:i===3});
    }
    if(full) {
      view.selected=tasks.findIndex(task=>state[task.name]<1);
      if(view.selected<0) {
        view.phase='won';view.wonAt=t;
        fx('win');
        canvas.style.cursor='default';
      } else fx('shine',score(state)/10-2);
    }
    refresh();
  }

  function oneStep() {
    if(drag || !playing()) return;
    start();
    view.over=-1;
    const i=view.selected,base=view.state[tasks[i].name];
    const value=i===4?nextButton(base):i===3?Math.min(1,base+.5):1;
    apply(i,value);
  }

  function finish() {
    host.complete({score:100,remaining:untimed?null:remaining,retries});
  }
  function confirm() {
    if(playing()) oneStep();
    else if(view.phase==='timeout') reset(Math.min(limit+5,30));
    else if(view.phase==='won' && t-view.wonAt>=.85) {
      view.phase='door';openedAt=t;
      find('.episode').classList.add('reveal');
      host.sound.play('door');
    }
  }

  duties.forEach((b,i)=>on(b,'click',()=>choose(i)));
  on(practice,'click',switchMode);
  on(action,'click',confirm);
  function clear() {
    drag=null;view.over=-1;canvas.style.cursor='default';
  }
  function move(pos) {
    if(!drag || !playing()) return;
    const {index,start,base}=drag;
    if(index===3) {
      // Integrate successive short strokes. Reversing the brush keeps the work.
      drag.value=amount(3,drag.last,pos,drag.value);
      drag.last=pos;
    } else if(index!==4) {
      drag.value=Math.max(base,amount(index,start,pos,base));
    }
  }
  touch(field,{
    start(pos) {
      if(!playing()) return false;
      const i=hit(view.state,pos);
      if(i<0) return false;
      choose(i);
      if(i===4 && Math.abs(pos.y-target(view.state,4).y)>9){
        refresh('先点金框里的那颗纽扣。');
        return false;
      }
      start();
      const base=view.state[tasks[i].name];
      drag={index:i,start:pos,last:pos,base,value:base};
      canvas.style.cursor='grabbing';
      return true;
    },
    move,
    end(pos) {
      if(!drag || !playing()) return;
      move(pos);
      const {index,value,base}=drag;
      clear();
      if(index===4 && hit(view.state,pos)!==4) return;
      apply(index,index===4?nextButton(base):value);
    },
    cancel:clear,
    hover(pos) {
      if(!playing()) return;
      view.over=pos?hit(view.state,pos):-1;
      canvas.style.cursor=view.over<0?'default':view.over===4?'pointer':'grab';
    }
  });

  function input(k,ok,repeat) {
    if(repeat || drag) return false;
    if(k==='t') switchMode();
    else if(ok) {
      if(!playing() || view.selected===4) confirm();
      else refresh('按住金框里的位置，沿箭头方向拖动。');
    } else if(!playing()) return false;
    else if(['1','2','3','4','5'].includes(k)) choose(Number(k)-1);
    else if(stroke(view.selected,k)) oneStep();
    else return false;
    return true;
  }

  function countdown(dt) {
    const previous=Math.ceil(remaining);
    remaining=Math.max(0,remaining-dt);
    if(remaining<=0) {
      clear();view.phase='timeout';
      fx('timeout');refresh();
    } else {
      if(Math.ceil(remaining)<previous && remaining<=5) fx('tick',5-Math.ceil(remaining));
      clockText();
    }
  }
  refresh();
  return run((c,time,dt)=>{
    t=time;
    const age=t-openedAt;
    if(view.phase==='door') {
      const p=clamp((age-.2)/1.36,0,1);
      drawReveal(c,t,reduceMotion?Number(p>.65):p*p*(3-2*p));
      if(age>=1.57 && !creaked) {creaked=true;host.sound.cue?.('shoes');fx('sole');}
      if(age>=2.55) finish();
      return;
    }
    if(view.phase==='playing'&&!untimed) countdown(dt);
    if(view.phase==='won' && t-view.wonAt>=.85 && action.disabled) action.disabled=false;
    tasks.forEach(({name},i)=>{
      const dest=drag?.index===i?drag.value:view.state[name];
      pose[name]+=(dest-pose[name])*Math.min(1,dt*19);
    });
    drawMirror(c,t,pose);
    view.flashes=view.flashes.filter(f=>t-f.time<.75);
    feedback(c,t,view);
  },input);
}
