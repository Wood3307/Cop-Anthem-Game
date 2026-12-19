import { lowerRoom, lowerSuit } from './shoes.js';

// Broadway, seen in a plate-glass window. Integer scan lines keep the drawing
// crisp even while Soapy is moving; the two caches are independent of input.
const ink = '#161425', plum = '#352034', amber = '#ed9b46', cream = '#fff0b7';
const brass = '#ae5b2e', bronze = '#743938', gilt = '#ffd57c';
const clamp = u => Math.max(0, Math.min(1, u || 0));
const lerp = (a, b, t) => a + (b - a) * t;

function surface(h=270) {
  const canvas = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(480, h) : document.createElement('canvas');
  canvas.width = 480;
  canvas.height = h;
  return canvas;
}

function brushes(c) {
  function r(color, x, y, w=1, h=1) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function oval(color, x, y, rx, ry=rx) {
    for (let d=-ry; d<=ry; d++) {
      const a = Math.round(rx * Math.sqrt(1-d*d/(ry*ry)));
      r(color,x-a,y+d,a*2+1);
    }
  }
  function line(color, ...pts) {
    for (let i=2; i<pts.length; i+=2) {
      const [x1,y1,x2,y2] = pts.slice(i-2,i+2);
      const n = Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));
      for (let j=0; j<=n; j++) r(color,lerp(x1,x2,j/n),lerp(y1,y2,j/n));
    }
  }
  function p(color, ...pts) {
    let min=Infinity, max=0;
    for (let i=1;i<pts.length;i+=2) {
      max=Math.max(max,Math.round(pts[i]));
      min=Math.min(min,Math.round(pts[i]));
    }
    for (let y=min; y<max; y++) {
      const ends=[];
      for (let i=0, j=pts.length-2; i<pts.length; j=i,i+=2) {
        const a=pts[i+1], b=pts[j+1];
        if ((a>y+.5)!==(b>y+.5)) ends.push(Math.round(lerp(pts[i],pts[j],(y+.5-a)/(b-a))));
      }
      ends.sort((a,b)=>a-b);
      for (let j=0;j<ends.length;j+=2) r(color,ends[j],y,ends[j+1]-ends[j]);
    }
  }
  function glow(x,y,size,light) {
    const g=c.createRadialGradient(x,y,1,x,y,size);
    g.addColorStop(0,light);
    g.addColorStop(1,'#ffb74100');
    r(g,x-size,y-size,2*size,2*size);
  }
  return {r,p,oval,glow,line};
}

