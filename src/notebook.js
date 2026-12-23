import { carryUmbrella, drawActor } from './art/actors.js';
import { drawStreet } from './art/street.js';
import { drawPlace } from './art/places.js';
import { drawOpening } from './art/opening.js';
import { drawDetour } from './art/detour.js';

const team = [
  ['林靖涛','我把小说改编成游戏剧本，搭建了整个游戏的代码框架，还制作了前两关《报纸御寒》和《体面绅士》。后期我根据剧情的变化调整了各场景的配乐，也重新绘制了前两关的人物特写。'],
  ['齐贺一','我在主线里设计了六处选择，写了彩票店和修车两条支线，还为苏比写了六个新结局。我制作了《纽约舞王》《反向潜行》《遗忘的旋律》和《热汤的价钱》，也负责片头、人物表情动画、结局图鉴、《第二年春天》彩蛋和在线试玩版。'],
  ['刘梓昱','我制作了《精准投掷》《最后的晚餐》《错误的对话》及各关的隐藏成就，还做了善意路线中的五个小游戏。我开发了自由选关和剧情回看功能，解决了人物遮挡和退出关卡后违法记录丢失的问题。']
];

export const pages = [
  {
    label:'故事与设计', title:'橱窗前的那块铺路石', scene:'window', guest:'cop',
    paragraphs:[
      '读欧·亨利的《警察与赞美诗》时，我们对苏比砸橱窗的那一幕印象最深。冬天快到了，无处过夜的苏比想进监狱住上三个月。他砸完玻璃，还特意站在原地等警察来抓他。',
      '我们想让玩家也体会一下苏比的心情。你仔细调好角度和力道，好不容易砸中了橱窗，警察却认定砸窗的人早就跑了，转身去追一个正赶电车的路人。',
      '第一版里，玩家能决定把石头往哪儿扔，却不能决定扔不扔。后来我们加了修路的玩法。如果你把这块石头嵌回原处，那个赶电车的人就会从你刚铺好的路面上跑过去。'
    ]
  },
  {
    label:'AI 工具与用法', title:'做这个游戏，AI 帮了哪些忙？', scene:'umbrella', guest:'gent',
    paragraphs:[
      'AI 主要帮我们写代码。我们用的是 Codex，模型包括 GPT-6.3 Astra。剧情怎么改、彩蛋藏在哪儿、小游戏大致怎么玩，还有游戏的像素画风，都是我们三个人先商量好，再交给它实现的。',
      '试玩《反向潜行》时，我们发现苏比站着还好，一走起来，手和伞就错开了。我们让 Codex 改了握伞的动作，又让苏比走几步，用伞尖敲敲地面，看看他的手还会不会松开。',
      '换条路玩，剧情也会对不上。苏比明明在广场捡了五分钱，进了饭馆却说自己一个子儿也没有。还有一次，他一路守法，最后照样被抓了。我们把之前的选择告诉 Codex，让它改对白和结局条件，再走一遍试试。'
    ]
  },
  {
    label:'创作过程', title:'从一条主线到七个结局', scene:'lottery',
    paragraphs:[
      '最初，我们把小说改写成九场戏，从中挑出八段情节做成小游戏。那时，无论玩家在每一关表现得怎么样，苏比最后都会站在法官面前，听他宣判。',
      '后来我们在主线里加了六处选择，又写了彩票店和修车两条支线。苏比在喷泉边捡到一枚五分硬币，又在西餐厅门口发现半页晚报。报上登着金星彩票店的广告，彩票正好五分一张。',
      '排队时，苏比遇到了一个迷路的男孩。送孩子回家就得让出自己的位置，可要是留下来买票，即便中了奖，也可能因为先前砸了橱窗而被警察带走。光是这条支线，我们就写了三个结局。'
    ]
  },
  {
    label:'试玩与修改', title:'我们为什么改了片头', scene:'opening',
    paragraphs:[
      '片头原来有个苏比满脸堆笑的特写。光看这张笑脸，很难猜到他在想什么。后来我们把镜头拉远，让警察也出现在画面里。警察转身要走，苏比反倒追了上去，伸手想叫住他。',
      '回看录屏时，我们发现苏比在长椅上睡觉的姿势很别扭，就重画了这一幕，让他枕着胳膊侧身躺下。小饭馆那场戏里，我们也补画了苏比伸手拿叉子、吃完再把叉子放回桌上的动作。',
      '我们试过把所有人物都画得更细致，放回街景里一看，还是原来的像素小人更协调。最后只在两处保留了精细的画法，一处是苏比蜷在长椅上睡觉，另一处是他对着餐厅的玻璃整理衣着。'
    ]
  },
  {
    label:'创作体会', title:'第七个结局是怎么来的', scene:'church', guest:'cop',
    paragraphs:[
      '有一次试玩，苏比一路上没惹过任何麻烦。经过小饭馆时，他连门都没进，饿着肚子就走了。可等他在教堂外听完赞美诗，写完手记，警察还是把他带走了。',
      '当时，主线中六处选择的 144 种组合都通过了测试。我们请 Codex 查了记录，才发现规则定得有问题。洗碗和还伞这两件事，苏比少做一件就会被捕。测试也按这条规则写，当然查不出问题。',
      '苏比没帮忙洗碗，老板不给他介绍工作倒说得通，可他凭什么要坐牢呢？我们为此补写了第七个结局《明天见》。这一晚，苏比和警察道了别。第二天一早，他自己去敲响了皮货行的门。'
    ]
  },
  {label:'小组分工',title:'小组成员与分工',scene:'park',team}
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
    else drawStreet(c,scene,1,{brokenWindow:scene==='window',umbrellaTaken:scene==='umbrella'});
    if(scene==='park'){
      drawActor(c,'boy',x-42,174,'right');
      drawActor(c,'soapy',x,174,'down');
      drawActor(c,'cop',x+42,174,'left');
    }else if(scene==='umbrella'){
      carryUmbrella(c,x-30,168,'left',1,1,3);
      drawActor(c,guest,x+28,168,'left',2,1);
    }else{
      drawActor(c,'soapy',x-30,168,'right');
      drawActor(c,guest,x+28,168,'left');
    }
  }
  c.restore();
}
