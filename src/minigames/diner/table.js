// The dishes are painted in logical pixels, centred on the plate.
const ink='#321f2e', cream='#fff0cb', gold='#f4b456';
function rect(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(Math.round(x),Math.round(y),w,h);
}
function oval(c,x,y,w,h,color) {
  for(let i=-h;i<=h;i++) {
    const r=Math.round(w*Math.sqrt(1-i*i/(h*h)));
    rect(c,x-r,y+i,r*2+1,1,color);
  }
}

let tabletop;
export function table(c) {
  if (!tabletop) {
    tabletop = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(480,270) : document.createElement('canvas');
    tabletop.width=480;
    tabletop.height=270;
    drawTable(tabletop.getContext('2d'));
  }
  c.drawImage(tabletop,0,0);
}

function drawTable(c) {
  rect(c,0,144,480,126,ink);
  for (let i=0;i<10;i++) {
    const y=146+i*13;
    rect(c,0,y,480,12,i%2?'#934735':'#9c5039');
    rect(c,0,y,480,1,'#d27b44');
    for(let j=0;j<14;j++) rect(c,(j*71+i*13)%480,y+2+(j*7)%10,8+j,1,'#75353985');
  }
  // Checked cloth and a red woven border.
  for(let y=146;y<270;y++) {
    const left=106-Math.floor((y-146)*.62), w=258+2*(106-left);
    rect(c,left,y,w,1,'#edc48a');
    if (Math.floor(y/7)%2)rect(c,left,y,w,1,'#d67b5e');
    for(let x=left+4;x<left+w-10;x+=18)rect(c,x,y,8,1,'#ae364c66');
    for(const x of [left+3,left+w-6])rect(c,x,y,3,1,'#943036');
  }
  // Salt and pepper shakers.
  for(const x of [42,59]){
    rect(c,x-5,142,11,21,ink);
    rect(c,x-6,149,13,16,ink);
    rect(c,x-4,146,9,17,'#bf8460');
    rect(c,x-4,151,9,11,x===42?cream:'#644134');
    rect(c,x-4,144,9,4,'#baaea1');
    rect(c,x-3,145,4,2,cream);rect(c,x-3,150,1,9,cream);
  }
  // A coffee cup on its saucer.
  oval(c,429,168,23,6,ink);oval(c,429,166,22,5,cream);
  rect(c,441,151,10,12,ink);rect(c,441,152,9,9,cream);rect(c,441,154,7,5,'#8d4937');
  rect(c,415,146,28,17,ink);oval(c,429,163,13,3,ink);
  rect(c,416,146,25,16,cream);oval(c,429,161,12,3,cream);
  rect(c,436,147,5,14,'#d89d67');rect(c,416,154,25,2,'#508083');
  oval(c,429,146,14,4,ink);oval(c,429,146,13,3,cream);oval(c,429,147,11,2,'#68342e');
}

export function plate(c,x,y) {
  oval(c,x,y+4,49,12,ink);
  oval(c,x,y+3,48,12,'#b68d7a');
  oval(c,x,y,52,13,ink);
  oval(c,x,y,50,12,cream);
  oval(c,x,y,46,10,'#659193');
  oval(c,x,y,44,9,'#ffedc0');
  oval(c,x,y,39,7,'#dfb58a');
  oval(c,x,y+1,38,6,cream);
}

function steak(c) {
  oval(c,0,1,35,6,'#a64b2c');
  for(const [x,y] of [[-29,-3],[-22,-8],[-12,-9]]) {
    oval(c,x,y,7,5,'#92432d');
    oval(c,x,y-2,6,4,'#e78b32');
    rect(c,x-4,y-4,6,2,'#ffdc71');
  }
  for(const [x,y] of [[20,-8],[27,-11],[32,-6],[17,-12]]) {
    rect(c,x-1,y,3,9,'#506335');oval(c,x,y,6,4,'#455c39');oval(c,x-1,y-2,4,3,'#95a644');
  }
  for (const [x,y,w,h] of [[-7,-2,19,8],[10,-4,16,9]]) {
    oval(c,x,y,w,h,'#692635');oval(c,x,y-3,w,h,'#e99655');
    oval(c,x,y-4,w-2,h-1,'#ad432d');oval(c,x,y-5,w-3,h-2,'#c95730');
  }
  for (let i=0;i<5;i++) for(let j=0;j<8;j++) {
    const x=-20+i*9+j, y=-9+j-Math.floor(i*.85);
    rect(c,x,y,3,1,'#85342b');
    rect(c,x+3,y,1,1,'#f48a42');
  }
  oval(c,5,-6,5,2,'#6b752e');oval(c,10,-8,4,2,'#a2b444');
}

