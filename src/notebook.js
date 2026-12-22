import { drawActor } from './art/actors.js';
import { drawStreet } from './art/street.js';
import { drawPlace } from './art/places.js';
import { drawOpening } from './art/opening.js';
import { drawDetour } from './art/detour.js';

const team = [
  ['林靖涛','我把小说改编成游戏剧本，搭建了整体代码框架，还制作了前两关《报纸御寒》和《体面绅士》。后期，我根据剧情为各个场景配乐，重绘了苏比在长椅上侧睡和对着玻璃整理衣装的特写。'],
  ['齐贺一','我设计了主线的六次选择、彩票店和修车两条支线，在原著之外新增了包括《明天见》在内的六个结局。我制作了《纽约舞王》《反向潜行》《遗忘的旋律》和《热汤的价钱》，还负责片头、动态表情、结局图鉴、《第二年春天》彩蛋和在线试玩版。'],
  ['刘梓昱','我制作了《精准投掷》《最后的晚餐》《错误的对话》及各自的隐藏成就，还做了五个善意小游戏。我开发了自由选关和剧情回看，修复了人物遮挡和退出小游戏后违法记录丢失的问题。']
];

export const pages = [
  {
    label:'故事与设计', title:'砸得这么准，怎么还没被抓？', scene:'window', guest:'cop',
    paragraphs:[
      '冬天快到了。欧·亨利笔下的苏比想在监狱里住上三个月，至少有张床，有口热饭。读到这里，我们觉得《警察与赞美诗》特别适合做成游戏。平时玩游戏要躲警察，这回得想办法让警察抓住自己。',
      '拿砸橱窗这场戏来说。你调好角度，扔出石头，玻璃碎了。苏比站在原地，等着领功。警察一看，哪有砸完玻璃还不跑的？转身去追赶电车的人了。',
      '做完这关，我们又想，玩家都能决定石头往哪儿飞了，为什么不能决定扔不扔？于是，同一块石头有了第二种用法。把它铺回路面，那个赶电车的人就能平平安安跑过去。'
    ]
  },
  {
    label:'AI 工具与用法', title:'让 Codex 接着上一位同学的代码写', scene:'umbrella', guest:'lady',
    paragraphs:[
      '我们三个人分头用 Codex 开发，组里用到的模型包括 GPT-6.3 Astra。写剧本时，我们让它把小说里的长段叙述拆开，街上发生的事交给旁白，想进监狱的那点小算盘留给苏比自己说。',
      '接手别人的关卡时，我们先让 Codex 读已有的代码。比如雪茄店里，拿伞和还伞是两个人做的。拿伞要控制步子，既不能被追上，也不能把人甩掉。还伞该玩什么？',
      '我们翻回对白，找到了伞柄上那道月牙形的缺口。于是请 Codex 用代码画出缺口，再编出三张招领单。玩家得核对伞面、伞柄和丢伞的地点，才能认出失主。前面埋的线索，这下派上了用场。'
    ]
  },
  {
    label:'创作过程', title:'五分钱，能把故事带到哪儿？', scene:'lottery',
    paragraphs:[
      '第一版有九场戏、八个小游戏。林靖涛从长椅上的几张旧报纸做起，刘梓昱接着做砸窗、吃饭和搭话，齐贺一把最后三关从剧院门口一路接到教堂。那时，所有人都会走进同一间法庭。',
      '后来我们在广场喷泉边放了五分硬币，在西餐厅门口藏了一张晚报。两条线索合起来，刚够苏比找到彩票店、买一张票。可轮到他之前，队伍旁边偏偏有个迷路的孩子在哭。',
      '送孩子回家，就得让出队里的位置。留下买票，能不能领走奖金，还要看之前有没有惹过事。光这家小店就有三种结局，加上修车支线和主线的三种收尾，正好七张结局明信片。'
    ]
  },
  {
    label:'试玩与修改', title:'我们剪掉了苏比的笑脸', scene:'opening',
    paragraphs:[
      '录游戏画面时，我们发现苏比躺在长椅上，贴着椅面的那条胳膊像是接歪了。试了几次，我们干脆把睡姿重画了一遍。现在他侧身蜷在长椅上，脸枕着胳膊。风一吹，他睁开眼，把围巾往上拢了拢。',
      '小饭馆也出过类似的笑话。苏比一拿叉子，胳膊才跟着长出来。后来我们先画好上身和双臂，再让他伸手拿叉子，吃完放回桌上。',
      '片头原来有个放大的笑脸，越看越别扭。最后我们把镜头拉回街上。警察转身走了，苏比竟追了两步，伸手想叫住他。再往上，是碎掉的橱窗，接着切到教堂的彩窗。'
    ]
  },
  {
    label:'创作体会', title:'144 种走法都测过，怎么还会错？', scene:'church', guest:'cop',
    paragraphs:[
      '试玩时，我们让苏比一路守法。到小饭馆，他没吃霸王餐，也没留下洗碗，只是饿着肚子走了。可到了教堂，警察照样把他带走了。',
      '我们让 Codex 查记录。游戏记得很准，苏比确实没逃单。可我们自己定的规则是，洗碗和还伞只要少做一件，就走原著结局。连测试脚本也照着这条规则写，六个街口的 144 种组合自然全都通过了。',
      '于是我们把“有没有违法”和“有没有人愿意介绍工作”分开，补上第七个结局《明天见》。AI 能把每条路都跑一遍。可苏比只是路过一家饭馆，凭什么被抓？这得由我们自己回答。'
    ]
  },
  {label:'小组分工',title:'我们三个人是怎么分工的？',scene:'park',team}
];

