import { drawCab } from '../minigames/cab.js';

// Focal point, opening scale, closing scale, duration in seconds.
const shots={
  polite:[293,148,1.5,2.4,2.8],reflection:[288,127,1.2,2.2,3],
  returned:[309,148,1.72,2.58,2.5],busker:[273,149,1.5,2.55,3.5],
  offer:[285,151,3.6,2.5,2.6],answer:[285,149,2.5,1.48,3.3],
  wind:[288,149,1,1.55,1.6],turned:[290,151,2.5,1.48,2.4],
  shatter:[277,130,1.6,1.18,1],cop:[300,151,1.6,2.2,1.6],
  run:[343,147,1.35,1.35,1],chase:[310,152,1.4,1,1.6],
  fall:[259,171,1.5,2.15,.8],arm:[283,154,1.55,3,.84],
  stop:[297,148,1.35,2.1,2.2],take:[294,153,1.23,2.4,2.1],
  discard:[277,152,2,1,4.2],memory:[262,132,1,1.54,3.6],
  friends:[124,92,1.3,1.95,3.3],merchant:[314,136,1.1,1.84,3],
  present:[277,149,1.12,2.24,5],arrest:[283,152,2.9,4.9,.58],
  sentence:[300,112,1.7,3.8,1.35]
};

export function camera(game,age,still=false) {
  if(game.mode==='route')return {x:-248,y:-170,zoom:1.7};
  if(game.mode!=='talk')return null;
  const shot=shots[game.cue];
  if(!shot)return null;
  const [x,y,from,to,seconds]=shot;
  const u=still?1:Math.min(1,age/seconds);
  const zoom=from+(to-from)*u*u*(3-2*u);
  const pan=(value,size)=>Math.round(Math.max(size*(1-zoom),Math.min(0,value)));
  return {zoom,x:pan(240-x*zoom,480),y:pan(111-y*zoom,270)};
}

function trolley(c,x) {
  c.save();
  c.translate(Math.round(x),154);
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const ink='#17162a',red='#963d36',gold='#f4b460';
  for(let i=0;i<17;i++)r(30-i*2,-35-i,3,1,ink);
  r(-3,-2,84,2,'#241b2aa8');
  for(const u of [9,18,55,64]){
    r(u,-8,7,8,ink);r(u+2,-5,3,3,'#916654');
  }
  r(0,-34,78,28,ink);r(5,-37,66,4,ink);r(11,-36,55,2,'#815348');
  r(2,-30,74,22,red);r(1,-32,76,2,gold);r(2,-11,74,1,gold);
  for(let i=0;i<8;i++){
    const x=4+i*9;
    r(x,-28,7,11,i%3?'#f7b567':'#ffe39a');r(x,-19,7,2,'#643638');
    if(i%3!==1){r(x+2,-24,3,4,'#4a3240');r(x+1,-20,5,3,ink);}
  }
  r(27,-16,24,5,'#f4d693');r(31,-14,16,1,'#80504a');
  r(76,-15,4,4,'#ffe7ac');r(77,-8,5,2,ink);
  c.restore();
}

export function traffic(c,t,id) {
  const cycle=(t+id.length*3)%32;
  c.save();
  c.globalAlpha=.86;
  if(cycle<13)trolley(c,cycle*48-96);
  else if(cycle>=16){
    c.translate(0,74);c.scale(.46,.46);
    drawCab(c,1160-(cycle-16)*88,true,t);
  }
  c.restore();
}
