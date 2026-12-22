import { stage } from '../stage.js';
import { drawDining } from '../../art/dining.js';
import { brushes } from '../park/bench.js';

const spots=[
  [[-24,-9],[14,-22],[14,17]],
  [[0,0],[-29,17],[28,-12]],
  [[-14,-23],[24,7],[-9,25]]
];
const controls=`<div class="deck wash"><div class="row">
  <b aria-live="polite"></b><span class="msg">点按或划过污渍，擦净三个盘子</span>
  <button class="btn primary push">擦洗一处 <kbd>空格</kbd></button>
</div></div>`;

export default function wash(host){
  const {find,on,canvas,run}=stage(host,'替伙计洗碗，换一顿热饭',controls,'','热汤的价钱');
  const status=find('.wash b'),message=find('.msg');
  let count=0,marks=spots[0].slice(),wait=0,drag,foam;
  const update=()=>{status.textContent='洗净　'+count+' / 3';};
  update();
  function scrub(i){
    if(wait||i<0||!marks.length)return;
    const [x,y]=marks.splice(i,1)[0];
    foam={x,y,age:0};
    host.sound.play('bite');
    if(!marks.length){
      count++;update();wait=.65;
      host.sound.play('confirm');
      message.textContent=count===3?'干干净净！汤和煎饼都上桌了。':'洗好了，再换一只。';
    }
  }
  function wipe(e){
    if(e.pointerId!==drag||wait)return;
    const b=canvas.getBoundingClientRect();
    const x=(e.clientX-b.left)*480/b.width-240,y=(e.clientY-b.top)*270/b.height-125;
    scrub(marks.findIndex(([u,v])=>Math.hypot(x-u,y-v)<17));
  }
  on(canvas,'pointerdown',e=>{
    if(e.button!==0||drag!==undefined)return;
    drag=e.pointerId;canvas.setPointerCapture(drag);wipe(e);
  });
  on(canvas,'pointermove',wipe);
  on(canvas,'lostpointercapture',()=>{drag=undefined;});
  on(canvas,'pointerup',()=>{drag=undefined;});
  on(find('.wash button'),'click',()=>scrub(0));
  canvas.style.cursor='crosshair';
  function frame(c,t,dt){
    if(wait){
      wait=Math.max(0,wait-dt);
      if(!wait){
        if(count===3)return host.complete({washed:count});
        marks=spots[count].slice();message.textContent='点按或划过污渍，擦净三个盘子';
      }
    }
    const {box,oval,glow,path}=brushes(c);
    drawDining(c,t);
    box('#1a102576',0,0,480,270);
    // Oak worktop, aged copper basin, water and reflected lamplight.
    for(let i=0;i<8;i++){
      const y=84+i*24;
      box('#371e2d',0,y,480,24);box(i%2?'#804039':'#914535',0,y+2,480,21);
      for(let j=0;j<17;j++)box(j%2?'#b05e3c':'#6f3430',(i*37+j*73)%475,y+4+j%16,7+j*2);
    }
    for(const [r,color] of [[137,'#251b2d'],[134,'#a04c31'],[129,'#f9bf70'],[125,'#633438'],[120,'#244557'],[112,'#407185']])
      oval(color,240,131,r,Math.round(r*.63));
    for(let i=0;i<38;i++){
      const x=240+Math.sin(i*17+t*.32)*(89+i%16),y=132+Math.cos(i*17+t*.32)*(51+i%9);
      oval('#81bdc5',x,y,3+i%3);oval('#457f94',x,y,2+i%3);box('#d8efdb',x-2,y-2,2);
    }
    for(let i=0;i<count;i++){
      const y=166-9*i;
      oval('#301d32',421,y+5,34,12);oval('#b8a997',421,y+2,33,12);
      oval('#fff1c5',421,y,34,12);oval('#c4b5a3',421,y,25,8);oval('#f8dfb8',421,y+1,23,7);
    }
    oval('#18334795',241,131,65,63);
    for(const [r,color] of [[62,'#38263c'],[60,'#cdbdad'],[58,'#ffedc1'],[54,'#347b82'],[52,'#ffe7bc'],[44,'#ceac8d'],[42,'#f7d9ae']])
      oval(color,240,125,r);
    for(const [x,y] of marks){
      oval('#963e27',240+x,125+y,10,6);oval('#ae5630',235+x,121+y,5,6);
      oval('#713137',245+x,128+y,4,3);oval('#dd8032',240+x,124+y,5,2);
      oval('#aa4624',250+x,117+y,2);box('#6c3631',229+x,132+y,3,2);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      oval('#42767a',240+48*Math.cos(a),125+48*Math.sin(a),2);
    }
    if(foam&&foam.age<.55){
      const f=foam.age+=dt;
      for(let i=0;i<12;i++)oval('#fff8e0',240+foam.x+Math.sin(i*9)*(4+f*23),
        125+foam.y+Math.cos(i*9)*(4+f*22)-f*24,Math.max(1,Math.round(4-7*f)));
    }
    if(wait){
      glow('#fff3b480',240,125,78);
      for(const x of [199,275]){
        const y=x===199?98:156;
        path('#ffffff',[x-7,y,x+7,y]);path('#ffffff',[x,y-8,x,y+8]);
      }
    }
  }
  return run(frame,(_,confirm)=>{if(confirm)scrub(0);return confirm;});
}
