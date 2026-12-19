// Hand-built backdrops. All coordinates are logical pixels at 480 × 270.
// Keep the path between y=155 and y=245 unobstructed for the player.
const W = 480, H = 270;
const ink = '#10172d', brass = '#dfa359', white = '#ffedb0';
const cache = new Map();

function tools(ctx, seed = 17) {
  // Seeded, so window lights, stones and sparse leaves survive scene changes.
  const rnd = (a, b) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + Math.floor(seed / 4294967296 * (b - a + 1));
  };
  const pick = values => values[rnd(0, values.length - 1)];
  const r = (x, y, w, h, color) => {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const line = (x, y, u, v, color, width = 1) => {
    const n = Math.max(Math.abs(x-u), Math.abs(y-v), 1);
    for (let i = 0; i <= n; ++i)
      r(x + i*(u-x)/n, y + i*(v-y)/n, width, width, color);
  };
  const oval = (x, y, w, h, color) => {
    for (let i = -h; i <= h; ++i) {
      const d = Math.round(w * Math.sqrt(1 - i*i/(h*h)));
      r(x-d, y+i, 2*d+1, 1, color);
    }
  };
  const glow = (x, y, radius, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    r(x-radius, y-radius, radius*2, radius*2, g);
  };
  const wash = (y, h, colors) => {
    const g = ctx.createLinearGradient(0, y, 0, y+h);
    colors.forEach((v, i) => g.addColorStop(i/(colors.length-1), v));
    r(0, y, W, h, g);
  };
  return {r, line, oval, glow, wash, rnd, pick};
}

function skyline(p, night) {
  const {r, line, oval, glow, wash, rnd, pick} = p;
  wash(0, 147, night
    ? ['#0a1430','#18234c','#414270','#77557e','#cc8276']
    : ['#343665','#89618a','#e48270','#ffbc78','#fbe499']);
  if (night) {
    for (let i=0; i<140; ++i) r(rnd(0,W),rnd(3,94),1,1,pick(['#7275aa','#ceddf5','#9083ae']));
    glow(132,44,45,'#a09fed52');
    oval(132,44,11,11,'#fff2d4');
    oval(129,48,3,2,'#ede4d6'); oval(135,39,2,2,'#e9e3db');
  } else {
    glow(327,49,78,'#ff9c4398');
    oval(327,49,15,15,'#fff0b1');
  }
  for (let i=0; i<44; ++i) {
    const x=rnd(-50,W), y=rnd(23,95), n=rnd(8,59);
    r(x,y,n,1,night ? '#63598c66':'#ffd39c66');
    if (rnd(0,3) === 1) {
      r(x+8,y-3,n,3,night ? '#68639840':'#f9a98555');
      r(x+16,y-5,Math.round(n*.55),2,night ? '#b484b51a':'#ffa07e66');
    }
  }
  const colors = night ? ['#393964','#303357','#222742'] : ['#ac6880','#76567a','#474162'];
  colors.forEach((color, layer) => {
    for (let x=-7; x<W;) {
      const w=rnd(9,24), y=rnd(70,108)+layer*8;
      r(x,y,w,144-y,color); r(x+2,y-2,w-5,2,color);
      if (rnd(0,3)) r(x+3,y-rnd(4,9),2,9,color);
      if (w>14 && rnd(0,5)===1) {
        // Rooftop water tank on trestles.
        line(x+11,y-5,x+6,y,color);line(x+6,y-5,x+11,y,color);
        r(x+5,y-12,8,8,color); r(x+7,y-14,4,2,color);
      }
      for (let u=x+3; u<x+w-2; u+=4)
        for (let v=y+3; v<139; v+=6)
          if (rnd(0,4)===1) r(u,v,2,2,pick(['#d9906f','#ffce91','#eeb793aa']));
      x+=w;
    }
  });
  if (night) return;
  // Narrow, chamfered corner of the Flatiron on the south side of the square.
  const block='#513954';
  for(let i=0;i<25;++i) {
    const y=41+Math.round(i*.65);
    r(251-i,y,1,129-y,'#b96556');
    for(let k=0;k<90;k+=8) {
      r(251-i,y+k,1,1,'#e79668');
      if (i%4===1 || i%4===2)r(251-i,y+k+3,1,4,'#673650');
    }
  }
  line(226,56,250,40,'#72384c',2);
  for (let i=0; i<63; ++i) {
    const y=41+Math.round(i*.45);
    r(251+i,y,1,133-y,i<9 ? '#92516a' : block);
    for (let k=0; k<89; k+=8) {
      r(251+i,y+k,1,1,'#aa626c');
      if (i%5===1 || i%5===2)
        r(251+i,y+k+2,1,4,(i+k)%13<3 ? '#ef9d64' : '#403550');
    }
  }
  r(250,40,9,3,block);line(258,40,314,66,block,2);
  for (const [x,y] of [[196,49],[208,46],[201,56],[216,54],[188,42]]) {
    line(x-3,y-1,x,y+1,block);line(x,y+1,x+3,y-1,block);
  }
}

