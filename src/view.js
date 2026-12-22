import { chapters, arcadeRooms } from './story.js';
import { point } from './game.js';
import { routes, peaceful, kind, noteFor } from './routes.js';
import { endings, sidePlace, sidePoints, lead, choices, openShop, shopStreet } from './detour.js';
import { portraitFor } from './art/portrait.js';
import { benchArea } from './art/spring.js';
import { achievements, allDetails, badgeCount, corners, inventory, lockedHints, metrics, newGoal, oldGoal, spotIds } from './night.js';

const btn = (id,txt,primary=false) =>
  `<button class="btn ${primary?'primary':''}" data-do="${id}">${txt}</button>`;
const shortcut = (id,txt,key) => `<button data-do="${id}">${txt}<small>${key}</small></button>`;
const menuChoice = (id, label, right, primary) => btn(id,label+'<span>'+right+'</span>',primary);
const names = ['序章','第一章','第二章','第三章','第四章','第五章','第六章','第七章','终章'];

export function title(hasSave, unlocked=false, spring=unlocked, count=0) {
  const {x,y,w,h}=benchArea;
  return `<div class="splash">
    <nav class="hudnav">
      <button data-do="notes" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10M5 15L9 19M13 20H21"/></svg>创作手记</button>
      <button data-do="collection" class="album-link">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4Q8 3 12 6Q16 3 22 4V19Q16 18 12 21Q8 18 2 19ZM12 6V21M5 9L9 10M15 10L19 9M5 13L9 14M15 14L19 13"/></svg>
      结局图鉴<small>${count} / ${Object.keys(endings).length}</small>
    </button>${shortcut('opening','重看片头','▶')}${shortcut('classroom','课堂演示','P')}</nav>
    ${spring?`<button class="bench" data-do="spring" aria-label="第二年春天，看看长椅" style="left:${x/4.8}%;top:${y/2.7}%;width:${w/4.8}%;height:${h/2.7}%"></button>`:''}
    <div class="home">
      <div class="overline">THE COP AND THE ANTHEM</div>
      <h1>警察与赞美诗</h1>
      <div class="sub">欧·亨利</div>
      <div class="menu">
        ${hasSave ? menuChoice('continue','继续游戏','ENTER',true) : ''}
        ${unlocked ? menuChoice('arcade','小游戏选关','01 – '+String(arcadeRooms.length).padStart(2,'0')) : ''}
        ${menuChoice('new','开始游戏',hasSave ? '＋' : 'ENTER',!hasSave)}
        ${menuChoice('help','操作说明','?')}
      </div>
    </div>
    <div class="meta">改编自小说集《四百万》中的同名短篇</div>
    <div class="corner">NEW YORK　·　1900s</div>
  </div>`;
}

export function opening(preview) {
  return `<div class="opening">
    <nav class="hudnav">${shortcut('skipOpening',preview?'返回标题':'跳过片头','Esc')}</nav>
    <div class="op-card"><div>THE COP AND THE ANTHEM</div><strong>警察与赞美诗</strong>
      <span>原著　欧·亨利</span></div>
    <p aria-live="polite"></p>
  </div>`;
}

