import { endings } from './detour.js';
import { drawPrint } from './art/prints.js';

const ids=Object.keys(endings);
const ticket='在广场喷泉边拾五分硬币，在西餐厅地毯下找到晚报。';
const shop='听赞美诗前，到第六大道的金星彩票店。走过了可以从地图返回。';
const notes={
  original:{
    place:'布莱克韦尔岛', time:'入冬的第一场雪', alt:'铁窗外的夜航船，窗台上的旧帽子和红围巾',
    hint:'教堂里漏出几声琴音。苏比想要的那间暖屋子，谁会替他安排？',
    steps:['砸窗、逃单、纠缠路人、闹事或偷伞，任意一项都会留下违法记录。','沿主线走到老教堂，听完赞美诗。','写完手记，跟随警察走进治安法庭。']
  },
  job:{
    place:'市政厅', time:'来年冬天，下午五点', alt:'夕阳下，小男孩在市政厅的台阶前等信差苏比下班',
    hint:'金星彩票店前，人人都踮起脚尖望着窗口。只有一个人低着头。',
    steps:[ticket,'听琴前去第六大道的金星彩票店。先「问问男孩」，选「送他回家」。','在榆树街，敲两盏灯下的蓝门。']
  },
  rich:{
    place:'苏比的旅馆', time:'深夜，仍有空房', alt:'旅馆前台的黄铜钥匙和一只金色的铃',
    hint:'广场喷泉边的一点亮光，值多少钱？百老汇西餐厅门口的晚报上，也许有答案。',
    steps:[ticket,shop,'买票时没有违法记录。选「排队买票」，再付五分买一张。']
  },
  seized:{
    place:'金星彩票店', time:'兑奖前一刻', alt:'桌上的七三一号中奖彩票、钢笔和手铐，签名处一片空白',
    hint:'售票员只看号码。站在他身后的警察，认的却是人。',
    steps:[ticket,shop,'买票前已砸窗、逃单、纠缠路人、闹事或偷伞，任一项即可。排队付五分买票。']
  },
  trade:{
    place:'教堂外的雪道', time:'次日清晨', alt:'雪地里笔直的两道车辙，货车上放着工具箱',
    hint:'雪茄店旁贴了张招工告示。教堂外的雪地上，两行车辙一深一浅。',
    steps:['在雪茄店旁读施工告示。','到老教堂外调查车辙，听琴前去找车夫。','选「停稳车，检查左后轮」。']
  },
  grace:{
    place:'街角小饭馆', time:'清晨六点，开门营业', alt:'窗前新煎的松饼和热气腾腾的杯子',
    hint:'有人记得是谁洗净了那摞盘子。也有人记得，那把黑伞是怎么回到主人手里的。',
    steps:['整晚守法。在小饭馆选「洗碗换一顿晚餐」。','到雪茄店，选「帮忙寻找失主」。','在老教堂听完赞美诗，写完手记。']
  },
  dawn:{
    place:'皮货行门前',time:'次日清晨',alt:'晨光里的皮货行，苏比站在店门口敲门',
    hint:'没有人替苏比安排明天。他还记得，从前有位老板问过他，会不会赶车。',
    steps:['整晚不留下违法记录。','在饭馆选「不进饭馆，沿街走」，或在雪茄店选「不碰伞，继续走」。选一处或两处都行。','到老教堂听完赞美诗，写下明早的打算。']
  }
};
const number=i=>String(i+1).padStart(2,'0');
const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3"/></svg>';
const print='<canvas width="320" height="180"></canvas>';

export function validAlbumCode(value){
  return value.trim().toLowerCase()==='zhinengsiwei';
}

export function collection(seen,allOpen=false){
  return `<section class="album" role="dialog" aria-label="结局图鉴">
    <header><h2>结局图鉴</h2><span>NEW YORK　·　1900s</span>
      <form class="album-code" hidden>
        <input aria-label="图鉴作弊码" placeholder="输入作弊码" maxlength="48" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
        <button type="submit">解锁</button><output role="status"></output>
      </form>
      <button class="code-switch" type="button">${allOpen?'恢复原进度':'输入作弊码'}</button>
      <div aria-live="polite">${allOpen?'已全开':'已收集'}　<b>${seen.size}</b> / ${ids.length}</div><button data-do="close" aria-label="关闭结局图鉴">×</button>
    </header>
    <div class="leaves">
      <figure><button class="photograph" data-zoom>${print}<span>放大看图</span></button><figcaption></figcaption></figure>
      <article aria-live="polite"></article>
    </div>
    <nav aria-label="切换结局">
      <button data-step="-1" aria-label="上一页">‹</button>
      ${ids.map((id,i)=>`<button data-page="${i}" aria-label="${number(i)} ${seen.has(id)?endings[id][1]:'尚未解锁'}">
        ${print}${seen.has(id)?'':lock}<b>${number(i)}</b></button>`).join('')}
      <button data-step="1" aria-label="下一页">›</button>
    </nav>
  </section>`;
}

