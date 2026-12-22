import { drawActor } from './actors.js';
import { drawStreet } from './street.js';
import { drawPlace } from './places.js';

export function drawCart(c,x=78,y=165,repaired=false){
  const r=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(x+u,y+v,w,h);};
  r(-31,-1,63,3,'#0b102176');
  r(-15,-25,21,9,'#ebae62');r(-8,-25,3,10,'#955238');
  r(-24,-18,46,14,'#181629');
  for(let i=0;i<3;i++)r(-23,-17+i*4,44,3,i%2?'#a25237':'#bc6d43');
  for(const u of [-19,14])r(u,-18,3,14,'#482e39');
  r(21,-10,19,3,'#5f4335');r(21,-10,18,1,'#ffbd6a');
  for(const u of [-14,13]){
    c.save();c.translate(x+u,y-7);
    if(!repaired && u<0)c.transform(1,0,-.32,1,0,0);
    for(const [a,color] of [[8,'#151329'],[6,'#ae744a'],[5,'#3a2934']]){
      for(let j=-a;j<=a;j++){
        const w=Math.round(Math.sqrt(a*a-j*j));
        c.fillStyle=color;c.fillRect(-w,j,2*w+1,1);
      }
    }
    c.fillStyle='#ffca73';c.fillRect(-1,-5,2,11);c.fillRect(-5,-1,11,2);
    c.restore();
  }
}

function booth(c,t) {
  drawStreet(c,'lottery',t);
  c.save();c.beginPath();c.rect(302,97,49,35);c.clip();
  drawActor(c,'waiter',327,140,'down',0,t);
  c.restore();
}

export function drawDetour(c,g,t,age,still) {
  if(still)t=0;
  const {side}=g.state, p=g.player, cue=g.cue;
  const homes=side==='escort'||(side==='late'&&cue==='door');
  const workshop=['repair','fix','trade'].includes(side);
  const shop=side==='shop';
  const crowd=side==='late'&&['late','winner'].includes(cue);
  const family=cue==='parents'||cue==='bell'||side==='job';
  const actor=(role,x,y,dir,step=0)=>drawActor(c,role,Math.round(x),Math.round(y),dir,step,t);
  const walking=g.mode==='walk';
  const camera=walking?null:homes?[365,135]:workshop?[94,136]:
    shop&&p.x<180?[152,139]:shop&&p.x<220?null:family?[240,139]:[306,131];
  c.save();
  if(camera){
    const zoom=1.69+(still?0:Math.min(age/3,1)*.1);
    c.imageSmoothingEnabled=false;
    c.translate(Math.round(Math.min(0,Math.max(480*(1-zoom),240-camera[0]*zoom))),
      Math.round((g.mode==='epilogue'?75:110)-camera[1]*zoom));
    c.scale(zoom,zoom);
  }
  if(homes){
    drawStreet(c,'elm',t);
    if(side==='late'){
      actor('host',370,158,'down');actor('boy',369,179,'up');actor('soapy',348,181,'right');
    }else{
      const x=Math.max(12,Math.min(468,p.x+(p.dir==='left'?16:-16)));
      actor('boy',x,p.y-3,p.dir,p.step);
      actor('soapy',p.x,p.y,p.dir,p.step);
    }
  }else if(workshop){
    drawPlace(c,'church',t);
    drawCart(c,80,166,cue==='fixed'||side==='trade');
    actor('merchant',55,174,'right');actor('soapy',119,176,'left');
  }else{
    booth(c,t);
    if(shop){
      for(const [i,role] of ['mother','gent','lady','friend','merchant','host','young'].entries())
        actor(role,325-i*15,159+i*4,i===0?'up':'right');
    }
    if(shop){
      actor('boy',139,176,'right');
      const tear=still?0:Math.floor(t*9)%6;
      c.fillStyle='#91e1ff';c.fillRect(143,160+tear,1,2);
      c.fillStyle='#e5f5ff';c.fillRect(145,159+tear,1,1);
      actor('soapy',p.x,p.y,p.dir,p.step);
    }else if(family){
      actor('gent',263,173,'left');actor('mother',281,176,'left');
      actor('boy',247,181,'left');actor('soapy',218,182,'right');
    }else if(crowd){
      actor('mother',325,159,'up');
      actor('soapy',299,171,'right');
    }else{
      actor('soapy',317,170,'up');
      if(['caught','salute'].includes(cue)||side==='seized'){
        const q=still||side==='seized'?1:Math.min(1,age/1.2);
        actor('cop',382-43*q,171,'left',q<1?1+Math.floor(t*7)%2:0);
      }
    }
    if(['ticketWin','winner'].includes(cue)||['rich','job'].includes(side)){
      for(let i=0;i<44;i++){
        c.fillStyle=['#ffde78','#ff9277','#fff8bc'][i%3];
        c.fillRect(208+(i*67+Math.round(6*Math.sin(t*3+i)))%201,48+(i*47+Math.floor(t*(24+i%26)))%132,2,2+i%2);
      }
    }
  }
  c.restore();
}
