// Close-up of the bench in Madison Square. Coordinates are 480 × 270
// logical pixels, shared with the three pieces of newspaper in the game.
const W = 480, H = 270;
const ink = '#141629', iron = '#242438', bronze = '#986342', gold = '#f6b361';
const face = '#efab72', cheek = '#d57a52', sun = '#ffd38d', rust = '#9c4e40';
const wool = '#35425a', shadow = '#21233c', seam = '#596883';
const red = '#ab3239', redLight = '#e35d39', redDark = '#662039';
const taupe = '#716672', grey = '#95837e', fold = '#494255';

// Polygon edges are scan-converted to whole pixels even for the sloping
// surfaces of the hat, cuffs and paving. Only the distant haze is soft.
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
  oval('#241726b0',231,151,181,7);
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

function trousers({poly,path,box}) {
  // Far leg tucked behind the raised knee. One sock has slipped down.
  poly('#37354b',[205,116,256,110,305,123,347,132,364,129,373,149,318,152,253,149,210,153],ink);
  poly('#605564',[218,125,261,115,305,127,351,134,357,148,321,145,300,146,268,141,225,149]);
  poly('#8e7466',[257,124,291,131,309,126,305,135,291,136,272,132]);
  path(ink,[310,143,328,142,342,144,350,142]);
  poly('#1d1c2c',[357,132,370,127,390,125,404,131,409,141,408,149,387,152,364,151,360,148],ink);
  poly('#4e3338',[365,135,390,131,406,136,406,144,367,147]);
  path('#814737',[370,138,394,135,403,137],2);
  path(bronze,[364,148,399,148,406,146]);
  // Buttoned boot, thin sole and worn open toe.
  poly('#2c283d',[350,113,369,113,382,120,383,137,356,139],ink);
  path('#a27a61',[359,119,362,128,362,136],2);
  path('#b48562',[363,121,366,132]);
  poly('#3c2932',[365,113,375,111,389,104,394,98,406,98,413,103,416,111,
    413,120,405,129,394,134,387,141,374,142,368,137],ink);
  poly('#704036',[367,115,376,114,393,104,401,106,401,116,392,124,375,133,370,131]);
  poly('#995336',[374,113,390,105,389,116,385,120,374,122]);
  path('#241927',[371,126,378,126,386,122,394,121,398,115],2);
  for(const [u,v] of [[375,113],[379,111],[383,109]]) {
    path(ink,[u,v,u+1,v+6],2);box('#e1a163',u,v,1,4);
  }
  path('#d7854f',[368,115,374,113,390,105]);
  poly('#8d5941',[393,106,396,99,405,98,411,102,412,109,405,114],ink);
  poly('#e38753',[395,105,396,100,403,100,407,102,408,106,403,111]);
  box('#ffba6d',398,101,5,2);path('#522535',[391,105,397,106,405,112,410,112],2);
  poly('#291e2b',[377,139,384,135,393,130,406,122,414,108,417,111,415,121,
    404,132,391,136,388,141,377,143],ink);
  path('#b07953',[377,140,387,137,389,134,406,126,413,116]);
  // Near leg. The lit plane runs from the hip to the knee, then slopes
  // toward the ankle; the underside falls into the shade of the seat.
  poly(fold,[202,108,225,103,251,97,263,92,280,91,291,94,302,100,
    336,109,357,112,367,117,367,126,370,131,366,139,359,139,
    343,142,313,134,291,129,280,125,266,132,235,146,221,152,202,149],ink);
  poly(taupe,[210,111,241,103,264,94,279,92,288,94,302,102,330,110,357,114,
    365,121,360,134,349,136,318,131,286,123,271,122,233,140,219,144,209,139]);
  poly(grey,[214,111,256,99,268,94,283,94,301,103,319,108,353,114,351,119,
    324,116,309,112,292,111,274,106,249,112,223,121]);
  path('#f3aa68',[224,105,251,98,264,93,280,92,289,95,304,102,339,111]);
  poly('#494559',[257,106,274,105,285,101,282,106,296,113,275,110]);
  path('#dbc19b',[260,102,271,99,285,98]);
  poly('#3f3b50',[249,125,269,114,277,113,270,117,285,119,300,125,274,121]);
  path('#bb9378',[274,114,283,111,297,114]);
  poly('#534d5d',[300,117,320,123,330,123,319,121,337,124,345,120,339,128,325,129]);
  path('#373549',[221,144,243,136,274,122,312,131,349,139]);
  poly(grey,[344,111,354,111,364,116,360,127,362,135,351,140,347,136,349,124],fold);
  path('#cf9264',[344,112,356,113,362,117],2);
  path(fold,[345,114,350,122,348,127,351,139],2);
  for(let i=0;i<7;++i) box(i%2?grey:fold,361+i,119+i*3,2,2);
  // A small, mismatched repair on the trousers.
  poly('#5e505b',[244,109,256,105,261,115,249,120],fold);
  for(let i=0;i<4;i++) {
    box('#cf9e74',246+i*3,109-i,1,2);box('#bb8e71',250+i*3,118-i,1,2);
  }
}

