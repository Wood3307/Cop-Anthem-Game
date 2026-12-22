import { drawActor, carryUmbrella } from './art/actors.js';
import { drawPlace } from './art/places.js';
import { drawStreet } from './art/street.js';
import { drawMemory } from './art/memories.js';
import { drawDining } from './art/dining.js';
import { breath, duck, twilight } from './art/evening.js';
import { camera, traffic } from './art/direction.js';
import { drawReveal } from './minigames/restaurant/mirror.js';
import { drawCart, drawDetour } from './art/detour.js';
import { canRepair } from './detour.js';
import { kind, peaceful } from './routes.js';
import { drawMeal, violin } from './art/kindness.js';
import { drawDawn } from './art/prints.js';
import { stone } from './minigames/window.js';

function person(ctx, role, x, y, scale, dir, t) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  drawActor(ctx,role,0,0,dir,0,t);
  ctx.restore();
}

export function flashback(ctx, cue, t) {
  drawMemory(ctx,cue,t);
  if (cue === 'merchant') {
    person(ctx,'merchant',286,179,2,'right',t);
    person(ctx,'soapy',340,179,2,'left',t);
  } else {
    if (cue === 'friends') {
      drawActor(ctx,'friend',102,109,'down',0,t);
      drawActor(ctx,'gent',136,109,'down',0,t);
    }
    person(ctx,'mother',241,178,2,'right',t);
    person(ctx,'young',284,178,2,cue === 'friends' ? 'up' : 'left',t);
  }
}

export function paint(ctx, game, t, age, destination, still=false, lineAge=age) {
  if(game.mode!=='title' && game.state.side)return drawDetour(ctx,game,t,age,still);
  const shot=camera(game,age,still);
  ctx.save();
  if(shot) {
    ctx.imageSmoothingEnabled=false;
    ctx.translate(shot.x,shot.y);
    ctx.scale(shot.zoom,shot.zoom);
  }
  drawScene(ctx,game,t,age,destination,shot?.zoom||1,still,lineAge);
  ctx.restore();
  if(shot && shot.zoom>1.8) {
    const shade=ctx.createRadialGradient(240,110,86,240,110,254);
    shade.addColorStop(0,'#0b0d2000');shade.addColorStop(1,'#0b0d209c');
    ctx.fillStyle=shade;ctx.fillRect(0,0,480,270);
  }
}

