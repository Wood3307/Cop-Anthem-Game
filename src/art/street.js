// The streets share the same 480 × 270 stage. Keep the entire strip
// y=155..245 clear for movement. Actors, quest indicators and HUD live elsewhere.
const scenes = {
  lottery: { seed: 8, sky:['#141838','#493761','#ea8469'],left:198,right:418,moon:94,lamp:111,sign:'BANK' },
  elm: { seed: 9, sky:['#1d2854','#744963','#f9aa63'],left:65,right:431,moon:38,lamp:46,sign:'INN' },
  restaurant: { seed: 1, sky: ['#372f65','#bf6c76','#e8a369'], left: 183, right: 416, moon: 147, lamp: 62, sign: 'BOOKS' },
  window:     { seed: 2, sky: ['#24274b','#685484','#ce8677'], left: 200, right: 388, moon: 149, lamp: 431, sign: 'BAKERY' },
  diner:      { seed: 3, sky: ['#161e48','#514a79','#ab747b'], left: 173, right: 414, moon: 119, lamp: 13, sign: 'DRUGS' },
  lady:       { seed: 4, sky: ['#101e42','#3d4371','#956680'], left: 192, right: 398, moon: 125, lamp: 441, sign: 'HATS' },
  theater:    { seed: 5, sky: ['#111739','#373968','#6e5270'], left: 160, right: 432, moon: 113, lamp: 66, sign: 'CAFE' },
  umbrella:   { seed: 6, sky: ['#0a122e','#25335c','#655078'], left: 213, right: 382, moon: 153, lamp: 45, sign: 'ROOMS' },
};
const cache = new Map();
const ink = '#12172c', rim = '#22243a', brass = '#c58a53', gilt = '#f9d482', light = '#fff1bb';

// 3 × 5 signage in integer coordinates, independent of installed fonts.
const glyphs = {
  A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',
  H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'55775',
  O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',
  V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',1:'26227',2:'61247',
  5:'74616',0:'75557','.':'00002','&':'25253','-':'00700',
};

