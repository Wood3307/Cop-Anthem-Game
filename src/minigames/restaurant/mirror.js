import { lowerRoom, lowerSuit } from './shoes.js';

let reflection;
export function prepareMirror() {
  if(!reflection) {
    reflection=document.createElement('img');
    reflection.src='./src/minigames/restaurant/reflection.png';
  }
  return reflection.decode?.();
}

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
  // The two ends of his worn red scarf are tucked inside the lapels,
  // framing the black tie that he is so proud of.
  for(const d of [1,-1]) {
    const fold=(color,...ps)=>p(color,...ps.map((v,i)=>i%2?v:178+(v-178)*d));
    fold('#1b1123',137,135,145,126,158,123,162,135,154,149,158,171,163,188,150,173);
    fold('#552131',139,135,145,128,157,125,158,139,152,146,156,169,160,182,149,168);
    fold(d===1?'#9c372f':'#802d2f',140,135,151,128,144,139,149,143,151,159,158,178,151,168);
    fold(d===1?'#da6033':'#ae412f',139,135,146,128,151,127,144,132,143,135,146,144);
    fold('#381627',149,130,154,129,146,137,151,149,145,141);
    fold('#bf5132',148,148,150,150,156,171,152,163);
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
    oval('#83787496',x,y,size,Math.max(1,Math.round(size*.62)));
    oval('#b6a38ea8',x+1,y-1,Math.ceil(size*.75),Math.ceil(size*.47));
    r('#ddd0abb8',x-1,y-2,Math.max(1,size-2));
    r('#b8a69988',x-size,y+size,2);
  }
  for(let i=0;i<52*(1-progress);i++)r(i%3?'#d9c59f':'#a88b77',99+(13*i)%36,155+((i*i*7+i)%27),1+i%2);
}

// The three frames share a jaw line and a fixed gaze in the mirror. A blink
// changes only the eyelids, so he can keep his smile after the last button.
function face(c,blink,smile) {
  if(!reflection?.naturalWidth) return;
  const size=108, x=121, y=42;
  c.drawImage(reflection,smile?2*size:0,0,size,size,x,y,size,size);
  if(blink) c.drawImage(reflection,size+35,52,44,11,x+35,y+52,44,11);
}

function locks({p,line},hair) {
  // A curl hangs over the right temple. His comb sweeps the ends out and up.
  const h=1-hair;
  if(h<=0) return;
  const x=207-6*h, y=87+14*h, u=206+16*h;
  const night='#1d0e1b',brown='#402024',chestnut='#6e3223';
  p(night,192,77,207,79,212,86,u,92+6*h,210,94,208,94+10*h,202,92,
    x+5,y-4,x+2,y,x-3,y+3,x,y-1,x+1,y-5,193,87);
  p(brown,194,77,207,80,210,87,u-2,91+5*h,207,91,207,93+7*h,199,86);
  p(chestnut,194,81,206,83,209,87,u-2,92+4*h,209,91,201,86);
  p(brown,194,81,200,84,x+4,y-7,x+2,y-2,x-1,y+1,x+1,y-5);
  line('#a55830',200,82,207,86,u-4,91+3*h);
  line('#7e3726',196,85,x+2,y-7,x+1,y-4);
  if(h>.2) {
    const tip=210+10*h;
    p(night,205,88,210,88,tip,91+8*h,tip,95+8*h,tip-4,99+8*h,tip-2,94+8*h,211,95);
    line(chestnut,208,88,tip-2,91+7*h,tip-1,93+8*h);
    line('#c47b45',208,88,tip-3,90+7*h);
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
  shape('#2b0f24a8',137,76,161,75,211,81,207,88,188,84,165,86,149,86);
  // Turned felt catches the sconce light at the left corner of the crown.
  shape(ink,135,71,137,58,140,51,145,46,155,42,170,40,188,40,202,42,210,46,218,54,221,73);
  shape('#401d25',137,71,139,59,142,52,147,47,157,43,172,42,191,42,203,44,211,49,217,57,219,73);
  shape('#6c3226',139,64,143,52,147,48,158,43,175,42,191,42,201,44,211,51,214,59,209,64,200,68,143,65);
  shape('#904326',140,62,144,52,152,46,165,43,186,42,197,44,204,48,207,54,198,61,185,64,152,65);
  shape('#b25c2d',140,61,144,52,151,47,164,44,185,43,197,45,202,48,185,46,174,48,165,53,154,55,150,60);
  shape('#da803b',141,60,144,52,150,47,162,44,178,43,187,44,165,46,154,51,149,55);
  shape('#6b3125',158,58,174,57,182,54,178,57,168,59,165,63,156,62);
  edge('#ffbf62',140,60,144,52,150,47,165,43,183,42);
  edge('#ffd682',142,56,148,49,155,46);
  edge('#cf7139',156,54,166,51,176,51,184,49);
  edge('#774022',172,58,184,55,193,54);
  edge('#bc6335',201,44,209,48,216,57,217,62);
  edge('#d98d47',208,48,213,52);
  // Grosgrain band and folded bow.
  shape(ink,136,61,152,62,169,65,200,65,219,61,220,74,182,79,136,75);
  shape('#402539',138,63,167,67,201,67,217,64,216,68,202,71,160,70,138,68);
  shape('#694048',139,63,149,65,154,65,144,69,138,67);
  edge('#946053',138,67,141,67,147,65);
  edge('#a76142',140,62,170,65,198,65,215,62);
  shape('#291931',196,63,202,66,208,62,212,62,211,73,205,71,196,74);
  edge('#895139',197,64,204,68,211,63);
  edge('#c37d47',203,66,203,70);
  // Rolled brim. Its right tip moves by twelve pixels as the hat is straightened.
  shape(ink,122,69,127,68,141,70,163,72,194,73,218,70,231,67,235,70,233,75,225,79,205,81,164,82,139,80,128,77);
  shape('#542228',124,70,151,72,177,74,207,73,233,69,229,74,209,77,158,80,134,76);
  shape('#983d28',124,70,142,71,168,73,207,73,231,70,226,73,207,75,173,77,149,77,132,74);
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
  const blink=(t+1.6)%4.43<.14;
  const smile=hat+hair+tie+dust+buttons>4.92;
  const key=[hat,hair,tie,dust,buttons,blink,reflection?.naturalWidth].join('/');
  if(lastPose!==key) {
    const c=figure.getContext('2d');
    c.clearRect(0,0,480,270);
    const b=brushes(c);
    suit(b,buttons);
    collar(b,tie);
    dirt(b,dust);
    face(c,blink,smile);
    locks(b,hair);
    bowler(b,hat);
    lastPose=key;
  }
  ctx.save();
  const b=brushes(ctx);
  for (let i=0;i<15;i++) {
    const x=65+(i*67)%221+4*Math.sin(t+i);
    const y=58+(i*73+t*3)%132;
    b.r(Math.cos(t*2+i)>.4?'#fff1a6a6':'#ffd88951',x,y,1+i%2);
  }
  ctx.restore();
  ctx.drawImage(figure,0,-Math.round(Math.sin(t*1.95)*.72));
  ctx.drawImage(lower,0,0);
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
