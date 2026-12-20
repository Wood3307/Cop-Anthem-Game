import { drawStreet } from '../art/street.js';
import { drawActor } from '../art/actors.js';
import { stage, clamp } from './stage.js';
import { createFoley } from './foley.js';
import { sparkle } from './touch.js';

// Distances are measured in paving stones. Tapping always draws one step,
// even when the gentleman was about to stop or sprint.
const pace = [0,0,2,1,2,0,2,1];
const goal = 6;
export const start = () => ({pos:0, gap:2, turn:0});
export function advance(state, stride) {
  const pos=Math.min(goal,state.pos+stride);
  const follow=stride===0?1:pace[state.turn%pace.length];
  const gap=state.gap+(pos-state.pos)-follow;
  const result=gap<1?'caught':gap>3?'lost':pos===goal&&gap<=2?'win':'walk';
  return {pos,gap,turn:state.turn+1,result};
}

const controls=`
  <aside class="forecast"><span>拿雪茄的先生</span><b></b><p></p></aside>
  <div class="deck chase">
    <div class="row"><b class="distance"></b><span class="msg push" role="status"></span></div>
    <div class="row actions">
      <button class="btn primary single"></button>
      <button class="btn double">快走两格　<kbd>2</kbd></button>
      <button class="btn tap">用伞敲地　<kbd>3</kbd></button>
    </div>
  </div>`;
const css=`
.episode .chase .actions{margin-top:1.1cqw}
.episode .chase button{flex:1;min-height:4.4cqw;font-size:1.52cqw}
.episode .forecast{position:absolute;top:23%;left:5%;background:#161a30f5;border:.16cqw solid #c99861;
  text-align:center;padding:1.15cqw 1.6cqw;box-shadow:0 .4cqw #100e2066;min-width:18cqw}
.episode .forecast span{font-size:1.24cqw;letter-spacing:.2em}
.episode .forecast b{color:#ffcf76;display:block;font:700 2.4cqw/1.8 var(--serif)}
.episode .forecast p{font-size:1.25cqw}
`;

function draw(c,t,pos,gap,moving,phase,age,tapped) {
  const held=phase!=='ready';
  drawStreet(c,'umbrella',t,{umbrellaTaken:held});
  const x=308-Math.round(pos*32), owner=x+Math.round(gap*32);
  const stride=1+Math.floor(t*8)%2;
  drawActor(c,'cop',87,168,'right',0,t);
  // The gold flag and the two rows of paving stones share the walkers' scale.
  for(let i=-2;i<=goal;i++) {
    const left=308-i*32-15;
    c.fillStyle='#121627dd';c.fillRect(left,184,30,8);
    c.fillStyle=i===goal?'#ffda77':i>=0&&i<=pos?'#b68051':'#5a5460';
    c.fillRect(left+1,185,28,3);
    if(i===goal) {
      c.fillStyle='#ffe8aa';c.fillRect(left+12,185,6,5);
    }
  }
  c.fillStyle='#331f31';c.fillRect(114,123,4,47);
  c.fillStyle='#ffe08d';c.fillRect(115,124,2,46);c.fillRect(117,125,17,10);
  c.fillStyle='#9c3940';c.fillRect(117,126,15,8);
  const man=phase==='ready'?286:owner;
  drawActor(c,'gent',man,held?181:156,held?'left':'right',moving.owner?stride:0,t);
  if(held) {
    c.fillStyle='#ffe7a3';c.fillRect(man-1,137,2,6);c.fillRect(man-1,145,2,2);
    c.fillStyle='#f3b35e';
    for(let i=x+13;i<man-10;i+=6)c.fillRect(i,157,3,1);
  }
  drawActor(c,'soapy',x,181,held?'left':'right',moving.player?stride:0,t);
  if(held) {
    const tip=x-10, y=182-(tapped?Math.round(Math.abs(Math.sin(age*12))*4):0);
    c.fillStyle='#121428';c.fillRect(tip-1,y-26,3,26);
    c.fillRect(tip,y-27,6,2);c.fillRect(tip+4,y-26,2,4);
    for(let j=0;j<17;j++) {
      const w=Math.floor((17-j)/4);
      c.fillRect(tip-w,y-19+j,2*w+1,1);
    }
    c.fillStyle='#96768a';c.fillRect(tip-2,y-18,1,10);c.fillRect(tip-4,y-16,9,1);
    c.fillStyle='#eab458';c.fillRect(tip-1,y-1,3,2);c.fillRect(tip+1,y-27,4,1);
    if(tapped)sparkle(c,tip,y,age,16);
  } else {
    const y=108+Math.round(Math.sin(t*4)*2);
    c.fillStyle='#ffdb72';
    for(let i=0;i<6;i++)c.fillRect(322+i,y+i,11-i*2,1);
  }
}

