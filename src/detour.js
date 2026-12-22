import { charges } from './routes.js';
export { charges };

// Side streets keep the main chapter and stage intact so leaving the shop,
// loading a save, or revisiting a clue cannot undo an earlier action.
export const endings={
  original:['原著结局','如愿以偿','他刚刚决定明早去找份工作，法官便替他安排好了三个月的住处。'],
  job:['完美结局','晚了一步','再过一个冬天，小男孩还会在五点钟来等苏比。这回，是等他下班。'],
  rich:['富豪结局','五分换五万','苏比买下了一家小旅馆。最冷的那几晚，门房总按吩咐，给没带行李的客人留两间空房。'],
  seized:['落网结局','差一个签名','奖金栏里，五万元整。领取人一栏，空白。倒是警察的登记簿上，苏比的名字写得清清楚楚。'],
  trade:['手艺人结局','直了的车辙','第二天早晨，雪地上多了两道笔直的车辙。苏比坐在车夫旁边，手里提着自己的工具箱。'],
  grace:['善意结局','从未走远','这回，苏比有了一个非得早起的理由。小饭馆的门，清晨六点开。'],
  dawn:['守法结局','明天见','昨晚，苏比在街上等人来敲他的肩膀。今天一早，轮到他自己去敲门了。'],
};

export const sidePoints={
  lottery:{x:176,y:165},cart:{x:78,y:166},
  child:{x:139,y:176},queue:{x:269,y:199},
  redDoor:{x:126,y:169},greenDoor:{x:248,y:169},blueDoor:{x:370,y:169}
};

export function sidePlace(g) {
  if(!g.state?.side)return g.room.place;
  if(['repair','fix','trade'].includes(g.state.side))return '教堂外的货车';
  if(g.state.side==='escort'||g.state.side==='late'&&g.cue==='door')return '榆树街';
  return '金星彩票店';
}

// The shop stays on Sixth Avenue. The chapter tracks how late it is,
// even when the player returns to an earlier street.
export const shopStreet=2;
export function openShop(s) {
  return s.chapter>=shopStreet && s.chapter<=7 && ['task','exit'].includes(s.stage) &&
    s.found?.includes('fountain') && s.found.includes('mat');
}
export function canRepair(s) {
  return s.chapter===7 && s.stage==='task' && s.found?.includes('pit') && s.found.includes('wheel');
}
export function readSide(s,key) {
  if(canRepair(s) && ['repair','fix','trade'].includes(key))return key;
  if(!openShop(s))return;
  if(['shop','escort','late','job','purchase'].includes(key))return key;
  if(key===(charges(s).length?'seized':'rich'))return key;
}

export function lead(s={}) {
  const coin=s.found?.includes('fountain'), news=s.found?.includes('mat');
  if(s.chapter>7 || !['task','exit'].includes(s.stage))return '';
  if(openShop(s))return '五分硬币和晚报都在。金星彩票店在第六大道拐角，九点停售。';
  if(coin&&news)return '五分硬币和晚报都在。到了第六大道，先找金星彩票店。';
  if(news)return '彩票五分一张。麦迪逊广场的喷泉边好像有什么在发亮。';
  if(coin)return '五分能买什么？百老汇西餐厅门口，地毯下露出一角晚报。';
  if(s.chapter===shopStreet)return '广场的喷泉和西餐厅的地毯，也许值得回去看看。';
  return '';
}

export const choices={
  child:['哭泣的男孩','牵起他的手，就得让出队伍里的位置。谁也不会替你留票。',['送他回家','先回队伍看看']],
  queue:['下一张，五分','买下这张票就会进入尾声。队伍旁边，那个孩子还在抹眼泪。',['付五分，买一张','先不买']],
  repair:['偏斜的车辙','车夫急着把工具运到招工的工地。车身不歪，唯独左后轮每转一圈就晃一下。',['停稳车，检查左后轮','替车夫把货挪到右边','先去听琴']],
};

export function sideTargets(s) {
  if(s.side==='shop')return [['child','问问男孩'],['queue','排队买票'],['back','离开彩票店']];
  if(s.side==='escort')return [['redDoor','敲红门'],['greenDoor','敲绿门'],['blueDoor','敲蓝门']];
  return [];
}