function drawScene(ctx,game,t,age,destination,zoom,still,lineAge) {
  const { room, cue, mode, player: p } = game;
  if (['memory','friends','merchant'].includes(cue)) return flashback(ctx,cue,t);
  const id = room.id;
  if(cue==='dawn')return drawDawn(ctx,age,still);
  if(['morning','kitchen','supper'].includes(cue))return drawMeal(ctx,still?0:t,cue,mode==='end');
  if(id==='restaurant' && mode==='talk' && game.lines===room.after && !game.index)
    return drawReveal(ctx,t,still?1:.94+.06*Math.min(1,lineAge/1.3));
  if (id === 'diner' && mode === 'talk' && !peaceful(game.state,id) && !['fall','cop','away'].includes(cue) &&
      (game.lines === room.before || ['bridge','after'].includes(game.state.stage))) {
    drawDining(ctx,t,game.lines !== room.before);
    person(ctx,'soapy',186,176,2,'right',t);
    person(ctx,'waiter',315,176,2,'left',t);
    return;
  }
  const title = mode === 'title';
  const broken = !kind(game.state,'window')&&(game.done || cue === 'shatter' || cue === 'glass' || id === 'window' && game.state.stage === 'after');
  const taken = game.done&&game.state.results?.umbrella!=='pass' || ['take','away','discard','returned'].includes(cue);
  const walk = 1 + Math.floor(t * 9)%2;
  ctx.save();
  if(zoom>2.5)ctx.filter='blur('+Math.min(2,(zoom-2.5)*1.3)+'px)';
  if (['park','church','court'].includes(id)) drawPlace(ctx,id,cue==='arrest'?t-age:t);
  else drawStreet(ctx,id,t,{ brokenWindow: broken, umbrellaTaken: taken });
  ctx.restore();
  if (title) {
    person(ctx,'soapy',304,173,2,'left',t);
    return;
  }
  if (id === 'court') {
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,480,121); ctx.clip();
    drawActor(ctx,'judge',300,132,'down',0,t);
    ctx.restore();
    if(cue==='sentence'){
      const lift=still?0:Math.max(0,Math.min(1,(age-.42)*3,(.95-age)*9));
      ctx.save();ctx.translate(295,119);ctx.rotate(.98*lift);
      ctx.fillStyle='#582e23';ctx.fillRect(-8,-1,9,2);ctx.fillRect(-10,-3,5,6);
      ctx.fillStyle='#d98f52';ctx.fillRect(-9,-3,3,1);ctx.restore();
      ctx.fillStyle='#171729';ctx.fillRect(293,116,5,5);
      ctx.fillStyle='#efa570';ctx.fillRect(294,117,3,3);
      ctx.fillStyle='#ffe2a6';ctx.fillRect(294,117,2,1);
    }
    drawActor(ctx,'soapy',259,181,'up',0,t);
    drawActor(ctx,'cop',285,180,'left',0,t);
    return;
  }
  const night=game.state.chapter||0;
  if(id==='window'&&mode==='route')stone(ctx,290,173);
  if(cue==='reflection'){
    ctx.save();ctx.globalAlpha=.24;
    stone(ctx,282,115);
    drawActor(ctx,'soapy',293,129,'left',0,t,false,{hand:[10,-13],noShadow:true});
    ctx.restore();
    stone(ctx,288,158);
  }
  if(id==='church'&&mode==='walk'&&canRepair(game.state))drawCart(ctx);
  const frozen=still||cue==='arrest';
  if(mode==='walk'&&!frozen&&!['park','church'].includes(id))traffic(ctx,t,id);
  twilight(ctx,night,still?0:frozen?t-age:t);
  if(cue==='duck')duck(ctx,age);
  if (destination) {
    ctx.fillStyle='#fcdc95';
    ctx.fillRect(destination.x-3,destination.y,7,1);
    ctx.fillRect(destination.x,destination.y-2,1,5);
  }
  const people=[];
  const add=(role,x,y,dir='down',step=0,pose=null)=>people.push({role,x,y,dir,step,pose});
  if (room.npc && !(id==='window' && (game.done&&!kind(game.state,id) || cue === 'run' || cue === 'chase'))) {
    add(room.npc[0],132,185,p.x>132?'right':'left');
  }
  if (!['church','park'].includes(id) && mode==='walk') {
    const passer=((t*17+id.length*74)%660)-90;
    add('friend',passer,222,'right',1+Math.floor(t*5)%2);
    const pair=550-(t*22+id.length*57)%760;
    add('lady',pair,197,'left',1+Math.floor(t*6)%2);
    add('boy',pair-13,199,'left',1+Math.floor(t*7)%2);
  }
  if (id==='park' && !game.done) {
    ctx.fillStyle='#675753';ctx.fillRect(293,146,15,6);
    ctx.fillStyle='#f2e0af';ctx.fillRect(293,145,14,5);
    ctx.fillStyle='#796455';ctx.fillRect(295,146,10,1);ctx.fillRect(295,148,6,1);
  }
  const shove=still?1:Math.min(1,age*2);
  const pushedX=p.x-Math.round(10*shove);
  if (room.actor && !['arm','turned'].includes(cue) &&
      !(['umbrella','lady'].includes(id) && (cue==='away'||cue==='discard'||game.done))) {
    const x=cue==='take'?311:306;
    add(room.actor,x,165,p.x<x?'left':'right');
  }
  if (id==='lady'||id==='umbrella') add('cop',382,163,'left');
  if (['cop','run'].includes(cue)) add('cop',323,174,'left');
  if (cue==='run') add('gent',351+Math.min(age*36,55),180,'right',walk);
  if (cue==='chase') {
    add('gent',406+age*98,180,'right',walk);
    add('cop',323+age*113,174,'right',walk);
  }
  if (id==='diner' && cue==='away') add('cop',323+age*80,174,'right',walk);
  if(cue==='returned')add('mother',337,175,'left',0,{hand:[10,-15]});
  if(cue==='busker'||id==='theater'&&['route','walk'].includes(mode)){
    add('friend',246,173,'right',0,{hand:[6,-14],violin:true});
  }
  if(mode==='talk'&&game.state.stage==='arrest'&&!game.index) {
    const approach=still?1:Math.min(1,lineAge/1.05);
    add('cop',p.x+12+Math.round((1-approach)*49),p.y,'left',approach<1?walk:0);
  }
  if (cue==='fall') {
    ctx.save();
    const angle=still?1:Math.min(1,age*4);
    ctx.fillStyle='#0c0a1c80';
    ctx.fillRect(p.x-16-Math.round(23*angle),182,15+Math.round(17*angle),3);
    ctx.translate(p.x-9,182-Math.round(5*angle));
    ctx.rotate(-angle*Math.PI/2);
    drawActor(ctx,'soapy',0,0,'left',0,t,false,{noShadow:true});
    ctx.restore();
  } else if (cue==='dance') {
    ctx.fillStyle='#0c0a1c80';ctx.fillRect(p.x-7,p.y-1,14,2);
    add('soapy',p.x,p.y-Math.abs(Math.sin(age*6))*9,['down','left','up','right'][Math.floor(age*4)%4],walk,{noShadow:true});
  } else if (cue==='turned') {
    add('soapy',pushedX,p.y,'left',shove<1?walk:0);
    const release=still?1:Math.max(0,Math.min(1,(age-.52)*3));
    add(room.actor,pushedX+13,p.y,'left',shove<1?walk:0,
      release===1?null:{hand:[12-10*release,-14+6*release]});
  } else add('soapy',p.x,p.y,cue==='busker'?'left':['arrest','offer','answer'].includes(cue)?'right':p.dir,p.step,cue==='reflection'?{hand:[10,-13]}:null);
  // Equal-depth gestures go last, so the reaching hand covers the sleeve.
  const reach=still?1:Math.min(1,age/.32);
  if (cue==='arm') add('lady',p.x+13,p.y,'left',0,{hand:[2+10*reach,-8-3*reach]});
  if (cue==='arrest') add('cop',p.x+12,p.y,'left',0,{hand:[2+10*reach,-8-7*reach]});
  if (cue==='offer'||cue==='answer')add('cop',p.x+18,p.y,'left');
  people.sort((a,b)=>a.y-b.y);
  const cold=night>=2 && mode==='walk' && !p.step && p.dir!=='up' && t%4<1+night*.17;
  for(const a of people) {
    const shiver=cold&&a.role==='soapy';
    const shake=shiver&&night>=4?Math.round(Math.sin(t*31)):0;
    if(a.role==='soapy'&&cue==='take')carryUmbrella(ctx,a.x,a.y,'right',0,t);
    else if(a.role==='mother'&&cue==='returned')carryUmbrella(ctx,a.x,a.y,'left',0,t,0,'mother');
    else drawActor(ctx,a.role,a.x+shake,a.y,a.dir,a.step,t,shiver,a.pose);
    if(a.pose?.violin)violin(ctx,a.x,a.y,still?0:t);
    if(a.role==='soapy'&&mode==='walk')breath(ctx,p,t,night);
  }
  if (cue==='wind') {
    for(let i=0;i<3;i++){
      ctx.fillStyle='#f0ddb3';
      ctx.fillRect(Math.floor(289+age*(35+i*15)),Math.floor(145-age*29+Math.sin(age*6+i)*6),12,5);
    }
  }
}
