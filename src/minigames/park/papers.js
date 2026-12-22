// The three folded edges share seams. Coordinates are in the 480 × 270 stage.
export const sheets = [
  { zone:'肩背', title:'HERALD', x:134,y:93,w:104,h:60,
    edge:[[0,0],[81,0],[81,19],[104,19],[104,60],[0,60]] },
  { zone:'膝头', title:'GAZETTE', x:215,y:88,w:119,h:65,
    edge:[[0,0],[98,0],[98,39],[119,39],[119,65],[23,65],[23,24],[0,24]] },
  { zone:'脚踝', title:'POST', x:313,y:109,w:80,h:44,
    edge:[[0,0],[80,0],[80,44],[21,44],[21,18],[0,18]] },
];
export const rack = [2,0,1];
export function puzzle(replay = false) {
  return { placed:[false,false,false], turns:replay ? [2,0,3] : [3,2,0],
    selected:rack[0], cursor:0, misses:0, hints:0 };
}

export function fit(game, index) {
  const id=game.selected;
  if (!sheets[index] || game.placed[index] || game.placed[id]) return 'blocked';
  if (index!==id) return 'shape';
  if (game.turns[id]%4!==0) return 'angle';
  return 'ok';
}

// Generous target areas include the labels, not just the thin outline of the paper.
export function zoneAt(x,y) {
  const [coat,knees,boots]=sheets;
  if (y<64 || y>173 || x<coat.x-14 || x>boots.x+boots.w+12) return -1;
  if (x < (y<112?knees.x:coat.x+coat.w)) return 0;
  return x < (y<127?boots.x:knees.x+knees.w)?1:2;
}

export function edge(c,paper) {
  c.beginPath();
  paper.edge.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath();
}

const letters = {
  A:'010101111101101',D:'110101101101110',E:'111100110100111',
  G:'111100101101111',H:'101101111101101',L:'100100100100111',
  O:'111101101101111',P:'111101111100100',R:'110101110101101',
  S:'111100111001111',T:'111010010010010',Z:'111001010100111',
};
const ink='#423734';
const cache=new Map();
function makePrint(id) {
  const p=sheets[id];
  const layer=document.createElement('canvas');
  layer.width=p.w; layer.height=p.h;
  const c=layer.getContext('2d');
  const rect=(x,y,w,h,col=ink)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  const paper=['#ead7ab','#ffedc1','#f0dbba'][id];
  const tint=['#914437','#355065','#4c5c48'][id];
  edge(c,p); c.clip();
  rect(0,0,p.w,p.h,paper);
  for(let i=0;i<230;i++) rect((i*137+31)%p.w,(i*i*17+i*7)%p.h,1,1,'#99704220');
  const left=id===2?24:5;
  const right=[76,93,75][id], top=5;
  const start=Math.floor((left+right-p.title.length*8)/2);
  rect(left,2,right-left,1);
  for(let j=0;j<p.title.length;j++){
    const bits=letters[p.title[j]];
    for(let k=0;k<15;k++) if(bits[k]==='1')
      rect(start+j*8+(k%3)*2,top+Math.floor(k/3)*2,2,2);
  }
  rect(left,17,right-left,1);rect(left,19,right-left,1,tint);
  const column=(x,y,w,n)=>{
    rect(x,y,w,2,tint);
    for(let i=0;i<n;i++) rect(x,y+4+i*2,w-((i+2)*7+x)%5,1,i%3?'#786952':'#998567');
  };
  // Every masthead carries a tiny engraved picture from that day's city pages.
  if(id===0){
    rect(6,23,39,24,tint);rect(9,25,33,19,'#c79069');
    rect(27,27,6,6,'#f3db95');
    for(let i=0;i<8;i++){
      const h=4+i*7%11;rect(9+i*4,44-h,4,h);
      for(let j=0;j<h-2;j+=3)rect(10+i*4,43-j,1,1,'#e7bd83');
    }
    column(6,49,39,2);column(48,23,23,15);column(74,23,25,15);
  } else if(id===1){
    column(27,23,17,17);column(48,23,44,3);column(94,43,20,7);
    rect(48,35,43,24,tint);rect(50,37,39,20,'#b3b4a6');
    rect(50,52,39,5,'#696b59');
    for(let x=54;x<86;x+=26) {rect(x,39,2,15,ink);rect(x-2,41,6,2,ink);}
    rect(60,47,15,2);rect(63,44,10,8);rect(65,42,6,12);rect(66,46,4,2,paper);
  } else {
    column(25,23,19,7);column(47,23,27,7);
    rect(4,5,15,9,tint);rect(6,7,11,1,paper);rect(6,10,6,1,paper);
  }
  const fold=Math.floor(p.w/2);
  rect(fold-1,0,2,p.h,'#67382124');rect(fold+1,0,1,p.h,'#fffcda77');
  rect(0,p.h-3,p.w,3,'#60341d35');
  rect(0,0,p.w,1,'#fff7d3');rect(0,0,1,p.h,'#fff5d6');
  for(let i=0;i<8;i++)rect(p.w-8+i,p.h-1-i,8-i,1,'#bd996c');
  return layer;
}

export function print(c,id,x,y,turn=0,scale=1,opacity=1) {
  if(!cache.has(id)) cache.set(id,makePrint(id));
  const p=sheets[id];
  c.save();
  c.globalAlpha=opacity;
  c.translate(Math.round(x),Math.round(y));
  c.rotate(turn*Math.PI/2);
  c.scale(scale,scale);
  const dx=-Math.floor(p.w/2),dy=-Math.floor(p.h/2);
  c.translate(dx,dy+2);edge(c,p);c.fillStyle='#130d1cc9';c.fill();
  c.drawImage(cache.get(id),0,-2);
  c.restore();
}
