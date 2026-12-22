import { drawStreet } from '../art/street.js';
import { drawActor } from '../art/actors.js';
import { clamp, stage } from './stage.js';
import { drawCab } from './cab.js';

// Each polite line opens a possible scene. These replies stay in Soapy's
// imagination so the actual encounter still belongs to the main story.
const directions = [
  ['姑娘','您要问路吗？'],
  ['警察','您往哪儿去？这几条街我都熟。','警察走过来给他指路。'],
  ['苏比','谢谢您，我认得路。','苏比只好摘帽道谢。']
];
const doorman = [
  ['姑娘','晚上好，先生。'],
  ['警察','小姐，您认识这位先生？','警察看看姑娘，又看看苏比。'],
  ['姑娘','不认识。他跟我打个招呼罢了。','警察点点头，没再过问。']
];
const shavingCup = [
  ['姑娘','您说的是那只蓝边的？我也喜欢。'],
  ['警察','我家里就有一只，倒是挺结实的。','警察也凑过来看橱窗。'],
  ['苏比','是吗？那我再看看。','三个人并排站着，谁也没再说话。']
];
const soup = [
  ['姑娘','是啊，瞧您冻得，手都在抖。'],
  ['警察','拐角那家铺子还开着，进去喝碗热汤吧。','警察指了指街角。'],
  ['苏比','多谢，我刚吃过晚饭。','想起刚才那顿饭，苏比摸了摸左耳。']
];
const cab = [
  ['姑娘','好啊，劳您费心了。'],
  ['警察','车夫！这边有人要车！','警察挥了挥手，一辆马车靠了过来。'],
  ['姑娘','谢谢您，先生。再见！','姑娘上了车，苏比还站在原地。']
];
const goodnight = [
  ['姑娘','没关系，先生。晚安。'],
  ['警察','当心点儿，小姐。后头有车。','姑娘转身要过街。'],
  ['姑娘','瞧我，光顾着看橱窗了。','警察护送姑娘过了马路，留下苏比一个人。']
];

export const lines = [
  {
    prompt:'素不相识，苏比偏要装得跟她很熟。',
    options:[['劳驾，小姐。',directions],['哟，贝蒂莉娅！'],['晚上好，小姐。',doorman]]
  },
  {
    prompt:'她没理会。苏比会怎么缠着她说话？',
    options:[['这只杯子挺好看的。',shavingCup],['今儿晚上真冷啊。',soup],['一个人逛街有什么意思？']]
  },
  {
    prompt:'说句冒失的话，好让她叫警察。',
    options:[['上我家玩玩去吧！'],['要我帮您叫辆马车吗？',cab],['打扰您了，晚安。',goodnight]]
  }
];

const content=`
  <div class="speech" aria-live="polite"></div>
  <div class="deck dialogue">
    <div class="row">
      <b></b><span class="msg" role="status"></span>
      <span class="push note">↑ ↓ 选择　回车确认</span>
    </div>
    <div class="choices"></div>
  </div>`;
const css=`
.episode .speech {position:absolute;top:16%;left:18%;padding:.9cqw 1.6cqw;
  color:#302034;background:#fff0c9;border:.25cqw solid #321e32;
  box-shadow:0 .32cqw #1615278c,inset 0 0 0 .18cqw #d29967;
  font:700 1.67cqw/1.45 var(--serif);letter-spacing:.03em;pointer-events:none}
.episode .speech:before,.episode .speech:after {content:"";position:absolute;background:#fff0c9;outline:.18cqw solid #321e32}
.episode .speech:before {width:1cqw;height:.8cqw;bottom:-1.4cqw;left:5.5cqw}
.episode .speech:after {width:.49cqw;height:.49cqw;bottom:-2.3cqw;left:4.9cqw}
.episode .speech.spoken:before {bottom:-1.23cqw;left:10cqw;width:1.4cqw;height:1.4cqw;transform:skewY(-36deg)}
.episode .speech.spoken:after,.episode .speech.recalled:before {display:none}
.episode .dialogue .choices {margin-top:.8cqw;display:grid;gap:.52cqw}
.episode .choices button {text-align:left;border:.12cqw solid #70594e;background:#23283c;padding:.48cqw 1.32cqw;
  font-size:1.53cqw;line-height:1.48;display:flex;align-items:center;gap:1.3cqw;min-height:3.55cqw}
.episode .choices .selected,.episode .choices button:hover:not(:disabled) {border-color:#ffce7b;background:#403443;color:#ffda95}
.episode .choices .selected:after {content:"◂";margin-left:auto;color:#ffca73}
.episode .choices .selected kbd {background:#ffce7b;color:#382436}
.episode .speech.policeman:before {left:24cqw}
.episode .speech.reply:before {left:7cqw}
.episode .dialogue .aside {font-size:1.3cqw;color:#e7d7bd}
.episode .dialogue .row b {white-space:nowrap}
.episode .dialogue .final {background:var(--gold);color:#291d29;border-color:#fff1bd;
  justify-content:center;text-align:center;font-weight:bold;min-height:4.3cqw}
.episode .dialogue .final:hover:not(:disabled) {background:#ffdb94;color:#291d29}
`;

