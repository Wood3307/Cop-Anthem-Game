import { stage, clamp } from './stage.js';
import { drawStreet } from '../art/street.js';
import { drawActor, carryUmbrella } from '../art/actors.js';
import { violin } from '../art/kindness.js';
import { brushes } from './park/bench.js';
import { sparkle } from './touch.js';
import { alternatives } from '../story.js';

const ink='#141629', gold='#ffcb77', paper='#fff0cd';
const css=`
.episode .favor .buttons{display:flex;gap:.8cqw;margin-top:.9cqw}
.episode .favor button{flex:1;padding:.58cqw .3cqw;min-height:3.9cqw;font-size:1.52cqw}
.episode .favor b{white-space:nowrap}
.episode .favor .selected{border-color:#ffcf80;background:#413744;color:#ffda92}
.episode .favor .msg{line-height:1.5}
.episode .favor .msg.bad{color:#ffbb9e}
`;

function setup(host,goal,labels){
  const room=alternatives.find(r=>r.id===host.id);
  const content=`<div class="deck favor"><div class="row"><b></b><span class="msg" role="status"></span></div>
    <div class="buttons">${labels.map((_,i)=>`<button class="btn opt${i}"></button>`).join('')}</div></div>`;
  const s=stage(host,goal,content,css,room.game);
  const status=s.find('.favor b'),msg=s.find('.favor .msg');
  const buttons=labels.map((_,i)=>s.find('.opt'+i));
  const update=names=>buttons.forEach((b,i)=>b.textContent=names[i]);
  update(labels);
  let mistakes=0, finish=0;
  function say(text,wrong=false){
    msg.textContent=text;
    msg.classList.toggle('bad',wrong);
    if(wrong){mistakes++;host.sound.play('click');}
  }
  function win(text){
    say(text);finish=1.1;
    buttons.forEach(b=>b.disabled=true);
    host.sound.play('confirm');
  }
  function play(frame,act,input){
    const tap=i=>{if(!finish)act(i);};
    buttons.forEach((b,i)=>s.on(b,'click',()=>tap(i)));
    return s.run((c,t,dt)=>{
      if(finish && (finish-=dt)<=0)return host.complete({mistakes});
      drawStreet(c,host.id,t);
      const pen=brushes(c);
      pen.box('#10132a55',0,0,480,270);
      frame(pen,t,dt,!!finish);
      if(finish)sparkle(c,240,110,1.1-finish,49);
    },(key,confirm,repeat)=>{
      if(!finish&&!repeat) return input(key,confirm,tap);
      return false;
    });
  }
  return {...s,buttons,status,say,win,play,update};
}

function actor(c,role,x,y,dir,t,step=0,hand){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(2,2);
  drawActor(c,role,0,0,dir,step,t,false,hand?{hand}:null);
  c.restore();
}

// Catch the revolving door when the opening lines up with each guest.
export function door(host){
  const s=setup(host,'指针进入金色区域时，替客人稳住门',['扶住门　空格']);
  const guests=['mother','boy','gent'], stops=[.32,.73,.5];
  let count=0,phase=0,passing=0,slow=1;
  const position=()=>.5-.5*Math.cos(phase);
  function ready(){
    s.status.textContent='已通过　'+count+' / 3';
    s.say('等指针滑进金色区域，再扶住旋转门。');
    s.buttons[0].disabled=false;
  }
  ready();
  function hold(){
    if(passing)return;
    if(Math.abs(position()-stops[count])>.14){
      slow=Math.max(.45,slow*.8);
      s.say('门还没对齐。慢一点，再试一回。',true);
      return;
    }
    passing=1;s.buttons[0].disabled=true;
    host.sound.play('door');s.say('您先请。');
  }
  return s.play(({c,box,oval,glow},t,dt,done)=>{
    if(!done){
      if(passing){
        passing=Math.max(0,passing-dt);
        if(!passing){
          count++;slow=1;
          if(count===3){
            s.status.textContent='已通过　3 / 3';s.win('最后一位客人也进去了。');
          }else ready();
        }
      }else phase+=dt*2.4*slow;
    }
    const pos=position(),stop=stops[Math.min(count,2)];
    box(ink,157,53,166,132);box('#925039',161,56,158,123);
    box('#f0b766',166,61,148,115);box('#613535',169,64,142,111);
    for(let i=0;i<4;i++){
      box('#c47645',172+35*i,67,32,96);box('#ffbf65',173+35*i,69,30,51);
      box('#ffe1a6',174+35*i,70,5,49);
    }
    glow('#ffda7255',240,91,95);
    actor(c,'host',279,161,'left',t,0,done?[4,-17]:null);
    // The two glass wings rotate around the same central brass spindle.
    const doorX=180+120*pos;
    box('#2a1924',238,63,5,111);box('#d19044',240,63,1,111);
    for(const edge of [doorX,480-doorX]){
      const left=Math.min(edge,240),w=Math.abs(edge-240);
      box('#ffebbf38',left,65,w,103);
      box('#a85c38',left,66,w,3);box('#9b512e',left,163,w,4);
      box('#773931',edge,66,2,100);
    }
    box(ink,doorX-4,63,8,111);box(gold,doorX-2,64,2,108);
    box(ink,doorX-14,115,28,6);box(gold,doorX-12,116,24,2);
    actor(c,'soapy',143,176,'right',t,0,passing?[11,-15]:[6,-10]);
    for(let i=guests.length-1;i>=count;i--){
      const v=i===count && passing?1-passing:0;
      const x=347+39*(i-count)-v*112-(i>count&&passing?39*(1-passing):0);
      if(v<.94)actor(c,guests[i],x,177-17*v,v>.74?'up':'left',t,v?1+Math.floor(t*8)%2:0);
    }
    oval(ink,240,188,117,7);
    box('#53475a',130,185,220,6);box(gold,130+220*(stop-.14),185,62,6);
    box(paper,128+220*pos,181,4,14);
  },hold,(_,confirm,tap)=>{if(confirm)tap(0);return confirm;});
}

