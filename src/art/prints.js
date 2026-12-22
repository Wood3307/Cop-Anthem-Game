// Postcards for the album. Compose at a fixed pixel grid, including all
// lettering, so the prints look the same offline and on high-DPI displays.
import { brushes } from '../minigames/park/bench.js';
import { drawActor } from './actors.js';

const ink='#17172c', shadow='#302338', cream='#fff3bf', amber='#ffc46d';
const type={
  A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',
  I:'72227',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',R:'65655',
  S:'34216',T:'72222',U:'55557',W:'55775',Y:'55222',0:'75557',1:'26227',3:'71717',
  5:'74717',6:'64757',7:'71222',':':'02020','$':'34716','-':'00700'
};

function tools(c){
  const p=brushes(c),{box,rand,oval,path}=p;
  p.text=(word,x,y,s,color)=>{
    let left=x-(word.length*4-1)*s/2;
    for(const ch of word){
      const glyph=type[ch];
      if(glyph)for(let j=0;j<5;j++)for(let k=0;k<3;k++)
        if(Number(glyph[j])&(4>>k))box(color,left+s*k,y+j*s,s,s);
      left+=4*s;
    }
  };
  p.plank=(y,h)=>{
    box('#743c36',0,y,320,h);
    for(let i=y;i<y+h;i+=14){
      box('#381f30',0,i,320);box('#b86942',0,i+1,320);
      box(i%3?'#8b4736':'#985139',0,i+2,320,10);
      for(let j=0;j<45;j++)box(j%3?'#e383492b':'#381e2938',rand(320),i+2+rand(10),rand(32)+1);
    }
  };
  p.snow=(n=112)=>{
    for(let i=0;i<n;i++){
      const x=rand(320),y=rand(180);
      box(i%2?'#fff5d89f':'#f2f5ffdc',x,y,i%7?1:2,i%8?1:2);
      if(!(i%18)){box(cream,x-1,y,3);box(cream,x,y-1,1,3);}
    }
  };
  p.actor=(role,x,y,s,dir,step=0,pose=null)=>{
    c.save();c.translate(x,y);c.scale(s,s);
    drawActor(c,role,0,0,dir,step,1,false,pose);
    c.restore();
  };
  p.star=(x,y,r,color)=>{
    const pts=[];
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5,d=k%2?r*.45:r;
      pts.push(Math.round(x+d*Math.sin(a)),Math.round(y-d*Math.cos(a)));
    }
    p.poly(color,pts);
  };
  p.spark=(x,y,s=3)=>{
    box('#ffe598',x-s,y,2*s+1);box(cream,x,y-s,1,2*s+1);box('#fffcef',x-1,y-1,3,3);
  };
  p.lamp=(x,y,h)=>{
    oval('#20192c90',x,y,12,2);
    box(ink,x-2,y-h,5,h);box('#976151',x-1,y-h,1,h-1);
    for(const [w,k] of [[6,4],[4,11],[3,16]])box(ink,x-w,y-k,w*2+1,k);
    const top=y-h;
    box(ink,x-7,top-16,15,17);box('#ea8b3d',x-5,top-16,11,14);
    box(cream,x-3,top-15,7,12);path('#633b3d',[x,top-16,x,top-2]);
    p.poly(ink,[x-10,top-16,x-10,top-18,x,top-26,x+10,top-18,x+10,top-16]);
    oval(ink,x,top-26,2);box('#a9745f',x-8,top-18,16);
    p.glow('#ffad42ba',x,top-9,32);p.glow('#ffdc7288',x,top-8,14);
  };
  return p;
}

function skyline(p,y,day=false){
  const {box,rand}=p;
  for(const color of day?['#af7482','#845373','#523961']:['#605177','#3b375f','#202040']){
    for(let x=-4;x<320;){
      const w=8+rand(21),h=10+rand(42);
      box(color,x,y-h,w,h);box(color,x+3,y-h-3,w-8,5);
      if(rand(3)===0)box(color,x+4,y-h-11,2,12);
      for(let a=x+2;a<x+w-3;a+=5)for(let b=y-h+4;b<y-2;b+=6){
        const light=rand(8);
        box(light<2?'#ffc16b':light===2?'#df8762':'#171a3b44',a,b,2,3);
      }
      x+=w+rand(4);
    }
  }
}

