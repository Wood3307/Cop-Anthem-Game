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
      <div class="sub">欧·亨利</div>
      <div class="menu">
        ${hasSave ? menuChoice('continue','继续游戏','ENTER',true) : ''}
        ${menuChoice('new','开始游戏',hasSave ? '＋' : 'ENTER',!hasSave)}
        ${menuChoice('help','操作说明','?')}
      </div>
    </div>
    <div class="meta">改编自小说集《四百万》中的同名短篇</div>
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
    <nav class="hudnav">${shortcut('map','地图','M')}${shortcut('journal','手记','J')}${shortcut('bag','随身物品','I')}${shortcut('pause','菜单','Esc')}</nav>
    ${icons}
    <div id="hint"></div>`;
}
export function hint(game) {
  const target=game.nearest;
  if(target) return `<button class="interact" data-do="act"><kbd>E</kbd>${target[1]}</button>`;
  return `<div class="ribbon"><span><kbd>W A S D</kbd> 移动　 <kbd>Shift</kbd> 快走</span><span>点击地面就能走动，点击标记可直接前往</span></div>`;
}
export function showLine(host, game) {
  const [speaker,line]=game.line;
  const who=cast[speaker];
  const decision=game.mode==='decision';
  const memory=['memory','merchant','friends'].includes(game.cue);
  const name=speaker || (memory?'往事':game.room.place);
  const where=game.room.id==='court'?game.room.time+'，'+game.room.place:
    memory?'回忆':speaker?game.room.place:game.room.time;
  host.innerHTML=`<div class="talk-area" data-do="${decision?'hope':'next'}" role="button" tabindex="0"
    aria-label="${decision?game.room.resolve:'继续'}">
    <article class="talk" aria-live="polite">
      ${who?'<div class="head"><canvas width="25" height="25"></canvas></div>':''}
      <div class="words"><b>${name}</b><small>${where}</small><p></p>
        ${decision?`<span class="resolve">${game.room.resolve}　▸</span>`:''}</div>
      <div class="next">按空格或点击${decision?'确认':'继续'}</div>
    </article>
  </div>`;
  if(who) drawActor(host.querySelector('canvas').getContext('2d'),who,12,33,'down');
  host.querySelector('p').textContent=line;
}
function panel(title,body,close=true) {
  return `<article role="dialog" aria-label="${title}" class="panel">${close?'<button class="close" aria-label="关闭" data-do="close">×</button>':''}
    <h2>${title}</h2>${body}</article>`;
}
export function ending() {
  return `<div class="credits"><div><h2>警察与赞美诗</h2>
    <p>原著　欧·亨利</p>
    <div class="actions">${btn('journal','翻看苏比的手记')}${btn('home','返回标题',true)}</div>
  </div></div>`;
}
export function failed() {
  return '<div class="veil">'+panel('小游戏未能启动',`<p>可以重新加载，也可以跳过这一关，继续看故事。</p><div class="actions">${btn('retry','重试')}${btn('skip','跳过这一关',true)}</div>`,false)+'</div>';
}
export function overlay(type,g,saveProblem=false) {
  switch(type) {
    case 'help':
      return panel('操作说明',`<p class="rule">纽约的冬天就要到了。陪苏比在街上走走，帮他找个过冬的地方。</p>
      <p>用方向键或 WASD 移动，按住 Shift 可以快走。也可以点击地面，直接走到想去的地方。</p>
      <p>走近金色的感叹号，按 E、空格或回车就能继续故事。想听听路人说什么，就去找省略号。也可以直接点这些标记。</p>
      <p>M 地图　 J 手记　 I 随身物品　 Esc 暂停或返回</p>
      <p class="hint">${saveProblem?'浏览器无法保存进度，请先别关闭这个页面。':'游戏会自动存档，下次可以接着玩。'}</p>
      <div class="actions">${btn('close','知道了',true)}</div>`);
    case 'restart':
      return panel('重新开始？',`<p>重新开始会覆盖当前的存档。确定要从头开始吗？</p><div class="actions">${btn('close','保留进度',true)}${btn('restart','重新开始')}</div>`);
    case 'pause':
      return panel('暂停',`<p>${names[g.location]}　${g.room.title}</p>
      <p class="hint">${saveProblem?'浏览器无法保存进度。':'进度已自动保存。'}</p>
      <div class="actions">${btn('close','继续',true)}${btn('help','操作说明')}${btn('home','返回标题')}</div>`);
    case 'map': {
      const cells=chapters.map((v,i)=>{
        const future=i>g.state.chapter;
        const state=future?'还没去过':i===g.location?'你在这里':i===g.state.chapter?'回到这里继续':'去过了';
        return `<button class="${i===g.location?'here':''}" data-visit="${i}" ${future?'disabled':''}><small>${names[i]}　${state}</small>${future?'？':v.place}</button>`;
      }).join('');
      return panel('纽约街区',`<p>${g.goal}</p><div class="route">${cells}</div><p class="hint">点击去过的地方，就能回去看看。</p>`);
    }
    case 'journal': {
      const task=g.mode==='end'?'那天晚上，苏比一共试了六回。':
        g.state.chapter===0&&!g.done?'天气一天比一天冷，得找个地方过冬了。':
        '只要能上布莱克韦尔岛住三个月，这个冬天就好过了。';
      const items=g.records.map(v=>`<article><h3>${v.place}</h3><p>${v.record}</p></article>`);
      return panel('苏比的手记',`<p>${task}</p>
        <div class="entries">${items.reverse().join('')||'<p class="hint">后面几页还是空白的。</p>'}</div>`);
    }
    case 'bag':
      return panel('随身物品',`<p>这顶旧礼帽，掸掸灰还能戴。</p>
        <p>黑领带是感恩节那天一位女传教士送的。</p><p>口袋里连一分钱也没有。</p>`);
  }
}
