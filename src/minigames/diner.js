import { drawDining } from '../art/dining.js';
import { drawActor } from '../art/actors.js';
import { stage } from './stage.js';
import { table, plate, course } from './diner/table.js';
import { bitePose, drawSeatedSoapy, drawFork, pierce, swallow, duration } from './diner/fork.js';

const menu=['牛排','煎饼','甜甜圈','馅饼'];
const serving=178, stack=319, height=175;
const tolerance=18;
export const aligned = x => Math.abs(x-stack)<=tolerance;

const controls=`
  <div class="deck meal">
    <div class="row">
      <b></b>
      <span class="portion" aria-hidden="true"></span>
      <div class="push note">空盘　<span class="count"></span> / 4</div>
    </div>
    <div class="row">
      <span class="msg" role="status"></span>
      <button class="btn primary push"><span></span><kbd>空格</kbd></button>
    </div>
  </div>`;
const css=`
.episode .meal .primary {width:20cqw}
.episode .meal .portion {display:flex;gap:.55cqw}
.episode .meal i {display:block;background:#ffc674;width:2.4cqw;height:.59cqw}
.episode .meal i.gone {background:#4c4150}
.episode .meal .count {font:700 1.55cqw Georgia;color:var(--gold)}
`;

function target(c, y, ready) {
  const color=ready?'#fff8c4':'#ffbf65';
  c.fillStyle=ready?'#ffef8569':'#291b303d';
  c.fillRect(stack-tolerance,y-55,2*tolerance,66);
  for(const side of [-1,1]){
    const x=stack+(tolerance+9)*side;
    for(let i=0;i<5;i++){
      c.fillStyle='#291b30';c.fillRect(x-side*i,y-25+i,3,13-2*i);
      c.fillStyle=color;c.fillRect(x-side*i+1,y-23+i,1,9-2*i);
    }
  }
  for(const x of [stack-tolerance,stack+tolerance]) {
    for(let j=0;j<6;j++) {
      c.fillStyle='#452231';c.fillRect(x-1,y-59+8*j,4,6);
      c.fillStyle=color;c.fillRect(x,y-58+8*j,2,4);
    }
  }
  c.fillStyle='#291b30';c.fillRect(stack-22,y+9,45,6);
  c.fillStyle=color;c.fillRect(stack-18,y+10,37,4);
}