function branch(p,x,y,angle,len,width){
  const {rand,path}=p;
  const x1=Math.round(x+len*Math.cos(angle)),y1=Math.round(y+len*Math.sin(angle));
  path('#291f39',[x,y,x1,y1],width);
  if(width>2)path('#6b4558',[x,y,x1,y1]);
  if(len<11)return;
  branch(p,x1,y1,angle-.28-rand(30)*.01,len*.68,Math.max(1,width-2));
  branch(p,x1,y1,angle+.18+rand(38)*.01,len*.74,Math.max(1,width-2));
}

function river(p){
  const {box,oval,wash,glow,rand}=p;
  wash(0,120,['#111638','#343070','#b26485','#fdb578']);
  for(let i=0;i<95;i++)box('#ffe6b788',rand(320),rand(76));
  oval('#fff1c5',202,35,15);glow('#ffde9655',202,35,42);
  skyline(p,109);
  wash(109,71,['#413764','#29294c','#15162c']);
  for(let i=0;i<340;i++){
    const x=rand(320),y=110+rand(56);
    box(i%5===0?'#ff9e5766':'#aea2db38',x,y,rand(11)+1);
    if(i%7===0)box('#ffe49c74',200+rand(19)-12,y,rand(10)+1);
  }
}

function prison(p) {
  const {box,oval,path,poly,glow}=p;
  river(p);
  // Ferry leaving the island, viewed from inside the cell.
  poly(ink,[146,126,222,126,214,134,156,134]);
  box('#ae6d51',158,115,50,11);box(ink,155,113,56,3);
  for(let x=162;x<205;x+=6)box(cream,x,118,3,4);
  for(const x of [170,184]){box(ink,x,103,7,11);box('#ba6140',x,105,7,2);}
  box(amber,151,127,66);
  for(let i=0;i<9;i++)oval('#bea2ca48',170-i*6,101-i*2,3+i,2+i);
  p.snow();
  for(const x of [8,68,128,245,305]){
    box(ink,x-5,0,12,165);box('#383247',x-4,0,3,150);box('#b5785a',x+5,0,1,147);
    box('#171425',x+1,0,4,149);
  }
  box(ink,0,0,320,9);box('#282139',0,9,320,4);
  box('#121426',0,149,320,31);box('#625069',0,147,320,3);
  box('#342942',0,150,320,7);
  for(const x of [0,25,105,185,265])box(ink,x,149,2,10);
  poly('#881f35',[0,150,42,138,88,147,155,155,158,180,82,180,79,162,5,164],ink);
  path('#d04539',[0,154,45,148,101,154,141,163,147,180],4);
  path('#ee7046',[2,159,50,152,102,157,133,165,137,180],2);
  oval(ink,81,146,57,8);oval('#713739',81,144,56,6);
  poly('#542639',[41,142,43,115,51,103,64,98,103,98,115,104,120,115,122,143],ink);
  poly('#a55536',[58,108,68,100,100,100,115,107,119,124,86,121,62,116]);
  path('#f69d56',[78,99,102,99,114,105,119,116,120,128],2);
  box(ink,42,127,80,14);box('#47344a',46,129,74,2);
  path('#cc7850',[84,147,117,144,135,141]);glow('#f48d432d',130,123,56);
}