const welcome=[
  ['', '晚报上的金星招牌就在眼前。队伍绕了半条街，卖票人把最后一卷票放上了柜台。'],
  ['售票员','五分一张，揭开就见分晓！头奖五万元，还没人领走。老教堂敲九点，关窗！'],
  ['', '队尾空出一个位置。煤气灯下，一个小男孩正用袖子拼命擦眼睛。'],
];
const boy=[
  ['小男孩','我一松手，妈妈就不见了。先生，您能带我回家吗？'],
  ['苏比','住哪条街，记得吗？'],
  ['小男孩','就在榆树街。门是蓝的，门口有两盏灯。爸爸留着它们等我。'],
  ['', '身后有人问，先生，您到底排不排？'],
];
const late=[
  ['小男孩','就是这儿！灯都还亮着！','door'],
  ['', '门开了。苏比把孩子交到管家手里，赶回彩票店时，原先站在他身后的洗衣妇已排在他前面。','late'],
  ['售票员','第七三一号！五万元！太太，恭喜您！','winner'],
  ['', '她把围裙上的肥皂沫擦了又擦，才敢去接那张票。苏比低头看看自己掌心里的五分钱。'],
  ['苏比心想','好吧。今晚至少有一位不必再洗冷水衣裳了。'],
  ['小男孩','爸爸，就是这位先生！','parents'],
  ['', '孩子的父母刚从警署找回来。父亲是市政局长，母亲主持着全城的公立学校。两人沿街追了他好几条路。'],
  ['母亲','您带他回来时，连姓名也没留下。孩子只记得这条红围巾。'],
  ['市政局长','市政厅收发室正缺个可靠的信差。每星期六发薪，有间朝南的宿舍。您肯来吗？'],
  ['苏比','我只想打听一件事。明天，几点上班？'],
  ['', '那枚五分硬币到底还是花出去了。第二天一早，苏比用它坐了头一班电车。','bell'],
];
function purchase(s) {
  const crimes=charges(s);
  return [
    ['', '苏比把五分硬币推进小窗。卖票人沿着齿孔一撕，递出来一张七三一号。','coin'],
    ['售票员','您把封条揭开。让我看看……金星，金星，又一颗金星！','ticketWin'],
    ['售票员','头奖五万元！在这儿签个字，这张支票就是您的了。'],
    ...(crimes.length?[
      ['', '钢笔尖还差一根头发就落到纸上。一只戴着白手套的手先按住了彩票。','caught'],
      ['警察','苏比先生，有人认出您了。'+crimes.join('、')+'。先跟我走一趟吧。'],
      ['', '警察收走了那张还没兑付的彩票，给苏比戴上手铐。窗里的人抽回了支票。'],
      ['苏比心想','找了他一晚上。他可真会挑时候。'],
    ]:[
      ['', '门口的警察摘了帽子。苏比一哆嗦，墨水险些滴到袖口。','salute'],
      ['警察','恭喜您，先生。借过一下，我也想买一张。'],
      ['', '苏比签好名字，领走了五万元。头一晚，他向旅馆要了一张床，特意嘱咐不要叫早。'],
      ['苏比心想','我想睡到春天。'],
    ])
  ];
}
const fix=[
  ['', '苏比请车夫拉紧手刹，用木块垫住车轮。他指着左后轮，轮毂上的销子已经松脱了。'],
  ['车夫','嘿，真叫你说中了！工具箱里还有一根新的。'],
  ['', '车子重新上路，两道车辙终于平行了。','fixed'],
  ['车夫','雪茄店旁那块招工牌，正是我挂的。明早跟我去车场吧，修车的活儿常年都有。'],
  ['苏比','劳驾，把牌子摘了吧。省得明早有人白跑一趟。'],
];

function ask(g,key) {
  g.question=key;
  g.mode='choice';
  g.effects.update();
}
function scene(g,key) {
  if(key)g.state.side=key;
  else delete g.state.side;
  g.cue='';g.line=null;
  g.checkpoint(g.state.stage);
}
export function enterSide(g,key,arriving=false) {
  scene(g,key);
  const p=g.player;
  const work=['repair','fix','trade'].includes(key);
  // A saved lottery visit can be resumed from any later chapter.
  if(!work)g.location=shopStreet;
  g.effects.music(work?'church':key==='seized'?'silent':key==='job'?'church':'restaurant');
  Object.assign(p,{x:work?105:key==='escort'?57:201,y:184,step:0,dir:work?'left':'right'});
  if(Object.hasOwn(endings,key)) {
    g.mode='epilogue';
    g.effects.sound(key==='seized'?'bootNear':'bell');
    return g.effects.update();
  }
  if(key==='shop')return arriving?g.talk(welcome,()=>g.walk()):g.walk();
  if(key==='escort')return g.walk();
  if(key==='repair')return ask(g,'repair');
  const result=key==='fix'?'trade':key==='late'?'job':charges(g.state).length?'seized':'rich';
  const lines=key==='fix'?fix:key==='late'?late:purchase(g.state);
  g.talk(lines,()=>enterSide(g,result));
}
export function leaveSide(g) {
  scene(g,null);
  g.enter(g.location);
}
export function useSide(g,id) {
  if(id==='lottery')return enterSide(g,'shop',true);
  if(id==='cart')return enterSide(g,'repair');
  if(id==='back')return leaveSide(g);
  if(id==='queue')return ask(g,'queue');
  if(id==='child'){
    Object.assign(g.player,{x:164,y:177,dir:'left'});
    return g.talk(boy,()=>ask(g,'child'));
  }
  if(id==='blueDoor')return enterSide(g,'late');
  g.talk([['小男孩',id==='redDoor'?'这家也是两盏灯，可门的颜色不对。':'这里就一盏灯。我们家有两盏，门是蓝的。']],()=>g.walk());
}
export function choose(g,index) {
  if(g.mode!=='choice'||!Number.isInteger(index)||!choices[g.question][2][index])return;
  if(g.question==='repair'){
    if(index===0)return enterSide(g,'fix');
    if(index===1)return g.talk([['车夫','货挪了，轮子还在晃。您再瞧瞧那道车辙。']],()=>ask(g,'repair'));
    return leaveSide(g);
  }
  if(index===1)return g.walk();
  enterSide(g,g.question==='child'?'escort':'purchase');
}