export default function mount(host) {
  const {find, canvas, on, run}=stage(host,'吃完四道菜，把空盘子摞在右边',controls,css);
  const action=find('.primary'), msg=find('.msg');
  let dish=0,bites=0,slips=0,retries=0;
  let phase='eat', age=0, x=serving, dropX=stack;
  const first=['点击画面或按空格，每次吃一口。','趁热把煎饼吃了吧。','吃完甜甜圈，就只剩馅饼了。','把这块馅饼也吃完吧。'];
  const stackHint='等盘子上的十字移到两条金线之间，点击画面或按空格。';
  function show(text) {
    find('.meal b').textContent='第'+['一','二','三','四'][dish]+'道　'+menu[dish];
    find('.portion').innerHTML=[0,1,2].map(i=>`<i class="${i>=3-bites?'gone':''}"></i>`).join('');
    find('.count').textContent=dish+Number(phase==='landed');
    find('.primary span').textContent=phase==='bite'?'正在吃':phase==='eat'?'吃一口':phase==='landed'?'放稳了':'放下盘子';
    msg.textContent=text;
    action.disabled=phase!=='eat'&&phase!=='balance';
  }
  function set(next,text) {
    phase=next; age=0;
    show(text);
  }
  function act() {
    if (phase==='eat') {
      set('bite',msg.textContent);
    } else if(phase==='balance') {
      dropX=x;
      set('drop',aligned(x)?'对准了。':'放偏了。');
    }
  }
  canvas.style.cursor='pointer';
  on(action,'click',act);
  on(canvas,'click',act);
  show(first[0]);

  function frame(c,t,dt) {
    const previous=age;
    age+=dt;
    if (phase==='bite') {
      if (previous<pierce && age>=pierce) host.sound.play('click');
      if (previous<swallow && age>=swallow) host.sound.play('bite');
      if (previous<1.37 && age>=1.37) host.sound.play('gulp');
      if (age>=duration) {
        bites++;
        if(bites===3) set('lift','把空盘子放到右边。');
        else set('eat',bites===1?'再吃一口。':'还剩一口。');
      }
    }
    let y=height;
    const dest=height-dish*6;
    if(phase==='lift') {
      const f=Math.min(1,age/.58);
      x=Math.round(serving+(stack-64-serving)*f);
      y=Math.round(height-67*Math.sin(f*Math.PI/2));
      if(f===1)set('balance',stackHint);
    } else if (phase==='balance') {
      const rate=(2+dish*.38)/(1+Math.min(3,retries)*.32);
      x=stack-Math.round(64*Math.cos(age*rate));
      y=height-67;
    } else if(phase==='drop') {
      const f=Math.min(1,age/.32);
      y=Math.round(height-67+(67-dish*6)*f*f);
      if(f===1) {
        if(aligned(dropX)) {
          host.sound.play('coin');
          if(dish===3)host.impact(slips);
          set('landed',dish===3?'苏比拿起餐巾，擦了擦嘴。':'盘子放稳了。');
        } else {
          host.sound.play('fall');slips++;retries++;
          set('catch','没放稳，再试一次。');
        }
      }
    } else if(phase==='catch') {
      const f=Math.min(1,age/.8);
      x=Math.round(dropX+(stack-64-dropX)*f);
      y=Math.round(dest+(height-67-dest)*Math.sin(f*Math.PI/2));
      if(f===1) set('balance',stackHint);
    } else if (phase==='landed') {
      if(dish===3 && previous<.9 && age>=.9)msg.textContent='伙计，这顿饭我付不起。';
      x=Math.round(dropX+(stack-dropX)*Math.min(1,age*5));
      y=dest;
      if(age>(dish===3?1.58:.68)) {
        if (dish===3) {host.complete({slips});return;}
        dish++; bites=0; retries=0; x=serving; y=height;
        set('eat',first[dish]);
      }
    }

    drawDining(c,t,false);
    // Seat Soapy and the waiter behind the table, closer than in the cutscene.
    const eating=phase==='bite';
    const finish=dish===3 && phase==='landed'?age:0;
    const pose=bitePose(eating?age:0,dish,eating?bites:0,serving,height,finish);
    drawSeatedSoapy(c,pose,t);
    // Keep the waiter between the stacked plates and the coffee cup.
    c.save();c.translate(386,170);c.scale(3,3);
    drawActor(c,'waiter',0,0,'left',0,t);c.restore();
    table(c);
    for (let i=0;i<dish;i++)plate(c,stack,height-6*i);
    if(phase==='balance'||phase==='drop') target(c,dest,aligned(x));
    if(phase==='catch'){
      c.save();c.translate(x,y);c.rotate(Math.sin(age*9)*.22);plate(c,0,0);c.restore();
    } else {
      plate(c,x,y);
    }
    if (phase==='eat'||eating) {
      const removed=bites+Number(pose.lifted);
      course(c,serving,height,dish,removed,t);
      for(let i=0;i<removed*3;i++) {
        c.fillStyle='#ae5529';c.fillRect(serving+26-i*3,height+i%3*2,2,1);
      }
    } else if(phase==='balance'||phase==='drop') {
      // Mark the centre even if the plate covers the stack.
      c.fillStyle='#392136';c.fillRect(x-4,y-5,9,11);
      c.fillStyle=aligned(x)?'#ffbc38':'#fff3cc';
      c.fillRect(x-3,y-1,7,3);c.fillRect(x-1,y-4,3,9);
    }
    drawFork(c,pose,dish,bites);
    if (phase==='landed' && age<.51) for (let i=0;i<6;i++) {
      const sx=Math.round(stack+(i%2?1:-1)*(18+i*5+age*14)),sy=Math.round(y-10-i%3*6-age*20);
      c.fillStyle='#fff2a3';c.fillRect(sx-3,sy,7,1);c.fillRect(sx,sy-3,1,7);
    }
  }
  return run(frame,(_,confirm)=>{if(confirm)act();return confirm;});
}
