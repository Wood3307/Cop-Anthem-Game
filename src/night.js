import { playable } from './story.js';
import { routes, kind, peaceful } from './routes.js';

export const oldGoal = '想办法被警察逮捕，去岛上度过三个月。';
export const newGoal = '明天一早，去皮货行找一份工作。';

// Left and right pockets of pavement are clear of gates, speakers and the main action.
export const corners = {
  park: [
    ['leaf','一片枯叶','叶子背面有一道长椅的印子。苏比把它夹进手记里，算是签收了霜神的名片。'],
    ['fountain','喷泉边的五分硬币','喷泉边的石缝里卡着一枚五分硬币。苏比把它揣进口袋，隔着布摸了两回。'],
  ],
  restaurant: [
    ['duck','橱窗里的野鸭','菜单上画着一只肥野鸭。苏比隔着玻璃向它点了点头。'],
    ['mat','地毯下的晚报','地毯底下压着半页晚报。金星彩票，五分一张，头奖五万，至今无人中彩。第六大道拐角，今晚九点停售！'],
  ],
  window: [
    ['ticket','半张车票','车票上打了两个洞，正好够苏比透过去，瞧瞧自己走不起的那段路。'],
    ['clock','当铺的挂钟','一排金表，个个走得飞快。只有等警察的这几分钟，一点儿也不肯往前挪。'],
  ],
  diner: [
    ['tag','遗失的伞牌','柜台下压着一张招领单。黑绸伞，铜柄有道月牙形的缺口。下头有两个人签了名。'],
    ['soup','今日例汤','汤里浮着一颗豌豆。伙计端盘子时特地放轻了脚步，唯恐把它惊跑。'],
  ],
  lady: [
    ['petal','卖花人的花篮','一片玫瑰花瓣落进了苏比的袖口。他舍不得掸掉。好些年前，家里也有这么一瓶。'],
    ['mirror','剃须镜','镜子把街角的警察映成了两个。苏比往旁边挪了一步，两个都没瞧他。'],
  ],
  theater: [
    ['bill','戏院的节目单','喜剧，三幕。苏比用指头在纸上添了一行。第四幕在人行道上演，免票。'],
    ['scarf','蓝白围巾','一条蓝白围巾挂在灯柱上，针脚歪歪扭扭地缝了个大写的 Y。'],
  ],
  umbrella: [
    ['brass','伞架旁的铜屑','伞架的钉子上卡着一弯薄薄的黄铜，像从什么把手上磕下来的。'],
    ['pit','施工告示','木牌上写着“明早招工”。苏比在“明早”两个字前站了好一会儿。'],
  ],
  church: [
    ['sparrow','屋檐下的麻雀','两只麻雀把脑袋埋进翅膀，挨得紧紧的。苏比放轻了脚步。'],
    ['wheel','石板上的车辙','这车左后轮有点偏。苏比一眼就看出来了。他倒忘了自己还懂得这个。'],
  ],
};
export const spotIds=['leftDetail','rightDetail'];
export const allDetails=playable.flatMap(room=>corners[room.id]);
export const metrics={
  park:['misses','次放偏'],restaurant:['retries','次重试'],window:['shots','次投掷'],
  diner:['slips','次失手'],lady:['mistakes','次改口'],theater:['perfect','拍精准'],
  umbrella:['tries','次尝试'],church:['mistakes','次走音'],
};
const badges = {
  duck:['逃过一劫的野鸭','被请出餐厅后，回到橱窗前向野鸭道别。'],
  stone:['一石破窗','第一块石头就砸碎了帽店的橱窗。警察倒是看走了眼。'],
  plates:['端得稳，付不起','四只空盘子一次也没放偏。至于账单，还是交给伙计吧。'],
  impolite:['无礼得恰到好处','三句冒失话一气呵成，苏比一次也没改口。'],
  yale:['耶鲁荣誉学生','先听报童卖报，后在剧院门前被警察送进大学。'],
  encore:['再来一场','剧院门前八拍全准，连警察都舍不得打断。'],
  swift:['顺手牵伞','第一次伸手就带走了绸伞。'],
  umbrella:['这到底是谁的伞','把饭馆的招领单、伞架上的铜屑和店员的证词对上了。'],
  tomorrow:['明天一早','在铁栏杆旁，给明天留了一行字。'],
  street:['纽约夜班记者','找齐八个街区的十六桩小事。'],
  tune:['一音不差','在教堂一次也没唱走调。'],
};
export const badgeCount=Object.keys(badges).length;
const hints={
  duck:'被请出西餐厅之后，橱窗里有什么动静？',stone:'帽店门口，只有第一块石头算数。',
  plates:'把四只空盘子一次放稳。',impolite:'搭讪时别改口。',yale:'剧院门前的误会，报童早就知道了。',
  encore:'在剧院门前，每一拍都踩在正中。',swift:'雪茄店里，别再伸第二次手。',
  umbrella:'把饭馆的招领单带给雪茄店的店员，再细看伞架。',
  tomorrow:'在老教堂外改一改原来的打算。',street:'每条街都藏着两桩小事。',tune:'听准教堂里的每一个音。'
};
export function lockedHints(earned) {
  return Object.keys(badges).filter(key=>!earned.includes(badges[key])).map(key=>hints[key]);
}

