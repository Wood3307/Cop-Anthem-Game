import { drawStreet } from './street.js';
import { drawPlace } from './places.js';
import { drawActor } from './actors.js';
import { brushes, drawHead } from '../minigames/park/bench.js';
import { fragments, stone } from '../minigames/window.js';

export const duration=20;
const impact=1.5, street=3, smile=6.5, match=10, dusk=16.8;
const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const u=unit(x);return u*u*(3-2*u);};
const fade=(t,a,b,d)=>ease((t-a)/d)*ease((b-t)/d);

// The film runs on the same clock as the game. Never fire a missed cue
// after a skip, and never rely on CSS animation events to enter the park.
export function credits(t) {
  if(t>=.2&&t<street)return ['line','「要是我砸了这块玻璃……」',fade(t,.2,street,.28)];
  if(t>=4.15 && t<smile)return ['line','「谁砸的？人呢？」',fade(t,4.15,smile,.26)];
  if(t>=6.92 && t<match)return ['line','苏比最怕的，是警察放他走。',fade(t,6.92,match,.38)];
  if(t>=12 && t<dusk)return ['title','警察与赞美诗',fade(t,12,dusk,.82)];
  if(t>=dusk)return ['place','傍晚　·　麦迪逊广场',fade(t,dusk,duration,.46)];
  return ['','',0];
}

export const effects=[
  [impact,'glass'],[3.04,'boot'],[3.32,'boot'],[3.60,'bootNear'],[3.88,'bootNear'],
  [4.16,'bootNear'],[11.1,'chime']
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

// Draw the reverse angle with the same hat, face and stubble as the bench.
// Pixel art is composed at its native scale before the camera moves in.
let portrait;
function closeUp(c,t,still) {
  const a=still?2.3:t-smile, p=ease(a/3.5), grin=ease((a-.74)/.95);
  frame(c,311+5*p,110,5,()=>drawStreet(c,'window',a,{brokenWindow:true}));
  cover(c,'#1d192c',.52);
  if(!portrait) {
    portrait=document.createElement('canvas');
    portrait.width=132;portrait.height=108;
  }
  const ctx=portrait.getContext('2d'), b=brushes(ctx);
  ctx.clearRect(0,0,132,108);
  const ink='#13152b', shade='#20213a';
  b.poly(shade,[3,108,14,86,20,82,47,72,81,72,107,84,116,108],ink);
  b.poly('#36405b',[14,107,21,85,45,77,70,87,99,81,108,108]);
  b.poly('#57617c',[24,84,45,76,40,81,53,100,26,91]);
  b.path('#858092',[21,87,36,80,40,80]);
  b.poly('#fde1a4',[62,80,83,79,91,108,76,108]);
  b.poly(ink,[70,86,80,84,79,92,87,108,81,108,75,93]);
  b.poly('#75253a',[39,68,52,63,84,63,93,72,90,80,77,86,55,88,47,108,34,108,44,86],ink);
  b.poly('#b5343a',[40,70,48,65,83,65,91,73,84,81,63,84,45,80]);
  b.path('#ff8347',[42,69,49,75,63,79,77,78,88,73],2);
  b.poly('#e04a32',[45,81,56,85,48,90,40,107,36,107,41,93]);
  drawHead(b,63,52-Math.round(grin*2),-.05+.14*grin,a<.63||a>.75,grin);
  const size=3.15+.53*p;
  c.drawImage(portrait,Math.round(170-size*63),Math.round(135-size*52),
    Math.round(132*size),Math.round(108*size));
  // Out-of-focus navy collar and brass epaulette, on the officer's side.
  const {poly,path,glow}=brushes(c);
  c.save();c.translate(Math.round(12*p),0);
  poly('#10152b',[431,0,480,0,480,270,314,270,321,224,335,198,359,177,413,154,426,125,408,105,401,74]);
  poly('#573341',[402,66,431,49,426,102,444,136,427,134,411,105]);
  poly('#263453',[401,146,423,118,480,132,480,204,462,171,407,166]);
  path('#5d7194',[406,144,424,120,480,132],3);
  poly('#1e2949',[326,270,334,220,360,192,429,164,453,174,480,206,480,270]);
  poly('#b77748',[354,186,414,158,444,165,379,194],ink);
  path('#ffd384',[355,185,414,157,444,164],2);
  poly('#12152b',[378,44,404,0,480,0,480,76,392,60]);
  path('#4c5878',[379,43,407,50,467,54],3);
  glow('#ffbd5533',373,180,44);
  c.restore();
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
  else if(t<smile)encounter(c,t,still);
  else if(t<match)closeUp(c,t,still);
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
