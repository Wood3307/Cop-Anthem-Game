import { writeFileSync } from 'node:fs';
import { chapters } from '../src/story.js';

// The reading script follows one continuous playthrough. Action cues describe
// what happens on screen instead of repeating the alternate skip narration.
const action = {
  park: '画面转到昨夜。苏比蜷在长椅上，刚把报纸掖好，一阵风便掀起了纸角。他打了个寒战，撑起身子。画面回到今天傍晚。',
  restaurant: '苏比借着玻璃扶正帽子，抿了抿头发，整好领带，掸去灰尘，扣上纽扣。他对着玻璃满意地一笑，推开门。镜头顺着领班的视线移向他的脚。',
  window: '苏比扬手把石头掷向橱窗。玻璃哗啦一声碎了。',
  diner: '苏比吃完牛排、煎饼、甜甜圈和馅饼，把空盘子摞在一边，叫住伙计。',
  lady: '苏比故意用亲昵的口气，随口诌了个姑娘的名字。',
  theater: '苏比装出一副醉相，在人行道上踢腿、转圈，扯着嗓子又唱又嚷。路人纷纷回头。',
  umbrella: '苏比拿了伞，不慌不忙地走出店门。那位先生匆匆赶上来。',
  church: '管风琴奏着赞美诗。苏比在心里跟着哼起来。琴声不断，眼前渐渐浮现出从前的家。'
};

const directions = {
  memory: '母亲站在年轻的苏比身旁。',
  friends: '窗外是来找他的朋友。',
  present: '回到老教堂外。',
  merchant: '记忆里，苏比又见到了那位皮货商。',
  arrest: '琴声戛然而止。'
};
const source = 'https://en.wikisource.org/wiki/The_Four_Million/The_Cop_and_the_Anthem';
const numerals = '一二三四五六七八九';
const script = ['# 警察与赞美诗', '游戏主线剧本　根据欧·亨利短篇小说 [The Cop and the Anthem]('+source+') 改编'];
const cue = text => script.push('【'+text+'】');
function lines(rows=[]) {
  for(const [who,text,fx] of rows) {
    if(directions[fx]) cue(directions[fx]);
    const role=who==='苏比心想'?'苏比（心声）':who||'旁白';
    script.push('**'+role+'**　'+text);
  }
}
for(const [i,room] of chapters.entries()){
  script.push('## 第'+numerals[i]+'场　'+room.place+'　'+room.time);
  lines(room.intro);
  lines(room.before);
  if(action[room.id]) cue(action[room.id]);
  if(room.id==='lady') lines(room.bridge);
  lines(room.after);
  if(room.decision) {
    lines([room.decision]);
    cue('苏比翻开手记，划去上岛过冬的打算，写下明天一早去皮货行找工作的计划。');
    lines([['苏比心想',room.resolve]]);
    lines(room.arrest);
  }
}
writeFileSync(new URL('../剧本.md',import.meta.url),script.join('\n\n')+'\n');