export function achievements(state) {
  const keys=[...(state.secrets||[])];
  if(state.results?.window===1)keys.push('stone');
  if(state.results?.diner===0)keys.push('plates');
  if(state.results?.lady===0)keys.push('impolite');
  if(state.results?.theater===8)keys.push('encore');
  if(state.results?.umbrella===1)keys.push('swift');
  if(state.found?.length===allDetails.length)keys.push('street');
  if(state.results?.church===0)keys.push('tune');
  return keys.map(k=>badges[k]);
}

// Old v1 saves do not have these optional fields. Never trust labels or HTML from storage.
export function readNight(raw, chapter) {
  const extra={};
  const visible=playable.slice(0,chapter+1);
  if(Array.isArray(raw.found)){
    const allowed=visible.flatMap(c=>corners[c.id].map(([id])=>id));
    extra.found=[...new Set(raw.found.filter(id=>allowed.includes(id)))];
  }
  if(Array.isArray(raw.secrets)){
    const since={duck:1,yale:5,umbrella:6,tomorrow:7};
    extra.secrets=[...new Set(raw.secrets.filter(k=>typeof k==='string'&&Object.hasOwn(since,k)&&chapter>=since[k]))];
  }
  if(raw.results&&typeof raw.results==='object'){
    extra.results={};
    for(const {id} of visible){
      const n=raw.results[id];
      if(n==='skip'||n==='done'||(Number.isSafeInteger(n)&&n>=0))extra.results[id]=n;
      if((playable[chapter]?.id!==id||['after','exit'].includes(raw.stage)) &&
         (n==='peace'&&routes[id] || n==='pass'&&routes[id]?.pass))extra.results[id]=n;
    }
  }
  return extra;
}