function support({poly,path,box,oval},project) {
  // The palm and elbow stay on the slat. Only the shoulder pivots with
  // the coat. The far sleeve runs behind the lapel but over the loose scarf.
  const [x,y]=project(119,120);
  oval('#23152999',93,153,36,2);
  poly(shadow,[x-10,y,x+9,y-3,126,140,120,151,111,153,99,144],ink);
  poly(wool,[x-8,y+1,x+3,y+2,112,136,102,141],ink);
  path(seam,[x-7,y+4,105,134],2);
  // Fingers lie flat, clear of the iron armrest.
  poly(rust,[83,141,71,139,66,140,63,143,58,146,56,149,56,152,60,152,
    61,153,70,153,74,150,80,149],ink);
  poly(face,[80,142,71,140,66,141,63,144,59,146,57,150,62,151,71,150,76,147,80,147]);
  path(sun,[59,146,66,142,71,141,76,142]);
  path(cheek,[61,151,64,147,67,146]);path(cheek,[65,152,68,148,70,148]);
  poly(cheek,[79,146,72,145,67,149,68,152,73,151,75,149,80,148],rust);
  path(sun,[68,150,72,147,75,147]);
  poly('#f3d5a1',[77,139,85,137,89,150,80,151],ink);
  poly(shadow,[81,137,100,132,112,131,120,138,121,148,115,153,85,153],ink);
  poly(wool,[83,138,100,134,112,133,119,139,117,146,87,149]);
  poly(seam,[84,138,102,134,111,134,102,137,88,141]);
  path(ink,[88,136,92,151]);path(seam,[89,137,92,147]);
  path(shadow,[106,136,113,144,110,145,115,149]);
  for(const u of [95,100])box(gold,u,145,2,2);
}

function coat({poly,path,oval,box}) {
  poly(shadow,[104,115,110,104,120,97,130,94,147,95,171,99,193,101,210,100,227,105,
    222,117,229,127,222,148,207,152,180,151,157,153,118,149,108,135],ink);
  poly(wool,[110,115,122,100,141,95,168,100,193,102,214,105,220,109,216,118,208,125,
    219,128,211,142,176,144,171,146,134,131]);
  poly(seam,[120,101,127,96,152,97,168,100,191,103,209,102,216,104,191,110,169,106,152,105,147,108]);
  path('#ffb06c',[110,107,122,97,129,95,147,96,171,100,193,102,209,101,223,104]);
  poly(shadow,[171,110,209,113,216,110,211,116,207,125,210,139,203,137,198,128,194,124]);
  path('#798599',[216,107,210,121,212,128,210,143]);path(ink,[220,107,214,117,219,131,214,145]);
  path('#8a8785',[198,130,194,142,184,145]);
  poly('#473d4c',[179,145,198,141,205,141,208,147,193,148],ink);
  for(let j=0;j<4;j++)box('#987863',190+j*4,144-j,2);
  // Shirt, tie, lapels and brass buttons.
  poly('#e1b685',[113,108,128,101,163,107,179,117,157,125,123,132,113,124],ink);
  poly('#fff0bc',[114,110,129,104,158,110,174,117,144,120,124,127]);
  poly(ink,[119,114,128,110,132,114,171,115,179,119,164,124,135,118,129,121,122,121]);
  path('#4c4557',[123,115,128,114,129,117]);path('#514452',[136,115,155,116]);
  poly('#f8e5be',[118,109,124,102,137,109,126,111,124,115],rust);
  poly('#cfab82',[116,121,124,118,133,122,124,129],rust);
  poly('#45566e',[112,99,127,94,141,95,134,99,151,98,177,113,132,104,114,107],ink);
  path('#9d9998',[118,98,131,95,139,95,133,99,150,99,175,112]);
  poly('#54627d',[120,133,141,122,169,121,141,134,133,133,127,137],ink);
  for (const x of [177,192]) {
    oval(ink,x,116,3);oval('#896344',x,115,2);box(gold,x-1,114,2);
  }
}

