import assert from 'node:assert/strict';
import { startMinigame } from '../src/minigames/index.js';

// A logical clock and the subset of the DOM used by the minigames.
// Keep the real mounts, input handlers, scene drawing and host lifecycle.
const gradient = {addColorStop() {}};
export const ctx = {save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(){},
  fillRect(){},beginPath(){},rect(){},clip(){},clearRect(){},moveTo(){},lineTo(){},closePath(){},
  fill(){},setLineDash(){},stroke(){},strokeRect(){},
  createRadialGradient:()=>gradient,createLinearGradient:()=>gradient};
export class Element extends EventTarget {
  style={};
  ownerDocument={createElement:()=>new Element()};
  children=[];
  elements=new Map();
  classList={toggle(){},add(){}};
  focus(){}
  getContext(){return ctx;}
  getBoundingClientRect(){return {left:0,top:0,width:960,height:540};}
  setPointerCapture(){}
  replaceChildren(...children){this.children=children;}
  remove(){}
  set innerHTML(value) {
    this.children=Array.from(value.matchAll(/<button\b/g),()=>new Element());
  }
  querySelector(name){
    if(!this.elements.has(name))this.elements.set(name,new Element());
    return this.elements.get(name);
  }
  querySelectorAll(){return [];}
}

export function play(t,id,variant) {
  let clock=0,handler;
  const root=new Element(), events=[], sounds=[];
  const globals={window:new EventTarget(),document:{hidden:false, createElement:()=>new Element()},OffscreenCanvas:Element,
    HTMLButtonElement:Element,requestAnimationFrame:fn=>(handler=fn),cancelAnimationFrame:()=>{handler=null;}};
  const saved=new Map();
  let dispose;
  t.after(()=>{
    // Frame cancellation still needs the mock clock during disposal.
    dispose?.();
    for(const [key,descriptor] of saved){
      if(descriptor)Object.defineProperty(globalThis,key,descriptor);
      else delete globalThis[key];
    }
  });
  for(const key in globals){
    saved.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
    globalThis[key]=globals[key];
  }
    dispose=startMinigame(id,{root,variant,sound:{play:fx=>sounds.push(fx)},
    onComplete:r=>events.push(r),onSkip:()=>events.push('skip'),onCancel:()=>events.push('cancel'),
    onError:error=>assert.fail(error.message)});
  const find=selector=>root.children[0].querySelector(selector);
  const fire=(element,type,fields)=>element.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),fields));
  const key=key=>fire(window,'keydown',{key});
  const tick=ms=>{for(let i=0;i<ms&&handler;i+=40)handler(clock+=40);};
  tick(40);
  return {events,sounds,tick,key,find,dispose,running:()=>!!handler,
    drag:(x,y,left=250,top=150)=>{
      for(const [type,dx,dy] of [['pointerdown',0,0],['pointermove',x,y],['pointerup',x,y]]) {
        fire(find('.playfield'),type,{pointerId:1,button:0,clientX:left+dx,clientY:top+dy});
      }
    }};
}
