// Close-up of the bench in Madison Square. Coordinates are 480 × 270
// logical pixels, shared with the three pieces of newspaper in the game.
const W = 480, H = 270;
const ink = '#141629', iron = '#242438', bronze = '#986342', gold = '#f6b361';
// Snap sloping edges to the same pixel grid as the actors.
export function brushes(c) {
  let seed = 83;
  function rand(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  }
  function box(color, x, y, w = 1, h = 1) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function path(color, points, weight = 1) {
    for (let j = 2; j < points.length; j += 2) {
      const x = points[j-2], y = points[j-1], dx = points[j]-x, dy = points[j+1]-y;
      const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
      for (let i = 0; i <= n; ++i) box(color, x + i*dx/n, y + i*dy/n, weight, weight);
    }
  }
  function poly(color, points, outline) {
    let top = H, bottom = 0;
    for (let i = 1; i < points.length; i += 2) {
      top = Math.min(top, points[i]); bottom = Math.max(bottom, points[i]);
    }
    for (let v = Math.floor(top); v < bottom; ++v) {
      const xs = [], y = v+.5;
      for (let i = 0; i < points.length; i += 2) {
        const j = (i+2)%points.length;
        const a = points[i+1], b = points[j+1];
        if ((y<a) !== (y<b)) xs.push(points[i]+(y-a)*(points[j]-points[i])/(b-a));
      }
      xs.sort((a,b) => a-b);
      for (let i=1; i<xs.length; i+=2)
        box(color,Math.round(xs[i-1]),v,Math.round(xs[i])-Math.round(xs[i-1]));
    }
    if (outline) path(outline, [...points,points[0],points[1]]);
  }
  function oval(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; ++j) {
      const d = Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
      box(color, x-d, y+j, d*2+1);
    }
  }
  function glow(color, x, y, radius) {
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    box(g,x-radius,y-radius,radius*2,radius*2);
  }
  function wash(y,h,tones) {
    const g = c.createLinearGradient(0,y,0,y+h);
    tones.forEach((tone,i) => g.addColorStop(i/(tones.length-1),tone));
    box(g,0,y,W,h);
  }
  return {c, rand, box, path, poly, oval, glow, wash};
}

function city({rand,box,oval,poly,path,glow,wash}) {
  wash(0,116,['#353161','#7b4b80','#e27971','#ffbb75','#ffd591']);
  for (let i=0;i<70;++i) {
    const x=rand(W+30)-40, y=15+rand(60);
    box(i%2 ? '#ffb39034' : '#f99e9166',x,y,9+rand(42),1);
    if (i%6===0) box('#9f5c8544',x+5,y-3,7+rand(28),3);
  }
  glow('#ffb137aa',274,61,106);
  glow('#fff48cbb',274,61,46);
  oval('#ffedb5',274,61,16);
  box('#ffc6747a',252,69,56,1);
  box('#ffcf8188',277,73,55,2);
  for (const [y,color] of [[64,'#c37374'],[77,'#85506e'],[91,'#553951']]) {
    for (let x=-5; x<W;) {
      const w=8+rand(21), roof=y+rand(20);
      box(color,x,roof,w,145-roof);box(color,x+3,roof-2,w-6,2);
      if (rand(2)) box(color,x+w-5,roof-rand(11)-3,3,14);
      for (let u=x+2;u<x+w-1;u+=4)
        for (let v=roof+3;v<121;v+=5)
          if (!rand(3)) box('#ffd89896',u,v,2,2);
      x+=w;
    }
  }
  // Brownstones and rooftop water tanks.
  for (const [x,y,n] of [[-14,31,6],[33,45,5],[66,62,5],[109,52,4],[199,64,4],
    [338,58,4],[365,40,5],[398,49,4],[432,23,7]]) {
    const w=8*n+3;
    box('#51324c',x,y,w,126-y);box('#6d3b52',x+2,y,w-8,126-y);
    box('#462c4c',x+7,y-10,4,13);box('#a35959',x+6,y-10,6,1);
    if(w>37) {
      path('#432d4c',[x+19,y,x+32,y-9,x+32,y,x+19,y-9,x+19,y],2);
      box('#583349',x+19,y-18,14,10);box('#98504b',x+20,y-18,4,10);
      poly('#432d4c',[x+17,y-18,x+26,y-23,x+35,y-18]);
    }
    for(let v=y;v<125;v+=13) {
      box('#422740',x-1,v,w+2,3);box('#bf6e56',x-1,v,w+2,1);
      for(let u=x+3;u<x+w-4;u+=8) {
        const light=['#362944','#ffb969','#e78b55','#3a2b47'][rand(4)];
        box('#41263e',u-1,v+4,6,8);box(light,u,v+4,4,7);
        box('#633746',u,v+7,4,1);box('#b66654',u-1,v+11,6,1);
      }
    }
  }
  // The two receding sides of the Flatiron.
  for (let i=-26;i<51;++i) {
    const y=34+Math.round(Math.abs(i)*(i<0 ? .78 : .49)), x=169+i;
    box(i<0?'#6f3e54':'#ae5352',x,y,1,120-y);
    for(let j=0;j<71;j+=8) {
      box(i<0?'#aa565b':'#e1895c',x,y+j,1,j===0?3:1);
      if([1,2].includes(Math.abs(i)%5)) box((i+j)%6===0?'#ffd583':'#652f44',x,y+j+3,1,4);
    }
  }
  path('#482640',[142,54,168,33,173,33,221,58],2);
  box('#f0a360',169,36,2,49);
}