function plateGlass(c) {
  const {r,p,oval,line,glow}=brushes(c);
  const frame=(x,y,w,h,edge,fill,s=1)=>{
    r(edge,x,y,w,h);r(fill,x+s,y+s,w-s*2,h-s*2);
  };
  function fluted(x) {
    r(ink,x-9,0,19,270);
    for(const [d,col,w] of [[-7,bronze,15],[-7,brass,5],[-5,amber,1],[2,plum,4],[7,amber,1]]) {
      r(col,x+d,0,w,270);
    }
    for(const y of [30,178,237]) {
      frame(x-10,y,21,9,ink,brass);
      r(gilt,x-10,y+1,19);r(amber,x-9,y+5,18);
      r(ink,x-9,y+7,17);
      oval(ink,x,y+4,4);oval(amber,x,y+4,3);oval(brass,x,y+5,2);r(cream,x-2,y+2,2);
    }
  }
  function sconce(x,y) {
    frame(x-7,y+13,15,48,ink,bronze,2);
    frame(x-4,y+21,9,34,brass,plum);
    oval(ink,x,y+39,8);
    oval(brass,x,y+39,6);oval(amber,x,y+38,4);
    r(ink,x-3,y,7,40);r(brass,x-2,y,5,40);r(gilt,x-2,y+13,1,23);
    for(const dx of [-1,1]) {
      const stem=[x,y+36,x+dx*12,y+31,x+dx*15,y+26,x+dx*11,y+21,x+dx*8,y+24];
      line(ink,...stem);
      line(amber,...stem.map((v,i)=>i%2?v-1:v));
    }
    p(ink,x-16,y-15,x-11,y-21,x-8,y-24,x-7,y-30,x+7,y-30,x+8,y-24,x+11,y-21,
      x+16,y-15,x+16,y-4,x+8,y+6,x+8,y+10,x-8,y+10,x-8,y+6,x-16,y-4);
    p(amber,x-14,y-14,x-6,y-24,x-6,y-28,x+6,y-28,x+6,y-24,x+14,y-14,x+14,y-5,x+7,y+4,x-7,y+4,x-14,y-5);
    oval('#ffde7b',x,y-10,12,14);oval('#fff8cf',x,y-7,8,10);
    line(cream,x-9,y-17,x-7,y-20,x-6,y-21);
    r('#fffdeb',x-6,y-14,2,10);
    r(brass,x-9,y+6,19,3);r(gilt,x-9,y+6,19);
    glow(x,y-8,50,'#ffac3c91');glow(x,y-8,27,'#ffcf589e');
  }

  // Dark lacquered wood, carved moldings, sconces outside the glass.
  r('#341d30',0,0,480,270);
  for(let x=0;x<480;x+=36){
    frame(x+2,0,33,270,'#7a3a2f','#52262b',2);
    frame(x+6,3,25,263,'#914633','#6c302c');
    for(let i=0;i<17;i++)r('#27102335',x+8+(i*13)%21,(i*23+x)%219,1,10+i%8);
  }
  for(let i=0;i<5;i++) {
    const pad=4*i;
    frame(47+pad,4+pad,262-2*pad,258-2*pad,[ink,brass,gilt,bronze,amber][i],ink,i===2?1:3);
  }
  const night=c.createLinearGradient(0,25,0,208);
  night.addColorStop(0,'#162039');night.addColorStop(.47,'#364563');night.addColorStop(1,'#8b4e46');
  r(night,65,22,226,221);
  // Reflections on the window, distant lamps and upper-storey windows.
  for(let i=0;i<7;i++){
    const x=65+i*34,h=58+(i*39)%60;
    r('#293045',x,h,22,194-h);
    for(let y=h+6;y<170;y+=11){
      r((y+i)%3?'#955b45':'#e7a45c',x+5,y,4,6);
      r(y%2?'#44445a':'#e39b58',x+13,y,4,6);
    }
  }
  for(const x of [88,101,265]) {
    const y=x===101?149:111;
    r('#202037',x-1,y,3,69);oval('#fcb158',x,y-4,4,7);
    oval('#ffdc87',x,y-5,3,5);glow(x,y-4,30,'#ffab5799');
  }
  for(const [x,y] of [[238,67],[117,148],[84,134],[264,145],[103,54],[254,79],[274,67]]) {
    oval('#ffcf7b57',x,y,3);oval('#f0af724a',x-2,y-3,2);glow(x,y,13,'#ffa15738');
  }
  r('#361d2d57',65,22,226,221);
  for (const [x,w] of [[64,29],[261,31]]) {
    frame(x,23,w,160,ink,'#73272e',2);
    for(let i=0;i<4;i++) {
      const u=x+4+i*6;
      p('#47192b',u,22,u+5,22,u+3,103,u+6,180,u,180,u+2,101);
      r('#b94930',u,27,1,79);
    }
  }
  // The carved arch follows the head but leaves room for the crooked bowler.
  for (let i=0;i<228;i++) {
    const x=i+64, d=(i-114)/114, edge=Math.round(27+92*(1-Math.sqrt(Math.max(0,1-d*d))));
    r('#291d30',x,21,1,edge-21);
    for(const [y,col,h] of [[-12,brass,2],[-7,amber,1],[-5,bronze,3],[-3,gilt,2],[0,ink,2],[3,brass,1]])
      r(col,x,edge+y,1,h);
    if(i%7===0)r(gilt,x,edge-10,2,2);
  }
  for(const d of [-1,1]) {
    const x=178+101*d;
    line(gilt,x-6*d,40,x-6*d,55,x-10*d,59,x-13*d,55,x-10*d,52);
    line(brass,x+d,44,x+d,61,x+4*d,64,x+6*d,60);
    p(amber,x,37,x+3,42,x,46,x-3,42);
    line(amber,x,134,x,145,x-7*d,151,x-9*d,147,x-7*d,145);
    p(gilt,x,123,x+3,130,x,137,x-3,130);
    r(brass,x,146,1,75);
  }
  // Decorative fluting and a second pane continue behind the checklist.
  frame(328,24,145,216,ink,'#5e2f31',3);
  frame(336,31,129,204,amber,'#212338',2);
  for (let i=0;i<4;i++){
    const y=61+i*41;
    r('#693037',339,y+22,122,4);
    for (let j=0;j<7;j++){
      const x=347+j*17;
      r('#45232c',x-2,y-8,4,30);
      r('#445049',x-5,y+1,10,21);r(brass,x-3,y-8,6,2);
      r('#dda05d',x-4,y+6,8,11);r('#986343',x-3,y+10,6,3);
    }
  }
  fluted(52);fluted(304);fluted(467);
  for(const x of [28,443])sconce(x,97);
  r(ink,0,229,480,41);r(brass,0,229,480,3);r(gilt,0,230,480);
  r(bronze,0,233,480,4);
  for(let x=5;x<475;x+=10)r('#753a35',x,237,6,5);
  // Matte glass bloom backlights the shoulders.
  glow(128,150,85,'#eb934f5e');glow(222,164,77,'#f8b06d52');
  p('#e9f0ff13',154,33,168,33,77,165,77,148);
  p('#e9f0ff12',175,33,180,33,90,165,85,165);
  p('#e9f0ff12',279,85,279,108,206,212,188,212);
}

