import { drawStreet } from '../art/street.js';
import { drawActor } from '../art/actors.js';
import { stage, clamp } from './stage.js';
import { sparkle } from './touch.js';
import { createFoley } from './foley.js';
import { marchBpm } from '../music/motifs.js';

const steps = ['往左踢', '跳起来', '往右踢', '转一圈'];
const arrows = ['←', '↑', '→', '↓'];
const keys = ['arrowleft', 'arrowup', 'arrowright', 'arrowdown'];
const dance = [0, 2, 1, 3, 2, 3, 1, 0];
const commotion = [
  '苏比踉踉跄跄地跳了起来，嘴里还大声嚷着醉话。',
  '路人纷纷回头，警察却一点儿动静也没有。',
  '苏比闹得嗓子都哑了，眼睛却一直瞟着警察。'
];
const instructions = '白线滑进金色区域时，按对应的方向键或空格。';
// Two beats of the theater's 112 BPM score per move.
const measure = 120 / marchBpm;
const target = .76;
const controls = `
  <div class="bill"><span>街头加演</span><strong></strong><div class="upcoming"></div></div>
  <div class="deck dance">
    <div class="row"><b class="count"></b><span class="msg" role="status"></span>
      <button class="practice push">放慢节拍 <kbd>T</kbd></button></div>
    <div class="rail"><i></i><em></em></div>
    <div class="row">${steps.map((s,i)=>`<button class="btn move${i}">${arrows[i]}　${s}</button>`).join('')}</div>
  </div>`;
const css = `
.episode .bill{position:absolute;top:24%;left:6%;width:19%;text-align:center;color:#ffda83;
  border:.22cqw solid #e2ab67;box-shadow:0 0 0 .36cqw #2b1828,inset 0 0 0 .42cqw #452336;
  background:#29182cf2;padding:1.1cqw 0;pointer-events:none}
.episode .bill span{font:700 1.4cqw var(--serif);letter-spacing:.36em;padding-left:.36em}
.episode .bill strong{display:block;font:bold 4.5cqw/1.35 Georgia,serif;color:#fff2bf}
.episode .bill .upcoming{font-size:1.36cqw;letter-spacing:.08em}
.episode .dance .btn{flex:1;font-size:1.65cqw;padding:.52cqw;min-height:4.1cqw}
.episode .dance .practice{color:var(--gold);padding:.28cqw 1cqw;border:1px solid #94765a}
.episode .dance .rail{position:relative;height:.85cqw;margin:1.02cqw .5cqw 1.16cqw;background:#494156}
.episode .dance .rail i{position:absolute;top:-28%;height:156%;background:#cc8d44;box-shadow:inset 0 0 0 .13cqw #ffd489}
.episode .dance .rail em{position:absolute;top:-60%;height:220%;width:.6cqw;background:white;box-shadow:0 0 .45cqw #fcc679}
`;

function show(c,t,move,age,count) {
  drawStreet(c,'theater',t);
  c.fillStyle='#0e102a54'; c.fillRect(0,0,480,270);
  c.fillStyle='#ffe29b30';
  c.beginPath(); c.moveTo(288,80); c.lineTo(312,80);
  c.lineTo(365,181); c.lineTo(235,181); c.fill();
  for (let y=-9;y<=9;y++) {
    const w=Math.round(65*Math.sqrt(1-y*y/81));
    c.fillStyle='#ffdb864d';c.fillRect(300-w,181+y,w*2,1);
  }
  drawActor(c,'cop',399,157,'left',0,t);
  for(const [i,role] of ['gent','lady','merchant','friend'].entries()) {
    const right=i%2===1, x=[209,383,169,420][i], y=175+i*4;
    const watching=count>=i*2+1;
    drawActor(c,role,x,y-(watching?Math.round(2*Math.abs(Math.sin(5*t+i))):0),
      watching===right?'left':'right',0,t);
    if(watching){
      c.fillStyle='#ffdf89';c.fillRect(x-1,y-44,2,6);c.fillRect(x-1,y-36,2,2);
    }
  }
  const v=clamp(age/.54,0,count===dance.length ? .5 : 1), lift=Math.sin(Math.PI*v);
  const kick=move===0||move===2, sign=move===0?-1:1;
  const dir=move===3?['down','left','up','right','down'][Math.floor(v*4)]:'down';
  const height=move===1?Math.round(23*lift):0;
  const half=16-Math.round(height*.2);
  c.fillStyle='#0c0a1c80';c.fillRect(300-half,179,half*2,4);
  c.save();
  c.translate(300,181-height);
  c.scale(kick?sign*2:2,2);
  drawActor(c,'soapy',0,0,dir,move===1&&lift>.1?1:0,t,false,
    {noShadow:true,kick:kick?lift*1.87:0});
  c.restore();
  sparkle(c,300+(kick?sign*21:0),move===1?101:162,age,28);
}