function actor(c,name,x,y,scale,dir,t,step=0,pose=null) {
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
  drawActor(c,name,0,0,dir,step,t,false,pose);
  c.restore();
}

export function departure(script,age) {
  if(script===goodnight) {
    const walk=clamp(age/1.75,0,1);
    return {ladyX:267+255*walk,copX:330+234*walk,walking:walk<1};
  }
  // Walk from the kerb, step up, then appear in the carriage window.
  const board=clamp(age/.56,0,1), roll=clamp((age-.76)/1.75,0,1);
  return {ladyX:228+82*board,ladyY:163-17*board*board,walking:board<1,
    boarded:board===1,cabX:310-380*roll**1.5,copX:398};
}

export default function mount(host) {
  const {find,on,run}=stage(host,'猜猜苏比打算怎么跟姑娘搭话',content,css);
  const bubble=find('.speech'), choices=find('.choices'), msg=find('.msg');
  let part=0,selected=0,spoken='',mistakes=0,age=0;
  let scene=null;
  const title=find('.dialogue b'), note=find('.dialogue .note');

  function highlight(i) {
    selected=i;
    [...choices.children].forEach((button,j)=>{
      button.classList.toggle('selected',i===j);
    });
  }
  function render() {
    const round=lines[part];
    bubble.classList.toggle('recalled',false);
    bubble.classList.toggle('spoken',!round);
    bubble.classList.toggle('reply',false);
    bubble.classList.toggle('policeman',false);
    bubble.textContent=spoken || '她要是一招手，警察就得过来。';
    bubble.style.left=(17+Math.min(2,part)*3.5)+'%';
    title.textContent=round?'苏比心想　'+(part+1)+' / 3':'苏比';
    if(!round) {
      msg.textContent='话一出口，苏比便拿眼角瞟着那位警察。';
      note.textContent='';
      choices.innerHTML='<button class="final">听听她怎么说　▸</button>';
      return;
    }
    note.textContent='↑ ↓ 选择　回车确认';
    msg.textContent=round.prompt;
    choices.innerHTML=round.options.map(([text],i)=>
      `<button><kbd>${i+1}</kbd>${text}</button>`).join('');
    highlight(selected);
  }

  function imagine() {
    age=0;
    bubble.classList.toggle('recalled',false);
    const [who,text,action]=scene.script[scene.beat];
    title.textContent='苏比的想象　'+who;
    msg.textContent=action || '要是我说“'+scene.phrase+'”……';
    note.textContent='';
    bubble.textContent=text;
    bubble.style.left=who==='姑娘'?'40%':who==='警察'?'44%':(17+part*3.5)+'%';
    bubble.classList.toggle('spoken',who!=='苏比');
    bubble.classList.toggle('reply',who==='姑娘');
    bubble.classList.toggle('policeman',who==='警察');
    const last=scene.beat===scene.script.length-1;
    choices.innerHTML='<button class="final">'+(last?'换个说法':'继续')+'　▸</button>';
    host.sound.play(scene.script===cab && who==='警察'?'bell':'click');
  }

  function choose(i) {
    if(scene) {
      if(++scene.beat<scene.script.length) return imagine();
      scene=null;
      age=1; // Rewind the imagined exchange without repeating the walk forward.
      selected=(selected+1)%3;
      return render();
    }
    if(part===lines.length) {host.complete({mistakes});return;}
    const [phrase,script]=lines[part].options[i];
    if(script) {
      mistakes++;
      selected=i;
      scene={phrase,script,beat:0};
      return imagine();
    }
    spoken+=phrase;
    part++; age=0; selected=0;
    if(part===lines.length)host.impact(mistakes);
    host.sound.play(part===lines.length?'confirm':'coin');
    render();
  }
  on(choices,'click',e=>{
    const button=e.target.closest('button');
    if(button)choose([...choices.children].indexOf(button));
  });
  on(find('.playfield'),'click',()=>{
    if(scene || part===lines.length)choose(0);
  });
  render();

  function frame(c,t,dt) {
    age+=dt;
    c.save();
    c.translate(-406,-152); c.scale(2,2);
    drawStreet(c,'lady',t);
    c.restore();
    let copX=398, copY=161, ladyX=225, ladyY=163, face='left', copStep=0, ladyStep=0;
    let cabX,boarded=false,copPose=null,soapyPose=null,soapyDir='right',ladyDir='left';
    const stride=1+Math.floor(age*8)%2, progress=Math.min(1,age/.65);
    if(scene) {
      c.fillStyle='#efac5426';c.fillRect(0,0,480,270);
      const {script,beat}=scene;
      const leaving=script===goodnight || script===cab;
      const pulse=Math.sin(Math.PI*progress);
      if(beat>0 && script!==cab) {
        copX=beat===1?398-progress*68:330;
        if(beat===1 && progress<1)copStep=stride;
        if(script===shavingCup)face='up';
        if(beat===1 && progress>.55 && (script===directions || script===soup))copPose={hand:[10,-15]};
      }
      if(leaving) {
        ladyX+=(script===cab?3:42)*(beat===0?progress:1);
        if(beat===0 && progress<1 && script===goodnight)ladyStep=stride;
        if(beat===1)ladyDir='right';
        if(beat===1 && script===cab) {
          cabX=310+340*(1-clamp(age/1.14,0,1))**2;
          copPose={hand:[8,-22+3*Math.sin(age*14)]};
        }
        if(beat===2) {
          const motion=departure(script,age);
          ({ladyX,copX,cabX,boarded=false,ladyY=163}=motion);
          if(motion.walking)ladyStep=stride;
          ladyDir='right';
          if(script===goodnight) {face='right';copStep=ladyStep;}
          if(script===cab && age>1.91)soapyDir='left';
          // Leave the reply readable after its speaker has moved away.
          bubble.classList.toggle('recalled',age>.32);
        }
        if(cabX!==undefined && cabX!==310 && cabX>-54 &&
           Math.floor(age*4)!==Math.floor((age-dt)*4))host.sound.play('hooves');
        if(beat===2 && (script===goodnight || age<.56) &&
           Math.floor(age*6)!==Math.floor((age-dt)*6) && ladyStep)host.sound.play('step');
      }
      if(beat===2) {
        if(script===directions)soapyPose={hand:[6,-23-5*pulse],hatLift:5*pulse};
        if(script===soup)soapyPose={hand:[-2,-19+Math.sin(age*16)]};
        if(script===shavingCup)soapyDir=ladyDir='up';
        if(script===doorman)copY+=3*pulse;
      }
    }
    if(copX<500)actor(c,'cop',copX,copY,2,face,t,copStep,copPose);
    const turned=part===lines.length||scene;
    const walking=!scene&&part>0&&age<.46;
    const shift=walking?(1-age/.46)*17:0;
    actor(c,'soapy',107+part*17-shift,164,3,soapyDir,t,walking?stride:0,soapyPose);
    if(cabX!==undefined && cabX>-54)drawCab(c,cabX,boarded,t);
    if(!boarded && ladyX<505)actor(c,'lady',ladyX,ladyY,3,ladyStep?'right':turned?ladyDir:'up',t,ladyStep,
      ladyY<163?{noShadow:true}:null);
    if(part===lines.length || (scene?.beat===0 && scene.script===soup)) {
      c.fillStyle='#20162b';c.fillRect(238,69,9,20);
      c.fillStyle='#ffdb80';c.fillRect(240,71,5,10);c.fillRect(240,83,5,4);
    }
  }
  return run(frame,(key,confirm,repeat)=>{
    if(confirm) choose(selected);
    else if(scene || part===lines.length) return false;
    else if(['arrowup','w','arrowleft'].includes(key)) highlight((selected+2)%3);
    else if(['arrowdown','s','arrowright'].includes(key)) highlight((selected+1)%3);
    else if(/^[123]$/.test(key) && !repeat) choose(Number(key)-1);
    else return false;
    return true;
  });
}
