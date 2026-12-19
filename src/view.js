import { chapters, cast } from './story.js';
import { point } from './game.js';
import { drawActor } from './art/actors.js';

const btn = (id,txt,primary=false) =>
  `<button class="btn ${primary?'primary':''}" data-do="${id}">${txt}</button>`;
const shortcut = (id,txt,key) => `<button data-do="${id}">${txt}<small>${key}</small></button>`;
const menuChoice = (id, label, right, primary) => btn(id,label+'<span>'+right+'</span>',primary);
const names = ['序章','第一章','第二章','第三章','第四章','第五章','第六章','第七章','终章'];

export function title(hasSave) {
  return `<div class="splash">
    <div class="home">
      <div class="overline">THE COP AND THE ANTHEM</div>
      <h1>警察与赞美诗</h1>
      <div class="sub">今夜，请逮捕我！</div>
      <div class="menu">
        ${hasSave ? menuChoice('continue','继续旅程','ENTER',true) : ''}
        ${menuChoice('new','开始游戏',hasSave ? '＋' : 'ENTER',!hasSave)}
        ${menuChoice('help','操作说明','?')}
      </div>
    </div>
    <div class="meta">改编自欧·亨利同名小说　 <strong>O. Henry</strong></div>
    <div class="corner">NEW YORK　·　1900s</div>
  </div>`;
}

