// Memories use a warmer palette and a closer camera than the snowy street.
// Coordinates are in the same 480 × 270 stage as the rest of the story.
const memories = new Map();
const dark = '#422738', wood = '#884238', oak = '#b8693e';
const straw = '#f4b768', pale = '#ffecb6', ivory = '#fff8d8';

function paint(ctx) {
  let seed=3209;
  const rnd=n=>Math.floor(n*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
  function r(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function line(x,y,u,v,color,width=1) {
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,width,width,color);
  }
  function gradient(x,y,w,h,from,to){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,from);g.addColorStop(1,to);r(x,y,w,h,g);
  }
  function glow(x,y,rad,from='#fffbc688') {
    const g=ctx.createRadialGradient(x,y,1,x,y,rad);
    g.addColorStop(0,from);g.addColorStop(1,'#fff7b100');
    r(x-rad,y-rad,rad*2,rad*2,g);
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const half=Math.round(w*Math.sqrt(1-i*i/(h*h)));
      r(x-half,y+i,half*2+1,1,c);
    }
  }
  function frame(x,y,w,h,edge,fill,width=2){
    r(x,y,w,h,edge);r(x+width,y+width,w-2*width,h-2*width,fill);
  }
  function beam(x,y,w,dx,height,color) {
    for(let i=0;i<height;i++) r(x+dx*i/height,y+i,w,1,color);
  }
  return {r,line,gradient,glow,oval,frame,beam,rnd};
}