function clutch({poly,box,path,oval}) {
  // Fingers folded around the lapel to keep out the draught.
  poly(rust,[161,121,162,116,168,109,174,107,182,110,184,115,183,119,175,125,168,128],ink);
  poly(face,[162,121,164,116,169,110,174,108,180,110,183,115,181,118,174,122,168,125]);
  path(sun,[164,116,170,109,174,108,180,110]);
  for (let j=0;j<3;j++)path('#a9553f',[175+j*3,110+j,173+j*3,114+j,175+j*3,116+j]);
  poly(cheek,[165,121,167,115,171,112,175,113,172,116,173,119,168,122]);
  path(sun,[165,118,169,113,173,113]);
  // Foreshortened sleeve, tucked wrist, rubbed elbow.
  poly('#e2b990',[159,123,164,118,172,126,164,134],ink);
  poly(shadow,[110,130,120,123,132,123,145,131,151,130,161,120,174,128,
    173,134,166,146,159,152,144,153,125,151,111,146],ink);
  poly(wool,[112,130,123,126,133,126,151,135,158,130,164,124,171,128,164,140,
    155,148,132,147,117,143]);
  poly(seam,[112,130,126,125,139,130,150,136,145,137,129,132,116,135]);
  poly(seam,[152,135,162,122,170,127,165,132,160,132,150,141]);
  path(shadow,[137,141,146,139,156,128],2);path(shadow,[155,144,161,137,166,136]);
  path(ink,[156,126,166,133,172,133]);path('#8590a0',[157,125,163,128,168,132]);
  path('#737691',[132,144,147,145,157,141]);
  for (let i=0;i<2;i++) {
    oval(ink,167-i*3,136+i*4,2);box(gold,166-i*3,135+i*4,2,2);
  }
  for(let i=0;i<5;i++)box('#8f786c',128+i*4,148+(i%2),2);
}

function scarfEnd({poly,path},lift) {
  // The tip trails behind the knot as the collar lifts.
  const x = Math.round(27*lift), y = Math.round(19*lift);
  poly(redDark,[58+x,144,100,133-y,116,138-y,103+x*.2,147-y*.5,90+x*.45,154,67+x,157,51+x,154],ink);
  poly(red,[56+x,146,90+x*.15,137-y,111,139-y,85+x*.45,150,63+x,154,51+x,152]);
  path(redLight,[57+x,145,85+x*.35,139-y*.7,95,140-y,84+x*.5,143-y*.4,62+x,147],2);
  for(let j=0;j<6;++j)path(j%2?redLight:redDark,[58+x-j,143+j*2,54+x-j,145+j*2,48+x-j,144+j*2]);
}

function scarf({poly,path,box}) {
  poly(redDark,[96,99,104,93,112,92,118,96,121,107,122,125,119,129,122,135,111,142,
    93,145,75,142,71,133,82,124],ink);
  poly(red,[92,102,109,94,115,96,119,104,119,115,113,129,118,132,
    107,137,88,142,78,140,80,131]);
  poly(redLight,[108,94,114,96,118,102,116,118,113,125,114,105,108,102]);
  path('#ffad64',[105,94,113,94,117,98,120,107]);
  poly(redDark,[107,105,112,115,111,127,106,130,101,138,92,137,98,130]);
  path(redLight,[88,139,101,136,113,129],2);
  for(let i=0;i<3;i++)box('#ff8352',115+i,101+i*5,2);
}

function head(p,lift,awake) {
  // Portrait axes are tipped onto his sleeve, chin toward the collar.
  // Transform the vertices rather than rotating a raster at runtime.
  drawHead(p,79+11*lift,113-23*lift,1.134-.465*lift,awake);
}

