import { drawStreet } from './street.js';
import { drawPlace } from './places.js';
import { drawActor } from './actors.js';
import { brushes } from '../minigames/park/bench.js';
import { fragments, stone } from '../minigames/window.js';

export const duration=20;
const impact=1.5, street=3, turn=6.5, match=10, dusk=16.8;
const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const u=unit(x);return u*u*(3-2*u);};
const fade=(t,a,b,d)=>ease((t-a)/d)*ease((b-t)/d);

// The film runs on the same clock as the game. Never fire a missed cue
// after a skip, and never rely on CSS animation events to enter the park.
export function credits(t) {
  if(t>=.2&&t<street)return ['line','「我要是把玻璃砸碎绝对会被警察逮捕的吧……」',fade(t,.2,street,.28)];
  if(t>=4.15 && t<turn)return ['line','「谁砸的？人呢？」',fade(t,4.15,turn,.26)];
  if(t>=6.92 && t<match)return ['line','可是，警察居然对他视而不见？',fade(t,6.92,match,.38)];
  if(t>=12 && t<dusk)return ['title','警察与赞美诗',fade(t,12,dusk,.82)];
  if(t>=dusk)return ['place','傍晚　·　麦迪逊广场',fade(t,dusk,duration,.46)];
  return ['','',0];
}

export const effects=[
  [impact,'glass'],[3.04,'boot'],[3.32,'boot'],[3.60,'bootNear'],[3.88,'bootNear'],
  [4.16,'bootNear'],[6.92,'bootNear'],[7.21,'boot'],[7.50,'boot'],[7.79,'step'],[8.08,'step'],[11.1,'chime']
];

function frame(c,x,y,z,draw) {
  c.save();
  c.translate(Math.round(240-x*z),Math.round(135-y*z));
  c.scale(z,z);
  draw();
  c.restore();
}

function cover(c,color,amount) {
  if(amount<=0)return;
  c.save();c.globalAlpha=unit(amount);c.fillStyle=color;c.fillRect(0,0,480,270);c.restore();
}

function shop(c,t,still) {
  const a=t-impact, p=still ? .65 : ease(t/street);
  const time=still?0:t;
  frame(c,293+7*p,111,2.65+p*1.5,()=>{
    drawStreet(c,'window',time,{brokenWindow:a>=0});
    if(!still && a>=-.62 && a<0)stone(c,300+160*a,112+91*a+48*a*a);
    if(a>=0)fragments(c,{x:300,y:112},still ? .46 : a*.64);
  });
  if(!still && a>=0)cover(c,'#defaff',.23-a*1.5);
}

function encounter(c,t,still) {
  const a=still?2:t-street;
  const p=ease(a/3.5), run=unit(a/1.16);
  frame(c,309-9*p,141+4*p,2.1+.73*p,()=>{
    drawStreet(c,'window',a,{brokenWindow:true});
    fragments(c,{x:300,y:112},still?2:a+1.5);
    // He stands his ground. Only the policeman closes the distance.
    drawActor(c,'soapy',271,171,'right',0,a);
    drawActor(c,'cop',Math.round(426-run*100),173,'left',run<1?1+Math.floor(a*7)%2:0,a);
  });
}

// Keep the camera on the pavement: the officer looks away, Soapy steps
// after him, then the shot rises to the crack that becomes the rose window.
function parting(c,t,still) {
  const a=still?1.6:t-turn;
  const follows=ease((a-.62)/1.05), lift=ease((a-2.33)/1.17);
  const x=271+Math.round(18*follows), y=171;
  const reach=ease((a-.68)/.5)*(1-ease((a-1.82)/.55));
  const cameraX=300+7*Math.sin(Math.PI*follows);
  frame(c,cameraX,145-33*lift,2.83+.47*follows+1.7*lift,()=>{
    drawStreet(c,'window',a+3.5,{brokenWindow:true});
    fragments(c,{x:300,y:112},a+5);
    drawActor(c,'soapy',x,y,'right',follows>0&&follows<1?1+Math.floor(a*7)%2:0,a+3.5,false,
      reach>0?{hand:[2+9*reach,-8-7*reach]}:null);
    const walk=Math.max(0,a-.37);
    drawActor(c,'cop',326+Math.round(walk*43),173,a<.18?'left':walk?'right':'up',
      walk?1+Math.floor(walk*8)%2:0,a+3.5);
  });
}

function windows(c,t,still) {
  const church=ease((t-10.52)/1.06);
  // Make room for the lettering before the slower part of the pullback.
  const pull=still?1:.8*ease((t-11.2)/1.78)+.2*ease((t-12.64)/3.9);
  // Match the impact point to the centre of the rose window, then pull back.
  if(church<1)frame(c,300,112,still?6:5+church*2,()=>drawStreet(c,'window',0,{brokenWindow:true}));
  if(church>0) {
    c.save();c.globalAlpha=church;
    const z=3.12-1.57*pull;
    frame(c,300-114*pull/z,72+15*pull,z,()=>drawPlace(c,'church',still?0:t));
    c.restore();
  }
  const wash=c.createLinearGradient(0,0,359,0);
  wash.addColorStop(0,'#0e1024fa');wash.addColorStop(.48,'#11142aeb');wash.addColorStop(1,'#11142a00');
  cover(c,wash,ease((t-11.44)/1.05));
  const {box,glow}=brushes(c);
  glow('#ffd6a950',240+114*pull,135-15*pull*(3.12-1.57*pull),88);
  for(let i=0;i<44;i++){
    const a=still?0:t-match;
    const x=(i*73+a*(4+i%6))%480,y=(i*137+270-a*(5+i%8))%270;
    box(i%3?'#ffd19278':'#ffebbaaf',x,y,i%3?1:2,1);
  }
}

function park(c,t,still) {
  const a=still?1.6:t-dusk;
  frame(c,314,57+11*ease(a/3),2.5-.6*ease(a/3),()=>{
    drawPlace(c,'park',a);
    const {path}=brushes(c);
    for(const [dx,dy] of [[0,0],[11,4],[22,8],[36,4],[49,1]]){
      const x=241+dx+a*19,y=36+dy-a*1.5, flap=Math.sin(a*4+dx)*2;
      path('#443045',[x-4,y+flap,x,y+1,x+4,y+flap]);
    }
  });
}

export function drawOpening(c,t,still) {
  c.save();c.imageSmoothingEnabled=false;
  if(t<street)shop(c,t,still);
  else if(t<turn)encounter(c,t,still);
  else if(t<match)parting(c,t,still);
  else if(t<dusk)windows(c,t,still);
  else park(c,t,still);
  const g=c.createRadialGradient(240,122,80,240,122,269);
  g.addColorStop(0,'#090b2000');g.addColorStop(1,'#080a1ebf');
  cover(c,g,1);
  const dark=Math.max(1-ease(t/.55),1-ease(Math.abs(t-dusk)/.46),ease((t-19.6)/.4));
  cover(c,'#090b17',dark);
  c.fillStyle='#090b17';
  c.fillRect(0,0,480,30);c.fillRect(0,240,480,30);
  c.restore();
}
