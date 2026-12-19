import { clamp } from '../stage.js';

// The gesture targets are in the coordinate system of the reflection.
// A keyboard action performs one stroke, or fastens one button.
export const tasks=[
  {name:'hat',title:'扶正礼帽',verb:'按住右边的帽檐，向上抬正',key:'↑',sound:'brim',x:222,y:85},
  {name:'hair',title:'梳理头发',verb:'从太阳穴向右梳平乱发',key:'→',sound:'comb',x:203,y:96},
  {name:'tie',title:'提起领带',verb:'捏住领结，往领口上提',key:'↑',sound:'slide',x:188,y:165},
  {name:'dust',title:'掸掉灰尘',verb:'在左肩的灰尘上来回擦拭',key:'← →',sound:'brush',x:117,y:165},
  {name:'buttons',title:'扣好纽扣',verb:'从上到下，依次点三颗纽扣',key:'空格',sound:'button',x:170,y:186}
];

export function fresh() {
  return {hat:0,hair:0,tie:0,dust:0,buttons:0};
}

export function target(state,i) {
  const {x,y}=tasks[i];
  return {x,y:i===4?y+Math.min(2,Math.round(state.buttons*3))*13:y};
}

export function hit(state,{x,y}) {
  const inside=(l,t,r,b)=>x>=l && y>=t && x<=r && y<=b;
  if(state.buttons<1 && inside(154,179,199,222)) return 4;
  if(state.tie<1 && inside(158,140,213,184)) return 2;
  if(state.dust<1 && inside(85,140,149,195)) return 3;
  // The hair is partly under the brim. Once either is fixed, expand the other.
  if(state.hair<1 && inside(189,state.hat===1?77:90,236,116)) return 1;
  if(state.hat<1 && inside(117,41,245,94)) return 0;
  return -1;
}

export function nextButton(base) {
  return Math.min(3,Math.round(base*3)+1)/3;
}

export function amount(i,start,point,base) {
  const dx=point.x-start.x, up=start.y-point.y;
  switch(i){
    case 0: return clamp(base+up/14,0,1);
    case 1: return clamp(base+dx/20,0,1);
    case 2: return clamp(base+(up+Math.max(0,-dx)*.35)/15,0,1);
    case 3: return clamp(base+(Math.abs(dx)+Math.abs(up)*.32)/60,0,1);
  }
}

export function stroke(i,key) {
  if(i===4) return false;
  if(i===3) return key==='arrowleft'||key==='arrowright';
  return key===(i===1?'arrowright':'arrowup');
}

export const score=state=>tasks.filter(task=>state[task.name]===1).length*20;
