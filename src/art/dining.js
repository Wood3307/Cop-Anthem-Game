// Inside the corner diner, the table is clear until the meal ends.
const diningLayers = new Map();

function dinerLayer(finished) {
  const canvas = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(480,270) : document.createElement('canvas');
  canvas.width=480;canvas.height=270;
  const c=canvas.getContext('2d');
  const dark='#291b30', wood='#783537', oak='#af5739', brass='#ec9f55', gold='#ffe591', bone='#fff0ca';
  function r(x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function oval(x,y,w,h,color) {
    for(let i=-h;i<=h;i++){
      const dx=Math.round(w*Math.sqrt(1-i*i/h/h));
      r(x-dx,y+i,2*dx+1,1,color);
    }
  }
  function frame(x,y,w,h,outer,inner) {
    r(x,y,w,h,outer);r(x+3,y+3,w-6,h-6,inner);
  }
  function bottle(x,y,color){
    r(x-2,y-17,4,9,color);r(x-4,y-11,8,11,color);
    r(x-3,y-9,6,5,bone);r(x-2,y-18,4,2,brass);
  }
  function plate(x,y,w){
    oval(x,y,w,3,'#a58c80');oval(x,y-2,w,2,bone);
    r(x-w+4,y-2,w*2-8,1,'#d2a683');
  }
  function lamp(x,y) {
    r(x-1,0,2,y,dark);r(x-5,y-12,10,7,dark);
    for(let j=0;j<10;j++) r(x-5-j,y-7+j,10+j*2,1,'#215050');
    oval(x,y+4,7,5,gold);r(x-16,y+2,32,3,brass);r(x-12,y+5,24,2,bone);
    const g=c.createRadialGradient(x,y+9,0,x,y+9,66);
    g.addColorStop(0,'#fff7accc');g.addColorStop(.5,'#ffbd4945');g.addColorStop(1,'#ffb94900');
    r(x-66,y-57,132,132,g);
  }
  // Wainscoting, oven tiles and worn checkerboard floor.
  r(0,0,480,270,dark);
  for(let x=0;x<480;x+=11) {
    r(x,0,10,128,'#944a37');r(x,0,2,128,'#c16a40');
  }
  for(let y=130;y<270;y+=11) for(let x=0;x<480;x+=22) {
    r(x,y,21,10,((x/22+y/11)|0)%2?'#784042':'#b56b51');
    r(x,y,15,1,'#efab6b4d');
  }
  for(let y=10;y<97;y+=10) for(let x=11;x<331;x+=10)
    r(x,y,9,9,y===80?'#b96645':'#d48b56');
  // The same chilly street, now seen from inside.
  frame(343,6,124,122,dark,oak);frame(349,12,112,110,wood,'#212944');
  oval(409,46,12,12,'#cad8ee');oval(413,43,10,10,'#212944');
  for(let i=0;i<19;i++) r(355+(i*37)%97,16+(i*19)%53,1,1,bone);
  for(let x=352;x<449;x+=14) {
    const y=67+(x*5)%17;
    r(x,y,14,104-y,'#121a34');r(x+3,y-4,3,5,'#121a34');
    for(let j=y+4;j<101;j+=8) r(x+3,j,4,4,brass);
  }
  for(const x of [379,431])r(x,14,4,99,wood);
  r(350,60,110,4,wood);r(340,109,129,5,brass);
  for(let i=0;i<60;i++)r(354+i,19+i,5,1,'#cee1ff24');
  // Shelves of crockery and bottles behind the lunch counter.
  frame(23,15,146,63,dark,wood);
  for(const y of [42,70]) {
    r(25,y,142,4,oak);r(25,y,142,1,brass);
    for(let x=37;x<109;x+=14)bottle(x,y,((x+y)%3)?'#314e45':'#672935');
    for(let j=0;j<4;j++)plate(138,y-3-j*4,16);
  }
  frame(187,24,137,54,oak,'#473444');
  for(let i=0;i<4;i++){
    const x=204+i*34;
    r(x-1,27,3,19,brass);oval(x,54,11,11,dark);oval(x,54,8,8,i%2?wood:'#966046');
    r(x-4,48,5,2,brass);
  }
  for(const x of [100,147]){
    r(x-21,79,42,4,dark);r(x-16,77,32,16,'#576070');
    r(x-11,77,6,16,'#84919c');r(x-17,76,34,3,'#e2ba89');
  }
  r(0,94,332,36,dark);r(0,90,335,5,brass);
  for (let x=4;x<327;x+=27)frame(x,98,26,28,wood,oak);
  for(const x of [36,76,116,156,270]){
    r(x-2,121,5,22,dark);r(x-6,142,13,3,dark);r(x-12,116,24,7,wood);r(x-11,116,22,3,'#ca5d3d');
  }
  for(const [x,y] of [[64,26],[248,49],[343,32]])lamp(x,y);
  // The paper bill and crumbs arrive with the empty plates.
  oval(249,177,59,6,'#39203491');
  for(const x of [216,279])frame(x,151,9,28,dark,oak);
  frame(203,145,94,15,dark,oak);r(202,145,96,4,brass);r(204,144,91,2,gold);
  bottle(283,144,'#a43f34');
  frame(222,134,11,9,bone,wood);r(215,133,12,12,bone);r(217,134,8,2,wood);
  if (finished) {
    for(let j=0;j<6;j++) plate(251+(j%2)*2,143-4*j,17+j%3);
    r(267,142,10,14,bone);r(269,144,6,1,wood);r(269,147,4,1,wood);
    for(let j=0;j<5;j++) r(248+j*2,120+j%2,1,1,wood);
  } else {
    frame(236,138,28,7,wood,bone);r(239,139,21,1,oak);r(239,142,13,1,oak);
  }
  return canvas;
}

export function drawDining(ctx,t=0,finished=false) {
  if(!diningLayers.has(finished))diningLayers.set(finished,dinerLayer(finished));
  ctx.drawImage(diningLayers.get(finished),0,0);
  ctx.save();
  for(const x of [95,106,147,221]) {
    for(let j=0;j<9;j++) {
      const age=(t*12+j*2+x)%20;
      ctx.fillStyle=age<10?'#fff4d3ad':'#fff4d350';
      ctx.fillRect(x+Math.round(2*Math.sin(age*.47+x+t)),(x===221?131:74)-Math.round(age),2,2);
    }
  }
  ctx.restore();
}