const navy = '#23304b', midnight = '#1a1f37', blue = '#344868', steel = '#536688';

function suit({r,p,line,oval}, buttons) {
  // The three closures work independently, from the top of the waistcoat down.
  const gap = [0,1,2].map(i=>8-Math.round(8*clamp(buttons*3-i)));
  p(ink,78,249,87,180,92,162,100,156,140,141,148,132,167,126,189,126,
    208,132,216,141,256,156,264,162,269,180,278,249);
  for(const side of [1,-1]){
    const pair=(color,...ps)=>p(color,...ps.map((v,i)=>i%2?v:178+(v-178)*side));
    const edge=(color,...ps)=>line(color,...ps.map((v,i)=>i%2?v:178+(v-178)*side));
    pair(side===1?blue:navy,81,245,90,180,94,164,103,158,144,143,154,134,178,165,178,245);
    pair(side===1?steel:blue,90,190,94,165,101,159,140,144,135,152,111,163,103,171,110,168,99,180);
    pair(side===1?navy:midnight,81,245,98,192,110,177,111,197,129,216,119,163,149,173,165,245);
    pair(midnight,101,245,110,219,105,216,111,197,117,179,117,206,124,214,121,245);
    pair(ink,109,245,113,222,119,216,125,212,122,197,126,203,128,220,118,225,116,245);
    pair(steel,91,205,89,210,88,208,91,186,98,180);
    edge(side===1?'#ffd77e':'#cd6c43',87,196,93,166,98,161,129,148);
    edge(side===1?'#fff6cd':amber,94,164,102,158,122,151);
    edge('#73859c',95,174,103,164,115,159);
    edge('#4a5d7f',102,188,108,184,112,180);
    edge('#5d6b84',97,217,107,210);
    edge(ink,96,225,106,219,111,214);
  }
  // White shirt and its open placket, visible between the two edges.
  p('#bd8471',149,141,178,129,207,141,189,187,179,231,168,186);
  p('#eac697',154,141,178,140,202,141,184,182,181,218,173,212,170,179);
  p(cream,156,141,171,155,175,182,162,161);
  p('#6a4049',177,165,180,166,179,229,176,229);
  // Pinstriped waistcoat.
  for(const d of [1,-1]) {
    const half=(color,...ps)=>p(color,...ps.map((v,i)=>i%2?v:178+(v-178)*d));
    half(midnight,126,178,148,141,178,188,178,244,122,244);
    half(d===1?'#393750':'#2e2e46',133,179,148,146,176,187,176,244,128,244);
    for(let i=0;i<5;i++){
      const x=178-d*(6+i*8);
      line('#65607b80',x,190-i*4,x+d*3,240);
    }
  }
  // Wrinkled shirt behind the buttons. Interpolate the placket at each row
  // to keep the exposed opening continuous even with only one button closed.
  const fold=[-1,0,0,1,0,1,1,2,1,0,-1,-2,-1,0,0,0];
  for(let y=174;y<244;y++) {
    const i=clamp((y-186)/26)*2, j=Math.floor(i);
    const w=Math.round(lerp(gap[j],gap[Math.min(2,j+1)],i-j));
    const u=178-w-Math.max(0,183-y), v=178+w+Math.max(0,183-y);
    const crease=178+fold[y%16];
    if(v<=u) continue;
    const edge=Math.min(v,Math.max(u,crease));
    const shade=y>220?'#63424a':y>204?'#987065':y>185?'#bd8e75':'#e3b489';
    r(shade,u,y,v-u);
    r(y>220?'#503745':'#8857617f',edge,y,v-edge);
    if(w>4 && y%13===2)r('#573041',edge-1,y,2,2);
    if(w>2 && y%9<3)r('#ffd1946b',u+1,y,Math.min(2,w));
  }
  for(const d of [-1,1]) {
    const sx=(gap,i)=>178+gap[i]*d;
    line('#18182c',sx(gap,0),180,sx(gap,0),186,sx(gap,1),199,sx(gap,2),212,sx(gap,2),231);
    line('#766a80',sx(gap,0)+d,180,sx(gap,0)+d,186,sx(gap,1)+d,199,sx(gap,2)+d,212,sx(gap,2)+d,231);
  }
  for(let i=0;i<3;i++) {
    const x=178-gap[i],y=186+i*13;
    if(gap[i]>0) {
      r('#b28a5a',178+gap[i]+1,y+1,8);
      r(ink,178+gap[i],y-1,9,2);
    }
    oval(ink,x,y+1,5,5);oval('#935235',x,y,4);
    oval(gap[i]>0?'#b98048':gilt,x,y-1,3);
    oval('#774027',x,y,2);r(cream,x-2,y-3,3);r(amber,x,y+2,2);
    r('#bd9751',x-1,y-1);r('#bd9751',x+1,y+1);
  }
  for(const d of [1,-1]){
    const shape=(color,...ps)=>p(color,...ps.map((v,i)=>i%2?v:178+(v-178)*d));
    const seam=(color,...ps)=>line(color,...ps.map((v,i)=>i%2?v:178+(v-178)*d));
    const drape=3*gap[1]/4;
    shape(ink,146,133,122,153,133,159,119,164,165-drape,222,177-drape,236,167-drape,186);
    shape(d===1?'#324362':'#1c263e',146,136,127,153,139,159,123,164,174-drape,231,164-drape,187);
    shape(d===1?'#485f82':'#2e415d',146,137,127,153,140,158,152,157,134,160,123,165,147,180,162-drape,211,153,173);
    shape(d===1?'#667c92':'#49617f',127,153,145,137,136,151,143,156,123,165,132,167,157,192,138,167,147,161);
    shape('#d27f52',122,154,137,142,149,132,140,142,128,152,135,157);
    seam('#bb9a75',137,159,123,164,139,183);
    seam('#7693a4',148,142,158,173,164-drape,190);
    seam('#4e5f7d',143,189,166-drape,220);
    for(let i=0;i<9;i++)r('#758391',178-(51-3*i)*d,167+4*i,1,2);
  }
  // Silk pocket edge.
  p(ink,219,187,250,182,249,188,218,193);
  line('#9e8d85',220,187,249,183);
  line('#5d6c85',221,191,249,187);
  r('#8e7a6c',233,186,4);r('#d6a165',240,185,2);
}