function makeStreet(id, brokenWindow, umbrellaTaken) {
  const scene = scenes[id];
  const { left, right, seed, sky, moon, lamp } = scene;
  const canvas = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(480, 270)
    : document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 270;
  const ctx = canvas.getContext('2d');
  const flames = [], bulbs = [], steam = [];
  let state = 6819 * seed;
  const rnd = n => Math.floor(n * ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296));
  const pick = list => list[rnd(list.length)];
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function gradient(x, y, w, h, colors) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c,i) => g.addColorStop(i / (colors.length - 1), c));
    rect(x,y,w,h,g);
  }
  function glow(x, y, r, tint = '#ffb842') {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint+'86');
    g.addColorStop(0.34,tint+'32');
    g.addColorStop(1,tint+'00');
    rect(x-r,y-r,r*2,r*2,g);
  }
  function line(x1,y1,x2,y2,color,w=1) {
    const n = Math.max(Math.abs(x2-x1), Math.abs(y2-y1),1);
    for (let i=0;i<=n;i++) rect(x1+i*(x2-x1)/n,y1+i*(y2-y1)/n,w,w,color);
  }
  function disc(x,y,r,color) {
    for (let i=-r;i<=r;i++) {
      const h = Math.round(Math.sqrt(r*r-i*i));
      rect(x-h,y+i,h*2+1,1,color);
    }
  }
  function sign(text,x,y,color,size=1) {
    const start = Math.round(x-(4*text.length-1)*size/2);
    [...text].forEach((ch,i) => {
      const bits = glyphs[ch];
      if (!bits) return;
      for (let a=0;a<5;a++) for (let b=0;b<3;b++) {
        if (Number(bits[a]) & (4 >> b)) rect(start+(4*i+b)*size,y+a*size,size,size,color);
      }
    });
  }
  function frame(x,y,w,h,edge,inner,s=1) {
    rect(x,y,w,h,edge);
    rect(x+s,y+s,w-2*s,h-2*s,inner);
  }
  function arch(x,y,w,h,color) {
    const r = w/2;
    for (let i=0;i<r;i++) {
      const d = Math.floor(Math.sqrt(r*r-(r-i)*(r-i)));
      rect(x+r-d,y+i,2*d,1,color);
    }
    rect(x,y+r,w,h-r,color);
  }
  function cornice(x,y,w,stone,shade=ink) {
    rect(x,y,w,8,shade);
    rect(x-2,y,w+4,2,stone);
    rect(x-1,y+2,w+2,1,rim);
    rect(x,y+3,w,1,stone);
    for (let a=x+3;a<x+w-2;a+=6) rect(a,y+4,2,2,stone);
  }
  function bricks(x,y,w,h,base) {
    rect(x,y,w,h,base);
    for (let j=y+1;j<y+h-2;j+=4) {
      for (let i=x+1+(j%8?0:5);i<x+w-10;i+=10) {
        if (rnd(5)<3) rect(i,j,8,3,pick(['#ffd6a310','#14162c25','#0b072810']));
      }
    }
  }
  function lampGlass(x,y,large=false) {
    const s=large?2:1;
    rect(x-3*s,y-4*s,6*s,8*s,ink);
    rect(x-2*s,y-3*s,4*s,6*s,'#d67036');
    rect(x-s,y-2*s,2*s,4*s,light);
    rect(x-4*s,y-4*s,8*s,s,ink);
    rect(x-2*s,y-5*s,4*s,s,rim);
    rect(x-1,y-6*s,2,s,brass);
    rect(x-2*s,y+4*s,4*s,1,brass);
    glow(x,y,s*16);
    flames.push([x,y,s]);
  }
  function apartments(x,y,cols,base,stone,bay=26) {
    const w=cols*bay;
    bricks(x,y,w,151-y,base);
    cornice(x-1,y,w+2,stone);
    for (let a=x;a<x+w;a+=bay) {
      for (let j=y+13;j<127;j+=30) {
        const u=a+Math.floor(bay/2)-6, on=rnd(4)===0;
        rect(u-2,j-2,17,23,'#15152964');
        frame(u,j,12,18,ink,on?'#f3b05c':'#292b48',2);
        rect(u+2,j+2,8,6,on?'#bc653d':'#465079');
        rect(u+2,j+3,2,5,on?'#fff1a1':'#58618b');
        rect(u+5,j,1,17,ink);
        rect(u-2,j-2,16,2,stone);
        rect(u-1,j+18,14,2,stone);
        if (on) glow(u+5,j+10,17);
      }
    }
    rect(x,144,w,8,ink);
  }
  function skyline() {
    gradient(0,0,480,155,sky);
    for (let i=0;i<120;i++) rect(rnd(480),rnd(94),1,1,pick(['#ffdda999','#dfffff4d','#ffeece55']));
    glow(moon,43,33,'#efdbcb');
    disc(moon,43,8,'#ffde9d');
    disc(moon,43,7,'#fff0bd');
    for (let i=0;i<17;i++) {
      const x=rnd(480), y=27+rnd(48);
      rect(x,y,15+rnd(46),1,'#f3b49b33');
      rect(x+8,y-1,6+rnd(23),1,'#f7afb533');
    }
    for (let layer=0;layer<3;layer++) {
      for (let x=0;x<480;) {
        const w=11+rnd(28), y=58+layer*17+rnd(35);
        const color=['#544664','#353554','#252e49'][layer];
        rect(x,y,w,153-y,color);
        rect(x+3,y-4,5,5,color);
        if (rnd(4)===0) {
          rect(x+5,y-11,9,8,color);rect(x+7,y-13,5,3,color);
          rect(x+12,y-3,1,3,color);
        }
        for (let i=x+2;i<x+w-3;i+=5) for (let j=y+5;j<141;j+=7) {
          if (!rnd(5)) rect(i,j,2,3,pick(['#e1a167','#65557b','#f3ac72','#81617e']));
        }
        x+=w+2;
      }
    }
    const edge=left-74;
    apartments(edge-78,42-rnd(18),3,'#513648','#946057');
    apartments(right+9,32+rnd(18),4,'#453145','#81555a');
    // Receding alley façades frame the skyline.
    for (let i=0;i<25;i++) {
      const y=50+2*i;
      rect(edge+i,y,1,152-y,'#322c43');
      rect(edge+i,y,1,2,'#75535b');
      rect(left-1-i,7+3*i,1,145-3*i,'#2a253c');
      rect(left-1-i,7+3*i,1,2,'#624955');
    }
    apartments(edge-175,4,5,'#392b44','#795059');
    if (seed%2===0) {
      // Water tank silhouetted against the late-evening sky.
      const x=right+29;
      rect(x,16,18,16,'#282339');
      for(let j=0;j<5;j++) rect(x+8-j*2,11+j,2+4*j,1,ink);
      for(let j=0;j<4;j++) rect(x+2+4*j,16,1,15,'#594255');
      for(let j=0;j<2;j++) {
        rect(x-1,19+j*8,20,1,ink);rect(x+j*15+1,32,2,9,ink);
      }
      line(x+1,31,x+16,40,ink);line(x+16,31,x+1,40,ink);
    }
    for (let j=34;j<93;j+=27) {
      rect(edge-106,j,53,3,ink);
      rect(edge-106,j-7,53,1,ink);
      for (let k=0;k<53;k+=4) rect(edge-106+k,j-7,1,7,ink);
      if (j<88) {
        line(edge-58,j,edge-81,j+25,ink,2);
        line(edge-68,j,edge-91,j+25,ink,2);
        for (let k=0;k<8;k++) rect(edge-67-3*k,j+3*k,11,1,ink);
      }
    }
    // Telegraph wires, a wooden utility pole, and the shop across the lane.
    const pole=edge+12;
    rect(pole,55,3,97,ink);rect(pole-8,61,19,2,ink);
    for (let j=-6;j<=8;j+=7) {
      const x=pole+j;
      rect(x,58,2,3,ink);
      for (let a=0;a<left-x;a++) rect(x+a,59+5*Math.sin(Math.PI*a/(left-x))-(14-j)*a/(left-x),1,1,'#17152c');
    }
    const sx=edge-115;
    rect(sx,94,100,58,ink);
    frame(sx+3,96,95,13,'#866355','#273345');
    sign(scene.sign,sx+51,100,'#eab581');
    for (let i=0;i<6;i++) {
      const x=sx+6+i*15;
      gradient(x,112,13,29,['#713d39','#d4935d','#ffd389']);
      rect(x,122,14,2,rim);
      for (let k=0;k<4;k++) rect(x+1+3*k,135+rnd(5),2,6,'#724644');
      rect(x,112,13,29,'#19193255');
    }
    if (id==='diner') {
      rect(edge-16,81,8,23,'#92ceac');rect(edge-24,89,24,8,'#92ceac');glow(edge-12,93,23,'#81e2a5');
    } else if(id==='theater' || id==='window') {
      awning(sx+3,108,91,id==='theater'?['#67354a','#b75248']:['#a77755','#f6ca84']);
    } else if(id==='lady') {
      // Laundry hung outside the milliner's upstairs windows.
      for (let i=0;i<94;i++) {
        const y=39+14*Math.sin(i/94*Math.PI);
        rect(i,y,1,1,ink);
        if (i<12 || i>76 || i%17>10) continue;
        const h=i<34?13:i<51?9:16;
        const cloth=i<34?'#ac8c87':i<51?'#626281':'#ab6667';
        rect(i,y+1,1,h,i%17===2?'#5f516a':cloth);
      }
    }
  }
  function pavement() {
    gradient(0,152,480,118,['#4e4658','#4a445b','#24283e','#18192d']);
    for (let row=0;row<4;row++) {
      const y=154+row*10;
      rect(0,y,480,1,'#302c45');
      for (let i=(row%2)*16-28;i<480;i+=38) {
        rect(i,y+1,37,9,pick(['#1115311a','#dba48e10','#8169771f']));
        line(i,y+1,i+Math.round((i-240)/90),y+9,'#29243e99');
        rect(i+3,y+1,19+rnd(13),1,'#bb96a229');
      }
    }
    for (let i=0;i<480;i+=24) {
      rect(i,194,23,2,'#786473');rect(i,196,23,4,'#3c334b');rect(i,200,24,1,ink);
    }
    for (let j=202;j<270;j+=5) for (let i=(j%2)*7-14;i<480;i+=14) {
      rect(i,j,13,4,pick(['#62596d5c','#1920396b','#47475c8a','#45415d6a']));
      rect(i+1,j,5+rnd(7),1,'#b1acc31a');
    }
    const pools=[lamp,253,300,353];
    if (id==='theater') pools.push(210,393);
    for (const x of pools) {
      for (let i=0;i<160;i++) {
        const y=153+rnd(92), d=rnd(26)-13+rnd(8)-4;
        rect(x+d,y,2+rnd(13),1,pick(['#e6a9622e','#ffcd5f14','#f1a7763b','#e4ab6621']));
      }
      glow(x,155,42);
    }
    for (let i=0;i<52;i++) {
      const x=rnd(480),y=154+rnd(110);
      rect(x,y,2+rnd(3),1,pick(['#cf7749','#af6855','#654036','#82636c']));
      rect(x+1,y-1,1,1,'#d38e57');
    }
    for (const y of [249,261]) {
      rect(0,y,480,4,ink);rect(0,y+1,480,1,'#6b6579');
      for (let i=0;i<480;i+=31) rect(i,y+1,2,1,'#afa1a3');
    }
    const drain=seed*59;
    rect(drain,196,23,5,ink);
    for(let i=1;i<23;i+=3) rect(drain+i,197,1,3,'#655463');
  }
  function facade(base,stone) {
    const w=right-left;
    bricks(left,0,w,152,base);
    for (let x=left+12;x<right-22;x+=32) {
      arch(x-2,7,18,43,stone); arch(x,9,14,39,ink);
      arch(x+2,13,10,33,rnd(3)===0?'#e79350':'#4c486a');
      rect(x+6,13,2,34,ink);rect(x+1,25,12,2,ink);
      rect(x-3,47,20,2,stone);
    }
    cornice(left-3,52,w+6,stone);
    rect(left,60,w,93,ink);
    rect(left,142,w,10,base);
    rect(left,150,w,3,ink);
    for(const x of [left,right-9]) {
      rect(x,58,9,92,base);rect(x,59,2,85,stone);
      for(let j=60;j<145;j+=11) rect(x,j,9,1,ink);
      rect(x-1,142,11,4,stone);
    }
  }
  function label(text,center,y,w,color,trim=brass) {
    frame(center-w/2-2,y-2,w+4,21,ink,trim,2);
    frame(center-w/2,y,w,17,trim,color);
    sign(text,center,y+4,ink,2);sign(text,center,y+3,gilt,2);
    for (const i of [-1,1]) disc(center+i*(w/2-8),y+8,2,trim);
  }
  function awning(x,y,w,colors) {
    for(let i=0;i<w;i+=7) {
      const color=colors[(i/7)%colors.length];
      for(let j=0;j<9;j++) {
        rect(x+i,y+j,7,1,color);
        rect(x+i,y+j,7,1,j<4?'#17152d47':'#fff4ba16');
      }
      rect(x+i,y+9,7,4,color);rect(x+i+1,y+13,5,2,color);
      rect(x+i,y+8,7,1,'#ffe6a752');
      rect(x+i,y+15,7,2,'#1914254c');
    }
  }
  function pane(x,y,w,h,colors) {
    frame(x-3,y-3,w+6,h+6,brass,rim);
    gradient(x,y,w,h,colors);
    rect(x-4,y+h+3,w+8,2,brass);
  }
  function sheen(x,y,w,h) {
    for (let i=0;i<h;i++) {
      const u=x+w-6-Math.round(i*.75);
      if(u>x) rect(u,y+i,5,1,'#fff9e626');
      if(u>x+6) rect(u-5,y+i,2,1,'#fff9e614');
    }
  }
  function drape(x,y,w,h) {
    for(let i=0;i<h;i++) {
      const s=4+Math.floor((w*.23)*Math.abs(i-h*.7)/h);
      for(const start of [x,x+w-s]) {
        rect(start,y+i,s,1,'#78243a');
        rect(start+1,y+i,2,1,'#c74540');
        rect(start+s-2,y+i,1,1,'#44192c');
        if (Math.abs(i-h*.7)<1) rect(start,y+i,s,1,gilt);
      }
    }
  }
  function entrance(x,w,trim,wood) {
    const start=x-w/2;
    frame(start-3,82,w+6,69,trim,ink,2);
    for(const i of [start,start+w/2]) {
      const k=w/2;
      frame(i,84,k,62,ink,wood);
      frame(i+3,87,k-6,34,trim,ink);
      gradient(i+4,89,k-8,30,['#753840','#ee9044','#ffe095']);
      rect(i+k/2,87,1,34,wood);
      rect(i+4,94,k-8,1,wood);
      frame(i+3,128,k-6,14,trim,'#332131');
      rect(i+4,130,k-9,1,ink);
    }
    rect(x-5,120,2,7,gilt);rect(x+3,120,2,7,gilt);
    for(let i=0;i<3;i++) rect(start-3-i*3,146+i*3,w+6+i*6,2,['#ce996f','#8a6760','#534757'][i]);
  }
  function plant(x,y) {
    rect(x-4,y-8,9,8,'#944d3e');rect(x-5,y-9,11,3,brass);
    rect(x-2,y-6,1,5,'#d38251');
    for(let j=0;j<14;j++){
      const d=Math.ceil((j+1)/3);
      rect(x-d,y-23+j,2*d+1,1,'#182c36');rect(x-d,y-23+j,d,1,'#39574c');
      rect(x-d+rnd(d),y-23+j,1,1,'#778660');
    }
  }
  function wine(x,y,color) {
    rect(x-1,y-10,2,6,color);rect(x-2,y-7,4,7,color);
    rect(x-2,y-5,3,3,'#f8d295');rect(x-1,y-11,2,1,'#73333c');
  }
  function shatteredGlass() {
    // Permanent damage and reflections; the impact flash is a story cue.
    const tips=[];
    for (let i=0;i<13;i++) {
      const a=(i+.25)*Math.PI*2/13;
      const dx=Math.cos(a),dy=Math.sin(a);
      const edge=Math.min(40/Math.abs(dx),22/Math.abs(dy));
      const end=edge*(.78+rnd(22)/100);
      const r=6+rnd(7);
      const x=Math.round(300+r*dx),y=Math.round(112+r*dy);
      tips.push([x,y]);
      const mx=Math.round(300+dx*17+2*dy),my=Math.round(112+dy*17-2*dx);
      const ex=Math.round(300+dx*end),ey=Math.round(112+dy*end);
      line(x,y+1,mx,my+1,'#2b4058');line(x,y,mx,my,'#e6ffff');
      line(mx,my,ex,ey,'#ddfaff');
      line(mx,my,mx+Math.round(5*dx-4*dy),my+Math.round(5*dy+4*dx),'#a8d8ee');
    }
    for (let i=0;i<tips.length;i++) {
      const [x,y]=tips[i], [x2,y2]=tips[(i+1)%tips.length];
      line(x,y,x2,y2,'#b3e8fe');
      for(let n=0;n<=12;n++) line(300,112,x+Math.round((x2-x)*n/12),y+Math.round((y2-y)*n/12),'#162035');
      line(x,y,x2,y2,'#d0fbfc');
    }
    for(let i=0;i<31;i++) {
      const x=262+rnd(73),y=rnd(2)?134:151;
      rect(x,y,2+rnd(3),1,'#bce1fc');rect(x+1,y-1,1,1,'#eaffff');
    }
  }
  function restaurant() {
    facade('#80564a','#ce9e76');
    label('BELLE VUE',300,61,182,'#18353a');
    entrance(300,40,gilt,'#623233');
    for (const x of [201,335]) {
      pane(x,87,64,50,['#7e3741','#fcb058','#ffe59b']);
      drape(x,87,64,50);
      rect(x+13,128,38,9,'#fce6b2');rect(x+10,127,44,2,light);
      for(let j=0;j<7;j++) rect(x+14+j*5,131,2,6,'#dfaf79');
      wine(x+45,127,'#3e4d43');
      disc(x+28,124,6,'#b75b32');rect(x+19,122,14,5,'#9c452a');
      rect(x+17,125,22,2,'#ffdc87');rect(x+22,120,7,1,'#ffb954');
      rect(x+32,91,1,14,rim);
      for(let i=-1;i<2;i++) lampGlass(x+32+i*6,107-Math.abs(i)*3);
      rect(x+24,110,17,1,brass);glow(x+30,107,19);
      sheen(x,87,64,50);
      awning(x-3,80,70,['#24484a','#346364','#f2b667']);
      plant(x+3,153);plant(x+60,153);
    }
    lampGlass(274,105);lampGlass(326,105);
    rect(284,154,32,1,'#ce4850');
  }
  function shop(lady) {
    facade(lady?'#214547':'#6e3942',lady?'#709386':'#ac7060');
    const wood=lady?'#204450':'#432c39';
    label(lady?'GREEN & CO':'FINE HATS',298,61,154,wood);
    entrance(230,30,brass,wood);
    pane(259,89,83,47,lady?['#4b545a','#ed9251','#ffd784']:['#29394e','#629bae','#f9ba68']);
    pane(355,89,20,47,['#29273e','#b76a44','#edb560']);
    for(let i=0;i<2;i++) {
      const y=116+16*i;
      rect(259,y,83,3,wood);rect(259,y,83,1,gilt);
      rect(355,y,20,3,wood);
      for(let n=0;n<4;n++) {
        const x=270+n*20;
        if(lady) {
          const color=pick(['#f7e1ba','#a5d1c1','#fff0d9']);
          if ((n+i)%2) {
            frame(x+2,y-7,6,5,color,'#a96d49');rect(x-4,y-8,8,8,color);
            rect(x-4,y-7,1,6,'#a4714e');rect(x-4,y-2,8,1,brass);
          } else {
            rect(x-4,y-6,9,6,'#304161');rect(x-2,y-8,5,3,'#294052');
            rect(x-3,y-5,2,3,'#619e9a');
            line(x,y-7,x+7,y-15,color,n===0?1:2);
          }
        } else {
          const felt=pick(['#412c40','#172638','#622c42']);
          rect(x-2,y-5,4,5,'#88583e');rect(x-7,y-1,14,1,wood);
          rect(x-4,y-13,9,9,felt);rect(x-5,y-13,11,2,felt);
          rect(x-4,y-7,9,1,brass);rect(x-7,y-5,15,2,felt);
        }
      }
      wine(361,y,'#334848');wine(368,y,'#783645');
    }
    sheen(259,89,83,47);sheen(355,89,20,47);
    if (lady) awning(252,82,126,['#427069','#fdc87f']);
    else {
      for (const x of [269,300,331]) {
        rect(x,89,1,5,ink);rect(x-5,93,11,2,'#35283b');rect(x-3,95,7,1,light);glow(x,95,14);
      }
    }
    lampGlass(251,107);
    if(brokenWindow && !lady) {
      const savedSeed=state;
      shatteredGlass();
      state=savedSeed; // Changing the glass must not reshuffle the paving stones.
    }
    if(lady) {
      const x=386;
      disc(x,137,4,'#b53f34');rect(x-4,137,9,17,'#9c3534');rect(x-6,138,13,2,'#db6448');
      rect(x-2,140,2,12,'#fc8b52');rect(x-7,143,15,4,'#d15038');
      rect(x-6,152,13,2,'#67283d');rect(x+6,142,2,6,'#692a30');
      disc(x,144,3,'#682738');disc(x,144,2,brass);
    }
  }
  function diner() {
    facade('#713e40','#a9705e');
    label('HOT CAKES',294,62,142,'#993a36',gilt);
    sign('5',201,70,gilt,2);sign('5',387,70,gilt,2);
    entrance(300,32,'#cf7860','#813032');
    for (const [x,w] of [[187,88],[325,75]]) {
      pane(x,87,w,50,['#ad5740','#ffd479','#f9a447']);
      for(let i=0;i<w-9;i+=10) wine(x+i+5,110,pick(['#694244','#46534b']));
      rect(x,110,w,3,'#6b3334');
      rect(x,124,w,3,'#71383b');rect(x,123,w,1,'#fff0c6');
      rect(x,127,w,10,'#ca5e39');
      for(let i=6;i<w-4;i+=12) {
        rect(x+i,132,2,5,ink);rect(x+i-3,129,9,3,'#8b3833');
        rect(x+i-3,129,8,1,'#fab763');
      }
      for (let i=13;i<w;i+=25) {
        frame(x+i+3,117,4,4,light,'#eb8645');rect(x+i-3,117,7,6,'#fff0c4');
        steam.push([x+i,116]);
      }
      for(let j=x+21;j<x+w-6;j+=22) rect(j,87,2,50,'#4e2e39');
      sheen(x,87,w,50);
    }
    awning(181,80,224,['#ab3d35','#f1bc80']);
    for(let i=0;i<2;i++) for(let x=180;x<410;x+=5){
      if(x<280||x>318)rect(x,142+i*4,5,4,(x+i)%2?'#f6d79d':'#983334');
    }
    lampGlass(282,103);lampGlass(318,103);
  }
  function theater() {
    facade('#6c3549','#d39765');
    for(const x of [233,300,367]) {
      arch(x-30,65,60,82,brass);arch(x-27,68,54,77,ink);
      entrance(x,40,gilt,'#833641');drape(x-23,84,46,59);
    }
    for(const x of [177,397]){
      frame(x,93,19,43,brass,'#f4cd8c',2);disc(x+9,104,5,'#ae5145');
      rect(x+5,112,9,14,'#653750');
      rect(x+4,130,11,2,'#653750');
    }
    for (let i=0;i<3;i++) {
      rect(204-i*6,144+i*3,192+i*12,3,'#664458');rect(204-i*6,144+i*3,192+i*12,1,'#dba580');
      rect(279-i*2,144+i*3,42+i*4,3,'#ac3140');
    }
    for(const x of [201,266,333,390]) lampGlass(x,104,2);
    // The marquee's independent bulbs chase in groups of three.
    frame(165,50,268,33,ink,'#833544',2);
    frame(172,57,254,19,gilt,'#531e34',2);
    sign('LYRIC THEATRE',299,59,light,3);
    for(let x=170;x<431;x+=5) for(const y of [54,79]) {
      rect(x,y,2,2,gilt);bulbs.push([x,y]);glow(x,y,7);
    }
    for(const x of [188,209,391,412]) {
      rect(x-5,66,11,1,gilt);rect(x,61,1,11,gilt);disc(x,66,2,light);
    }
    arch(261,13,78,40,brass);arch(264,16,72,36,'#6a2639');
    arch(274,23,52,29,'#ae4642');
    for(let i=-4;i<=4;i++) line(300,49,300+i*6,29+Math.abs(i)*3,gilt,2);
    disc(300,46,9,'#ffc870');rect(257,50,83,2,ink);
  }
  function tobacconist() {
    facade('#503645','#9e6c53');
    label('CIGARS',297,63,131,'#532537');
    entrance(300,36,brass,'#4c2a34');
    for(const x of [224,332]) {
      const w=x===224?48:40;
      pane(x,89,w,46,['#50302e','#cc7036','#f7bb65']);
      for(let y=104;y<135;y+=14) {
        rect(x,y,w,3,'#442335');
        for(let i=x+2;i<x+w-9;i+=12) {
          frame(i,y-8,10,8,'#894632','#e3a051');rect(i+1,y-5,8,2,'#9e4436');
          rect(i+4,y-6,2,4,gilt);
        }
      }
      sheen(x,89,w,46);rect(x+w/2,89,2,46,'#502e2f');
    }
    lampGlass(278,104);lampGlass(323,104);
    frame(320,113,10,31,brass,'#99603d');
    if (!umbrellaTaken) {
      // Closed silk umbrella leans against the right jamb.
      line(322,150,327,122,ink,2);line(327,122,330,121,ink,2);line(330,121,331,125,ink,2);
      for(let j=0;j<20;j++) {
        const n=Math.floor((20-j)*.2);
        rect(326-j*.2-n,128+j,n*2+2,1,'#101328');
      }
      line(325,129,323,144,'#504565');rect(321,148,3,2,brass);
      rect(321,131,10,1,'#65506d');
    }
    rect(179,132,18,21,'#493542');rect(177,132,22,2,brass);rect(177,147,22,2,rim);
    for(let i=0;i<4;i++) rect(181+4*i,135,1,11,'#724d45');
  }

  function lottery(){
    facade('#513044','#975147');
    label('GOLD STAR LOTTERY',308,62,190,'#7b2434',gilt);
    for(let i=0;i<19;i++)bulbs.push([218+i*10,60,1]);
    for(const x of [218,300,371]){
      const w=x===218?67:x===300?54:27;
      pane(x,91,w,45,['#231f38','#b24d39','#faba55']);
      if(x===218){
        frame(222,98,59,33,gilt,'#194043',2);
        sign('PRIZE',251,102,gilt);sign('50000',251,113,light,2);
      }else if(x===300){
        drape(x,92,w,34);
        rect(297,132,60,5,'#814138');rect(296,132,62,2,gilt);
      }else{
        sign('5',385,101,light,3);sign('CENTS',385,122,ink);
      }
      sheen(x,91,w,45);
    }
    awning(210,82,196,['#a33139','#ffdb91']);
    for(const x of [292,362])lampGlass(x,107);
    for(const x of [226,390]){
      disc(x,70,6,'#512333');
      for(let i=0;i<5;i++){
        const a=i*1.257;
        line(x,70,x+Math.sin(a)*5,70-Math.cos(a)*5,gilt,2);
      }
    }
  }
  function elm(){
    facade('#61383c','#a16352');
    for(const [x,wood] of [[126,'#a02e3c'],[248,'#266452'],[370,'#285bae']]){
      bricks(x-59,58,118,92,x===248?'#64404c':'#82494a');
      cornice(x-59,59,118,brass);
      entrance(x,42,brass,wood);
      for(const d of [-1,1]){
        const u=x+d*46;
        pane(u-8,88,16,41,['#673648','#b85442','#ffce74']);
        rect(u-1,88,2,41,ink);rect(u-8,102,16,2,ink);
        if(x!==248||d===-1)lampGlass(x+d*31,99);
      }
      frame(x-20,68,40,11,brass,wood);
      sign(x===126?'11':x===248?'12':'15',x,71,light);
    }
  }
  skyline();
  ({ restaurant, window: () => shop(false), diner, lady: () => shop(true), theater, umbrella: tobacconist,lottery,elm })[id]();
  pavement();
  // Cast iron gas lamp.
  rect(lamp-2,86,4,68,ink);rect(lamp-1,86,1,63,'#805e4b');
  rect(lamp-6,151,12,3,ink);rect(lamp-4,142,8,10,ink);rect(lamp-5,141,10,2,'#735144');
  lampGlass(lamp,81,2);
  // A different handbill tied to each gas lamp.
  rect(lamp-7,110,15,21,'#382738');rect(lamp-6,110,13,19,'#e1bd83');
  rect(lamp-5,111,11,3,'#963e33');rect(lamp-4,116,9,7,seed%2?'#37445c':'#935041');
  for(let i=0;i<4;i++)rect(lamp-3+i*2,118+(seed+i)%3,1,2,'#e1bd83');
  rect(lamp-4,124,9,1,ink);rect(lamp-3,126,7,1,ink);
  return {canvas,flames,bulbs,steam};
}