function foliage(p, x, y, w, h, colors) {
  const {oval,rnd,r,pick}=p;
  oval(x,y,w,h,colors[0]);
  for (let i=0;i<2*w;++i) {
    const dx=rnd(-w,w), dy=rnd(-h,h);
    if (dx*dx/(w*w)+dy*dy/(h*h)>1.15) continue;
    const color=dy<h*.2 ? pick(colors) : colors[0];
    oval(x+dx,y+dy,rnd(2,5),rnd(1,3),color);
    if (dy<0) r(x+dx,y+dy-2,2,1,colors[2]);
  }
}

function tree(p, x, y, height, autumn) {
  const {line,r,rnd,pick}=p;
  const colors=autumn ? ['#713544','#ac4934','#f08c3f'] : ['#343054','#503453','#975452'];
  function branch(x0,y0,a,length,width) {
    const u=Math.round(x0+Math.cos(a)*length),v=Math.round(y0+Math.sin(a)*length);
    line(x0,y0,u,v,ink,width);
    if (width>2) line(x0+width-1,y0,u+width-1,v,autumn?'#743d42':'#37304e');
    if (width<=1) {
      if (autumn && rnd(0,2)) foliage(p,u,v,rnd(9,19),rnd(6,11),colors);
      else for(let j=0;j<3;j++) r(u+rnd(-5,4),v+rnd(-4,2),2,1,pick(colors));
      return;
    }
    const next=Math.floor(width*.7);
    branch(u,v,a+rnd(-28,28)*.01,length*.78,next);
    branch(u,v,a+(rnd(0,1)?1:-1)*rnd(42,99)*.01,length*.69,next);
  }
  branch(x,y,-1.58,height*.31,8);
  for (const sign of [-1,1]) {
    branch(x+2,y-height*.34,-1.56+sign*.85,height*.31,5);
    line(x+3,y-9,x+sign*10,y,ink,3);
  }
}

function fence({r},a,b,y,h) {
  r(a,y-2,b-a,5,ink);
  for(let i=a;i<b;i+=6) {
    const major=(i-a)%30===0;
    r(i,y-h,major?3:1,h,ink);r(i-1,y-h+2,major?5:3,1,ink);
    if (major) {r(i-1,y-h-2,5,3,ink); r(i,y-h-3,3,1,'#786588');}
  }
  for(const k of [y-h+4,y-6]) {r(a,k,b-a,2,ink);r(a,k,b-a,1,'#4b405a');}
}

function lamp({r,oval,glow},x,base) {
  const y=base-59;
  oval(x,base,9,2,'#14192a88');
  r(x-1,y+7,3,52,ink);r(x,y+13,1,36,'#744e46');
  for(const [dy,w,h] of [[52,3,6],[57,5,2],[10,3,3],[7,4,2],[-6,2,4]]) {
    r(x-w,y+dy,w*2+1,h,ink);r(x-w+1,y+dy,w+1,1,brass);
  }
  r(x-5,y-1,11,9,ink);r(x-6,y-2,13,2,ink);r(x-4,y-3,9,1,ink);
  r(x-4,y,9,7,'#ffad4c');r(x-3,y+1,7,5,white);r(x,y,1,7,'#ae754a');
  glow(x,y+4,28,'#ff92338c');glow(x,y+3,12,'#ffd47072');
}