function tree(p,x,y,angle,len,width) {
  const {rand,path,box,oval}=p;
  const u=Math.round(x+Math.cos(angle)*len), v=Math.round(y+Math.sin(angle)*len);
  path('#221e35',[x,y,u,v],width);
  if (width>3) path('#503046',[x+1,y,u+1,v],2);
  if (width<=1) {
    for(let j=0;j<8;++j) {
      const a=u+rand(22)-11, b=v+rand(13)-7;
      if(j<4) oval('#773442',a,b,rand(8)+4,rand(3)+2);
      box(['#bb4535','#df7137','#f5a339','#944038'][rand(4)],a,b,rand(3)+2,2);
    }
    return;
  }
  const slimmer = Math.floor(width*.69);
  tree(p,u,v,angle+(rand(9)-4)*.085,len*.78,slimmer);
  tree(p,u,v,angle+(rand(2)?-1:1)*(.43+rand(30)/70),len*.76,slimmer);
}

function light({box,glow,path,poly},x,y) {
  box(ink,x-2,y+11,5,139-y);box(bronze,x+1,y+12,1,139-y);
  poly(ink,[x-9,y-7,x-6,y+10,x+6,y+10,x+9,y-7]);
  poly('#f5903d',[x-7,y-5,x-4,y+8,x+4,y+8,x+7,y-5]);
  poly('#ffef9e',[x-6,y-4,x-3,y+7,x+3,y+7,x+6,y-4]);
  box('#87413e',x,y-6,1,15);box(ink,x-6,y+10,13,2);
  poly(ink,[x-11,y-6,x,y-15,x+11,y-6]);box(ink,x-1,y-18,3,6);
  path(bronze,[x-10,y-7,x+9,y-7]);box(gold,x-1,y-17,2,1);
  glow('#ff8838b8',x,y,44);glow('#ffcd6baa',x,y,17);
}

function park(p) {
  const {box,rand,oval,wash}=p;
  city(p);
  for(let i=0;i<77;++i) {
    const x=i*7-6,y=98+rand(16);
    oval('#632b42',x,y,16,15);
    oval(i%2?'#853843':'#a94138',x-4,y-11,8,6);
    for(let k=0;k<8;k++) box('#de6c3e',x-3+rand(9),y-17+rand(6),2);
  }
  for(const x of [13,64,388,469]) {
    tree(p,x,139,-1.6,41,11);
    tree(p,x+3,87,x>240?-2.38:-.74,40,6);
  }
  for(let x=0;x<W;x+=7) {
    box(ink,x,102,2,41);box(ink,x-1,105,4);
  }
  box(iron,0,111,W,2);box(ink,0,126,W,3);
  light(p,43,55);light(p,431,56);
  wash(138,132,['#593949','#654655','#42354f','#282744']);
  for(let y=141,k=0;y<270;++k) {
    const h=7+3*k;
    box('#20182e66',0,y,W);
    for(let x=-rand(34);x<W;) {
      const w=23+rand(13)+4*k;
      box('#281d333b',x,y,2,h);box('#ffb4781e',x+3,y+1,w-5);
      x+=w;
    }
    y+=h;
  }
  for(let i=0;i<415;i++) {
    const x=rand(W),y=146+rand(124);
    box(i%2?'#f4a25b24':'#1c163b29',x,y,3+rand(19),1);
    if(i%5===0)box(['#b35132','#d27734','#813a33'][rand(3)],x,y,4,2);
  }
}

function bench({box,path,poly,oval,rand}) {
  oval('#251b369c',235,212,216,19);
  for(const x of [44,419]) {
    box(ink,x,83,11,106);box(bronze,x+2,84,2,66);box(iron,x+5,84,6,74);
    oval(ink,x+5,83,5);box(gold,x+3,79,4);
  }
  // Mortised slats, exposed brass heads and patches of weathered varnish.
  for(const y of [84,99,114,129]) {
    box(ink,35,y,408,14);box('#934334',37,y+1,404,10);
    box('#d76c38',38,y+1,402,3);box('#ffbe67',38,y+1,402);
    box('#612e34',38,y+10,402,2);
    for(let i=0;i<44;i++) box(i%2?'#c76337':'#703234',40+rand(366),y+4+rand(6),rand(23)+2);
    for(const x of [49,421]) {
      oval('#552737',x,y+7,3);oval(bronze,x,y+6,2);box('#ffdb84',x-1,y+5,2);
    }
  }
  poly('#d9753c',[34,143,445,143,461,166,17,166],ink);
  for (let i=0;i<4;i++) {
    const y=145+i*6;
    box('#662d37',34-4*i,y,409+8*i,2);
    box('#fea153',33-4*i,y+2,411+8*i);
  }
  box(ink,17,166,445,12);box('#723032',19,167,441,8);box(gold,19,166,441,2);
  for(let i=0;i<54;i++) box('#aa4b30',25+rand(410),169+rand(5),2+rand(19));
  for (const sign of [-1,1]) {
    const x=sign===1?441:38;
    path(ink,[x,176,x-13*sign,183,x-7*sign,201,x+9*sign,219],8);
    path('#4a3841',[x,176,x-13*sign,183,x-7*sign,201,x+9*sign,219],3);
    box(ink,x-7+sign*11,219,21,6);
    path(ink,[x,175,x-30*sign,193,x-45*sign,188,x-44*sign,181,x-38*sign,185],4);
  }
  // The shadow beneath his sleeve, coat and boots sits on the seat slats.
  oval('#24172691',237,152,183,6);
  oval('#2115259c',110,153,54,3);
  oval('#2115259c',381,152,40,3);
}