function pancakes(c) {
  for(let i=0;i<4;i++){
    const y=-1-i*5,x=i%2*2-1;
    oval(c,x,y,30,7,'#722a27');oval(c,x,y-2,30,7,'#e78736');
    oval(c,x,y-3,30,6,'#ffe68c');oval(c,x,y-4,28,6,'#b84923');
    oval(c,x,y-4,26,5,'#ed8b30');
  }
  oval(c,2,-19,18,4,'#ad3c21');
  for (const [x,h] of [[-12,11],[-6,19],[10,9],[14,14]]) {
    rect(c,x,-18,4,h,'#a2391b');rect(c,x,-17,1,h-3,'#fc8726');
  }
  rect(c,-7,-25,14,6,'#f39a23');rect(c,-7,-26,14,5,'#ffdf53');rect(c,-7,-26,13,2,cream);
  for(const x of [-28,26,32]){oval(c,x,1,4,3,'#502b4b');rect(c,x-2,-1,3,1,'#ba8bad');}
}

function donut(c,x,y,frost,light) {
  oval(c,x,y,19,8,'#80362a');oval(c,x,y-2,19,8,'#e68f41');
  oval(c,x,y-4,19,8,frost);oval(c,x,y-6,18,7,light);
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5;
    rect(c,x+Math.cos(a)*13-1,y+Math.sin(a)*5-7,3,2,[gold,cream,'#ef7058','#64b8ac'][i%4]);
  }
  oval(c,x,y-6,6,3,'#8b3d2c');oval(c,x,y-7,5,2,'#4d2331');
}

function pie(c) {
  for(let i=0;i<=54;i++) {
    const x=i-26,y=-10+Math.round(i*.13),h=3+Math.round(i*.15);
    rect(c,x,y,1,h,'#8e3928');rect(c,x,y-3,1,h,'#d96d23');
    rect(c,x,y-6,1,h-1,'#ffbf43');rect(c,x,y-7,1,3,'#a5462b');
    for(let j=0;j<=i/4;j++){
      rect(c,x,y-8-j,1,1,(i+j*2)%13<4 || (i+26-j*2)%13<4 ? '#ffcd63':'#cf5720');
    }
  }
  for(let i=0;i<6;i++) {
    oval(c,27-i,-4-i*3,5,4,'#ac482a');oval(c,26-i,-5-i*3,4,3,'#fbaa44');
  }
  oval(c,-11,-15,11,7,'#dc9c63');oval(c,-11,-17,11,7,cream);
  oval(c,-11,-21,8,5,'#fff9df');rect(c,-13,-28,5,4,'#fff9df');
  oval(c,-9,-28,4,3,'#b83035');rect(c,-10,-30,2,2,'#ff9965');
}

function food(ctx,index) {
  if(index===0) steak(ctx);
  if(index===1) pancakes(ctx);
  if(index===2) {
    donut(ctx,-15,-6,'#873f30','#5d2d35');
    donut(ctx,15,-5,'#c64b59','#f78488');
    donut(ctx,-3,0,'#b76034','#fbb448');
  }
  if(index===3) pie(ctx);
}

// Cut the plate and the forkful from the same drawing along the same edges.
const cuts=[43,12,-9,-43];

export function forkful(ctx,index,bite,dx,dy) {
  ctx.save();
  ctx.translate(-dx,-dy);
  ctx.beginPath();ctx.rect(cuts[bite+1],-40,cuts[bite]-cuts[bite+1],50);ctx.clip();
  food(ctx,index);
  ctx.restore();
}

export function course(ctx,x,y,index,bites,t) {
  if(bites>=3)return;
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.rect(-43,-50,43+cuts[bites],60);ctx.clip();
  food(ctx,index);
  if(index<2) for(let j=0;j<3;j++) for(let i=0;i<9;i++) {
    const a=(t*15+i*3+j*4)%26;
    rect(ctx,-16+j*16+Math.sin(a*.3+t)*2,-19-index*12-a,2,2,a<15?'#fff2c987':'#fff2c940');
  }
  ctx.restore();
}
