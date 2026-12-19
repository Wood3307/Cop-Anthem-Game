import { drawActor } from '../../art/actors.js';
import { forkful } from './table.js';

export const pierce=.64, swallow=1.08, duration=1.52;
const lift=.72;
const ink='#111627';
const shoulderY=118, armLength=38;

function ease(f) {
  const u=Math.min(1,Math.max(0,f));
  return u*u*(3-2*u);
}

// Keyframes follow the tips, not the handle. The hand pivots around the
// contact point while the tines go into the food and turn towards the mouth.
export function bitePose(t,dish,bite,plateX,plateY) {
  const dx=[21,1,-19][bite];
  const dy=[-6,-12,-7,-9][dish];
  const x=plateX+dx, y=plateY+dy;
  const rest=[116,149,-Math.PI/2];
  const keys=[
    [0,...rest], [.14,...rest],
    [.31,156,122,-.55], [.48,x,plateY-46,.46],
    [pierce,x,y,.83], [lift,x,y,.83],
    [.9,Math.max(166,x-12),106,-.67], [1.02,137,95,-2.38],
    [swallow,131,96,-2.65], [1.22,157,126,-.81],
    [1.39,...rest], [duration,...rest],
  ];
  const end=keys.findIndex((key,i)=>i>0 && t<=key[0]);
  const a=keys[end-1],b=keys[end];
  const u=ease((t-a[0])/(b[0]-a[0]));
  const interpolate=i=>a[i]+(b[i]-a[i])*u;
  const lean=ease((t-.14)/.37)*(1-ease((t-1.04)/.33));
  const chew=t>swallow?Math.abs(Math.sin((t-swallow)*Math.PI*2/(duration-swallow))):0;
  const shoulder=98+Math.round(12*lean);
  const tipX=interpolate(1), tipY=interpolate(2), angle=interpolate(3);
  // Rest on the tabletop, take the handle, then put the hand back in place.
  const reach=ease(t/.14)*(1-ease((t-1.39)/.13));
  const handX=102+(tipX-33*Math.cos(angle)-102)*reach;
  const handY=161+(tipY-33*Math.sin(angle)-161)*reach;
  // Both sleeve segments keep their length, even when the fork is on the table.
  const ax=handX-shoulder,ay=handY-shoulderY;
  const distance=Math.hypot(ax,ay);
  const bend=Math.sqrt(Math.max(0,armLength**2-distance**2/4))/Math.max(1,distance);
  return {
    x:Math.round(tipX),y:Math.round(tipY),angle,dx,dy,reach,
    shoulder,shoulderY,handX,handY,
    elbowX:shoulder+ax/2-ay*bend,elbowY:shoulderY+ay/2+ax*bend,
    nod:Math.round(chew*3),
    open:t>=.95&&t<swallow,
    lifted:t>lift,carrying:t>lift&&t<swallow,
    size:(1-.52*ease((t-lift)/.17))*(1-ease((t-1.02)/.065)),
  };
}

function stroke(c,x,y,u,v,width,color) {
  c.fillStyle=color;
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
  for(let i=0;i<=n;i++){
    c.fillRect(Math.round(x+(u-x)*i/n)-Math.floor(width/2),
      Math.round(y+(v-y)*i/n)-Math.floor(width/2),width,width);
  }
}

// Reuse the street portrait above the scarf. Below it the seated coat and
// both arms replace the standing sprite, so there is only one pair of hands.
export function drawSeatedSoapy(c,pose,t) {
  const {shoulder,nod,open}=pose;
  const x=shoulder+8;
  const r=(u,v,w,h,color)=>{
    c.fillStyle=color;c.fillRect(x+u,v,w,h);
  };
  // Far sleeve, chest, lapel and brass buttons behind the table.
  stroke(c,x+15,116,139,142,17,ink);
  stroke(c,x+15,116,139,142,11,'#20223a');
  r(-21,108,42,42,ink);r(-17,104,34,45,ink);
  r(-17,111,34,36,'#35425a');r(-14,113,9,31,'#596883');
  r(7,110,9,35,'#20223a');r(5,110,10,10,'#ffedc9');
  r(8,118,5,8,'#ffedc9');r(8,127,4,16,ink);
  for(const y of [129,138])r(9,y,3,3,'#ffc65f');
  c.save();
  c.beginPath();c.rect(0,0,480,102+nod);c.clip();
  c.translate(x,170+nod);c.scale(4,4);
  drawActor(c,'soapy',0,0,'right',0,t);
  c.restore();
  if(open) {
    r(9,93,8,7,'#4f2028');r(11,98,5,2,'#d36052');
  }
  r(-21,102+nod,42,9,'#862d37');r(-21,102+nod,31,4,'#d04c39');
  r(-22,108+nod,8,21,'#a43737');r(-22,125+nod,8,4,'#e46542');
}

function hand(c,x,y) {
  x=Math.round(x);y=Math.round(y);
  c.fillStyle=ink;c.fillRect(x-7,y-6,14,13);
  c.fillStyle='#bc6745';c.fillRect(x-5,y-4,10,9);
  c.fillStyle='#f0ac73';c.fillRect(x-5,y-4,9,6);
  c.fillStyle='#ffd898';c.fillRect(x-4,y-5,6,2);
}

export function drawFork(c,pose,dish,bite) {
  const {x,y,angle,shoulder,handX,handY,elbowX,elbowY}=pose;
  const cos=Math.cos(angle), sin=Math.sin(angle);
  hand(c,140,146);
  for(const [width,color,offset] of [[16,ink,0],[12,'#35425a',0],[3,'#596883',-4]]) {
    stroke(c,shoulder,shoulderY+offset,elbowX,elbowY+offset,width,color);
    stroke(c,elbowX,elbowY+offset,handX,handY+offset,width,color);
  }
  function metal(a,b,offset,width,color) {
    stroke(c,x-cos*a-sin*offset,y-sin*a+cos*offset,
      x-cos*b-sin*offset,y-sin*b+cos*offset,width,color);
  }
  for (const [edge,color] of [[2,'#332334'],[0,'#d3d8cd']]) {
    metal(9,39,0,3+edge,color);
    metal(8,12,0,8+edge,color);
    for(const tine of [-4,0,4])metal(0,9,tine,2+edge,color);
  }
  metal(12,37,-1,1,'#ffefc2');
  hand(c,handX,handY);
  if (pose.carrying) {
    c.save();c.translate(x,y);c.scale(pose.size,pose.size);
    forkful(c,dish,bite,pose.dx,pose.dy);
    c.restore();
  }
}
