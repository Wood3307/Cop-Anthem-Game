import { drawDining } from './dining.js';
import { drawActor } from './actors.js';
import { brushes } from '../minigames/park/bench.js';

export function drawMeal(c,t,cue,ending){
  c.save();
  if(ending){c.translate(-66,-65);c.scale(1.27,1.27);}
  drawDining(c,t,false);
  const {box,oval,path}=brushes(c);
  for(const [role,x,dir] of [['soapy',185,'right'],['waiter',315,'left']]){
    c.save();c.translate(x,176);c.scale(2,2);
    drawActor(c,role,0,0,dir,0,t);
    c.restore();
  }
  if(cue==='supper'){
    oval('#f5e5bb',239,141,12,4);oval('#965431',239,139,11,3);
    box('#fff0bc',228,136,22,5);oval('#ffd882',239,136,11,3);
    oval('#ae542b',239,136,9,2);
    for(let j=0;j<3;j++){
      box('#fff1cd92',233+j*5,131-(t*8+j*5)%14,2,3);
      oval(j%2?'#9b4c29':'#ffbe65',263,141-2*j,11,2);
    }
  }
  if(cue==='morning'){
    path('#eddac2',[246,130,246,123,258,123,258,130],2);
    box('#fff4d1',244,130,18,13);box('#dfc7a5',244,141,18,3);
    box('#945748',246,137,14,2);
    const light=c.createLinearGradient(0,0,460,200);
    light.addColorStop(0,'#ffe893ad');light.addColorStop(1,'#ffc06808');
    c.fillStyle=light;c.fillRect(0,0,480,270);
  }
  c.restore();
}

export function violin(c,x,y,t){
  c.save();c.translate(x,y);
  const r=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(u,v,w,h);};
  r(2,-17,10,4,'#773025');r(11,-17,5,1,'#4e2637');r(3,-17,7,2,'#f39045');
  r(7,-21+Math.round(2*Math.sin(7*t)),1,12,'#f5d5a5');
  for(let i=0;i<3;i++){
    const u=10+i*7,v=-32-Math.floor((t*10+i*5)%15);
    r(u,v,3,2,'#ffd469');r(u+2,v-4,1,5,'#ffd469');
  }
  c.restore();
}