export default function mount(host) {
  const {find,on,run}=stage(host,'拿走绸伞，把那位先生引到警察跟前',controls,css);
  const fx=createFoley(host.sound,host.signal);
  const single=find('.single'), double=find('.double'), tap=find('.tap');
  let state=start(), prev=state, phase='ready', age=0, tapped=false, tries=0;

  function update() {
    const walking=phase==='walk', failed=phase==='lost'||phase==='caught';
    const paceText=['会停在原地','会走一格','会追两格'][pace[state.turn%pace.length]];
    const remaining=goal-state.pos;
    find('.forecast b').textContent=walking?paceText:({
      ready:'正在点雪茄',move:'盯着伞',lost:'跟丢了',caught:'拦住了你',win:'追上来了'
    })[phase];
    find('.forecast p').textContent=walking?'用伞敲地，他就走一格':'路上相隔 1 至 3 格';
    find('.distance').textContent='距红旗 '+remaining+' 格　相隔 '+Math.max(0,state.gap)+' 格';
    find('.msg').textContent=({
      ready:'拿起黑绸伞，走慢点儿，好让他跟上。',
      walk:remaining?'路上相隔一到三格，走到红旗时只隔一两格。':'到了红旗边，用伞敲敲地，让他再走一格。',
      move:tapped?'笃！他循声走了一格。':'苏比回头瞧了瞧。',
      lost:'离得太远，他不追了。下回停下来，用伞敲敲地。',
      caught:'还没走到警察跟前就被他拦住了。下回走快点儿。',
      win:'苏比停下脚步。那位先生追了上来。'
    })[phase];
    single.textContent=failed?'再试一次 (空格)':phase==='ready'?'拿起绸伞 (空格)':'走一格 (1)';
    single.disabled=(!walking&&!failed&&phase!=='ready')||remaining===0&&!failed;
    double.disabled=!walking||remaining<2;
    tap.disabled=!walking;
    tap.classList.toggle('primary',walking&&!remaining);
  }
  function act(stride) {
    if(phase==='ready'||phase==='lost'||phase==='caught') {
      if(stride!==1)return;
      state=prev=start();tries++;phase='walk';tapped=false;
      fx('doorbell');
    } else if(phase==='walk') {
      if(stride>goal-state.pos)return;
      prev=state;state=advance(prev,stride);
      phase='move';tapped=stride===0;
      if(tapped)fx('button',-7);else host.sound.play('step');
    } else return;
    age=0;update();
  }
  for(const [i,b] of [tap,single,double].entries())on(b,'click',()=>act(i));
  update();
  return run((c,t,dt)=>{
    age+=dt;
    if(phase==='move'&&age>=.62) {
      phase=state.result;age=0;tapped=false;
      if(phase==='win')fx('doorbell');
      else if(phase!=='walk')fx('miss');
      update();
    }
    if(phase==='win'&&age>1.25)return host.complete({tries,turns:state.turn});
    const p=phase==='move'?clamp(age/.62,0,1):1;
    const blend=(a,b)=>a+(b-a)*p;
    const gap=phase==='win'?state.gap-Math.min(1,age*1.7)*(state.gap-.85):Math.max(.65,blend(prev.gap,state.gap));
    const moving={player:p<1&&prev.pos!==state.pos,
      owner:p<1&&prev.pos-prev.gap!==state.pos-state.gap || phase==='win'&&age<.59};
    draw(c,t,blend(prev.pos,state.pos),gap,moving,phase,age,tapped);
  },(key,confirm,repeat)=>{
    if(repeat)return false;
    if(confirm)act(phase==='walk'&&state.pos===goal?0:1);
    else if(key==='1'||key==='arrowleft')act(1);
    else if(key==='2'||key==='arrowright')act(2);
    else if(key==='3'||key==='arrowdown')act(0);
    else return false;
    return true;
  });
}