export function drawHead(p,x,y,angle,awake,smile=null) {
  const s=Math.sin(angle), c=Math.cos(angle);
  const project=(a,b)=>[Math.round(x+c*a+s*b),Math.round(y-s*a+c*b)];
  const shape=pts=>{
    const out=[];
    for(let j=0;j<pts.length;j+=2)out.push(...project(pts[j],pts[j+1]));
    return out;
  };
  const fill=(color,pts,outline)=>p.poly(color,shape(pts),outline);
  const edge=(color,pts,width=1)=>p.path(color,shape(pts),width);
  const hair='#48292f', fringe='#794036';
  // Tousled hair and the ear closest to the bench.
  fill(hair,[-26,-11,-19,-22,14,-23,23,-15,23,2,14,15,-6,21,
    -16,17,-20,20,-22,14,-26,15,-24,6,-28,4,-25,-2],ink);
  edge(fringe,[-24,2,-23,7,-20,9]);
  fill(cheek,[-18,-10,-8,-20,15,-17,21,-11,21,-4,23,1,22,11,19,18,
    15,24,5,25,-6,21,-13,15,-17,9,-21,10,-23,7,-22,1,-16,0],ink);
  fill(face,[-13,-7,-8,-13,16,-13,20,-7,21,0,22,5,20,13,16,20,
    12,23,5,22,-2,19,-11,12,-13,5]);
  fill(sun,[10,-11,17,-13,20,-9,20,-2,19,1,17,-5,12,-4]);
  fill(sun,[-10,-12,6,-9,9,-5,-2,-6]);
  fill('#b3624b',[-13,7,-8,14,-2,15,7,23,15,22,15,24,6,24,-6,20,-12,14]);
  edge(cheek,[19,17,16,21,12,22]);
  fill('#e08754',[-11,3,-4,3,0,6,-1,10,-9,9]);
  edge('#ffba80',[-11,7,-6,6,-3,7]);edge(cheek,[17,3,20,4,19,7]);
  edge('#f7a568',[-21,5,-21,2,-17,2,-16,5,-18,7]);
  edge(rust,[-21,5,-19,3,-18,4,-19,6]);
  // Sideburn, fringe, lines of the brow and gently closed eyelids.
  fill(hair,[-22,-13,4,-19,-6,-11,-10,-10,-15,-4,-14,5,-17,4,-19,0,-21,-2]);
  fill(fringe,[-18,-13,-7,-16,-11,-11,-18,-7]);
  if (awake) {
    edge(hair,[-12,-6,-10,-9,-5,-10,-1,-9],2);
    edge(hair,[10,-9,14,-10,18,-8,19,-6],2);
    fill('#fff2cb',[-11,-1,-9,-4,-4,-4,-1,-2,0,1,-2,4,-7,4,-10,2],hair);
    fill('#fff2cb',[10,-1,12,-4,16,-4,19,-1,19,2,16,4,12,4,10,2],hair);
    for (const u of [-4,16]) {
      p.oval(ink,...project(u,0),3);
      p.box('#ffffff',...project(u,-2),2,1);
      edge(cheek,[u-4,6,u-1,7,u+2,6]);
    }
  } else {
    edge(hair,[-12,-3,-7,-6,-3,-6,0,-8],2);
    edge(hair,[11,-7,16,-6,19,-3],2);
    edge('#b8684f',[-10,-1,-6,-2,-3,-3]);edge('#b8684f',[11,-3,16,-1]);
    edge(ink,[-11,0,-7,2,-3,2,0,0]);
    edge(ink,[11,0,14,2,17,1,19,0]);
    edge('#6a3835',[-8,2,-4,3]);edge('#6a3835',[14,3,17,2]);
  }
  // Nose, chapped mouth, a little stubble.
  fill(cheek,[6,-3,9,0,12,6,8,9,4,8,4,6]);
  edge(sun,[8,-2,9,3,11,5],2);
  edge(rust,[4,7,7,8,11,7]);
  if (smile!==null) {
    const lift=Math.round(3*smile);
    if(lift>1)fill('#ffefc8',[0,13,7,14,14,12,10,15,6,15]);
    edge(hair,[-1,14-lift,4,14,9,15,14,14-lift]);
    edge('#ffce87',[5,16,9,17,12,16]);
  } else if (awake) {
    fill('#692738',[3,14,5,12,10,12,13,14,12,17,10,17,8,16,4,17],hair);
    edge('#fff1cb',[5,13,10,13]);
    edge('#f8c179',[6,18,10,18]);
  } else {
    edge('#893438',[2,14,7,12,11,12,14,14],2);
    edge(hair,[4,14,8,13,12,14]);
    edge('#f7c27c',[6,16,9,16,12,15]);
  }
  for (const [u,v] of [[-7,13],[-5,16],[-3,15],[-2,18],[1,17],[4,20],[7,21],[11,20],[16,18]])
    p.box(rust,...project(u,v));
  // Battered brown bowler, satin band and a shallow dent on its crown.
  const felt='#834335', leather='#502a30';
  fill(felt,[-24,-16,-23,-27,-21,-36,-18,-41,-11,-44,1,-45,13,-43,20,-39,
    23,-31,24,-17,10,-13],ink);
  fill(leather,[-24,-18,-22,-31,-19,-38,-17,-39,-18,-28,-11,-24,10,-23,24,-28,24,-18]);
  fill('#a85b38',[-16,-39,-10,-42,4,-44,14,-41,20,-37,22,-31,14,-28,-9,-31]);
  fill('#d47b42',[-15,-39,-8,-42,3,-42,17,-39,20,-36,13,-34,3,-38,-5,-39]);
  edge('#ffb056',[-6,-44,3,-44,15,-41,19,-38,22,-33]);
  edge('#683135',[-13,-36,-6,-35,0,-35,4,-33]);
  fill(iron,[-23,-26,-11,-24,11,-24,23,-27,24,-19,4,-16,-23,-18],ink);
  edge('#7e6461',[-4,-22,9,-22,21,-25]);edge(ink,[-14,-24,-14,-19],2);
  fill(felt,[-34,-21,-29,-18,-12,-17,12,-17,30,-22,32,-21,28,-16,14,-13,
    -7,-12,-28,-15,-34,-18],ink);
  edge('#db8740',[-30,-18,-12,-16,10,-16,28,-20]);edge(gold,[13,-17,29,-21]);
}