function pavement(p, night) {
  const {r,rnd,pick,oval,glow,wash}=p;
  wash(148,122,night ? ['#36385a','#373752','#232b49'] : ['#655061','#59495b','#39364e']);
  for(let y=157,j=0;y<251;++j) {
    const h=7+j;
    r(0,y,W,1,'#11163755');
    for(let x=-rnd(10,40);x<W;) {
      const w=rnd(20+j,34+j*2);
      r(x,y,1,h,'#0f1d343e'); r(x+1,y+1,w-1,h-1,pick(['#f7b18609','#110f2a12','#150e1d14']));
      r(x+2,y+1,rnd(3,w-3),1,night?'#b5a5e424':'#f2ba9526'); x+=w;
    }
    y+=h;
  }
  for(const x of night ? [78,415] : [68,364]) {
    glow(x,157,54,'#f8a25667');
    for(let i=0;i<75;++i) {
      const y=rnd(156,244);
      r(x+rnd(-19,16),y,rnd(1,10),1,y<188?'#ffb35751':'#f1a46829');
    }
  }
  for (let i=0;i<236;++i) {
    const x=rnd(0,W),y=rnd(152,249);
    if(y>170 && y<229 && rnd(0,3)) continue;
    r(x,y,rnd(2,4),1,pick(['#dd8253','#904444','#ad624e','#db974a']));
    r(x+2,y+1,1,1,'#60374a');
  }
  r(0,247,W,23,'#202138');
  for (let x=0; x<W; x+=29) {
    r(x,247,28,4,'#484357');r(x,247,28,1,'#837186');
  }
  oval(70,267,92,10,'#152039');oval(418,263,78,11,'#152039');
  for (let x=-5; x<W+32; x+=23) {
    if (x>122 && x<355) continue;
    foliage(p,x,rnd(257,268),18,9,['#181930','#24223d','#4e3445']);
  }
}

function bench({r,oval},x) {
  oval(x,156,39,4,'#17132780');
  for(const u of [x-28,x+26]) {
    r(u,136,3,21,ink);r(u-2,156,7,2,ink);
  }
  for(const y of [136,140,144,150]) {
    r(x-32,y,65,4,ink);r(x-31,y,63,3,'#8c4337');
    r(x-31,y,63,1,'#f79753');r(x-12,y+1,35,1,'#c0643a');
  }
  r(x-31,148,63,2,'#e1874d');
  for(const u of [x-32,x+30]) {
    r(u,145,3,8,ink);r(u-1,144,5,2,ink);r(u,144,2,1,brass);
  }
}

const fountainX=192;
function fountain({r,oval,line}) {
  const x=fountainX;
  oval(x,151,56,6,'#1c24367a');
  oval(x,147,51,9,'#22233a');oval(x,145,50,9,'#655b6b');
  oval(x,142,52,8,'#a48881');oval(x,141,52,8,'#ffcc95');
  oval(x,141,48,7,'#3d6580');oval(x,142,45,5,'#628d97');
  for (const [y,w] of [[139,14],[135,10],[129,6],[123,4],[113,15],[110,18],[106,4],[101,3]]) {
    r(x-w,y,2*w+1,6,'#20344c');r(x-w+1,y,w,5,'#46717a');r(x-w,y,2*w+1,1,'#eeaf72');
  }
  for(const s of [-1,1]) line(x+s*5,123,x+s*14,118,'#1d3445',2);
  oval(x,110,21,3,'#9ebac0');oval(x,109,19,2,'#438a9b');
  oval(x,100,4,3,'#4f7f7c');r(x-2,98,3,1,'#e8aa65');
}

function water({r},t) {
  for(const d of [-1,1]) {
    for(let j=0;j<=26;++j) {
      const z=j/26;
      const x=fountainX+d*(18+14*z),y=109+32*z*z;
      r(x,y,1,2,'#99d5e5a6');
      if ((j-Math.floor(33*t)%10+10)%10 < 4) r(x+d,y,1,2,'#d6eff4');
    }
    for(let j=0;j<14;j++) {
      const z=(j/14+t*1.4)%1;
      r(fountainX+d*(j%4+2)*z*2,98-49*z+60*z*z,1,2,'#cce2ee');
      r(fountainX+d*(32+z*6),141+z*z*16-z*17,1,1,'#b8dce1');
    }
    for (let j=0;j<6;j++)
      r(fountainX+d*(16+3*j)+Math.sin(t*3+j),141+j%4,4,1,'#e0faed94');
  }
}