function collar({p,line,r},tie) {
  const slack=1-tie, x=178+Math.round(10*slack), y=152+Math.round(13*slack);
  const tail=178+22*slack;
  // A shadow below his jaw falls across the shirt collar.
  p('#422034',158,121,198,121,197,140,182,156,174,156,157,139);
  p('#bf6748',160,122,196,121,195,139,181,152,177,152,160,141);
  p('#793437',160,126,194,126,194,141,186,148,175,146,167,140);
  p('#ed9862',161,136,166,141,175,149,183,150,180,154,170,151);
  p(ink,148,137,157,129,166,140,178,149,197,129,208,137,196,166,178,155,162,167);
  p('#d29f78',149,138,157,131,165,141,178,150,197,131,206,138,196,163,179,154,162,164);
  p('#fff4d5',150,138,157,132,165,143,175,149,163,160);
  p('#ffe7b6',180,150,197,132,204,138,195,158);
  p('#e5be8b',151,139,164,156,172,151,162,165);
  p('#ddae83',189,145,198,134,201,140,194,154);
  // The hanging band shortens as the knot slides up towards his throat.
  if(slack>.05) {
    p('#38263a',164,141,175,148,x-1,y-3,197,138,194,153,x+2,y+2,175,155);
    line('#82757a',168,146,175,150,x,y-1,194,147);
  }
  p(ink,x-4,y+3,x+3,y+2,tail+6,178+slack*5,tail,182+slack*7,tail-6,178+slack*6);
  p('#313247',x-2,y+4,x,y+3,tail+1,177+slack*5,tail-4,176+slack*6);
  line('#575771',x-1,y+7,tail-2,173+slack*9);
  p('#120f20',x-11,y-5,x-7,y-8,x+8,y-8,x+11,y-5,x+5,y+6,x-5,y+6);
  p('#303248',x-9,y-5,x-6,y-7,x+7,y-7,x+9,y-4,x+4,y+4,x-4,y+4);
  p('#515268',x-8,y-5,x-4,y-6,x+6,y-6,x-4,y+2);
  p('#1c1929',x+4,y-4,x+9,y-5,x+4,y+4,x-4,y+4);
  r('#a78d77',x-4,y-6,6);r('#9b7968',x-8,y-4,2);
}