// A loose corner of three cobbles. Move its elbow and turn both arms.
export function pave(host){
  const s=setup(host,'移动石块，对齐三处缺口后放下',['←','↑','↓','→','旋转 R','放下 空格']);
  const cell=31,origin=[132,63];
  let x=1,y=2,turn=0;
  const shape=(a,b,r)=>[[a,b],[a+(r===0||r===3?1:-1),b],[a,b+(r<2?1:-1)]];
  const target=shape(4,1,1);
  const fits=()=>x===4&&y===1&&turn===1;
  const mark=()=>{s.status.textContent=fits()?'正合适':'铺路石';s.buttons[5].classList.toggle('primary',fits());};
  s.say('点格子或按方向键移动，旋转后嵌进金色虚线。');mark();
  function move(i){
    if(i===5){
      if(fits())s.win('石块严丝合缝，路面平了。');
      else s.say(x!==4||y!==1?'让石块拐角的铜钉对准金点。':'位置对了，再转一转。',true);
      return;
    }
    if(i===4)turn=(turn+1)%4;
    const [,[u],[,v]]=shape(0,0,turn);
    x=clamp(x+(i===0?-1:i===3?1:0),Math.max(0,-u),Math.min(6,6-u));
    y=clamp(y+(i===1?-1:i===2?1:0),Math.max(0,-v),Math.min(3,3-v));
    s.say(fits()?'三处都对齐了，放下吧。':'把石块上的铜钉移到金点，再转动石块。');
    host.sound.play('step');mark();
  }
  s.on(s.canvas,'click',e=>{
    if(s.buttons[5].disabled)return;
    const r=s.canvas.getBoundingClientRect();
    const u=Math.floor(((e.clientX-r.left)*480/r.width-origin[0])/cell);
    const v=Math.floor(((e.clientY-r.top)*270/r.height-origin[1])/cell);
    if(u<0||u>6||v<0||v>3)return;
    if(x===u&&y===v)move(4);
    else{x=u;y=v;move(-1);}
  });
  return s.play(({box,oval,c},t,dt,done)=>{
    const tile=(i,j,top,side)=>{
      const a=origin[0]+i*cell,b=origin[1]+j*cell;
      box(ink,a,b,31,31);box(side,a+1,b+1,29,29);box(top,a+1,b+1,28,25);
      box('#ffffff38',a+2,b+2,24,2);box('#29213644',a+8,b+17,9,2);
      box('#29213644',a+20,b+9,4,2);
    };
    box('#171728',97,51,295,145);box('#a57651',99,53,291,141);
    box('#383447',101,55,287,137);
    for(let i=0;i<7;i++)for(let j=0;j<4;j++)tile(i,j,(i+j)%2?'#675d69':'#746873','#40384c');
    for(const [i,j] of target){
      const a=origin[0]+cell*i,b=origin[1]+cell*j;
      box(ink,a,b,31,31);
      for(let k=2;k<30;k+=7)for(const side of [0,29]){
        box(gold,a+k,b+side,4,2);box(gold,a+side,b+k,2,4);
      }
    }
    oval(gold,origin[0]+4*cell+15,109,4);
    for(const [i,j] of shape(x,y,turn))tile(i,j,done?'#847682':fits()?'#abcc9f':'#daa05b','#855543');
    oval('#533321',origin[0]+15+x*cell,78+y*cell,5);oval(paper,origin[0]+15+x*cell,77+y*cell,3);
    actor(c,'soapy',72,178,'right',t);
    actor(c,'gent',422,178,'left',t);
  },move,(key,confirm,tap)=>{
    const i=confirm?5:['arrowleft','arrowup','arrowdown','arrowright','r'].indexOf(key);
    if(i>=0)tap(i);
    return i>=0;
  });
}