function park(p) {
  const {r,rnd}=p;
  skyline(p,false);
  r(0,135,W,22,'#39344c');
  for(let i=0;i<28;i++) foliage(p,i*18,rnd(120,137),21,14,['#522d43','#7f3943','#b1563a']);
  fence(p,0,W,145,13);
  for(const x of [24,124,458,481]) tree(p,x,143,x===124 ? 83 : 137,true);
  pavement(p,false);
  fountain(p);bench(p,300);
  lamp(p,68,154);lamp(p,364,154);
}

function spire({r},x,top,base,w,left,right=left) {
  for(let y=top;y<=base;y++) {
    const d=Math.round(w*(y-top)/(base-top));
    r(x-d,y,d+1,1,left);r(x+1,y,d,1,right);
  }
}

function lancet(p,x,y,h) {
  const {r,pick}=p;
  spire(p,x,y,y+10,7,ink);r(x-7,y+10,15,h-10,ink);
  for(let j=4;j<h-2;j++) {
    const d=Math.min(5,Math.floor((j-4)*.7));
    for(let i=-d;i<=d;i++) {
      if ((i===0 && j>8) || (j>8 && (j+i)%7===0)) continue;
      r(x+i,y+j,1,1,pick(['#efb3de','#c386f5','#9f76df','#ffe2b2','#7a69c5']));
    }
  }
  r(x-9,y+h,19,2,'#586387');
}

function rose({oval,r,glow},x,y) {
  for (const [size,color] of [[23,'#4c5275'],[22,'#15142d'],[19,'#9572c0'],[18,'#30264e']])
    oval(x,y,size,size,color);
  for(let i=0; i<12; ++i) {
    const a=i*Math.PI/6;
    for (const [d,w,c] of [[17,1,'#efcefe'],[13,3,'#ad79e9'],[13,1,'#ffe2b3'],[9,1,'#fdd7f3']]) {
      oval(x+Math.round(Math.sin(a)*d),y+Math.round(Math.cos(a)*d),w,w,c);
    }
  }
  oval(x,y,7,7,'#9572c0');oval(x,y,6,6,'#402f65');oval(x,y,4,4,'#efb2ed');
  r(x-1,y-4,3,9,white);r(x-4,y-1,9,3,white);glow(x,y,42,'#ce72e267');
}