export function hud(game) {
  const side=game.state.side;
  const icons=game.targets.map(([id,label])=>{
    const {x,y}=id==='main' && game.room.actor ? {x:306,y:160} : point[id];
    const gate=id==='exit'||id==='back';
    if(Object.hasOwn(sidePoints,id)){
      const top=id==='queue'?y+9:id.endsWith('Door')?y+12:y-42;
      return `<button class="detour-tag" data-go="${id}" style="left:${x/4.8}%;top:${top/2.7}%">${label}</button>`;
    }
    if(spotIds.includes(id)){
      const [key]=corners[game.room.id][spotIds.indexOf(id)];
      const seen=game.state.found?.includes(key);
      const duck=key==='duck'&&game.done&&!kind(game.state,'restaurant')&&!game.state.secrets?.includes('duck');
      return `<button class="glint ${seen&&!duck?'seen':''}" data-go="${id}" title="${label}" aria-label="${label}"
        style="left:${x/4.8}%;top:${(y-12)/2.7}%"><i></i></button>`;
    }
    const sign={main:'!',npc:'•••',exit:'›',back:'‹'}[id];
    return `<button class="mark ${gate?'gate':id==='npc'?'side':''}" data-go="${id}" title="${label}" aria-label="${label}" style="left:${x/4.8}%;top:${(y-(gate?0:8))/2.7}%"><i>${sign}</i></button>`;
  }).join('');
  const planned=game.state.chapter>0||game.done;
  const thoughts=['这张长椅，今晚上可真不肯留客。','坐下以后，谁还看得见我的鞋呢？','这块石头，倒是正合手。','也许我有别的办法付账。','该怎么开口呢？','这阵琴声，倒有几分耳熟。','这把伞到底是谁的？','这句琴声，我会哼。'];
  if(side)return `<section class="hud"><b>${sidePlace(game)}</b><time>支线</time>
    <p>${side==='shop'?'五分一张，九点停售':'送男孩回家，找两盏灯下的蓝门'}</p></section>
    <nav class="hudnav">${side==='shop'?shortcut('street','返回第六大道',''):''}${shortcut('pause','菜单','Esc')}</nav>
    ${icons}<div id="hint"></div>`;
  return `<section class="hud"><b>${game.room.place}</b><time>${game.chapter.time}</time><p>${game.goal}</p>
    ${planned?`<div class="purpose">${changed(game.state)?'天越来越冷了，得找个地方过冬。':oldGoal}</div>`:''}</section>
    <nav class="hudnav">${shortcut('map','地图','M')}${shortcut('journal','手记','J')}${shortcut('bag','随身物品','I')}${shortcut('pause','菜单','Esc')}</nav>
    ${icons}
    ${!game.done?`<aside class="murmur">${game.location===shopStreet&&lead(game.state)||thoughts[game.location]}</aside>`:''}
    <div id="hint"></div>`;
}
export function hint(game) {
  const target=game.nearest;
  if(target) return `<button class="interact" data-do="act"><kbd>E</kbd>${target[1]}</button>`;
  if(game.state.side)return '<div class="ribbon">点击金色路标前往　·　靠近后按 E 互动</div>';
  return `<div class="ribbon"><span><kbd>W A S D</kbd> 移动　 <kbd>Shift</kbd> 快走</span><span>点击标记自动走近　寻找街角的闪光，细看身边的小事</span></div>`;
}
export function showLine(host, game) {
  const [speaker]=game.line;
  const who=portraitFor(game);
  const memory=['memory','merchant','friends'].includes(game.cue);
  const nextDay=game.cue==='dawn'?'皮货行门前':game.cue==='morning'?'街角小饭馆':null;
  const name=speaker || nextDay || (memory?'往事':sidePlace(game));
  const where=nextDay?'第二天清晨':game.room.id==='court'?game.room.time+'，'+game.room.place:
    memory?'回忆':speaker?sidePlace(game):game.room.time;
  host.innerHTML=`<div class="talk-area" data-do="next" role="button" tabindex="0" aria-label="继续">
    <article class="talk" aria-live="polite">
      ${who?'<div class="head"><canvas width="48" height="48" aria-hidden="true"></canvas></div>':''}
      <div class="words"><b>${name}</b><small>${where}</small><p></p></div>
      <div class="next">按空格或点击继续</div>
    </article>
  </div>
  ${['ticketWin','winner','caught'].includes(game.cue)?`<aside class="star-ticket"><small>GOLD STAR　·　№ 731</small><b>★ ★ ★</b>头奖　$ 50,000${game.cue==='caught'?'<em>扣 押</em>':''}</aside>`:''}
  <nav class="hudnav reading"><button data-do="history" title="回看对白 L">回看</button>
    <button data-do="speed" title="切换文字速度 V">常速</button>
    <button data-do="auto" title="自动播放 A">自动</button>${shortcut('pause','菜单','Esc')}</nav>`;
}
export function history(log) {
  return panel('对白回看',`<div class="entries" tabindex="0">${log.map(([name,text])=>
    `<article><h3>${name}</h3><p>${text}</p></article>`).join('')}</div>`,'spread');
}
export function plan(g) {
  const step=g.state.stage;
  const instruction={decision:'划掉原来的打算',crossed:'写下明早的打算',written:'合上手记'}[step];
  return `<div class="planning ${step}">
    <article class="paper" aria-live="polite">
      <header>苏比的手记 <small>老教堂外　夜</small></header>
      <p>${g.line[1]}</p>
      <button data-do="hope" class="draft" aria-label="${instruction}">
        <span class="old">${oldGoal}</span>
        <span class="fresh">${step==='decision'?'':newGoal}</span>
      </button>
      <div class="thought">${step==='written'?g.room.resolve:'从左往右划，或点击下方按钮'}</div>
    </article>
    <button class="btn primary" data-do="hope">${instruction}　<kbd>空格</kbd></button>
  </div>`;
}

