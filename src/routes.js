import { playable } from './story.js';

// Alternate actions are recorded only when committed. Older saves contain
// only minigame scores, so a completed street defaults to the original story.
export const routes={
  restaurant:{
    title:'门口的菜单', prompt:'一只烤野鸭，抵得上好几晚的房钱。苏比把领带扶正了。', action:'看看菜单',
    original:'整理衣着，试着入座', peaceful:'帮客人扶门，随后离开',
    lines:[
      ['', '最后一位客人走进餐厅。苏比松开旋转门，领班在玻璃后面向他欠了欠身。','polite'],
      ['苏比心想','瞧，一口没吃，倒像位常客。']
    ],
    record:'我没进去。领班倒向我行了个礼。', reply:['客人','那位领班居然记得您。您常来吗？']
  },
  window:{
    title:'一块铺路石', prompt:'橱窗里亮着三盏灯。石头就在脚边，警察就在街角。', action:'看看脚边的石头',
    original:'举起石头，砸碎橱窗', peaceful:'把石头铺回路面', charge:'砸坏帽店橱窗',
    lines:[
      ['', '苏比用鞋跟踩了踩刚铺好的石头。身后的橱窗里，那位戴旧礼帽的先生也跟着跺了跺脚。'],
      ['', '一个赶电车的人从上头跑过，连步子也没绊一下。','bell']
    ],
    record:'我把石头按回了原处。玻璃里还照得出我的帽子。',reply:['赶车人','多谢！昨天我就在那块松动的石头上绊了一跤。']
  },
  diner:{
    title:'晚餐的价钱',prompt:'后厨的盘子摞得比窗台还高。伙计正一个人忙着收桌。',action:'和伙计谈谈晚饭',
    original:'点餐，吃完不付钱',peaceful:'洗碗换一顿晚餐',charge:'吃饭拒付账款',
    before:[
      ['苏比','我付不起一顿晚饭。不过，您瞧我这双手，还洗得动几个盘子。','kitchen'],
      ['伙计','三个盘子，换一碗热汤两张煎饼。成交？'],
      ['苏比','要是您有条围裙，咱们就成交。']
    ],
    lines:[
      ['', '最后一个盘子举到灯下，亮得能照见苏比的鼻尖。','supper'],
      ['伙计','你瞧，老板特地给你留的。趁热吃，汤还可以添。'],
      ['', '苏比把煎饼掰成两半，在碗边慢慢地蘸。门外的警察经过两次，他一回也没抬头。'],
      ['伙计','对了，先生，您叫什么名字？'],
      ['苏比','苏比。']
    ],
    record:'三个盘子换了一碗汤和两张煎饼。走的时候，伙计问了我的名字。',
    reply:['常客','老板到处找那位把盘子洗得发亮的先生呢。'],
    pass:'不进饭馆，沿街走', passing:'我没有进饭馆。面包的香气陪我走了半条街。'
  },
  lady:{
    title:'橱窗前的姑娘',prompt:'姑娘正看着橱窗里的货品。她身后两步远，就是一名警察。',action:'走近橱窗',
    original:'故意纠缠她',peaceful:'礼貌地问路',charge:'在街头纠缠路人',
    lines:[
      ['', '姑娘替苏比指了去剧院的路，转身又去看那只剃须杯。警察往旁边让了让。','polite'],
      ['苏比心想','奇怪。好好问一句，人家倒肯告诉我该往哪儿走。']
    ],
    record:'她告诉我，听见琴声就到剧院了。',reply:['卖花童','先生，走这边。您听，琴响了！']
  },
  theater:{
    title:'剧院门口的空地',prompt:'一位街头艺人刚把琴弓搁上琴弦。旁边的警察正呵着手。',action:'走近街头艺人',
    original:'装醉，闹一场',peaceful:'听完一曲，带头鼓掌',charge:'在剧院门口闹事',
    lines:[
      ['', '掌声渐渐稀了。街头艺人把琴弓搁在臂弯里，向苏比鞠了一躬。','busker'],
      ['警察','这曲子叫什么？'],
      ['苏比','我只记得最后一句。小时候听母亲唱过。'],
      ['警察','我也是。刚才您一拍手，我也跟着拍了。']
    ],
    record:'在剧院外，警察和我一起给一位琴师鼓了掌。',reply:['观众','多亏您带头鼓掌，他又拉了一支曲子。']
  },
  umbrella:{
    title:'伞柄上的缺口',prompt:'那把黑绸伞斜靠在门边。铜柄上有一道月牙形的小缺口。',action:'看看那把黑绸伞',
    original:'拿走黑绸伞',peaceful:'帮忙寻找失主',charge:'拿走黑绸伞',
    lines:[
      ['男人','说来也怪，我今早在小饭馆捡的，一路撑到这儿，竟快当成自己的了。','polite'],
      ['', '店员朝街对面招了招手。那位太太赶过来，一眼认出了柄上的缺口。','returned'],
      ['太太','可算找着了。劳驾，您叫什么名字？'],
      ['苏比','我叫苏比。您慢走，前头那段路正在翻修。']
    ],
    record:'我帮那位太太找回了黑绸伞。她一眼就认出了那弯月牙。',
    reply:['店员','那位太太已经撑着伞回家了。她让我再谢谢您。'],
    pass:'不碰伞，继续走',passing:'那把伞还好端端地靠在门边。我把手插回口袋，往广场走。'
  }
};

