import { drawActor } from './art/actors.js';
import { drawStreet } from './art/street.js';
import { drawPlace } from './art/places.js';

const team = [
  ['林靖涛','负责把小说改写成九场剧本，搭建了游戏的代码框架，把街区探索、人物对话和小游戏串在一起。我还制作了《报纸御寒》和《体面绅士》。'],
  ['齐贺一','我在原著结局之外新增了五个结局，设计了彩票店和修车两条支线，给苏比留了六次改主意的机会。我制作了《纽约舞王》《反向潜行》《遗忘的旋律》和《热汤的价钱》四个小游戏，还做了倒叙片头、人物动态表情、结局图鉴和《第二年春天》彩蛋。'],
  ['刘梓昱','我制作了原著路线中的《精准投掷》《最后的晚餐》和《错误的对话》，以及善意路线中的五个小游戏。我为原著路线的这三关各设计了一项隐藏成就，还开发了通关后的自由选关和结局回看功能。我也修复了人物相互遮挡和退出小游戏后违法记录丢失的问题。']
];

export const pages = [
  {
    label:'故事与设计', title:'要是警察偏偏不抓你呢？', scene:'park', guest:'boy',
    paragraphs:[
      '读欧·亨利的《警察与赞美诗》时，我们觉得最有意思的是苏比砸橱窗的那一幕。他砸完玻璃，居然还站在原地等警察。冬天快到了，他想进监狱住上三个月，好有个地方吃饭、睡觉。',
      '我们想让玩家也替苏比着急一回。你亲手调好角度，瞄准橱窗，把石头扔出去。玻璃碎了，警察也来了，可他认定砸窗的人早就跑了，转身去追一个正赶电车的人。你扔得再准，苏比的计划还是落了空。',
      '我们把苏比这一夜走过的地方画成了像素街景，让玩家从麦迪逊广场一路走到老教堂。我们保留了原著的结尾，也在沿途留了六次改主意的机会。比如在橱窗前，你可以把那块石头铺回路面，让赶电车的人少摔一跤。'
    ]
  },
  {
    label:'AI 工具与用法', title:'我们怎么用 Codex 一起做游戏', scene:'restaurant', guest:'host',
    paragraphs:[
      '我们三个人都用 Codex，选的模型是 GPT-6.3 Astra。改剧本时，我们让它把原著里的长段叙述拆成旁白和独白。苏比心里那些小算盘，还是让他自己说出来最有意思。',
      '我们先用 Codex 写好进出关卡的代码，再分头做拼图、写对话、给舞步配节拍。每个人开工时都会让它先读一遍已有的代码，这样各自做出来的小游戏就能沿用同一套人物和街景。',
      '结局多了，轮流试玩也容易漏掉几种走法。我们把通往六个结局的选择列出来，让 Codex 写成测试脚本，在浏览器里逐条跑一遍。我们再回看剧情，检查人物说的话和苏比做过的事能不能对上。'
    ]
  },
  {
    label:'创作过程', title:'从九场戏到六个结局', scene:'theater', guest:'gent',
    paragraphs:[
      '最初，我们只打算让玩家跟着苏比走完小说里的这一夜。我们把故事改写成九场戏，从傍晚的麦迪逊广场写到第二天早上的法庭，保留了欧·亨利那个让人哭笑不得的结尾。',
      '我们从剧本里挑出八段情节，三个人分头做成了小游戏。苏比想进西餐厅，玩家帮他整理领带、掸掉灰尘。路上碰见姑娘，玩家替他想怎么开口。到了教堂，玩家跟着琴声哼出那首赞美诗。',
      '八关玩下来，我们才发现，玩家能决定石头往哪儿扔，却不能决定要不要扔。于是我们给苏比留了六次改主意的机会，做出了可以洗碗换饭、帮人还伞的善意路线。加上彩票店和修车两条支线，原来的一个结局变成了六个。'
    ]
  },
  {
    label:'试玩与修改', title:'为什么苏比拿起叉子才长出胳膊？', scene:'diner', guest:'waiter',
    paragraphs:[
      '最早那版里，鼠标一点，食物就粘到了叉子上。我们补了动画，结果苏比一伸手，袖子和胳膊才跟着出现。后来我们先画好他的上身和双臂，再让他拿起叉子，叉住食物送到嘴边，吃完把叉子放回桌上。',
      '试玩《错误的对话》时，我们选了“劳驾，小姐”，屏幕上就打了个叉。好好打招呼怎么还错了？我们给六句客气话各写了一小段想象中的剧情。现在选这句话，苏比会想象警察热心地走过来给他指路。',
      '多了支线以后，苏比明明捡到了五分钱，吃完饭却还说自己身无分文。我们让他隔着衣袋捏了捏那枚硬币，承认自己只有五分钱，付不起这顿饭。'
    ]
  },
  {
    label:'创作体会', title:'一把伞为什么要做两遍？', scene:'umbrella', guest:'lady',
    paragraphs:[
      '刚做善意路线时，玩家点一下“帮忙寻找失主”，看完几句对白，伞就还了。可要是选择拿走这把伞，玩家得留心身后那位先生的脚步，一步一步把他引到警察跟前。两条路放在一起玩，我们才发现自己把好玩的部分都留给了捣乱的苏比。',
      '我们又回去读了一遍对白，发现失主提过伞柄上有个月牙形的缺口。我们请 AI 写代码，把这道缺口画出来，再让玩家拿着伞，对照三张招领单，找出哪位失主说的细节都对得上。',
      'AI 帮我们很快做出了第二版，让我们有时间把两版都玩一遍。现在我们请它写一段新剧情之前，会先想清楚一个问题。等这场戏演完，玩家会记得自己亲手做过什么？'
    ]
  },
  {label:'小组分工',title:'我们三个人是怎么分工的？',scene:'restaurant',guest:'gent',team}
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
  const park=scene==='park', x=park?231:300;
  c.translate(100-x,-82);
  if(park)drawPlace(c,scene,1);
  else drawStreet(c,scene,1);
  drawActor(c,'soapy',x-30,168,'right');
  drawActor(c,guest,x+28,168,'left');
}