export function receipt() {
  return `<div class="receipt" aria-live="polite"><div class="wish">${oldGoal}</div><div class="fulfilled">任务完成</div></div>`;
}

function panel(title,body,layout='',close=true) {
  return `<article role="dialog" aria-label="${title}" class="panel ${layout}">${close?'<button class="close" aria-label="关闭" data-do="close">×</button>':''}
    <h2>${title}</h2>${body}</article>`;
}
export function ending(unlocked=true) {
  return `<div class="credits"><div><h2>警察与赞美诗</h2>
    <p>原著　欧·亨利</p>
    <div class="actions">${btn('review','回看这一夜',true)}${btn('journal','翻看手记')}${btn('collection','结局图鉴')}${unlocked?btn('arcade','小游戏选关'):''}${btn('home','返回标题')}</div>
  </div></div>`;
}
export function failed() {
  return '<div class="veil">'+panel('小游戏未能启动',`<p>可以重新加载，也可以跳过这一关，继续看故事。</p><div class="actions">${btn('retry','重试')}${btn('skip','跳过这一关',true)}</div>`,'',false)+'</div>';
}

const changed=s=>s&&Object.keys(routes).some(id=>peaceful(s,id));

export function routeChoice(g){
  const r=routes[g.room.id];
  return `<section class="crossroads paths" aria-label="选择接下来的行动">
    <h2>${r.title}</h2><p>${r.prompt}</p>
    <div class="actions">${[r.original,r.peaceful,r.pass].filter(Boolean).map((label,i)=>
      btn('route'+i,'<kbd>'+(i+1)+'</kbd> '+label)).join('')}</div>
    <button class="rethink" data-do="rethink">再想想　Esc</button>
    <small>「仅跳过操作」仍会执行所选行动${r.charge?'　·　行动发生后，退出也会留下记录':''}</small>
  </section>`;
}

export function churchEnding(id,unlocked){
  const [kind,title,copy]=endings[id];
  return `<section class="branch-end"><article><small>✦　${kind}　✦</small><h2>${title}</h2>
    <p>${copy}</p><div class="actions">${btn('review','回看这一夜',true)}${btn('collection','结局图鉴')}
    ${unlocked?btn('arcade','小游戏选关'):''}${btn('home','返回标题')}</div></article></section>`;
}

export function crossroads(g){
  const [title,note,options]=choices[g.question];
  return `<section class="crossroads"><h2>${title}</h2><p>${note}</p>
    <div class="actions">${options.map((label,i)=>btn('choose'+i,'<kbd>'+(i+1)+'</kbd> '+label,!i)).join('')}</div></section>`;
}
export function epilogue(g){
  const id=g.state.side,[kind,title,copy]=endings[id];
  return `<section class="branch-end"><article><small>✦　${kind}　✦</small><h2>${title}</h2>
    <p>${copy}</p><div class="actions">${btn('fork',id==='trade'?'回到教堂外':'回到买票前',true)}
    ${btn('collection','结局图鉴')}${btn('retell','回看结局')}${btn('home','返回标题')}</div></article></section>`;
}

