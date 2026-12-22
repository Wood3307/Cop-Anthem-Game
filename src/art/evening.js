// The clock follows story progress, including when Soapy walks back to an old street.
export function twilight(ctx,chapter,t) {
  const grade=ctx.createLinearGradient(0,0,0,245);
  grade.addColorStop(0,`rgba(8,13,45,${chapter*.062})`);
  grade.addColorStop(.58,`rgba(24,26,65,${chapter*.014})`);
  grade.addColorStop(1,`rgba(19,30,62,${chapter*.037})`);
  ctx.fillStyle=grade;
  ctx.fillRect(0,0,480,270);
  // Fallen leaves catch on the curb. Gusts let up in the shelter of the church.
  for(let i=0;i<chapter*3;i++){
    const x=(i*137+59)%480,y=191+(i*31)%48;
    ctx.fillStyle=i%2?'#ae73468c':'#e184538c';
    ctx.fillRect(x,y,3,1);ctx.fillRect(x+1,y-1,2,1);
  }
  const gust=chapter===7 ? .23 : 1;
  for(let i=0;i<(chapter-3)*10;i++){
    const x=Math.floor((37+i*71+t*3+Math.sin(t+i)*5)%480);
    const y=Math.floor((i*131+t*(8+i%9))%255);
    ctx.fillStyle=i%4?'#ffefda88':'#e5eeffc9';
    ctx.fillRect(x,y,i%4?1:2,1);
  }
  for(let i=0;i<4+chapter*2;i++){
    const speed=(11+i%5*4)*gust;
    const x=Math.round((i*137+speed*t+Math.sin(t*1.7+i)*7+480)%480);
    const y=Math.round((i*79+t*(10+i%7)*gust)%253);
    ctx.fillStyle=i%3?'#e98e57bf':'#e2b681ce';
    ctx.fillRect(x,y,2,1);
    ctx.fillRect(x+2,y+Math.sign(Math.sin(i+3*t)),1,1);
  }
}

export function breath(ctx,p,t,chapter){
  if(chapter<2||p.dir==='up')return;
  const sign=p.dir==='left'?-1:1;
  const age=(t%(4.4-chapter*.25));
  if(age>1.35)return;
  ctx.save();
  ctx.globalAlpha=(1-age/1.35)*(.25+chapter*.05);
  ctx.fillStyle='#d3deef';
  for(let i=0;i<5;i++){
    const x=p.x+sign*(6+age*(8+i*2)),y=p.y-19-age*6+Math.sin(i*5+age)*age*3;
    ctx.fillRect(Math.round(x),Math.round(y),1+Math.round(3*age),2);
  }
  ctx.restore();
}

// A short, silent encore for the duck in the restaurant's left window.
export function duck(ctx,t){
  const hop=Math.round(4*Math.abs(Math.sin(t*6)));
  const flap=Math.round(3*Math.sin(t*11));
  ctx.save();ctx.translate(228,122-hop);
  function r(x,y,w,h,ink){ctx.fillStyle=ink;ctx.fillRect(x,y,w,h);}
  for(const s of [-1,1]){
    r(3*s,4,1,3,'#69262a');r(3*s,6,4,1,'#f97320');
    r(s*9-2,flap-5,5,5,'#7f492d');
    r(s*8-2,flap-4,5,3,'#fff6d2');
    r(s*6-2,-2,4,5,'#f9ca78');
  }
  r(-6,-5,12,10,'#632b2c');r(-5,-4,10,8,'#fff4d8');r(-3,2,7,2,'#ebaf61');
  r(0,-12,8,9,'#103433');r(1,-11,6,7,'#22634c');r(5,-10,1,2,'#fff');
  r(6,-8,6,2,'#ffc044');r(7,-6,4,1,'#a54819');
  for(const s of [-1,1]){
    r(s*14,-11-hop,1,5,'#fffaad');r(s*14-2,-9-hop,5,1,'#fffaad');
  }
  ctx.restore();
}