export function hud(game) {
  const icons=game.targets.map(([id,label])=>{
    const {x,y}=id==='main' && game.room.actor ? {x:306,y:160} : point[id];
    const gate=id==='exit'||id==='back';
    const sign={main:'!',npc:'•••',exit:'›',back:'‹'}[id];
    return `<button class="mark ${gate?'gate':id==='npc'?'side':''}" data-go="${id}" title="${label}" aria-label="${label}" style="left:${x/4.8}%;top:${(y-(gate?0:8))/2.7}%"><i>${sign}</i></button>`;
  }).join('');
  return `<section class="hud"><b>${game.room.place}</b><time>${game.chapter.time}</time><p>${game.goal}</p></section>
    <nav class="hudnav">${shortcut('map','地图','M')}${shortcut('journal','手账','J')}${shortcut('bag','行囊','I')}${shortcut('pause','菜单','Esc')}</nav>
    ${icons}
    <div id="hint"></div>`;
}
export function hint(game) {
  const target=game.nearest;
  if(target) return `<button class="interact" data-do="act"><kbd>E</kbd>${target[1]}</button>`;
  return `<div class="ribbon"><span><kbd>W A S D</kbd> 移动　 <kbd>Shift</kbd> 快走</span><span>点击地面移动，点击标记自动走近</span></div>`;
}
export function showLine(host, game) {
  const [speaker,line]=game.line;
  const who=cast[speaker];
  const memory=['memory','merchant','friends'].includes(game.cue);
  host.innerHTML=`<div class="talk-area" data-do="next" role="button" tabindex="0" aria-label="继续对话">
    <article class="talk" aria-live="polite">
      ${who?'<div class="head"><canvas width="25" height="25"></canvas></div>':''}
      <div class="words"><b>${speaker || (memory?'往昔':game.room.place)}</b>
      <small>${speaker?(memory?'回忆':game.room.place):game.room.time}</small><p></p></div>
      <div class="next">空格 / 点击　▾</div>
    </article>
  </div>`;
  if(who) drawActor(host.querySelector('canvas').getContext('2d'),who,12,33,'down');
  host.querySelector('p').textContent=line;
}
function panel(title,body,close=true) {
  return `<article role="dialog" aria-label="${title}" class="panel">${close?'<button class="close" aria-label="关闭" data-do="close">×</button>':''}
    <h2>${title}</h2>${body}</article>`;
}
export function decision() {
  return '<div class="veil">'+panel('任务手账',`<p class="rule">当前目标　想办法被警察逮捕</p>
    <p>苏比把那页纸抚平。铅笔尖在“三个月”上停住了。</p>
    <p>他想起城南的皮货行。还有一件事，他可以自己去做。</p>
    <div class="actions">${btn('hope','放弃旧任务，明早去应聘',true)}</div>`,false)+'</div>';
}
export function ending() {
  return `<div class="credits"><div><b>主线任务完成</b><h2>成功被警察逮捕</h2>
    <p>获得三个月的食宿　 /　 失去自由 90 天</p>
    <div class="late"><b>任务失败</b><h2>重新开始</h2><p>未能按时前往皮货行</p></div>
    <div class="actions">${btn('journal','回看误判档案')}${btn('home','返回标题',true)}</div>
  </div></div>`;
}
export function failed() {
  return '<div class="veil">'+panel('小游戏未能启动',`<p>可以再试一次，也可以沿着故事继续。</p><div class="actions">${btn('retry','重试')}${btn('skip','沿剧情继续',true)}</div>`,false)+'</div>';
}
export function overlay(type,g,saveProblem=false) {
  switch(type) {
    case 'help':
      return panel('操作说明',`<p class="rule">深秋的纽约，帮苏比找个过冬的地方。沿街走走，找一找头顶有金色感叹号的人或物。</p>
      <p>方向键或 WASD 移动，按住 Shift 快走。点击地面也能移动，点击标记将自动走近并交互。</p>
      <p>E、空格或回车交互。对话时也可点击画面继续。</p>
      <p>M 地图　 J 手账　 I 行囊　 Esc 暂停或返回</p>
      <p class="hint">${saveProblem?'浏览器无法保存，本次旅程仅在当前页面有效。':'关键剧情自动存档。继续游戏时从最近的剧情节点恢复。'}</p>
      <div class="actions">${btn('close','知道了',true)}</div>`);
    case 'restart':
      return panel('重新开始？',`<p>从公园长椅出发，当前存档将被替换。</p><div class="actions">${btn('close','保留进度',true)}${btn('restart','重新开始')}</div>`);
    case 'pause':
      return panel('暂停',`<p>${names[g.location]}　${g.room.title}</p>
      <p class="hint">${saveProblem?'当前浏览器禁止写入本地存档。':'已保存最近的剧情节点。'}</p>
      <div class="actions">${btn('close','继续',true)}${btn('help','操作说明')}${btn('home','返回标题')}</div>`);
    case 'map': {
      const locked=g.state.stage==='hope';
      const cells=chapters.map((v,i)=>{
        const future=i>g.state.chapter;
        const state=future?'尚未抵达':i===g.location?'所在位置':i===g.state.chapter?'主线所在':'可以重访';
        return `<button class="${i===g.location?'here':''}" data-visit="${i}" ${future||locked?'disabled':''}><small>${names[i]}　${state}</small>${future?'？':v.place}</button>`;
      }).join('');
      return panel('纽约街区',`<p>${g.goal}</p><div class="route">${cells}</div><p class="hint">${locked?'苏比已经决定离开。关上地图，往前走。':'按故事顺序解锁地点。点击已到过的街区可直接前往，手账进度不变。'}</p>`);
    }
    case 'journal': {
      const ended=g.mode==='end';
      const hope=g.state.stage==='hope';
      const task=ended?'三个月的食宿。明早的约定，落空了。':hope?'新任务　明天一早去皮货行应聘车夫。':g.state.chapter===0&&!g.done?'先想办法熬过这个晚上。':'想办法被警察逮捕，在岛上住三个月。';
      const items=g.records.map(v=>`<article><h3>${v.place}　/　${v.award}</h3><p>${v.record[0]}。${v.record[1]}。</p><small>结果　${v.record[2]}</small></article>`);
      return panel(ended?'误判档案':'苏比的手账',`<p>${task}</p><p class="rule hint">求捕记录　${items.length} / 6</p>
        <div class="entries">${items.reverse().join('')||'<p>还没有记录。</p>'}</div>`);
    }
    case 'bag': {
      const items=['旧礼帽　·　多少次落到人行道上，掸掸灰还能戴。','黑领带　·　感恩节时一位女士送给我的。'];
      if(g.state.chapter>0||g.done) items.push('星期日报　·　三份报纸，挡不住一阵风。');
      if(g.state.heard.includes(0)) items.push('报童的消息　·　耶鲁赢了，哈特福德一分没得。');
      if(g.state.heard.includes(4)) items.push('玫瑰的记忆　·　母亲从前总往窗台上放一瓶。');
      if(g.state.stage==='hope') items.push('明天的打算　·　去城南问一问车夫的差事。');
      return panel('行囊',`<p class="rule">口袋里的钱　$0.00</p>${items.map(v=>'<p>'+v+'</p>').join('')}`);
    }
  }
}