export function springNote(ending){
  const note=ending==='dawn'?'今早路过教堂，又遇见那位警察。<br>这一回，是我先说的“明天见”。':
    ending==='grace'?'餐巾里裹着两张热煎饼。<br>小饭馆六点开门。今天，我又是第一个到的。':newGoal;
  return `<button class="spring-note" data-do="close">${note}</button>`;
}
export function replayEnd(id){
  const [kind,title,copy]=endings[id];
  return `<section class="branch-end"><article><small>回看　·　${kind}</small><h2>${title}</h2>
    <p>${copy}</p><div class="actions">${btn('stopWatch','返回图鉴',true)}${btn('rewatch','再看一次')}</div></article></section>`;
}
export function replayResult(room,result,error=false) {
  const [field,unit]=room.metric||(room.variant?['mistakes','次重试']:metrics[room.id]);
  const score=result?.[field];
  const line=error?'小游戏未能启动。':Number.isSafeInteger(score)?'本次成绩　'+score+' '+unit:'本次挑战完成。';
  return panel(room.game,`<p>${line}</p><div class="actions">${btn('again',error?'重试':'再玩一次',true)}${btn('arcade','返回选关')}</div>`,'',false);
}
export function overlay(type,g,saveProblem=false,preview=false) {
  switch(type) {
    case 'spring':
      return springNote();
    case 'classroom':
      return panel('课堂演示',`<p>按 1–9 选场，P 切换场景。演示不会写入存档，返回标题即可退出。</p>
        <div class="route">${chapters.map((room,i)=>`<button data-scene="${i}"><small>${names[i]}</small>${room.place}</button>`).join('')}</div>
        <div class="actions">${btn('reel','片段连播')}${btn('sideDemo','彩票店支线')}${btn('final','原著结局',true)}${btn('dawnDemo','守法结局')}${btn('graceDemo','善意结局')}${btn('preview','第二年春天')}</div>`,'spread');
    case 'arcade':
      return panel('小游戏选关',`<p>任选一关重玩。这里的成绩不会改动主线手记和存档。</p>
        <div class="route arcade">${arcadeRooms.map((room,i)=>
          `<button data-play="${room.variant||room.id}"><small>${String(i+1).padStart(2,'0')}　${room.place}</small>${room.game}</button>`).join('')}</div>
        <p class="hint">点击任一关卡　 ·　 前九关也可按 1 至 9　 ·　 Esc 返回</p>`,'spread');
    case 'finale':
      return panel('夜已经深了',`<p>铁栏杆那边，教堂里传来了琴声。</p>
        ${openShop(g.state)?'<p>第六大道的金星彩票店九点停售。想买票，可以选「再走走」，从地图回去。</p>':''}
        <p class="rule">街角见闻　${g.state.found?.length||0} / ${allDetails.length}　　 隐藏成就　${achievements(g.state).length} / ${badgeCount}</p>
        <p>听完或跳过这首赞美诗，就会进入尾声，无法再回街区。还有想去的地方吗？</p>
        <div class="actions">${btn('close','再走走')}${btn('listen','听听赞美诗',true)}</div>`);
    case 'help':
      return panel('操作说明',`<p class="rule">纽约的冬天就要到了。陪苏比在街上走走，帮他找个过冬的地方。</p>
      <p>用方向键或 WASD 移动，按住 Shift 可以快走。也可以点击地面，直接走到想去的地方。</p>
      <p>走近金色感叹号，按 E、空格或回车继续。省略号可以和路人聊天。细看闪光处，凑齐线索会出现新的金色路标。岔路可点击选项或按数字键选择。</p>
      <p>M 地图　 J 手记　 I 随身物品　 Esc 暂停或返回</p>
      <p>对白中按空格补全或继续，A 自动播放，V 切换字速，L 回看。P 进入课堂演示。</p>
      <p class="hint">${preview?'演示不会改动存档。':saveProblem?'浏览器无法保存进度，请先别关闭这个页面。':'游戏会自动存档，下次可以接着玩。'}</p>
      <div class="actions">${btn('close','知道了',true)}</div>`);
    case 'restart':
      return panel('重新开始？',`<p>重新开始会覆盖当前的存档。确定要从头开始吗？</p><div class="actions">${btn('close','保留进度',true)}${btn('restart','重新开始')}</div>`);
    case 'pause':
      return panel('暂停',`<p>${g.state.side?sidePlace(g):names[g.location]+'　'+g.room.title}</p>
      <p class="hint">${preview?'演示不会改动存档。':saveProblem?'浏览器无法保存进度。':'进度已自动保存。'}</p>
      <div class="actions">${btn('close','继续',true)}${btn('help','操作说明')}${btn('classroom','课堂演示')}${btn('home','返回标题')}</div>`);
    case 'map': {
      const cells=chapters.map((v,i)=>{
        const future=i>g.state.chapter;
        const state=future?'还没去过':i===g.location?'你在这里':i===g.state.chapter?'回到这里继续':'去过了';
        const found=corners[v.id]?.filter(([k])=>g.state.found?.includes(k)).length;
        const shop=i===shopStreet&&openShop(g.state)?' · 彩票店':'';
        return `<button class="${i===g.location?'here':''}" data-visit="${i}" ${future?'disabled':''}><small>${names[i]}　${state}${!future?'　'+found+'/2':''}</small>${future?'？':v.place}${shop}</button>`;
      }).join('');
      return panel('纽约街区',`<p>${g.goal}</p><div class="route">${cells}</div><p class="hint">${lead(g.state)||'点击去过的地方，就能回去看看。'}</p>`);
    }
    case 'journal': {
      const task=changed(g.state)?'天冷了，得给自己找个去处。':g.mode==='end'?'那天晚上，苏比一共试了六回。':
        g.state.chapter===0&&!g.done?'天气一天比一天冷，得找个地方过冬了。':
        oldGoal;
      const items=g.records.map(v=>`<article><h3>${v.place}</h3><p>${v.record}</p></article>`);
      if(lead(g.state))items.push(`<article><h3>街角线索　·　金星彩票</h3><p>${lead(g.state)}</p></article>`);
      const last=g.state?.secrets?.includes('tomorrow')?
        `<article class="last-page"><h3>最后一页　明天一早</h3><del>${oldGoal}</del><p>${newGoal}</p></article>`:'';
      return panel('苏比的手记',`<p>${task}</p>
        <div class="entries">${(g.mode==='end'?items:items.reverse()).join('')||'<p class="hint">后面几页还是空白的。</p>'}${last}</div>
        <div class="actions">${btn('details','街角见闻')}${btn('awards','隐藏成就')}${g.mode==='end'?btn('review','回看这一夜'):''}</div>`,'spread');
    }
    case 'bag':
      return panel('随身物品',`<p class="hint">${g.state.found?.includes('fountain')?'口袋里有五分钱。':'口袋里一分钱也没有。'}点开看看，还剩下些什么。</p>
        <div class="entries possessions">${inventory(g.state).map(([label,note])=>`<details><summary>${label}</summary><p>${note}</p></details>`).join('')}</div>`,'spread');
    case 'details': {
      const seen=g.state.found||[];
      const items=chapters.flatMap(room=>(corners[room.id]||[]).filter(([k])=>seen.includes(k))
        .map(([,title,text])=>`<article><h3>${room.place}　${title}</h3><p>${text}</p></article>`));
      return panel('街角见闻　'+seen.length+' / '+allDetails.length,`<div class="entries">${items.join('')||'<p>走近闪光的地方看看。每条街都藏着两桩小事。</p>'}</div>
        <div class="actions">${btn('journal','手记')}${btn('awards','隐藏成就')}</div>`,'spread');
    }
    case 'awards': {
      const earned=achievements(g.state);
      return panel('隐藏成就　'+earned.length+' / '+badgeCount,`<div class="entries">${earned.map(([name,how])=>
        `<article><h3>${name}</h3><p>${how}</p></article>`).join('')}${lockedHints(earned).map(hint=>
          `<article class="locked"><h3>？　尚未解锁</h3><p>${hint}</p></article>`).join('')}</div>
        <div class="actions">${btn('journal','手记')}${btn('details','街角见闻')}</div>`,'spread');
    }
    case 'review': {
      const {found=[],heard,results={}}=g.state;
      const rows=chapters.filter(v=>v.game).map(v=>{
        const result=results[v.id];
        const status=result==null?'未记录':result==='skip'?'跳过操作':result==='done'?'完成':result+' '+metrics[v.id][1];
        const label=peaceful(g.state,v.id)?(kind(g.state,v.id)?routes[v.id].peaceful:routes[v.id].pass):v.game+'　'+status;
        return `<article><h3>${v.place}<small>${label}</small></h3><p>${noteFor(g.state,v)|| (v.id==='park'?'昨夜的报纸，挡不住今晚的风。':'铁栏杆很凉。我想起家里的玫瑰。')}</p></article>`;
      });
      return panel('这一夜的纽约',`<p>六次选择　 交谈过的路人 ${heard.length} 位　 街角见闻 ${found.length} / ${allDetails.length}　 成就 ${achievements(g.state).length} / ${badgeCount}</p>
        <div class="entries review">${rows.join('')}</div>
        <div class="actions">${btn('journal','翻看手记')}${btn('details','街角见闻')}${btn('awards','隐藏成就')}</div>`,'spread');
    }
  }
}