function dirt({r,oval},progress) {
  const spots=[[108,160,4],[104,167,5],[117,166,8],[122,158,5],[131,157,3],
    [126,169,5],[117,175,4],[112,171,3],[108,151,2],[99,173,2],[134,165,2],[128,177,2]];
  for(const [i,[x,y,s]] of spots.entries()) {
    const a=clamp((1-progress)*(i%3+1.1));
    const size=Math.round(s*a);
    if(!size)continue;
    oval('#837874',x,y,size,Math.max(1,Math.round(size*.62)));
    oval('#b6a38e',x+1,y-1,Math.ceil(size*.75),Math.ceil(size*.47));
    r('#ddd0ab',x-1,y-2,Math.max(1,size-2));
    r('#726b70',x-size,y+size,2);
  }
  for(let i=0;i<52*(1-progress);i++)r(i%3?'#d9c59f':'#a88b77',99+(13*i)%36,155+((i*i*7+i)%27),1+i%2);
}

const skin='#eba169', sun='#ffd088', cheek='#df7755', shadow='#ab4e43', russet='#75303a';
const hairShadow='#261928', umber='#482332', curl='#773439', copper='#ab5236';

function face({r,p,oval,line},blink,look,smile) {
  // Back of the hair and asymmetrical tufts below the ears.
  p(ink,138,108,143,102,139,92,141,75,154,63,192,62,211,70,216,90,213,102,219,110,211,109,214,116,
    208,113,208,119,201,114,154,117,145,119,148,114,141,115,144,109);
  line(curl,144,102,143,112,147,110);
  line(copper,208,102,215,108,211,107);
  for(const d of [1,-1]) {
    const ear=(color,...pts)=>p(color,...pts.map((v,i)=>i%2?v:178+(v-178)*d));
    ear(ink,151,100,141,96,137,99,138,107,145,116,152,116,155,109);
    ear(d===1?sun:cheek,152,100,142,98,139,100,140,106,146,114,152,114);
    ear(shadow,150,101,143,99,141,101,142,106,147,111,149,110);
    ear(russet,152,106,146,101,143,101,146,108,150,106,147,112);
    ear(skin,147,106,144,102,148,104,150,107);
  }
  p(ink,146,86,151,72,205,75,211,86,207,111,204,125,189,138,182,140,169,139,153,126,149,117);
  p('#913d3d',147,85,154,72,204,75,209,87,205,111,203,124,188,136,181,138,170,137,154,125,150,115);
  // Large warm and cool planes are cut first. Small details stay on top.
  p('#d1684e',149,91,154,76,199,76,207,93,204,111,201,123,188,134,180,136,171,136,155,123,151,114);
  p(skin,151,90,164,79,190,78,204,87,200,100,201,110,195,121,184,132,175,133,156,119,152,112);
  p('#fabb79',155,87,183,81,198,89,195,94,185,93,178,97,169,93,159,94);
  p(sun,158,88,173,84,189,83,181,91,171,92);
  p('#f9b270',155,105,176,99,187,108,191,119,182,126,170,125,159,117);
  p('#ba503e',200,87,207,93,203,110,197,117,201,101);
  p('#f29557',203,105,207,97,205,112,201,118,191,127,200,115);
  p('#ffdf98',152,100,155,111,162,119,150,111);
  line('#ffe6a0',150,108,152,116,158,121);
  // Cheekbones and a few freckles.
  p('#e88154',153,106,161,106,170,110,158,113,155,110);
  p(cheek,185,108,196,104,201,109,195,114);
  p('#ffd386',155,106,166,108,159,109);
  p('#ffc47b',185,107,196,105,195,108,190,109);
  for(const [x,y] of [[158,110],[162,111],[164,109],[192,111],[197,108],[194,110]])r('#b25448',x,y);
  // Subtle beard-shadow blocks along the jaw without covering the expression.
  p('#995044',154,114,162,120,168,125,175,129,184,129,194,120,201,116,200,124,188,134,182,137,171,136,156,124);
  p('#c7754f',155,115,168,123,176,128,185,127,195,119,192,127,185,133,171,134,163,128,157,121);
  p('#e39b63',168,128,175,127,187,128,184,133,172,133);
  line('#f8b26d',154,122,160,127,165,131);
  line(sun,172,129,177,128,182,128);
  for(const [x,y] of [[156,118],[159,120],[164,123],[167,128],[170,128],[172,133],[179,135],[185,132],
    [187,129],[190,126],[193,123],[190,124],[196,119],[182,132]])r('#924643',x,y);

  // His raised brow settles a little when he has finished dressing.
  for(const d of [1,-1]){
    const x=u=>178+(u-178)*d;
    const shape=(color,...pts)=>p(color,...pts.map((v,i)=>i%2?v:x(v)));
    const shift=d===1?0:smile?1:-1;
    const k=d===1?0:1;
    shape('#d27350',153,98,158,94+shift,171,95,174,99,172,105,157,105);
    shape('#a4463d',155,97,161,96+shift,170,97,173,101,172,103,161,101);
    shape(umber,153,95+shift,158,90+shift,165,91+shift,171,93,174,94,173,97,164,94+shift,159,94+shift);
    shape(hairShadow,155,94+shift,160,91+shift,166,92+shift,172,94,173,96,164,94+shift);
    line('#f7b973',x(156),96+shift,x(162),95+shift,x(169),97);
    shape('#a84e42',156,101,161,103,171,103,168,106,161,105);
    shape('#f6b06b',158,103,163,104,169,103,168,105,162,105);
    if (blink) {
      line(hairShadow,x(155),100,x(161),102,x(166),102,x(171),100);
      r(russet,x(164),103,1);
    } else {
      shape('#82313a',154,99,163,97+k,169,99,172,102,167,104,160,104,157,102);
      shape('#fff1d5',156,100,163,98+k,170,100,171,102,166,103,160,103);
      const ix=x(164)+look;
      oval(ink,ix,101,3,3);r('#814137',ix-2,102,5,1);r('#d08141',ix,103,2);
      r(ink,ix-1,99,3,4);r('#fffbe5',ix-2,100,2);r('#ffc379',ix+1,102);
      shape(hairShadow,153,97+k,159,98+k,164,97+k,169,98+k,172,102,167,100,161,99+k,156,100+k);
      line('#a24a3d',x(159),105,x(163),106,x(166),106);
    }
  }
  // Long nose, smile and two small dimples.
  p('#c56148',177,99,181,97,181,104,184,112,181,115,175,115,171,112,175,111);
  p('#f3a066',176,99,179,99,180,108,183,112,175,114,173,112);
  p('#ffce83',177,100,177,109,176,111,181,111,179,107,179,101);
  line('#ffe7a4',176,111,178,110,180,110);
  line('#8a3035',172,113,174,113,176,115,179,115,182,113,184,113);
  r(shadow,175,117,2);r('#fac37d',178,116,1,3);
  line('#c96643',169,114,167,116);line('#c05740',186,114,188,116,189,117);
  const lift=smile?2:0;
  p('#ca6c4c',166,120-lift,175,119,178,120,181,119,188,121-lift,182,124,172,124);
  line('#612534',166,120-lift,169,121-lift,176,121,179,122,184,121,189,121-lift*.7);
  line('#873338',168,121-lift,174,122,180,122,185,121);
  line('#ef9d6b',173,123,178,124,183,123);
  r('#964037',175,126,7);r('#ffbd7e',171,124,4);
  r('#7d3035',166,118-lift,1,2);r('#bd5541',168,117-lift,2);
}

