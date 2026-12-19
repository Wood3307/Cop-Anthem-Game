import { sheets, rack, edge, fit, print } from './papers.js';
import { sparkle } from '../touch.js';

const gold='#ffd477', teal='#90f4c0';
const corners=(c,x,y,w,h,color)=>{
  c.fillStyle=color;
  for(const u of [-1,1]) for(const v of [-1,1]) {
    const a=x+(u<0?w:0),b=y+(v<0?h:0);
    c.fillRect(a,b,6*u,2*v);
    c.fillRect(a,b,2*u,6*v);
  }
};

const slotX=i=>19+83*i;
export function slotAt({x,y}) {
  return y<194||y>258?-1:rack.find((id,i)=>x>=slotX(i)-2&&x<slotX(i)+80)??-1;
}

export function leaves(c,t,gust) {
  c.save();
  for(let i=0;i<19;i++){
    if(i>5 && !gust) break;
    const x=(i*89+t*17+gust*670+Math.sin(t*1.3+i)*15)%530-20;
    const y=(i*137+t*(11+i%5))%285-12+Math.cos(i+t*2)*4-gust*32;
    if(i>5) c.globalAlpha=Math.sin(Math.PI*gust);
    c.save();
    c.translate(Math.round(x),Math.round(y));
    c.rotate(Math.round(2*Math.sin(t*1.7+i)+gust*14)*Math.PI/4);
    c.fillStyle=i%2?'#d4562c':'#ea882d';
    c.fillRect(-3,-1,5,3);
    c.fillStyle=i%2?'#ffae53':'#ffd56e';
    c.fillRect(-1,-2,4,2);c.fillRect(2,-3,1,1);
    c.fillStyle='#8e4331';c.fillRect(-4,2,2,1);
    c.restore();
  }
  c.restore();
}

function outline(c,p,id,g,ui,t) {
  const hot=ui.hover===id || ui.focus && g.cursor===id;
  const lit=ui.hint && g.selected===id;
  const wrong=ui.error===id && t-ui.errorAt<.52;
  const good=hot && fit(g,id)==='ok';
  const col=wrong?'#ff9067':good?teal:hot||lit?gold:'#fff1d6';
  c.save();
  c.translate(p.x+.5+(wrong?Math.round(2*Math.sin(t*52)):0),p.y+.5);
  edge(c,p);
  c.fillStyle=hot||lit?'#ecc46738':'#1318304a';c.fill();
  c.lineWidth=3;c.strokeStyle='#251d30be';c.stroke();
  c.lineWidth=1;c.strokeStyle=col;
  c.setLineDash([5,3]);c.lineDashOffset=-Math.floor(t*8);
  c.stroke();
  c.restore();
  if(lit) print(c,id,p.x+p.w/2,p.y+Math.floor(p.h/2),0,1,.28+.1*Math.sin(t*5));
}

function tray(c,g,ui,t) {
  c.fillStyle='#151829';c.fillRect(11,190,458,71);
  c.strokeStyle='#c39863';c.strokeRect(12.5,191.5,455,68);
  c.strokeStyle='#7c6250';c.strokeRect(14.5,193.5,451,64);
  c.fillStyle='#655244';c.fillRect(268,198,1,55);
  corners(c,12,191,456,69,gold);
  rack.forEach((id,i)=>{
    const x=slotX(i), active=id===g.selected, over=ui.over===id&&!g.placed[id];
    c.fillStyle=active?'#4b3840':over?'#302c3d':'#0b1021';c.fillRect(x,198,77,55);
    c.strokeStyle=active?gold:over?'#b2a387':'#403a42';
    c.strokeRect(x+.5,198.5,76,54);
    if(active) corners(c,x,198,77,55,gold);
    if(g.placed[id]){
      c.fillStyle=teal;
      for(let k=0;k<13;k++) c.fillRect(x+31+k,228-Math.abs(4-k),2,3);
      return;
    }
    const p=sheets[id],a=ui.angles[id]*Math.PI/2;
    const sin=Math.abs(Math.sin(a)),cos=Math.abs(Math.cos(a));
    const scale=Math.min(64/(p.w*cos+p.h*sin),45/(p.w*sin+p.h*cos),.8);
    print(c,id,x+40,226+(active?Math.sin(t*3):0),ui.angles[id],scale,
      active && ui.drag?.moving ? .3 : 1);
  });
}

export function drawPapers(c,g,ui,t,gust) {
  sheets.forEach((p,id)=>{
    if(!g.placed[id]) return;
    const q=Math.max(0,(gust-(2-id)*.105)*1.55);
    if(q>=1) return;
    const age=t-ui.laid[id],bounce=Math.max(0,1-age/.34);
    const x=p.x+Math.floor(p.w/2),y=p.y+Math.floor(p.h/2);
    if(ui.reduceMotion){
      print(c,id,x,y,0,1,1-q);
      return;
    }
    const dy=q*(200+110*Math.sin(q*3+id));
    print(c,id,x+q*q*430,y-dy-7*bounce*bounce, q*(id===1?-3:2.3),
      (1-q*.2)*(1+.12*bounce));
    sparkle(c,x,y,age,45);
  });
  sheets.forEach((p,id)=>{if(!g.placed[id])outline(c,p,id,g,ui,t);});
  if(g.placed.every(Boolean)) return;
  tray(c,g,ui,t);
  if(!ui.drag?.moving) return;
  const {x,y}=ui.drag;
  const id=g.selected,p=sheets[id];
  const snap=fit(g,ui.hover)==='ok';
  print(c,id,snap?p.x+Math.floor(p.w/2):x,
    snap?p.y+Math.floor(p.h/2):y-6,ui.angles[id],snap?1:.9,.85);
}