let layers;
function layer(paint) {
  const canvas=document.createElement('canvas');
  canvas.width=W; canvas.height=H;
  paint(brushes(canvas.getContext('2d')));
  return canvas;
}
function prepare() {
  return {
    background:layer(p=>{park(p);bench(p);trousers(p);}),
    railing:layer(arms),
    support:layer(()=>{}), chest:layer(()=>{}), face:layer(()=>{}),
  };
}

// Cache the current pose, not a full set of 480 × 270 animation frames.
function pose(rise) {
  const step=Math.round(rise*18);
  if (step===layers.step) return;
  layers.step=step;
  const smooth = k=>k*k*(3-2*k);
  // Wide eyes first, then head, then shoulders pivot around the hip.
  const lift=smooth(Math.max(0,(step-3)/15));
  const neck=smooth(Math.min(1,step/15));
  const a=layers.chest.getContext('2d'), b=layers.face.getContext('2d');
  a.clearRect(0,0,W,H);b.clearRect(0,0,W,H);
  const p=brushes(a), cosine=Math.cos(lift*.18), sine=Math.sin(lift*.18);
  const rear=layers.support.getContext('2d');
  rear.clearRect(0,0,W,H);
  const project=(x,y)=>[Math.round(215+(x-215)*cosine-(y-131)*sine),
    Math.round(131+(x-215)*sine+(y-131)*cosine)];
  scarfEnd(brushes(rear),lift);
  support(brushes(rear),project);
  const points=pts=>{
    const out=[];
    for(let i=0;i<pts.length;i+=2) out.push(...project(pts[i],pts[i+1]));
    return out;
  };
  const body={
    poly:(color,pts,outline)=>p.poly(color,points(pts),outline),
    path:(color,pts,width)=>p.path(color,points(pts),width),
    box:(color,x,y,w,h)=>p.box(color,...project(x,y),w,h),
    oval:(color,x,y,w,h)=>p.oval(color,...project(x,y),w,h),
  };
  coat(body);clutch(body);scarf(body);
  head(brushes(b),neck,step>0);
}

/** Timestamp in seconds. Warmth and gust are normalized by the host. */
export function drawBench(ctx,t,{warmth=0,gust=0,rise=0}={}) {
  if (!layers) layers=prepare();
  pose(rise);
  const {box,oval,glow,path} = brushes(ctx);
  const force = Math.sin(Math.PI*gust);
  const shiver = (1-warmth)*Math.pow(Math.max(0,Math.sin(t*2)),6) + force;
  const shake = Math.round(Math.sin(t*41)*shiver);
  const cycle = (t/3.5)%1;
  const inhale = Math.round((Math.cos(cycle*2*Math.PI)-1)*.85);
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
  ctx.drawImage(layers.support,0,0);
  ctx.drawImage(layers.chest,shake,inhale);
  ctx.drawImage(layers.face,shake,Math.round(inhale*.42));
  ctx.drawImage(layers.railing,0,0);
  if (warmth>0) {
    ctx.globalAlpha=warmth;
    glow('#ffbc632d',116,106,90);
  }
  // Breath rises from his parted lips. A stronger draught pulls it away.
  for(let i=0;i<5;i++) {
    const q=(cycle-.52-i*.023)*2.7;
    if(q<=0 || q>=1) continue;
    ctx.globalAlpha=Math.sin(Math.PI*q)*(.23-.10*warmth);
    const x=95+shake+10*rise+q*(8+force*30+rise*14)+Math.sin(i*3)*q*5;
    const y=112-17*rise-q*38;
    oval('#e2f4ff',x,y,Math.round(1+q*8),Math.round(1+q*4));
  }
  if (force>.02) {
    ctx.globalAlpha=.42*force;
    for(let i=0;i<16;i++)
      box('#fff5d7',(i*79+gust*750)%570-87,44+(i*37)%145,14+(i*17)%50);
  }
  ctx.restore();
}