export default function mount(host) {
  const {find,on,run}=stage(host,'装醉闹一场，引起警察的注意',controls,css);
  const fx=createFoley(host.sound,host.signal);
  const buttons=steps.map((_,i)=>find('.move'+i));
  const message=find('.msg'), cursor=find('.rail em'), zone=find('.rail i');
  const practice=find('.practice');
  let count=0, phase=0, age=1, move=-1, perfect=0, slow=false, misses=0, hit=false;
  host.sound.cue?.('theater',1,true);
  const width=()=>slow ? .27 : .19;
  function paintCue() {
    const next=dance[count];
    find('.count').textContent='舞步　'+count+' / '+dance.length;
    find('.bill strong').textContent=arrows[next]??'★';
    find('.upcoming').textContent=count===dance.length?'跳完了':count===dance.length-1?'最后一步':'下一拍　'+arrows[dance[count+1]];
    buttons.forEach((b,i)=>{b.classList.toggle('primary',i===next);b.disabled=next==null;});
    practice.disabled=next==null;
    practice.textContent=slow?'恢复原速 (T)':'放慢节拍 (T)';
    zone.style.left=(target-width())*100+'%';
    zone.style.width=Math.min(2*width(),1-target+width())*100+'%';
    cursor.style.left=phase*100+'%';
  }
  function toggle() {
    if(count===dance.length)return;
    slow=!slow;phase=0;misses=0;hit=false;
    // In practice the cursor can wait indefinitely for input.
    host.sound.cue?.(slow?null:'theater');
    message.textContent=slow?'白线会停在金色区域。按亮起的方向键或空格。':instructions;
    paintCue();
  }
  function step(i) {
    if(count===dance.length || hit || age<.2)return;
    if(i!==dance[count] || Math.abs(phase-target)>width()) {
      fx('miss');
      message.textContent=i!==dance[count]?'方向不对，照着灯牌上的箭头按。':phase<target?'抢拍了，等白线滑进金色区域再按。':'按晚了，等下一拍再试。';
      return;
    }
    const precise=Math.abs(phase-target)<.075;
    if(precise) perfect++;
    fx('button',i*2);
    move=i;count++;age=0;misses=0;
    if(count===1)host.impact();
    // Keep the regular tempo even if a move was a little early or late.
    if(slow)phase=0;
    else hit=true;
    message.textContent=commotion[count<4?0:count<8?1:2];
    if(count===dance.length)fx('win');
    paintCue();
  }
  buttons.forEach((b,i)=>on(b,'click',()=>step(i)));
  on(practice,'click',toggle);
  message.textContent=instructions;
  paintCue();
  return run((c,t,dt)=>{
    age+=dt;
    if(count===dance.length) {
      if(age>1.55)return host.complete({perfect});
    } else {
      const prev=phase;
      const elapsed=host.sound.elapsed;
      if(slow)phase=Math.min(phase+dt/1.65,target);
      else if(elapsed!=null)phase=(elapsed/measure)%1;
      else phase=(phase+dt/measure)%1;
      if(prev<target-width() && phase>=target-width())fx('tick');
      if(!slow && phase<prev) {
        if(!hit&&++misses>=2)message.textContent='按 T 放慢节拍，白线会停在金色区域。';
        hit=false;
      }
      cursor.style.left=phase*100+'%';
    }
    show(c,t,move,age,count);
  },(key,confirm,repeat)=>{
    const i=keys.indexOf(key);
    if(key==='t'&&!repeat)toggle();
    else if(confirm)step(dance[count]);
    else if(i>=0) { if(!repeat)step(i); }
    else return false;
    return true;
  });
}