function locks({p,line,r},hair) {
  // The left temple is tucked under the hat, the right side can be combed back.
  p(hairShadow,146,71,204,69,205,83,191,81,180,86,181,82,167,89,160,89,
    166,85,154,88,152,101,149,103,144,94,142,98,140,84);
  p(umber,142,78,165,79,151,89,149,98,146,91,144,94);
  p(curl,142,82,148,82,146,93);
  line('#d67942',141,80,142,89,144,90);
  line('#f7a950',145,84,146,89);
  line(copper,154,84,165,81,175,81,169,85,163,86);
  line(curl,168,88,176,83,183,81);
  p(umber,188,73,211,77,214,92,208,103,206,101,205,92,199,86);
  p(hairShadow,194,77,209,77,213,88,210,96,207,100,204,89);
  const h=1-hair;
  // Loose dark curls fan out over his forehead and past the ear.
  p(hairShadow,187,78,208,79,216+8*h,83+7*h,211+1*h,83+7*h,214+9*h,90+10*h,
    209+6*h,90+6*h,209+5*h,94+11*h,205,92,201-2*h,87+7*h,200-6*h,85+15*h,
    198-5*h,82+9*h,196-7*h,80+14*h,190,80);
  p(curl,195,79,207,82,216+4*h,87+11*h,210,91,211+3*h,93+7*h,202,85);
  p(umber,192,78,197,82,199-5*h,84+13*h,196-4*h,82+7*h,195-5*h,81+9*h);
  line(copper,195,81,200,84,203+5*h,89+7*h);
  line('#a85537',204,80,212,84+6*h,214+5*h,85+5*h);
  line('#e79447',211,85,215+5*h,87+8*h);
  line(copper,193,82,194-2*h,85+6*h);
  r('#ad593e',208,87,2,2);
  if(h>.3) {
    line(hairShadow,211,94,219,101,224,100);
    line(brass,211,96,215,99);
    line(hairShadow,209,92,217,101,217,107,213,110);
    line(hairShadow,194,80,197,90,195,93);
  }
}