const number=n=>String(n).padStart(2,'0');

export function notebook(index=0) {
  const page=pages[index];
  const text=page.team
    ?page.team.map(([name,copy])=>`<div class="byline"><b>${name}</b><p>${copy}</p></div>`).join('')
    :page.paragraphs.map(copy=>`<p>${copy}</p>`).join('');
  return `<section class="notebook" role="dialog" aria-labelledby="notes-heading">
    <aside>
      <h2 id="notes-heading">创作手记</h2>
      <nav aria-label="手记目录">${pages.map(({label},i)=>
        `<button data-page="${i}" ${i===index?'aria-current="page"':''}><small>${number(i+1)}</small>${label}</button>`).join('')}</nav>
      <canvas width="200" height="104" aria-hidden="true"></canvas>
    </aside>
    <article>
      <header><h3>${page.title}</h3><button data-do="close" aria-label="关闭创作手记" title="返回首页 Esc">×</button></header>
      <div class="notes-copy" tabindex="0">${text}</div>
      <footer>
        <button data-page="${index-1}" ${index===0?'disabled':''}>←　上一页</button>
        <span>${number(index+1)}　/　${number(pages.length)}</span>
        ${index+1<pages.length?`<button data-page="${index+1}">下一页　→</button>`:'<button data-do="close">返回首页</button>'}
      </footer>
    </article>
  </section>`;
}

export function drawIllustration(canvas,index) {
  const {scene,guest}=pages[index], c=canvas.getContext('2d');
  c.save();
  c.imageSmoothingEnabled=false;
  if(scene==='opening'){
    // The outstretched hand just before the officer leaves the frame.
    c.setTransform(.5,0,0,.5,-23,-15);
    drawOpening(c,7.7,false);
  }else if(scene==='lottery'){
    c.setTransform(.8,0,0,.8,-83,-48);
    drawDetour(c,{mode:'walk',state:{side:'shop'},player:{x:179,y:178,dir:'left'}},0,0,true);
  }else{
    const x=scene==='park'?231:scene==='church'?285:300;
    c.translate(100-x,-82);
    if(scene==='park'||scene==='church')drawPlace(c,scene,1);
    else drawStreet(c,scene,1,{brokenWindow:scene==='window'});
    if(scene==='park'){
      drawActor(c,'boy',x-42,174,'right');
      drawActor(c,'soapy',x,174,'down');
      drawActor(c,'cop',x+42,174,'left');
    }else{
      drawActor(c,'soapy',x-30,168,'right');
      drawActor(c,guest,x+28,168,'left');
    }
  }
  c.restore();
}