export function storyPage(id,unlocked){
  const {hint,steps}=notes[id], [kind,title,copy]=endings[id];
  return `<div class="postmark" aria-hidden="true">NEW YORK<i>★</i>U. S. A.</div>
    <small>Nº ${number(ids.indexOf(id))}　─　${unlocked?kind:'未收集'}</small>
    <h3>${unlocked?title:'尚未解锁'}</h3>
    ${unlocked?`<p>${copy}</p><h4>关键选择</h4><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>`:
      `<h4>街角线索</h4><p>${hint}</p><footer>走到这个结局后，照片和关键选择会留在这里。</footer>`}`;
}

export function caption(id,unlocked){
  if(!unlocked)return `${lock}　未寄出的明信片`;
  const {place,time}=notes[id];
  return `${place}<span>${time}</span><button data-watch="${id}" aria-label="回看${endings[id][1]}">▶ 回看剧情</button>`;
}

export function mountAlbum(panel,seen,preferred,allOpen,setAllOpen){
  const root=panel.querySelector('.album'), photo=root.querySelector('.photograph');
  const pages=[...root.querySelectorAll('[data-page]')];
  const picture=photo.querySelector('canvas').getContext('2d');
  let current=0,cover;
  const form=root.querySelector('.album-code'), input=form.querySelector('input');
  const toggle=root.querySelector('.code-switch'), error=form.querySelector('output');
  function editCode(editing){
    form.hidden=!editing;
    root.querySelector('header span').hidden=editing;
    toggle.textContent=editing?'取消':'输入作弊码';
    input.value='';
    error.textContent='';
    (editing?input:toggle).focus({preventScroll:true});
  }
  toggle.onclick=()=>allOpen?setAllOpen(false,ids[current]):editCode(form.hidden);
  // Keep typing and cursor movement out of the game's keyboard shortcuts.
  form.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'&&!e.isComposing){e.preventDefault();editCode(false);}
  };
  input.oninput=()=>{error.textContent='';};
  form.onsubmit=e=>{
    e.preventDefault();
    if(!validAlbumCode(input.value)){
      error.textContent='作弊码不正确';
      input.focus();input.select();
      return;
    }
    setAllOpen(true,ids[current]);
  };
  for(const [i,page] of pages.entries()){
    const canvas=page.querySelector('canvas'),ctx=canvas.getContext('2d');
    if(seen.has(ids[i]))drawPrint(ctx,ids[i]);
    else if(cover)ctx.drawImage(cover,0,0);
    else {drawPrint(ctx);cover=canvas;}
  }
  function show(index){
    current=(index+ids.length)%ids.length;
    const id=ids[current],unlocked=seen.has(id),note=notes[id];
    root.classList.toggle('sealed',!unlocked);
    pages.forEach((button,i)=>button.setAttribute('aria-current',String(i===current)));
    picture.drawImage(pages[current].querySelector('canvas'),0,0);
    photo.disabled=!unlocked;
    photo.setAttribute('aria-label',unlocked?'放大查看，'+note.alt:'照片尚未解锁');
    root.querySelector('figcaption').innerHTML=caption(id,unlocked);
    root.querySelector('article').innerHTML=storyPage(id,unlocked);
  }
  function zoom(){
    if(photo.disabled)return;
    const large=root.classList.toggle('enlarged');
    photo.querySelector('span').textContent=large?'返回图鉴':'放大看图';
    photo.setAttribute('aria-label',large?'返回图鉴':'放大查看，'+notes[ids[current]].alt);
    if(large)photo.focus({preventScroll:true});
  }
  root.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.hasAttribute('data-page'))show(Number(b.dataset.page));
    else if(b?.dataset.step)show(current+Number(b.dataset.step));
    else if(b===photo)zoom();
  };
  show(Math.max(0,seen.has(preferred)?ids.indexOf(preferred):ids.findIndex(id=>seen.has(id))));
  return key=>{
    if(!form.hidden&&key==='escape'){editCode(false);return true;}
    if(root.classList.contains('enlarged')){
      if(['escape','enter',' ','e'].includes(key))zoom();
    }else if(key==='arrowleft'||key==='arrowright'||(/^[1-9]$/.test(key)&&Number(key)<=ids.length)){
      show(key==='arrowleft'?current-1:key==='arrowright'?current+1:Number(key)-1);
      root.closest('#game').focus({preventScroll:true});
    }
    else if(['enter',' ','e'].includes(key))zoom();
    else if(key==='escape')return false;
    return true;
  };
}