function meeting(p){
  const {box,wash,oval,poly,path,rand,glow,actor}=p;
  wash(0,128,['#5c527e','#dc7775','#ffcd77','#ffebb6']);
  oval(cream,171,55,25);glow('#ffb74385',171,56,65);
  skyline(p,121,true);
  for(const side of [0,1]){
    p.c.save();if(side){p.c.translate(320,0);p.c.scale(-1,1);}
    poly('#442438',[0,-5,88,-5,111,119,0,130]);
    for(let i=0;i<8;i++)box('#a35945',0,5+i*14,87+i*2,1);
    for(const x of [8,42,76]){
      box(shadow,x-4,0,26,104);box('#774449',x,0,19,101);
      box('#9c5343',x+4,0,11,98);box('#d37d4d',x+15,0,3,100);
      box('#e79e5c',x-3,97,25,3);box('#613642',x-5,100,29,8);
      box('#3a263c',x-9,108,37,14);
    }
    for(let j=0;j<5;j++){
      box('#643446',0,119+j*6,110-j*9,6);box('#ef9461',0,119+j*6,110-j*9,1);
    }
    p.c.restore();
  }
  wash(147,33,['#a0594c','#502d47']);
  for(let i=0;i<150;i++)box('#ffa86252',rand(320),148+rand(32),rand(16)+2);
  for(let i=0;i<8;i++){
    const x=125+rand(75),y=20+rand(30);
    path('#815064',[x-2,y-1,x,y+1,x+2,y-1]);
  }
  p.lamp(47,148,80);p.lamp(273,148,80);
  oval('#402338ac',133,155,39,4);oval('#402338ac',191,156,25,4);
  actor('soapy',129,154,2.55,'right',0,{hand:[9,-11]});
  actor('boy',182,156,2.2,'left',1,{hand:[9,-15]});
  // Satchel and a folded letter.
  path('#422438',[133,114,115,138],3);path('#ed9956',[133,114,115,138]);
  box(ink,103,130,23,16);box('#9c4935',105,131,19,13);box('#f3974c',105,132,19,2);
  box(amber,113,136,4,4);box(ink,149,115,18,13);box(cream,150,116,16,11);
  path('#b55a44',[150,117,158,123,165,117]);
  for(const x of [148,163]){
    box('#b76044',x,124,5,4);box('#f7b575',x,123,5,3);
  }
  glow('#ffae4f50',159,105,52);
  for(let i=0;i<50;i++)box('#ffe28a99',rand(320),rand(160),2);
}

function tracks(p){
  const {box,oval,poly,wash,glow,rand,path}=p;
  wash(0,96,['#53568c','#a595cd','#ffac94','#ffda98']);
  oval(cream,109,55,19);glow('#ffb36599',109,55,42);
  for(let i=0;i<45;i++)box('#ffe1d244',rand(320),rand(45),20+rand(42));
  for(const col of ['#a97999','#7b6383','#5b557c']){
    for(let x=0;x<320;x+=8)oval(col,x,98,14,rand(16)+3);
  }
  wash(98,82,['#ffdec3','#e3cce1','#a9a4d7']);
  for(let i=0;i<190;i++)box(i%2?'#ffefde78':'#927aab4a',rand(320),102+rand(78),rand(17)+1);
  for(const x of [0,53,275,308])branch(p,x,107,-1.66,33+rand(18),6);
  for(const x of [4,30,56,82,108,254,280,306]){
    box('#514162',x,95,4,22);box('#fff0e1',x-1,94,6,3);
    box('#685075',x,101,26,4);box('#ffeedd',x,101,26);
  }
  for(const dx of [-1,1]){
    poly('#816788',[184+dx*16,109,187+dx*19,109,230+dx*52,180,216+dx*52,180]);
    path('#fff4dc',[186+dx*16,109,231+dx*52,180],2);
  }
  oval('#74588b88',195,121,56,6);
  for(const [role,x] of [['soapy',169],['merchant',204]])p.actor(role,x,109,1.67,'up');
  for(const x of [150,217]){
    box(ink,x,93,11,30);box('#68506b',x+3,94,6,28);
    for(let j=0;j<5;j++)box(ink,x,95+j*6,10);
  }
  box(ink,154,90,69,28);
  for(let i=0;i<3;i++){
    box('#904539',156,92+8*i,65,7);box('#e99752',156,92+8*i,65);
  }
  for(const x of [160,211]){box('#362535',x,90,5,26);box('#edb873',x+1,94,2,2);}
  box('#4b2b35',180,83,14,8);box(ink,172,88,30,16);box('#b64a3f',174,90,26,11);
  box('#f9bc5c',174,91,26,2);box(cream,185,95,4,4);
  branch(p,0,182,-1.41,68,12);branch(p,307,171,-1.76,73,12);
  p.snow(108);
}