function arms({path,box,oval}) {
  for(const sign of [-1,1]) {
    const x=sign===1?425:48;
    const rail=[x,126,x+6*sign,120,x+18*sign,117,x+28*sign,121,x+32*sign,126,
      x+32*sign,133,x+24*sign,150,x+23*sign,164];
    path(ink,rail,6);path('#635052',rail,3);path('#e09351',rail);
    path(ink,[x+1,126,x+4*sign,147,x+16*sign,161,x+23*sign,162],5);
    path(iron,[x+1,126,x+4*sign,147,x+16*sign,161,x+23*sign,162],3);
    path(ink,[x+24*sign,147,x+16*sign,139,x+16*sign,133,x+22*sign,132,x+21*sign,135],3);
    for(const [u,v] of [[x+24*sign,162],[x+3*sign,147]]) {
      oval(ink,u+2,v+1,5);oval(bronze,u+2,v,3);box(gold,u+1,v-2,2);
    }
  }
}

function leaves(c,t,gust) {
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

let layers;
function layer(paint) {
  const canvas=document.createElement('canvas');
  canvas.width=W; canvas.height=H;
  paint(brushes(canvas.getContext('2d')));
  return canvas;
}
export function prepareBench() {
  if(!layers) {
    const soapy=document.createElement('img');
    soapy.src='./src/minigames/park/soapy.png';
    layers={
      background:layer(p=>{park(p);bench(p);}),
      railing:layer(arms),
      soapy,
    };
  }
  return layers.soapy.decode?.();
}

/** Timestamp in seconds. Warmth and gust are normalized by the host. */
export function drawBench(ctx,t,{warmth=0,gust=0,reduceMotion=false}={}) {
  if (!layers) prepareBench();
  const {box,oval,glow,path} = brushes(ctx);
  const force=reduceMotion?0:Math.sin(Math.PI*gust);
  const awake=gust>=.5;
  if(reduceMotion) t=0;
  ctx.save();
  ctx.drawImage(layers.background,0,0);
  // Geese drifting over the square, briefly visible in the break in the trees.
  for (const [offset,y] of [[0,43],[11,47],[22,51],[36,54],[53,48]]) {
    const x=135+(t*6+offset)%212;
    if(x<193 || x>321) continue;
    const beat=Math.round(Math.sin(4*t+offset)*1.2)-1;
    path('#543851',[x-3,y+beat,x,y+1,x+3,y+beat]);
  }
  for(const x of [43,431])glow('#ffdf7444',x,56,18+Math.sin(t*5+x)*3);
  if(!reduceMotion) leaves(ctx,t,gust);
  // One full figure per row. The cheek rests on his arm in both frames.
  // Keep exactly the same seat contact when he pulls up the scarf.
  const {soapy}=layers;
  if(soapy.naturalWidth) {
    const w=soapy.naturalWidth, h=soapy.naturalHeight/2;
    ctx.drawImage(soapy,0,awake?h:0,w,h,56,90,w,h);
  }
  ctx.drawImage(layers.railing,0,0);
  if (warmth>0) {
    ctx.globalAlpha=warmth;
    glow('#ffbc632d',135,114,90);
  }
  // On a cold exhale the mist drifts away from his mouth, clear of his eyes.
  const cycle=(t/3.5)%1;
  for(let i=0;i<5;i++) {
    const q=(cycle-.52-i*.023)*2.7;
    if(q<=0 || q>=1) continue;
    ctx.globalAlpha=Math.sin(Math.PI*q)*(.23-.10*warmth);
    const x=120+q*(20+force*30)+Math.sin(i*3)*q*5;
    const y=135-q*28;
    oval('#e2f4ff',x,y,Math.round(1+q*8),Math.round(1+q*4));
  }
  if (force>.02) {
    ctx.globalAlpha=.42*force;
    for(let i=0;i<16;i++)
      box('#fff5d7',(i*79+gust*750)%570-87,44+(i*37)%145,14+(i*17)%50);
  }
  ctx.restore();
}