export const kind=(s,id)=>s.results?.[id]==='peace';
export const peaceful=(s,id)=>kind(s,id)||s.results?.[id]==='pass';
export function noteFor(s,room){
  const route=routes[room.id];
  if(room.id==='diner'&&!peaceful(s,'diner')&&s.found?.includes('fountain'))
    return '五分钱抵不了一顿晚饭。我请伙计叫警察，他叫来另一个伙计，把我扔到了街上。';
  return peaceful(s,room.id)?(kind(s,room.id)?route.record:route.passing):room.record;
}
export function originalLines(s,room){
  if(room.id==='church')return churchLines(s,room.after);
  if(room.id==='diner'&&s.found?.includes('fountain'))return [
    ['','苏比隔着衣袋捏了捏那枚五分硬币。这连半块馅饼也买不来。'],
    ['苏比','先生，我只有五分钱。这顿饭的账，我可付不起。'],
    ...room.after.slice(1)
  ];
  return room.after;
}
export function charges(s){
  // Scenes before the current one are complete, including on a map revisit.
  const through=s.chapter+Number(['bridge','after','exit'].includes(s.stage));
  return playable.slice(0,through).flatMap(({id})=>{
    const charge=routes[id]?.charge;
    return charge&&!peaceful(s,id)?[charge]:[];
  });
}
// Once a save has reached court, preserve the ending it actually played.
export function mainEnding(s){
  if(s.chapter===8)return 'original';
  if(s.chapter!==7)return null;
  if(charges(s).length)return 'original';
  return kind(s,'diner') && kind(s,'umbrella')?'grace':'dawn';
}

export function routeLines(s,room){
  const id=room.id,r=routes[id];
  if(!kind(s,id))return [['',r.passing]];
  if(id==='umbrella'&&s.found?.includes('tag'))return [
    ['苏比心想','黑绸，铜柄，月牙形的缺口。和小饭馆那张招领单上写的一模一样。','polite'],
    ...r.lines
  ];
  return r.lines;
}

export function churchLines(s,lines){
  if(!s.results||!Object.keys(routes).some(id=>peaceful(s,id)))return lines;
  return [...lines.slice(0,3),
    ['',kind(s,'diner')?'他低头看了看自己的手。指节上还沾着一点没洗掉的肥皂沫。':'出门的时候，他满脑子只想着怎样被送上岛。'],
    ['苏比心想','原来从广场走到这儿，每过一个街口，我都能换个主意。'],
    ...lines.slice(5)];
}

export const farewell=[
  ['警察','那就早点回去吧。明天还得干活呢。','offer'],
  ['', '苏比愣了一下。'],
  ['苏比','是啊，先生。明天还得干活呢。','answer'],
  ['', '这是整个晚上，头一回有人把他当成一个明天还有事要做的人。'],
  ['警察','明天见。'],
  ['苏比','明天见，先生。'],
  ['', '第二天清早，皮货行刚开门，苏比就到了。他扶正旧礼帽，敲了敲门框。','dawn'],
  ['苏比','早安，先生。您上回说缺个车夫……还缺吗？']
];

export const offer=[
  ['警察','那正好。街角那家饭馆的老板托我找你。','offer'],
  ['警察','他说你今晚洗的盘子很干净，问你明天还来不来。'],
  ['苏比','您怎么知道是我？'],
  ['警察','有个拿黑绸伞的太太给我指的路。她说，找那个戴旧礼帽、会停下来帮忙的人。'],
  ['', '苏比摘下帽子，低头看了好半天。窗里的琴声又响了。','answer'],
  ['苏比','我来。劳驾，替我问问，明早几点开门？'],
  ['', '第二天早上，天还没亮，苏比已经到了。门里的伙计朝他招招手，把一条干净的围裙递了过来。','morning']
];