export function drawStreet(ctx,id,t=0,{brokenWindow=false, umbrellaTaken=false}={}) {
  const altered=(id==='window' && brokenWindow) || (id==='umbrella' && umbrellaTaken);
  const key=altered ? id+'-after' : id;
  if (!cache.has(key)) cache.set(key,makeStreet(id,brokenWindow,umbrellaTaken));
  const {canvas,flames,bulbs,steam}=cache.get(key);
  ctx.save();
  ctx.drawImage(canvas,0,0);
  const x=scenes[id].lamp;
  const light=ctx.createRadialGradient(x,81,3,x,81,32+3*Math.sin(t*2+x));
  light.addColorStop(0,'#ffc05a66');light.addColorStop(1,'#ffc05a00');
  ctx.fillStyle=light;ctx.fillRect(x-36,45,72,72);
  flames.forEach(([x,y,s],i) => {
    ctx.fillStyle=Math.sin(5*t+3*i)+Math.sin(9*t-i)>.7?'#fffce3':'#ffdd88';
    ctx.fillRect(x-s,y-s,2*s,3*s);
  });
  bulbs.forEach(([x,y],i) => {
    ctx.fillStyle=(Math.floor(t*5)+i)%3===0?'#fffcd3':'#de8251';
    ctx.fillRect(x,y,2,2);
  });
  steam.forEach(([x,y],i) => {
    for(let j=0;j<4;j++) {
      const a=(t*6+j*2+i*4)%10;
      ctx.fillStyle=a<5?'#fff8d895':'#ffe3cc66';
      ctx.fillRect(x+Math.round(2*Math.sin(.7*a+i)),y-1-Math.round(a),2,1);
    }
  });
  ctx.restore();
}