function bowler({p,line},hat) {
  const tilt=(1-hat)*.225, cs=Math.cos(tilt),sn=Math.sin(tilt);
  function rotated(pts) {
    return pts.map((v,i)=>i%2
      ? 75+(v-75)*cs+(pts[i-1]-178)*sn
      : 178+(v-178)*cs-(pts[i+1]-75)*sn);
  }
  const shape=(color,...pts)=>p(color,...rotated(pts));
  const edge=(color,...pts)=>line(color,...rotated(pts));
  shape('#45182bdd',137,76,161,75,211,81,207,88,188,84,165,86,149,86);
  shape(ink,138,71,140,59,145,50,157,45,184,43,199,45,208,48,216,58,219,73);
  shape('#6c292f',140,71,142,60,146,52,155,48,171,46,194,46,207,50,214,58,217,73);
  shape('#9f4331',141,61,148,51,161,47,188,46,204,50,209,57,207,70,141,71);
  shape('#c56736',143,59,150,51,166,47,191,47,202,51,174,51,157,55,152,63,141,64);
  shape('#e49044',143,61,146,54,154,50,165,48,159,51,151,54,148,61);
  edge('#ffda70',142,61,145,55,151,51,166,47,182,46);
  edge('#a45336',157,57,167,54,178,55,192,52);
  edge('#712838',173,56,184,56,192,54);
  edge('#e6964b',201,48,209,53,214,60,215,64);
  // Grosgrain band and folded bow.
  shape(ink,139,62,152,62,169,65,200,65,217,61,219,74,182,79,137,75);
  shape('#4d2c38',140,64,167,67,201,67,217,64,216,68,202,71,160,70,140,68);
  edge('#a76142',140,62,170,65,198,65,215,62);
  shape('#291931',196,63,202,66,208,62,212,62,211,73,205,71,196,74);
  edge('#895139',197,64,204,68,211,63);
  edge('#c37d47',203,66,203,70);
  // Rolled brim. Its right tip moves by twelve pixels as the hat is straightened.
  shape(ink,122,69,127,68,141,70,163,72,194,73,218,70,231,67,235,70,233,75,225,79,205,81,164,82,139,80,128,77);
  shape('#823535',124,70,151,72,177,74,207,73,233,69,229,74,209,77,158,78,134,76);
  shape('#de7a3c',125,70,144,71,161,72,181,74,172,76,135,75);
  edge('#ffb34d',125,70,141,71,156,73,179,74);
  edge('#f6be60',207,73,222,71,232,69);
  edge('#642639',133,77,150,78,179,79,207,78,225,76);
}