function hotel(p){
  const {box,oval,poly,path,glow}=p;
  river(p);
  box('#502734',142,0,178,125);
  for(let i=0;i<4;i++){
    const y=4+i*31;
    for(let x=151;x<320;x+=27){
      box('#241929',x,y,25,30);box('#78373a',x+2,y+2,21,26);
      box('#ab5a40',x+3,y+4,19,23);box(shadow,x+10,y+6,6,5);
      if((x+i)%4){
        oval(amber,x+12,y+9,4);oval(shadow,x+12,y+9,2);
        box(amber,x+11,y+12,3,11);box(amber,x+14,y+18,3,4);
      }
    }
  }
  for(const x of [6,67,134]){box(ink,x,0,7,120);box('#ac5347',x,0,2,120);}
  box(ink,0,31,134,5);
  for(let j=0;j<4;j++){
    const x=40-j*11;
    poly('#632138',[x-22,0,x+26,0,x-5,70,x+11,124,x-20,124]);
    path('#ad303f',[x+17,0,x-9,70,x+6,122],5);
  }
  box('#c98040',0,68,39,7);box(cream,0,69,39,1);
  box(ink,170,10,124,41);box('#d59e51',172,12,120,37);box('#381e2c',174,14,116,33);
  p.text('HOTEL',232,20,4,cream);
  for(const x of [182,282])p.star(x,30,5,amber);
  p.plank(119,61);
  oval('#331729aa',240,152,66,11);
  for(const [y,color] of [[147,ink],[143,'#bf6f3d'],[139,ink],[135,'#673132']])oval(color,242,y,50,8);
  p.c.save();p.c.beginPath();p.c.rect(0,0,320,134);p.c.clip();
  oval('#9d4932',242,132,42,35);oval('#e59234',235,131,33,33);
  oval('#ffd665',227,123,21,19);oval(cream,220,117,9,6);
  p.c.restore();
  box('#512130',195,133,96,5);box(amber,198,133,88,2);
  box('#5a2630',236,85,12,14);box(amber,239,85,5,12);
  oval(shadow,242,85,15,6);oval(amber,242,84,14,4);box(cream,232,82,16,2);
  p.spark(215,113,5);
  // A brass room key on its hook by the front desk.
  box('#3d2032',112,0,29,119);box('#8c4434',116,0,18,119);
  for(const [r,col] of [[24,ink],[22,'#e09340'],[17,cream],[15,'#653335']])oval(col,124,53,r);
  box(ink,117,75,15,74);
  for(const y of [125,138])box(ink,128,y,23,10);
  box(amber,119,74,11,73);box(cream,121,74,3,70);box('#cc682e',127,75,3,69);
  for(const y of [127,140])box(amber,129,y,19,6);
  for(const y of [81,87,118]){box('#863634',114,y,21,6);box('#ffdd6a',114,y,21,3);}
  oval(ink,124,38,8);oval('#edaa4c',123,36,6);
  p.spark(110,38,5);glow('#ffbb524b',127,56,66);glow('#ffaa4644',214,120,65);
}

function ticket(p){
  const {c,box,oval,path,poly}=p;
  p.plank(0,180);
  c.save();c.translate(147,92);c.rotate(-.13);
  box('#250e23a6',-106,-54,224,126);box('#ffdfa1',-110,-60,220,120);
  for(let i=-57;i<60;i+=6)for(const x of [-110,110])oval('#683732',x,i,2);
  for(let i=0;i<320;i++)box('#a2382126',p.rand(212)-106,p.rand(116)-58,2);
  for(const k of [5,8]){
    const x=110-k,y=60-k;
    path('#902f32',[-x,-y,x,-y,x,y,-x,y,-x,-y]);
  }
  box('#b2332f',-99,-49,198,26);p.text('GOLD STAR',0,-43,3,cream);
  for(const x of [-79,79])p.star(x,-36,10,amber);
  p.text('$50000',-24,-13,5,'#512032');p.text('731',72,-8,3,'#a92624');
  for(let y=-22;y<50;y+=5)box('#bd6942',49,y,1,3);
  p.star(72,29,13,'#bd7437');
  box('#994739',-82,38,114,1);
  path('#904639',[-91,32,-85,38]);path('#904639',[-91,38,-85,32]);
  c.restore();
  oval('#35182999',271,142,40,10);
  box(ink,249,108,43,36);box('#364166',253,110,34,29);box('#736080',254,112,4,25);
  oval(ink,270,110,21,8);oval('#8d7890',270,102,14,5);oval('#11112b',270,101,11,3);
  poly(ink,[131,131,187,141,291,174,259,180,181,153]);
  poly('#ffbc5f',[131,131,165,134,159,146],shadow);
  path('#69314a',[131,131,149,138]);path(amber,[182,140,178,153],3);
  path('#716175',[197,147,281,173],2);
  for(const x of [-92,48,188])poly('#18173363',[x,0,x+48,0,x+171,180,x+123,180]);
  // Rings of steel in the foreground.
  for(const [x,y] of [[9,58],[74,11]]){
    for(let a=0;a<390;a++){
      const t=a*Math.PI/180;
      for(const [r,col,w] of [[33,ink,14],[33,'#48506e',10],[36,'#c2ccdd',2],[29,'#858eaa',2]])
        box(col,x+r*Math.cos(t)-w/2,y+r*Math.sin(t)-w/2,w,w);
    }
    box(ink,x-13,y+23,29,20);box('#646780',x-11,y+25,25,16);
    box('#ccbfb7',x-11,y+25,25,2);oval(ink,x+1,y+31,3);box(ink,x,y+31,3,7);
  }
  p.spark(46,54);p.spark(101,30);
}