export function listen(host){
  const track=host.sound.id;
  host.sound.scene?.('busker');
  host.signal.addEventListener('abort',()=>{
    if(host.sound.id==='busker')host.sound.scene(track);
  },{once:true});
  const s=setup(host,'乐句结束后，用掌声回应琴师',['鼓掌　空格']);
  const phrases=[[0,.48,1.02],[0,.35,.7,1.46],[0,.49,.99,1.24,1.85]];
  let round=0,elapsed=0,note=0,applause=0;
  const ready=()=>note===phrases[round].length && elapsed>=phrases[round].at(-1)+.46;
  function reset(){
    s.status.textContent='第 '+(round+1)+' 句 / 3';
    s.say('听琴声，看音符。等琴师收弓，金星亮起再鼓掌。');
    elapsed=note=0;
  }
  reset();
  function clap(){
    if(applause)return;
    if(!ready()){s.say('还没拉完，等金星亮起。',true);return;}
    host.sound.play('coin');applause=.7;
    if(round===2)s.win('掌声从苏比身边，一直传到了剧院门口。');
    else s.say('警察也跟着拍了两下。');
  }
  return s.play(({c,box,oval,glow},t,dt,done)=>{
    if(applause){
      applause=Math.max(0,applause-dt);
      if(!applause&&!done){round++;reset();}
    }else if(!done){
      elapsed+=dt;
      if(note<phrases[round].length&&elapsed>=phrases[round][note]){host.sound.play('note');note++;}
      if(ready())s.say('琴弓停了，现在鼓掌！');
    }
    const wait=ready();
    s.buttons[0].classList.toggle('primary',wait);
    glow('#ffbe5966',240,111,88);oval('#ffcb7740',240,180,53,6);
    const beat=applause?Math.round(3*Math.sin(38*t)):0;
    actor(c,'soapy',115,178,'right',t,0,applause?[8+beat,-13]:null);
    actor(c,'cop',359,179,'left',t,0,applause?[9+beat,-13]:null);
    c.save();c.translate(238,179);c.scale(2,2);
    drawActor(c,'friend',0,0,'right',0,t,false,{hand:[7,-16]});
    violin(c,0,0,wait?0:t);c.restore();
    for(let j=0;j<phrases[round].length;j++){
      const x=240+(j-(phrases[round].length-1)/2)*31;
      oval(ink,x,76,12);oval(j<note?gold:'#554656',x,76,10);
      oval(ink,x-2,79,4,3);box(ink,x+1,70,2,9);box(ink,x+1,70,5,2);
    }
    if(wait)for(const x of [127,350]){
      const y=92+Math.sin(t*5)*2;
      glow('#ffcc585c',x,y,23);box(gold,x-2,y-9,4,18);box(paper,x-7,y-2,14,4);
    }
  },clap,(_,confirm,tap)=>{if(confirm)tap(0);return confirm;});
}

const question=[
  ['姑娘正看橱窗。先让她知道你只是来问路的。',['喂，跟我来！','劳驾，小姐。','贝蒂莉娅！'],1,
    '她往旁边让了一步。先客气地打声招呼吧。','姑娘说，“晚上好，先生。有什么事吗？”'],
  ['想去大剧院，把目的地说清楚。',['请问剧院怎么走？','您上哪儿去？','跟我喝一杯？'],0,
    '姑娘有些迟疑。问路就好，别打听她的去处。','姑娘指向街角，“绕过喷泉，往有琴声的那条街走。”'],
  ['喷泉后有三条街。照她的指引，向她道谢。',['谢谢，去车站。','谢谢，去码头。','谢谢，往琴声那边。'],2,
    '那边只有汽笛声。她说的是什么乐器？','苏比摘帽道谢。转过街角，果然传来了琴声。']
];
const evidence=[
  ['店员摊开三张招领单。先看伞面，是什么颜色？',['黑绸','酒红绸','蓝格布'],0,
    '把伞拿到灯下看看，留意折面之间的暗纹。','灯下是黑绸，边上还缝着细细的一道线。'],
  ['伞柄的黄铜上，磕掉了一块什么形状的缺口？',['三角','方形','月牙形'],2,
    '看铜柄右边那道弯弯的凹痕。','正是那弯月牙。再问问他们，伞是在哪儿丢的。'],
  ['男人说他在小饭馆捡到这把伞。谁的说法全对得上？',['剧院 · 黑绸 · 月牙','饭馆 · 黑绸 · 月牙','饭馆 · 黑绸 · 方口'],1,
    '地点、伞面和缺口，三样都得对上。','店员认出了笔迹，朝对街那位太太招了招手。']
];

