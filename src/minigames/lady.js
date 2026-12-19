import { drawStreet } from '../art/street.js';
import { drawActor } from '../art/actors.js';
import { stage } from './stage.js';

// Each polite line opens a possible scene. These replies stay in Soapy's
// imagination so the actual encounter still belongs to the main story.
const directions = [
  ['女子','您是要问路吧？麦迪逊广场就在那头。'],
  ['警察','我正要去广场巡夜。来，我带您走。','警察走过来，热心地指了指来路。'],
  ['苏比','折腾了半夜，倒请了位警察送我回长椅。','苏比仿佛又听见了喷泉的水声。'],
];
const doorman = [
  ['女子','晚上好！您是对面餐厅新来的领班吧？'],
  ['警察','劳驾，领班先生。替这位小姐开个门。','警察看了一眼苏比那条笔挺的黑领带。'],
  ['苏比','那家餐厅？我连自己那半扇门都没挤进去。','苏比低头看了看那双不争气的鞋。'],
];
const shavingCup = [
  ['女子','您也喜欢？买两只还送一把剃须刷呢。'],
  ['警察','我跟您合买，先生。刷子归谁？','巡警凑到橱窗前，认真盘算起来。'],
  ['苏比','刷子归您。至于我的那份钱……也归您出吧。','苏比摸了摸两个空口袋。'],
];
const soup = [
  ['女子','您自己倒冻得直哆嗦。警官，快来！'],
  ['警察','跟我走，先生。街口的救济所有一大锅热汤。','苏比赶紧伸出双手，等来的却是一张汤票。'],
  ['苏比','喝完那碗汤，他们大概就问到我祖父了。','一本厚厚的登记簿在苏比眼前翻开。'],
];
const cab = [
  ['女子','太好了！咱们顺路，一起坐吧。'],
  ['警察','车夫！这位先生要雇你的车。','巡警吹了声口哨，车轮声由远及近。'],
  ['苏比','劳驾，车钱能用三份旧报纸抵吗？','苏比想起了留在长椅上的全部家当。'],
];
const goodnight = [
  ['女子','晚安，先生。愿您今晚做个好梦。'],
  ['警察','晚安！回家路上当心脚下。','警察也点了点头，转身继续巡街。'],
  ['苏比','好梦倒有一个。梦见那位警官又走回来了。','脚步声渐渐远了，谁也没回头。'],
];

export const lines = [
  {
    prompt:'怎么开口，才显得没规矩？',
    options:[['劳驾，小姐。',directions],['哟，'],['晚上好。',doorman]],
  },
  {
    prompt:'她正看着橱窗。说句多管闲事的话。',
    options:[['那只杯子真漂亮。',shavingCup],['天冷，您当心着凉。',soup],['一个人逛街多没意思。']],
  },
  {
    prompt:'再冒失一点，让她忍不住叫警察。',
    options:[['要不要跟我去找点乐子？'],['要我替您叫辆马车吗？',cab],['打扰了，祝您晚安。',goodnight]],
  },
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
.episode .speech.spoken:after {display:none}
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

function actor(c,name,x,y,scale,dir,t,step=0) {
  c.save();c.translate(Math.round(x),y);c.scale(scale,scale);
  drawActor(c,name,0,0,dir,step,t);
  c.restore();
}

export default function mount(host) {
  const {find,on,run}=stage(host,'挑最冒失的话，让她叫警察',content,css);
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
    bubble.classList.toggle('spoken',!round);
    bubble.classList.toggle('reply',false);
    bubble.classList.toggle('policeman',false);
    bubble.textContent=spoken || '只要她一喊，警察就会过来。';
    bubble.style.left=(17+Math.min(2,part)*3.5)+'%';
    title.textContent=round?'心里排练　'+(part+1)+' / 3':'苏比';
    if(!round) {
      msg.textContent='话一出口，苏比就竖起耳朵，等着听那声尖叫。';
      note.textContent='';
      choices.innerHTML='<button class="final">看看她的反应　▸</button>';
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
    const [who,text,action]=scene.script[scene.beat];
    title.textContent='想象中　'+who;
    msg.textContent=action || '苏比试着说：“'+scene.phrase+'”';
    note.textContent='';
    bubble.textContent=text;
    bubble.style.left=who==='女子'?'40%':who==='警察'?'44%':(17+part*3.5)+'%';
    bubble.classList.toggle('spoken',who!=='苏比');
    bubble.classList.toggle('reply',who==='女子');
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
    let copX=398, ladyX=225, face='left', copStep=0, ladyStep=0;
    const stride=1+Math.floor(age*8)%2, progress=Math.min(1,age/.65);
    if(scene) {
      c.fillStyle='#efac5426';c.fillRect(0,0,480,270);
      if(scene.beat>0) {
        const departing=scene.beat===2 && scene.script===goodnight;
        copX=departing?330+progress*78:scene.beat===1?398-progress*68:330;
        if(departing) face='right';
        if((scene.beat===1||departing)&&progress<1)copStep=stride;
        if(scene.script===shavingCup)face='up';
      }
      if(scene.script===goodnight || scene.script===cab) {
        ladyX+=42*(scene.beat===0?progress:1);
        if(scene.beat===0&&progress<1)ladyStep=stride;
      }
    }
    actor(c,'cop',copX,161,2,face,t,copStep);
    const turned=part===lines.length||scene;
    actor(c,'lady',ladyX,163,3,ladyStep?'right':turned?'left':'up',t,ladyStep);
    const walking=!scene&&part>0&&age<.46;
    const shift=walking?(1-age/.46)*17:0;
    const lookingBack=scene?.beat===2 && scene.script===directions;
    actor(c,'soapy',107+part*17-shift,164,3,lookingBack?'left':'right',t,walking?stride:0);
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