function breakfast(p){
  const {box,oval,wash,glow,poly,path,rand}=p;
  wash(0,117,['#d57676','#ffbc6a','#ffe8a5']);
  oval('#fffbd9',128,44,26);skyline(p,117,true);
  for(const x of [2,70,177,268,297]){
    box('#482338',x,0,11,120);box('#a95942',x+8,0,3,105);box(amber,x+10,0,1,105);
  }
  box(shadow,0,22,320,7);box('#f1a953',0,28,320,2);
  box('#562739',0,103,320,14);box('#ef9251',0,104,320,3);
  glow('#ffba49bb',126,46,95);
  p.plank(114,66);
  for(const x of [30,92,198])poly('#ffcb6359',[x,114,x+45,114,x+18,180,x-27,180]);
  // Gingham napkin.
  box('#b93934',0,132,176,48);
  for(let y=135;y<180;y+=12)box('#ffdeae6a',0,y,176,6);
  for(let x=0;x<176;x+=12)box('#ffdeae6a',x,132,6,48);
  oval('#422038a1',107,153,83,18);
  oval('#95665b',108,147,80,18);oval(cream,108,143,80,18);oval('#e7a371',108,143,67,12);
  for(let y=137;y>108;y-=8){
    oval('#843131',108,y,51,12);oval('#dc6931',108,y-3,51,12);oval('#ffbf63',108,y-6,51,12);
  }
  oval('#ad3f26',110,104,34,9);
  path('#ad3f26',[93,108,124,110,134,114,134,134],5);
  box('#fa8730',135,115,2,16);box('#ef9e22',96,97,22,10);box(cream,96,96,22,7);
  p.spark(87,103);
  oval('#422038b3',236,145,47,9);
  oval('#68353a',271,116,22,21);oval('#ffd898',271,115,20,20);oval('#70363b',271,115,13,13);
  oval('#66303a',230,138,34,9);
  box('#ba6443',195,90,70,48);oval('#ba6443',230,135,35,10);
  box('#ffd792',195,90,49,46);oval('#ffd792',220,135,24,7);box(cream,199,95,10,39);
  box('#943936',195,105,70,5);box('#943936',195,112,70,2);
  oval('#fff2c1',230,92,35,10);oval('#783532',230,92,31,7);oval('#331e2a',230,94,28,5);
  for(const x of [209,226,239]){
    let y=86;
    for(let i=0;i<26;i++,y-=2)oval('#fff8d028',x+Math.sin(i*.36)*4,y,2+i*.16,3);
  }
  // A flower in a little bottle.
  box('#265558',23,93,21,34);box('#337369',27,80,13,21);box('#87bb78',26,96,4,27);
  path('#617538',[34,84,33,54],2);poly('#7c903a',[33,74,48,62,55,64,44,74]);
  for(let i=0;i<8;i++)oval(cream,33+9*Math.cos(i*.785),51+9*Math.sin(i*.785),5);
  oval('#ff9938',33,51,6);
  glow('#ffdb7766',119,92,70);
  for(let i=0;i<54;i++)box('#fff5a793',rand(320),rand(103),2);
}

function night(p){
  river(p);
  for(let i=0;i<320;i+=11)p.box(ink,i,136,4,44);
  p.box(ink,0,136,320,5);p.box('#8a6381',0,136,320);
  branch(p,2,190,-1.3,77,10);branch(p,318,190,-1.9,74,10);
  p.lamp(52,180,101);p.lamp(268,180,101);p.snow();
}