function umbrellaCloseup({box,path,oval,poly,glow},t){
  box(ink,132,54,216,133);box('#c18c59',134,56,212,129);
  box('#393449',136,58,208,125);glow('#ffe0a349',237,107,93);
  // Folded silk and a brass crook with a crescent chipped out of the edge.
  path(ink,[150,167,222,114],9);path('#c69a65',[152,169,224,116],4);
  poly('#101427',[162,164,211,110,244,107,227,138],ink);
  for(let i=0;i<4;i++)path(i%2?'#37364c':'#080d1d',[163,162,211+i*7,110+i*5],2);
  path('#8d6854',[197,126,211,144],4);path(gold,[201,132,205,137],2);
  for(const [color,radius,shift] of [[ink,9,0],['#be713c',7,0],['#ffc872',5,-1],['#ffedb0',2,-3]]){
    for(let j=0;j<=72;j++){
      const a=-2.28+j*.05;
      oval(color,275+23*Math.cos(a),95+23*Math.sin(a)+shift,radius);
    }
    path(color,[260-radius,78-radius+shift,224-radius,112-radius+shift],2*radius);
  }
  oval('#393449',305,90,7);
  path('#efb559',[303,82,299,84,297,89,298,94,302,97],1);
  const size=3+Math.sin(4*t)*2;
  box(paper,304-size,90,2*size,1);box(paper,304,90-size,1,2*size);
}

function conversation(host,claim){
  const script=claim?evidence:question;
  const s=setup(host,claim?'核对伞面、铜柄和失物地点':'向姑娘问路，记住她指的方向',['','','']);
  let index=0,choice=0,waiting=false,age=0;
  function select(i){
    choice=i;
    s.buttons.forEach((b,j)=>b.classList.toggle('selected',j===choice));
  }
  function present(){
    waiting=false;s.status.textContent=(claim?'失物核对':'问路')+'　'+(index+1)+' / 3';
    s.say(script[index][0]);
    s.update(script[index][1].map((text,i)=>(i+1)+'　'+text));
    s.buttons.forEach(b=>b.hidden=false);
    select(0);
  }
  present();
  function answer(i){
    if(waiting){index++;present();return;}
    const [,,correct,hint,reply]=script[index];
    select(i);
    if(i!==correct){s.say(hint,true);return;}
    age=0;waiting=true;
    if(index===2){s.win(reply);return;}
    s.say(reply);host.sound.play('coin');
    s.buttons.forEach((b,j)=>b.hidden=j!==0);
    s.buttons[0].textContent='继续　空格';select(0);
  }
  return s.play((pen,t,dt,done)=>{
    age+=dt;
    const {c,box,oval,glow}=pen;
    if(claim){
      actor(c,'soapy',90,174,'right',t);actor(c,'waiter',395,174,'left',t);
      if(index<2)umbrellaCloseup(pen,t);
      else{
        for(const [j,who] of ['gent','mother','merchant'].entries()){
          const x=169+j*71;
          if(choice===j)glow('#ffdd8566',x,133,47);
          if(done&&j===1){
            c.save();c.translate(x,166);c.scale(2,2);
            carryUmbrella(c,0,0,'left',0,t,0,who);c.restore();
          }else actor(c,who,x,166,'down',t);
          for(let k=0;k<=j;k++)oval(choice===j?gold:paper,x+7*k-j*3,177,2);
        }
      }
    }else{
      actor(c,'soapy',148,178,'right',t,0,done?[6,-27]:null);
      actor(c,'lady',275,178,waiting&&index===1?'right':'left',t,0,waiting&&index===1?[11,-14]:null);
      actor(c,'cop',389,166,'left',t);
      if(index>=1 && (waiting||index===2)){
        for(let i=0;i<3;i++){
          const x=310+20*i,y=100-9*i+3*Math.sin(age*5+i);
          oval(gold,x,y,4,3);box(gold,x+3,y-10,2,11);box(gold,x+3,y-10,6,2);
        }
      }
    }
  },answer,(key,confirm,tap)=>{
    if(confirm)tap(choice);
    else if(!waiting && /^[123]$/.test(key))tap(Number(key)-1);
    else if(!waiting && ['arrowleft','arrowright'].includes(key))select((choice+(key==='arrowleft'?2:1))%3);
    else return false;
    return true;
  });
}

export const ask=host=>conversation(host,false);
export const claim=host=>conversation(host,true);