function home({r,line,gradient,glow,oval,frame,beam,rnd}) {
  // Ochre damask wallpaper, framed painting, wood panelling.
  gradient(0,0,480,156,'#b77659','#efb36c');
  for (let y=0;y<122;y+=12) for (let x=(y%24);x<480;x+=24) {
    r(x,y,4,4,'#ffdaa02b');r(x+1,y-2,2,8,'#ffe5b636');
    r(x-3,y+1,10,2,'#ffe5b633');
  }
  for(let x=0;x<480;x+=15) {
    r(x,119,15,41,wood);r(x+1,119,13,40,'#ac6443');r(x+4,120,8,40,'#914e3f');
  }
  for(const y of [0,116,151]) {
    r(0,y,480,8,dark);r(0,y+1,480,4,oak);r(0,y+1,480,1,'#e9a862');
  }
  line(262,26,243,45,wood);line(262,26,282,45,wood);
  frame(232,41,61,45,dark,straw);frame(237,46,51,35,'#a35638',pale);
  gradient(243,51,39,24,'#6b8da1','#ffdda1');
  oval(270,62,4,4,ivory);oval(256,71,13,3,'#6c8d7c');r(243,71,39,4,'#517278');
  for(const x of [247,250,277]) {r(x,61,2,12,wood);oval(x,62,3,6,'#43564b');}

  // Open window. The street behind has room for two friends at 102/136,109.
  frame(43,7,166,111,dark,straw,4);
  gradient(50,12,152,101,'#70bed2','#ffeaa6');
  oval(115,45,15,15,'#fffbd6');
  for(let x=50;x<188;x+=13) {
    const y=53+rnd(15);r(x,y,14,29,'#d99c72');r(x-1,y,16,3,'#ac7970');
    r(x+4,y+6,4,6,'#946b62');
  }
  for(let i=0;i<135;i++) {
    const x=57+rnd(137),y=74+rnd(9);
    oval(x,y,5+rnd(4),4+rnd(6),['#718760','#a7aa65','#c1b75f'][rnd(3)]);
  }
  r(50,83,152,30,'#f8d493');r(50,90,152,3,'#e6b478');r(50,107,152,5,'#eeb77e');
  for (let x=54;x<200;x+=12) r(x,75,2,11,'#c98b57');
  r(52,79,151,2,'#ffdaa0');
  r(49,28,154,5,oak);r(49,32,154,2,straw);
  r(117,12,4,19,oak);r(43,111,166,5,oak);r(37,114,178,5,straw);
  // Hinged casements and pulled-back curtains.
  for (const x of [50,201]) {
    const d=x===50?1:-1;
    for(let i=0;i<22;i++){
      r(x+i*d,22-i*.5,1,92+i*.5,'#ffe19a4a');
      r(x+i*d,32-i*.5,1,3,oak);r(x+i*d,68-i*.2,1,3,oak);
    }
    r(x+20*d,24,3,88,wood);r(x+20*d,25,1,86,straw);
  }
  for (let y=6;y<130;y++) {
    const n=15+Math.floor(.28*Math.abs(y-86));
    for(const x of [20,230-n]){
      r(x,y,n,1,'#9e4436');r(x+2,y,n-6,1,'#cd5a38');
      r(x+5,y,4,1,'#e4804e');r(x+n-7,y,4,1,'#802f32');
      if(y>80 && y<88) r(x-1,y,n+2,1,y<83?pale:straw);
    }
  }
  r(16,7,219,4,wood);r(16,7,219,1,straw);glow(116,48,83,'#fffacd99');
  // A blue vase of roses on the sill.
  for (const [x,y] of [[166,85],[180,87],[174,78],[162,76],[184,72],[158,89]]) {
    line(172,105,x,y,'#486544',2);
    oval(x-3,y+5,4,2,'#457256');oval(x+2,y-2,5,5,'#b32d39');
    oval(x,y-3,4,4,'#e94d36');r(x-2,y-6,3,2,'#ff9370');r(x,y-3,3,2,'#80293b');
  }
  oval(172,105,8,9,'#336c75');oval(170,104,6,8,'#4b9d94');
  r(167,93,10,6,'#41777d');r(165,93,14,2,'#abdbc3');r(167,101,2,5,ivory);

  // Light from the open window falls across the floor and oval rug.
  gradient(0,159,480,111,'#d98950','#773c37');
  for(let x=-50;x<541;x+=28) line(x,159,x+(x-220)*.32,270,'#883c3599');
  for(let i=0;i<350;i++) r(rnd(480),159+rnd(111),2+rnd(12),1,'#ffdda526');
  oval(260,194,100,30,'#6d3437');oval(260,193,96,28,'#ad5236');
  oval(260,193,90,25,straw);oval(260,193,86,23,'#9f4339');
  oval(260,193,70,18,'#ba5c3d');oval(260,193,54,11,'#c87a46');
  for(const x of [80,127,173])beam(x,159,39,185,111,'#ffdc844f');

  // China cabinet with a clock, books, dishes, and drawers.
  frame(355,47,108,126,dark,wood,4);
  r(349,41,119,8,dark);r(351,41,116,4,oak);
  for(const x of [364,412]) {
    frame(x,54,43,64,oak,dark);
    r(x,85,43,3,oak);
    for(let i=0;i<6;i++){
      const h=12+rnd(14);
      r(x+4+6*i,85-h,5,h,['#467472','#af5438','#d29455'][rnd(3)]);
      r(x+4+6*i,87-h,5,1,straw);
    }
    for(let i=0;i<4;i++)oval(x+21,113-i*3,13,1,ivory);
    frame(x,123,43,40,oak,wood);
    frame(x+6,128,31,30,dark,'#98533d');r(x+19,132,4,4,straw);
  }
  oval(409,28,15,15,dark);oval(409,28,12,12,straw);oval(409,28,10,10,pale);
  line(409,28,415,28,dark);line(409,28,407,20,dark);
  r(391,37,36,4,wood);
  // Breakfast table and a half-finished cup.
  for(const x of [35,144]) r(x,162,10,52,dark);
  frame(15,159,158,17,dark,wood);
  for(let i=0;i<16;i++)r(14+10*i,152,10,20+(i%3)*2,['#efb67b','#f7d095'][i%2]);
  r(14,148,160,9,pale);r(14,149,160,2,ivory);
  oval(85,147,26,4,ivory);oval(84,142,19,7,'#ba6134');oval(84,140,18,5,'#e69a3d');
  for(let i=0;i<3;i++)line(73+9*i,137,70+9*i,141,'#ffe198',2);
  oval(135,148,13,3,'#bfd8b7');frame(140,137,8,8,pale,wood);
  r(128,135,14,12,ivory);r(130,135,10,2,'#954334');r(128,142,14,2,'#60948f');
  oval(42,141,10,10,'#7daba0');r(36,122,12,13,'#8db5a3');r(34,122,16,3,pale);
  for(const x of [61,106,154])beam(x,42,29,272,225,'#fff5af24');
  glow(107,58,120,'#fff5b033');
}

