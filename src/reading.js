import { portraitFor, drawPortrait } from './art/portrait.js';
import { sidePlace } from './detour.js';

const speeds=[['常速',23],['快速',48],['即显',Infinity]];

// The world clock pauses with overlays and hidden tabs. No timers can outlive a line.
export class Reading {
  constructor(still=false) {
    this.still=still;
    this.speed=still?2:0;
    this.reset();
  }
  reset() {
    this.log=[];
    this.auto=false;
    this.text='';
    this.node=null;
  }
  begin(host,game,t) {
    const [speaker,text]=game.line;
    this.text=text;
    this.start=t+(game.cue==='sentence' ? .75 : 0);
    this.shown=-1;
    this.finished=null;
    this.host=host;
    this.node=host.querySelector('.words p');
    this.node.setAttribute('aria-label',text);
    this.log.push([speaker||sidePlace(game),text]);
    if(this.log.length>200)this.log.shift();
    this.face=portraitFor(game);
    this.ctx=host.querySelector('canvas')?.getContext('2d');
    this.blink=null;
    this.controls();
    this.update(t);
  }
  controls() {
    const button=this.host.querySelector('[data-do=auto]');
    button.setAttribute('aria-pressed',this.auto);
    button.textContent=this.auto?'暂停自动':'自动';
    this.host.querySelector('[data-do=speed]').textContent=speeds[this.speed][0];
  }
  toggle(t) {
    this.auto=!this.auto;
    if(this.finished!==null)this.finished=t;
    this.controls();
  }
  faster(t) {
    this.speed=(this.speed+1)%speeds.length;
    this.start=Math.max(t,this.start)-Math.max(this.shown,0)/speeds[this.speed][1];
    this.controls();
    this.update(t);
  }
  reveal(n,t) {
    if(n===this.shown)return;
    this.shown=n;
    this.node.textContent=this.text.slice(0,n);
    if(n===this.text.length)this.finished=t;
  }
  skip(t) {
    if(this.finished!==null)return false;
    this.reveal(this.text.length,t);
    return true;
  }
  update(t) {
    if(this.ctx) {
      const blink=!this.still && t%3.7<.12;
      if(this.blink!==blink)drawPortrait(this.ctx,this.face,blink);
      this.blink=blink;
    }
    if(this.finished===null) {
      const rate=speeds[this.speed][1];
      this.reveal(t<this.start?0:Math.min(this.text.length,Number.isFinite(rate)?1+Math.floor((t-this.start)*rate):this.text.length),t);
    }
    return this.auto && this.finished!==null && t-this.finished>1.35+this.text.length*.06;
  }
}