let glass, figure, lastPose, lower;

/** Each wardrobe progress is independently interpolated from 0 (untidy) to 1. */
export function drawMirror(ctx,t=0,state={}) {
  if(!glass) {
    glass=surface(530); figure=surface(); lower=surface(530);
    plateGlass(glass.getContext('2d'));
    lowerRoom(brushes(glass.getContext('2d')));
    lowerSuit(brushes(lower.getContext('2d')));
  }
  ctx.drawImage(glass,0,0);
  const [hat,hair,tie,dust,buttons]=['hat','hair','tie','dust','buttons']
    .map(k=>Math.round(32*clamp(state[k]))/32);
  const blink=(t+1.6)%4.43<.14, look=Math.sin(t*1.21)>.59?-1:0;
  const smile=hat+hair+tie+dust+buttons>4.92;
  const key=[hat,hair,tie,dust,buttons,blink,look].join('/');
  if(lastPose!==key) {
    const c=figure.getContext('2d');
    c.clearRect(0,0,480,270);
    const b=brushes(c);
    suit(b,buttons);
    collar(b,tie);
    dirt(b,dust);
    face(b,blink,look,smile);
    locks(b,hair);
    bowler(b,hat);
    lastPose=key;
  }
  ctx.drawImage(figure,0,-Math.round(Math.sin(t*1.95)*.72));
  ctx.drawImage(lower,0,0);
  ctx.save();
  const b=brushes(ctx);
  for (let i=0;i<15;i++) {
    const x=65+(i*67)%221+4*Math.sin(t+i);
    const y=58+(i*73+t*3)%132;
    b.r(Math.cos(t*2+i)>.4?'#fff1a6a6':'#ffd88951',x,y,1+i%2);
  }
  ctx.restore();
}

const tidy = {hat:1, hair:1, tie:1, dust:1, buttons:1};

/** Pull the framing down and in without jumping at the cut from drawMirror. */
export function drawReveal(ctx,t,progress) {
  const u=clamp(progress);
  const zoom=1+.68*u;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round((1-zoom)*178+62*u),-Math.round(337*u*zoom));
  ctx.scale(zoom,zoom);
  drawMirror(ctx,t,tidy);
  ctx.restore();
}