function merchant({r,line,gradient,glow,oval,frame,beam,rnd}) {
  gradient(0,0,480,155,'#73a9ba','#ffde97');
  oval(100,49,18,18,ivory);
  for(let j=0;j<11;j++)r(8+rnd(180),12+rnd(60),18+rnd(43),2,'#fff5cf78');
  for (let x=0;x<240;x+=25) {
    const y=69+rnd(34);
    r(x,y,26,70,'#c58458');r(x+4,y-7,6,8,'#be8155');r(x,y,26,2,wood);
    for(let v=y+7;v<135;v+=13) for(let u=x+4;u<x+24;u+=9)r(u,v,5,8,'#7a5950');
  }
  for(let i=0;i<105;i++)oval(rnd(225),118+rnd(18),6,7,['#9a863f','#d89539','#c06533'][rnd(3)]);
  r(0,138,270,15,'#976239');glow(100,52,112);
  // Street and sunlit cobbles.
  gradient(0,150,480,120,'#f0bc74','#98584a');
  for(let y=150;y<270;y+=8) for(let x=-(y%16);x<480;x+=22) {
    r(x,y,21,7,['#fff7c52e','#7329392a','#ffd5924d'][rnd(3)]);
    r(x,y,13,1,'#fff1c539');
  }
  // Storefront and shaded loading bay.
  for(let i=0;i<32;i++)r(185+i,57-i*2,1,93+i*2,'#9a5441');
  r(216,0,264,150,'#99513d');
  for(let j=0;j<140;j+=6) for(let i=216+j%12;i<470;i+=13)r(i,j,12,5,rnd(2)?'#b96545':'#a46247');
  for(let i=231;i<470;i+=41) {
    frame(i,4,30,34,straw,dark);r(i+5,8,20,23,'#5b7378');
    r(i+14,6,2,29,wood);r(i+4,18,22,2,wood);
  }
  for(let i=0;i<3;i++)r(210+i*3,34+i*4,270,4,[wood,oak,dark][i]);
  frame(217,46,254,33,wood,straw);
  frame(221,50,246,25,'#884130','#27484a');
  const letters=['74644','55557','65655','34216'];
  letters.forEach((letter,k)=>{
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      if(Number(letter[j]) & (4>>i))r(314+k*16+i*4,53+j*4,4,4,pale);
    }
  });
  for(const i of [236,380]) {
    r(i,62,70,1,straw);oval(i+35,62,5,3,straw);oval(i+35,62,3,1,wood);
  }
  frame(240,79,144,72,dark,wood,3);gradient(247,85,130,60,'#312637','#93513d');
  for(let i=0;i<8;i++){
    const x=257+i*15;
    const color=['#d69554','#794336','#af5434','#623838'][i%4];
    r(x,86,2,9,straw);
    for(let j=0;j<31;j++){
      const n=j<4?j:Math.floor(4+Math.sin(j*.5+i)*1.6);
      r(x-n,95+j,n*2,1,color);r(x-n,95+j,2,1,'#ffdd8670');
    }
  }
  frame(394,80,65,69,dark,oak,3);
  r(400,86,53,34,'#52424a');r(425,86,3,34,wood);r(400,100,53,2,wood);
  for(let i=0;i<4;i++)r(407+i*12,89,2,27,'#ffebc173');
  r(219,148,261,5,wood);
  r(225,152,255,3,'#dda065');
  // Stacked shipping crates and a wheel-rimmed delivery cart.
  function box(x,y,w,h) {
    frame(x,y,w,h,wood,oak);line(x+1,y+1,x+w-4,y+h-4,straw,3);
    line(x+w-4,y+1,x+1,y+h-4,'#814231',3);
    r(x+1,y,w-2,2,straw);
  }
  box(394,123,32,33);box(431,129,37,27);box(413,102,34,25);
  // Sunlit return wall makes the horse's dark profile readable.
  for(let i=0;i<32;i++) r(185+i,57-i*2,1,93+i*2,'#ffda8a86');
  r(217,80,23,68,'#f0b373');r(218,81,3,66,pale);r(226,81,9,65,'#d89055');
  oval(135,178,110,7,'#85463993');
  box(40,100,40,32);box(82,109,36,24);
  r(20,120,115,24,dark);
  for(let j=0;j<3;j++)r(23,122+j*6,107,5,oak);
  for(const x of [25,76,122]) {
    r(x,119,4,20,'#553436');r(x+1,120,1,18,straw);
  }
  r(111,106,17,11,'#572e33');r(109,104,24,4,'#632e32');
  r(119,115,6,14,dark);
  line(122,116,209,111,dark);
  for(const x of [42,115]) {
    oval(x,160,18,18,dark);oval(x,160,15,15,oak);oval(x,160,12,12,'#d18d56');
    for(let i=0;i<10;i++)line(x,160,x+13*Math.cos(i*Math.PI/5),160+13*Math.sin(i*Math.PI/5),wood,2);
    oval(x,160,4,4,dark);oval(x,160,2,2,straw);
  }
  // Bay horse in profile. Tail, four legs, mane, bridle and reins.
  const bay='#82402e',chestnut='#ac5031',chocolate='#5b2e33';
  for(let i=0;i<24;i++)r(149-i*.52,123+i,8-i*.15,1,dark);
  function leg(x,dx,fur) {
    line(x,132,x+dx,155,fur,5);line(x+dx,155,x+dx*.7,171,fur,4);
    r(x+dx*.7,170,4,4,pale);r(x+dx*.7-1,174,8,4,dark);
  }
  leg(153,-6,chocolate);leg(191,5,chocolate);
  oval(177,131,28,16,bay);oval(160,131,13,16,chestnut);
  oval(186,128,22,13,chestnut);oval(174,122,15,5,chestnut);
  leg(159,4,bay);leg(198,7,bay);
  for(let i=0;i<31;i++) {
    const x=185+i*.87;
    r(x,132-i,18-i*.24,1,chestnut);r(x-3,132-i,5,1,dark);
    r(x+10,132-i,4,1,'#c56e3d');
  }
  line(217,104,214,94,chocolate,3);line(222,105,225,96,bay,3);
  oval(221,108,10,9,chestnut);line(224,104,236,115,bay,8);
  line(225,100,241,115,pale,2);line(229,104,239,114,'#df9968',2);
  oval(240,119,5,4,chocolate);r(239,117,3,2,dark);
  r(223,105,3,3,dark);r(224,105,1,1,pale);
  line(229,108,224,116,dark,2);line(233,122,240,115,dark,2);
  line(225,114,234,119,dark);
  line(126,110,185,121,dark);line(185,121,235,119,dark);
  for(const x of [167,194]) {
    line(x,115,x+6,144,dark,4);r(x,126,7,5,straw);r(x+2,127,3,3,wood);
  }
  line(108,137,201,132,dark,4);line(108,137,201,132,oak);
  beam(82,0,52,216,200,'#ffef9729');glow(64,76,73,'#fff9a22f');
}

export function drawMemory(ctx,id,t=0) {
  const mode=id==='merchant'?'merchant':'home';
  if(!memories.has(mode)) {
    const layer=typeof OffscreenCanvas==='function'
      ? new OffscreenCanvas(480,270) : document.createElement('canvas');
    layer.width=480;layer.height=270;
    (mode==='merchant'?merchant:home)(paint(layer.getContext('2d')));
    memories.set(mode,layer);
  }
  ctx.drawImage(memories.get(mode),0,0);
  ctx.save();
  ctx.fillStyle='#fff6bead';
  for(let i=0;i<40;i++) {
    const y=(i*13+t*3)%193;
    const x=32+(i*43)%158+y*.66+Math.sin(t+i)*4;
    ctx.fillRect(Math.round(x),Math.round(y),1+i%2,1);
  }
  ctx.restore();
}
