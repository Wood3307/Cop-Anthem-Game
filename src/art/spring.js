// The bench sits under the title's transparent right half. Keep the paper
// and the clickable seat in the same 480 x 270 coordinates.
export const benchArea={x:241,y:108,w:187,h:86};

function pencil(c) {
  const box=(x,y,w,h,ink)=>{
    c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const line=(x,y,a,b,ink,w=1)=>{
    const n=Math.max(Math.abs(a-x),Math.abs(b-y),1);
    for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,w,w,ink);
  };
  const oval=(x,y,w,h,ink)=>{
    for(let j=-h;j<=h;j++){
      const d=Math.round(w*Math.sqrt(1-j*j/(h*h)));
      box(x-d,y+j,2*d+1,1,ink);
    }
  };
  return {box,line,oval};
}

let landscape;
function morning() {
  const canvas=document.createElement('canvas');
  canvas.width=480;canvas.height=270;
  const c=canvas.getContext('2d'),{box,line,oval}=pencil(c);
  let seed=1905;
  const random=n=>Math.floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
  const sky=c.createLinearGradient(0,0,0,161);
  sky.addColorStop(0,'#6487a3');sky.addColorStop(.47,'#ffc696');sky.addColorStop(1,'#fff2bf');
  box(0,0,480,270,sky);
  const sun=c.createRadialGradient(338,57,16,338,57,95);
  sun.addColorStop(0,'#ffedafb8');sun.addColorStop(1,'#ffb78100');
  box(226,0,210,155,sun);oval(338,57,17,17,'#fff9cb');
  for(let i=0;i<42;i++)box(random(480),random(88),random(56)+5,1,'#fff7d641');
  for(const [layer,tone] of ['#bc8382','#8b6875','#564e69'].entries()){
    for(let x=0;x<480;){
      const w=10+random(22),y=66+layer*24+random(34);
      box(x,y,w,160-y,tone);box(x+2,y-3,w-4,4,tone);
      if(random(2))box(x+4,y-11,3,11,tone);
      for(let u=x+3;u<x+w-2;u+=5)for(let v=y+4;v<148;v+=7)
        if(random(3)===0)box(u,v,2,3,'#ffe8ae66');
      x+=w+random(5);
    }
  }
  for(let x=0;x<480;x+=9){
    const y=123+random(15);
    oval(x,y,19,15,'#405364');oval(x+2,y-4,13,10,'#687866');
    for(let j=0;j<13;j++)box(x+random(12),y-random(13),3,2,'#fdcb7955');
  }
  box(0,148,480,122,'#766579');
  for(let i=0;i<370;i++)box(random(480),150+random(120),4+random(43),1+random(2),['#3d466265','#ffc78e66','#a99ea570'][i%3]);
  for(let x=0;x<480;x+=9){box(x,130,2,28,'#30304d');box(x-1,131,4,2,'#30304d');}
  for(const y of [136,148])box(0,y,480,3,'#36314a');
  for(const [x,side] of [[207,-1],[469,1]]) {
    const bark='#29233c';
    line(x-4,153,x-12,39,bark,12);line(x-8,139,x-13,65,'#765053',3);
    line(x-7,95,x-57*side,37,bark,6);line(x-57*side,37,x-71*side,-4,bark,4);
    line(x-55*side,38,x-96*side,21,bark,3);line(x-86*side,24,x-108*side,31,bark);
    line(x-34*side,65,x-73*side,56,bark,2);line(x-56*side,59,x-62*side,42,bark);
    line(x-9,60,x+19*side,6,bark,9);
    for(let j=0;j<27;j++){
      const a=x-side*(42+random(63)),b=random(22);
      oval(a,b,6+random(12),3+random(9),['#5c5358','#79585f','#514152'][j%3]);
      box(a+3,b+6,4,2,'#edaf82');
    }
    for(const [u,v] of [[72,56],[62,44],[106,30]])oval(x-u*side,v,3,2,'#b9c375');
  }
  // Reflections and a cast-iron bench, with slats in three-quarter light.
  oval(330,197,114,9,'#3028449c');oval(389,217,56,4,'#ffc99a70');
  for(const x of [260,402]) {
    box(x,127,7,68,'#241d34');box(x+1,143,2,49,'#956252');
    box(x-3,192,13,4,'#251d31');box(x-6,172,5,22,'#29213c');
    line(x,183,x+10,171,'#29213c',3);
  }
  for(const y of [117,129,141,153,165]){
    box(249,y,173,12,'#341e32');box(250,y+1,171,8,'#99503e');
    box(250,y+1,171,2,'#ed9859');box(251,y+3,169,2,'#c26945');
    for(let j=0;j<11;j++)box(257+random(134),y+4+random(4),4+random(24),1,'#6e354075');
    for(const x of [262,404])box(x,y+5,2,2,'#f6b468');
  }
  for(const x of [246,415]){
    box(x,151,7,24,'#251e34');box(x-3,148,13,4,'#302238');box(x-2,147,11,2,'#fbaa68');
  }
  for(let i=0;i<80;i++)box(200+random(280),228+random(41),2,4+random(6),'#454052');
  return canvas;
}

export function springFrame(t) {
  return {snow:Math.max(0,1-t/10),growth:Math.max(0,Math.min(1,(t-3)/5))};
}
export function drawSpring(c,t,still=false,grace=false) {
  landscape??=morning();
  c.drawImage(landscape,0,0);
  const {box,line,oval}=pencil(c);
  const {snow,growth}=springFrame(still?12:t);
  for(let i=0;i<9;i++) {
    const x=222+(i*79)%255,y=198+(i*29)%56;
    oval(x,y,10+i*2,2,'#bdcee455');
    if(snow>.04){
      oval(x,y,Math.ceil((9+i*2)*snow),Math.ceil(5*snow),'#c3cfe3');
      oval(x-1,y-2,Math.ceil((7+i*2)*snow),Math.ceil(3*snow),'#ffefd6');
    }
  }
  if(snow>.05)box(253,116,156*snow,3*snow,'#fff2d9');
  for(let i=0;i<32*snow;i++){
    const time=still?0:t;
    box(200+(i*47+time*6)%278,(i*37+time*16)%240,1+i%2,1+i%2,'#fff7dece');
  }
  const y=207-Math.round(21*growth);
  oval(356,207,11,2,'#302d45');
  if(growth>0) {
    line(356,206,354,y,'#385543',2);
    for(const s of [-1,1]) {
      const x=355+s*7*growth,h=y+(s<0?3:-2);
      oval(x,h,Math.ceil(7*growth),Math.ceil(4*growth),s<0?'#78a856':'#a6c749');
      line(355,y+4,x+s*5*growth,h-2,'#f3ed89');
    }
  }
  if(grace){
    oval(340,163,20,3,'#542e38');
    box(323,152,34,11,'#ffe9c9');
    for(const x of [325,352])box(x,152,2,11,'#af443a');
    for(const y of [156,152]){
      oval(340,y,11,4,'#884427');oval(340,y-1,11,3,'#f2b456');
    }
    box(337,149,6,3,'#ffed95');
    for(let i=0;i<3;i++)box(333+6*i,141-(still?i:(t*7+i*3)%8),1,5,'#fff6dc99');
  }else{
    box(328,151,23,10,'#704333');box(329,150,21,9,'#ffedb7');
    box(333,153,12,1,'#aa7751');box(333,155,8,1,'#aa7751');
  }
  const w=still?3:Math.round(3+2*Math.sin(3*t));
  box(351-w,148,2*w+1,1,'#fffad4');box(351,148-w,1,2*w+1,'#fffad4');
}