export function inventory(state) {
  const n=state.chapter+Number(state.stage==='exit');
  const items=[
    ['旧礼帽',kind(state,'theater')?'我没买票，却听了三句好琴。散场的时候，我冲琴师摘了摘帽子。':
      n>5?'帽檐里还夹着一张剧院门票。奇怪，我分明是在外头演的。':'这顶旧礼帽，掸掸灰还能戴。'],
    ['黑领带',n>4&&!peaceful(state,'lady')?'刚才为了搭话，我又把它扶正了一遍。送我领带的女传教士要是瞧见了……':'感恩节那天一位女传教士送的，连结都替我打好了。'],
    ['旧皮鞋',kind(state,'window')?'第六大道上那块石头，还是我用鞋跟踩平的。左鞋底倒比它松了。':
      kind(state,'restaurant')?'我在西餐厅门口跺了跺脚。鞋底又松了一点。':n>3&&!peaceful(state,'diner')?'西餐厅嫌它破，小饭馆倒没意见。眼下，左鞋底又多了道缝。':n>1?'从背心往上都过了关，偏偏这双鞋替我作了自我介绍。':'鞋底有些松。只要别有人往下瞧就行。'],
    ['星期日报纸',n>0?'只剩大衣里那页。棕榈滩的广告倒印得暖和。':'昨夜的三份报纸，一份护胸，一份裹脚，另一份盖膝头。'],
  ];
  if(state.found?.includes('leaf'))items.push(['压平的枯叶','霜神的名片。背面还压着一道木纹。']);
  if(state.found?.includes('fountain')&&!['purchase','rich','seized','job'].includes(state.side))items.push(['五分硬币','广场喷泉旁捡到的，恰好够买一张彩票。']);
  if(state.found?.includes('mat'))items.push(['晚报剪页','第六大道的金星彩票店，五分一张，九点停售。']);
  if(state.found?.includes('tag'))items.push(['招领单抄件',
    kind(state,'umbrella')?'铜柄上那弯月牙对上了。太太撑着伞回了家，我在招领单上写了个「已领」。':
    state.results?.umbrella==='pass'?'黑绸伞还靠在雪茄店门边。希望失主记得来找。':
    state.secrets?.includes('umbrella')?'三个认领的人，一把谁也不肯认的伞。':'黑绸伞，铜柄上缺了一弯月牙。要去雪茄店问问。']);
  else if(kind(state,'umbrella'))items.push(['失主的谢笺','谢谢您认出了铜柄上的月牙。今夜下雨，我可有伞了。']);
  if(state.found?.includes('petal'))items.push(['玫瑰花瓣',n>=7?'颜色已经淡了，袖口还留着一点香气。':'藏在袖口里，别让风吹跑了。']);
  if(kind(state,'diner'))items.push(['叠好的餐巾','伙计在上头写着开门的时间，清晨六点。']);
  if(n>=7&&!peaceful(state,'umbrella'))items.push(['一截黑线','绸伞早丢进坑里了，线头却还想跟我回家。']);
  return items;
}

export function detailLines(game, spot) {
  const [key,,text]=spot;
  if(game.done&&peaceful(game.state,game.room.id)){
    if(key==='duck')return [['苏比心想','今天咱俩都免了一场麻烦，老兄。']];
    if(key==='ticket')return [['','车票上那两个洞，恰好能框住橱窗里的两顶帽子。']];
    if(key==='pit')return [['','坑边那块招工牌还在。苏比一字一句地把地址念了两遍。']];
  }
  if(key==='fountain'||key==='mat'){
    const coin=key==='fountain',seen=game.state.found||[];
    const line=seen.includes(key)?(coin?'硬币还在口袋里。':'这张剪报已经折好收在了口袋里。'):text;
    const ready=seen.includes(coin?'mat':'fountain');
    return [['',line,coin&&!seen.includes(key)?'coin':''],['苏比心想',ready?
      (game.visiting?'钱和地址都有了。回到刚才那条街，去金星彩票店看看。':'五分，恰好一张。到了第六大道，先去彩票店看看？'):
      coin?'五分钱能做什么？去百老汇西餐厅门前找份晚报瞧瞧。':'偏偏少五分。广场喷泉边那点亮光，会不会是枚硬币？']];
  }
  if(key==='duck'&&game.done)return [
    ['', '橱窗里那只野鸭忽然活了。它朝领班鞠了一躬，拍着翅膀跳起了舞。','duck'],
    ['苏比心想','今晚有位绅士保住了性命。他该请我吃顿饭。']
  ];
  if(key==='ticket'&&game.done)return [['苏比心想','赶电车的那一位，后来到底赶上了没有？']];
  if(key==='pit'&&game.done)return [['','坑底露出一截伞柄。再看那张招工告示，明早的头一件活儿大约就是把它捞出来。']];
  return [['',text]];
}

export const umbrellaClue=[
  ['店员','那铜缺口？早上就有了。午后还有位太太来问，说她丈夫把伞落在饭馆里了。'],
  ['苏比心想','写名字的有两位，来问的有一位，举着伞走的又是一位。这伞比我还忙。'],
];
export const yaleClue=['苏比心想','早知如此，刚才真该买一份晚报。花一分钱，就能知道自己念的是哪所大学。'];