// A view from the threshold. The jamb is at x=191, just within arm's reach.
function storefront(p){
  const {box,oval,path,poly,wash,glow,rand}=p;
  wash(0,122,['#546d97','#e4837d','#ffd086','#ffebaf']);
  for(let i=0;i<32;i++)box('#fff1bc45',rand(154),rand(71),rand(41)+8);
  oval(cream,94,49,21);
  skyline(p,117,true);
  wash(117,63,['#f4b178','#ab6573','#523958']);
  for(let y=120;y<181;y+=Math.floor((y-110)/4)+2){
    box('#52324d90',0,y,320);box('#ffc47f86',0,y+1,320);
  }
  for(let i=0;i<138;i++)box('#ffe3a26b',rand(178),117+rand(62),rand(18)+2);
  for(const x of [20,64,104,145])path('#55374c',[93,117,x*3-175,180]);
  branch(p,4,141,-1.39,56,10);
  p.lamp(40,139,74);
  glow('#ffbd6377',96,62,86);
  for(let i=0;i<5;i++){
    const x=57+rand(78),y=10+rand(24);
    path('#815064',[x-3,y-1,x,y+1,x+3,y-1]);
  }
  // Brickwork, shop entrance and the morning delivery.
  box('#7a3540',154,0,166,122);
  for(let y=0;y<120;y+=8)for(let x=155;x<320;x+=19)
    box(rand(2)?'#ae5441':'#b75e43',x+(y%16?0:6),y,18,7);
  box(shadow,154,107,166,13);box('#ec9c58',154,107,166,2);
  for(const x of [152,161,188,260,303]){
    box(shadow,x,0,12,125);box('#934637',x+2,0,7,120);
    box('#ffb75b',x+2,0,2,120);box('#582a32',x-1,112,14,14);
  }
  box(ink,199,20,61,103);box('#46263a',202,24,55,95);
  for(let i=0;i<4;i++){
    box('#271a2c',206,45+17*i,50,4);
    for(let j=0;j<4;j++)box('#8c4d40',207+13*j,36+17*i,10,9);
  }
  box('#ffb24f',210,31,41,2);glow('#f58a465a',222,60,48);
  box(shadow,177,4,103,27);box('#daa059',179,6,99,23);box('#482636',181,8,95,19);
  p.text('FURS',228,10,3,cream);
  for(const x of [192,264])p.star(x,17,5,amber);
  box('#361f34',174,121,146,10);box('#df9160',174,121,146,3);
  poly('#ffbf6c73',[201,124,249,124,203,180,105,180]);
  for(const [x,y] of [[264,104],[283,126],[273,79]]){
    box(shadow,x,y,40,26);box('#a65539',x+2,y+2,36,22);
    for(let j=0;j<3;j++)box('#dc894a',x+2,y+3+j*7,36);
    path('#69403a',[x+3,y+3,x+34,y+21],3);
    for(const dx of [4,32])box('#432935',x+dx,y,3,26);
  }
  p.actor('merchant',231,118,2.4,'left');
  oval('#36233b8a',149,132,31,4);
}

function knock(p,reach,lower=0){
  const hand=[(8+reach*3)*(1-lower),-18+10*lower];
  p.actor('soapy',160,130,2.6,'right',0,lower===1?null:{hand});
  p.glow('#ffb05044',137,76,50);
}

// Reuse the postcard scenery for the last two lines. Only the arm moves.
let shop;
export function drawDawn(c,age,still){
  if(!shop){
    shop=document.createElement('canvas');
    shop.width=320;shop.height=180;
    storefront(tools(shop.getContext('2d')));
  }
  c.imageSmoothingEnabled=false;
  c.scale(1.5,1.5);
  c.drawImage(shop,0,0);
  const reach=still?1:age<.86?Math.sin(age*Math.PI/.43)**2:0;
  knock(tools(c),reach,still?0:Math.min(1,Math.max(0,(age-.86)/.42)));
}
function dawn(p){storefront(p);knock(p,1);}

const images={original:prison,job:meeting,rich:hotel,seized:ticket,trade:tracks,grace:breakfast,dawn};
export function drawPrint(c,id){
  c.save();
  c.imageSmoothingEnabled=false;
  const p=tools(c);
  (id?images[id]:night)(p);
  const shade=c.createRadialGradient(160,87,62,160,87,182);
  shade.addColorStop(0,'#100e2400');shade.addColorStop(1,'#0c0c2866');
  p.box(shade,0,0,320,180);
  c.restore();
}
