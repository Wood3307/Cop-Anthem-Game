import { drawActor } from '../art/actors.js';

// The cab travels to the left. Its axles and the horse's gait share the
// distance travelled, so both come to rest while the passenger boards.
export function drawCab(c,x,passenger,t) {
  const ink='#171527',wood='#813e36',gold='#e2aa5f',bay='#a75234',dark='#552a2c';
  const r=(u,v,w,h,color)=>{
    c.fillStyle=color;c.fillRect(Math.round(u),Math.round(v),w,h);
  };
  function line(a,b,u,v,w,color) {
    const n=Math.ceil(Math.max(Math.abs(u-a),Math.abs(v-b),1));
    for(let i=0;i<=n;i++) r(a+(u-a)*i/n,b+(v-b)*i/n,w,w,color);
  }
  function oval(u,v,w,h,color) {
    for(let j=-h;j<=h;j++) {
      const d=Math.round(w*Math.sqrt(1-j*j/(h*h)));
      r(u-d,v+j,2*d+1,1,color);
    }
  }
  c.save();c.translate(Math.round(x),181);
  r(-142,-3,188,5,'#100e2166');
  const stride=Math.sin((x-310)/9);
  function leg(u,phase,color) {
    const reach=stride*phase, lift=Math.max(0,reach*6);
    line(u,-31,u+reach*8,-17-lift,5,color);
    line(u+reach*8,-17-lift,u+reach*12,-5-lift,4,color);
    r(u+reach*12-2,-5-lift,7,5,ink);
  }
  leg(-111,-1,dark);leg(-94,1,dark);
  line(-82,-43,-72,-26,6,ink);
  oval(-103,-38,26,13,dark);oval(-103,-40,24,11,bay);
  leg(-118,1,bay);leg(-85,-1,bay);
  line(-118,-42,-134,-65,15,ink);line(-120,-42,-135,-65,12,bay);
  r(-135,-70,4,10,dark);r(-129,-69,3,9,dark);
  oval(-135,-59,10,8,bay);
  line(-141,-62,-151,-50,8,bay);r(-152,-50,9,6,dark);
  r(-140,-61,3,3,ink);r(-140,-61,1,1,'#fff1c7');
  line(-144,-58,-139,-50,2,ink);line(-146,-48,-56,-43,1,ink);
  line(-112,-51,-117,-27,4,ink);r(-116,-41,5,4,gold);
  line(-114,-34,-21,-24,4,ink);line(-114,-34,-21,-24,1,gold);
  // Coachman, box, roof and brass-edged window.
  c.save();c.translate(-50,-28);c.scale(1.5,1.5);
  drawActor(c,'merchant',0,0,'left',0,t,false,{hand:[7,-11]});c.restore();
  r(-61,-36,101,13,ink);r(-59,-34,97,6,wood);
  r(-36,-83,74,60,ink);r(-33,-79,68,51,wood);
  r(-41,-83,84,6,ink);r(-36,-86,74,4,ink);r(-38,-80,78,2,gold);
  r(-22,-75,44,45,gold);r(-20,-73,40,41,'#302236');
  if(passenger) {
    c.save();c.beginPath();c.rect(-20,-73,40,41);c.clip();
    c.translate(0,-15);c.scale(2,2);drawActor(c,'lady',0,0,'left',0,t);
    c.restore();
  }
  r(-20,-38,40,6,wood);r(13,-37,6,2,gold);
  for(const side of [-1,1]) {
    const u=side*29;
    r(u-4,-65,8,17,ink);r(u-2,-62,4,9,'#ffdd86');
    oval(u,-15,15,15,ink);oval(u,-15,12,12,'#39273a');
    for(let k=0;k<8;k++) {
      const a=x/15+k*Math.PI/4;
      line(u,-15,u+11*Math.cos(a),-15+11*Math.sin(a),2,'#ba7945');
    }
    oval(u,-15,4,4,ink);r(u-2,-17,5,5,gold);
  }
  c.restore();
}