function church(p) {
  const {r,rnd,line,glow}=p;
  skyline(p,true);
  for(let i=0;i<22;i++) foliage(p,i*24,131,25,16,['#252441','#353154','#493357']);

  // Belfry and Gothic facade. Keep the lightest glass above the player's head.
  const stone='#363c5b', shade='#202541',edge='#75789b';
  r(148,103,312,45,shade);
  r(172,84,265,60,stone);
  for(let i=0;i<358;++i)r(rnd(176,433),rnd(88,138),rnd(3,7),1,p.pick(['#303354','#444760']));
  r(145,101,315,2,ink);r(173,83,266,2,edge);
  for (const x of [181,379,404,428]) lancet(p,x,92,38);
  // Bell tower.
  const tower=219;
  r(193,59,52,86,shade);r(194,60,43,84,stone);
  spire(p,tower,12,61,28,edge,ink);
  spire(p,tower,15,61,27,'#41496a','#1d2341');
  spire(p,tower,28,60,12,'#303652','#1b2038');
  for(const x of [195,240]) {
    spire(p,x,39,63,4,edge,ink);
    r(x-3,62,7,76,shade);r(x-3,62,1,71,edge);
  }
  for (const y of [60,99,126]) {
    r(189,y,59,3,ink);r(190,y,57,1,edge);
  }
  for (const x of [209,228]) lancet(p,x,66,29);
  for (let x=204;x<=233;x+=7) r(x,105,4,18,shade);
  // Front gable, buttresses and cross.
  spire(p,300,19,87,72,edge,ink);
  spire(p,300,24,88,70,'#414767','#292d4d');
  spire(p,300,33,88,58,'#20263f','#161b36');
  spire(p,300,37,88,53,stone,shade);
  r(246,88,107,52,stone);r(300,88,54,53,shade);
  for (const [x,y] of [[300,7],[tower,4]]) {
    r(x-1,y,3,17,ink);r(x-5,y+4,11,3,ink);r(x-5,y+4,10,1,'#a7a0c3');r(x-1,y,1,15,'#8994be');
  }
  for (const x of [243,357]) {
    spire(p,x,51,80,7,edge,shade);
    r(x-5,78,11,62,shade);r(x-5,78,4,62,'#4f5574');
    for (const y of [77,95,124]) {r(x-7,y,15,4,ink);r(x-7,y,15,1,edge);}
  }
  rose(p,300,72);
  for(const x of [265,335]) {lancet(p,x,84,42);glow(x,106,27,'#bb60e655');}
  spire(p,300,94,112,19,'#656582','#545575');r(281,112,39,29,'#545575');
  spire(p,300,97,112,16,ink);r(284,112,33,28,ink);
  spire(p,300,102,114,13,'#845064','#63394b');r(287,114,27,26,'#703b4a');
  for(let x=288;x<314;x+=4)r(x,114,1,24,'#4c2e45');
  r(300,102,1,37,ink);
  for (const x of [296,303]) r(x,121,2,2,brass);
  for (let k=0;k<4;k++) {
    r(278-k*4,133+3*k,45+k*8,3,shade);
    r(278-k*4,133+3*k,45+k*8,1,edge);
  }
  for(const x of [29,157,459]) tree(p,x,145,x===157?97:158,false);
  r(0,145,W,8,shade);
  pavement(p,true);
  for(let i=0;i<82;i++) r(rnd(262,334),rnd(155,213),rnd(2,9),1,'#b68bf333');
  fence(p,0,480,153,23);
  for(const x of [270,330]) {r(x-3,124,6,30,ink);r(x-4,122,8,3,brass);}
  lamp(p,78,154);lamp(p,415,154);
}

function court(p) {
  const {r,line,oval,glow,wash,rnd,pick}=p;
  const dark='#311f31',wood='#67393b',light='#ab6250',rim='#ce865b';
  const panel=(x,y,w,h)=>{
    r(x,y,w,h,dark);r(x+1,y+1,w-2,h-2,light);r(x+2,y+2,w-4,h-4,wood);
    r(x+4,y+4,w-8,h-8,'#4b2835');r(x+6,y+6,w-12,h-12,'#824641');
  };
  wash(0,149,['#212144','#653c51','#b66d5f']);
  for (let x=-6;x<480;x+=24)panel(x,6,24,148);
  for(const x of [18,92,166]) {
    panel(x-7,19,67,105);
    r(x,25,53,92,'#362543');r(x+3,28,47,86,'#f8d6aa');
    r(x+3,28,47,38,'#aac2c8');r(x+3,66,47,8,'#dad1b9');
    for (let u=x+3;u<x+48;u+=8) {
      const h=rnd(10,31);
      r(u,114-h,7,h,'#cc9c8b');r(u+3,111-h,2,3,'#cc9c8b');
    }
    for(let u=x+17;u<x+50;u+=16)r(u,26,2,88,'#593244');
    for(const y of [45,63,89]) r(x,y,52,y===63?4:2,'#593244');
    r(x-6,117,65,3,rim); glow(x+20,83,59,'#ffe7a856');
  }
  // Library and law reports.
  panel(381,24,94,101);
  for(let v=31;v<110;v+=22) {
    r(388,v,80,20,dark);
    for (let x=390;x<463;) {
      const h=rnd(11,18),w=rnd(3,6);
      r(x,v+20-h,w,h,pick(['#395059','#55517d','#984742','#7c444a']));
      r(x,v+22-h,w,1,brass);r(x,v+17,w,1,'#e8b96644');x+=w+1;
    }
    r(388,v+20,80,2,rim);
  }
  // Raised dais.
  panel(242,21,117,115);
  for(const x of [231,361]) {
    r(x,20,13,113,dark);r(x+1,19,4,113,rim);
    for(let i=0;i<3;i++)r(x+i*3+2,23,2,97,light);
    for (const y of [19,26,108]) {r(x-2,y,17,5,dark);r(x-2,y,17,1,brass);}
  }
  for (const y of [3,10,15,125]) {r(0,y,W,5,dark);r(0,y,W,1,light);}
  // Bronze scales above the judge.
  oval(300,60,21,21,dark);oval(300,60,19,19,brass);oval(300,60,17,17,'#344155');
  r(299,48,3,23,brass);r(288,54,25,2,brass);r(294,70,13,2,brass);
  for (const x of [290,310]) {
    line(x,55,x-4,64,brass);line(x,55,x+4,64,brass);
    r(x-4,64,9,2,brass);r(x-2,66,5,1,white);
  }
  panel(283,89,34,36);r(288,94,24,27,'#78273a');
  // Perspective planks, framed by spectator benches below the walkable strip.
  wash(146,124,['#764542','#683942','#3d2a3b']);
  for (let x=-20;x<504;x+=17) {
    const end=x+(x-237)*.62;
    line(x,146,Math.round(end),270,'#26142866');
    line(x+1,146,Math.round(end)+2,270,'#ef905243');
  }
  for(let i=0;i<480;i++) {
    const x=rnd(1,W),y=rnd(152,265);
    line(x,y,x+Math.round((x-237)/120),y+4,pick(['#eeb77911','#160d2717']));
  }
  for (let k=0;k<3;k++) {
    r(213-5*k,145+k*3,179+10*k,4,dark);r(213-5*k,145+k*3,179+10*k,1,rim);
  }
  // Bench lip at y=121; the judge sprite is rendered above this edge.
  panel(225,120,150,26);r(221,121,158,4,dark);r(221,121,158,1,brass);
  for (const x of [228,257,286,315,344]) panel(x,125,28,21);
  for (let j=0;j<3;j++) {
    r(324+j*2,117-j*3,19,3,dark);r(325+j*2,117-j*3,16,2,'#e5bb8b');
  }
  r(254,118,16,3,ink);r(257,113,6,5,brass);r(263,115,11,2,wood);
  for (const x of [47,122,198]) {
    for(let y=63;y<270;y++) {
      const u=x+(y-63)*.87;
      r(u-23,y,42,1,'#ffde9813');
      r(u-17,y,4,1,'#ffdfad12');
      if(y>146 && y<233) r(u-10,y,28,1,'#ffdf8e0f');
    }
    glow(x+55,165,77,'#ffcb684c');
  }
  for (const x of [-3,367]) {panel(x,250,116,33);r(x,249,116,3,rim);}
}

function animate(p,id,t) {
  const {r,glow}=p;
  if (id==='court') {
    for(let i=0;i<35;i++) {
      const y=(i*41+t*3)%150+60;
      const x=(i%3)*75+28+(y-60)*.87+(i*17)%40+Math.sin(i+t)*2;
      r(x,y,1,1,'#ffebaa88');
    }
    return;
  }
  if(id==='park') water(p,t);
  if(id==='church') glow(300,72,32+Math.round(3*Math.sin(t*.9)),'#f2aded37');
  const lamps = id==='park' ? [68,364] : [78,415];
  for(const x of lamps) glow(x,98,14+Math.round(2*Math.sin(4*t+x)),'#ffca6830');
  const count=id==='park'?10:4;
  for(let i=0;i<count;i++) {
    const y=(i*67+t*(11+i%6))%232;
    const x=(i*89+Math.sin(t*1.9+i)*5+t*8+W)%W;
    const sign=Math.cos(i+3*t)>0?1:-1;
    r(x,y,2,1,'#c7623c');r(x+sign,y+1,2,1,'#efa04f');
  }
}

export function drawPlace(ctx,id,t) {
  if (!cache.has(id)) {
    const layer=document.createElement('canvas');
    layer.width=W;layer.height=H;
    const p=tools(layer.getContext('2d'));
    ({park,church,court})[id](p);
    cache.set(id,layer);
  }
  ctx.drawImage(cache.get(id),0,0);
  animate(tools(ctx),id,t);
}
