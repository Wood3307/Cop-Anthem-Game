import { drawStreet } from '../art/street.js';
import { drawActor } from '../art/actors.js';
import { clamp, stage } from './stage.js';

const origin = { x: 100, y: 154 };
const glass = { left: 259, right: 341, top: 89, bottom: 135 };
const flight = 1.12; // Time to reach the plane of the shop front.
const gravity = 325;

export function trajectory(angle, power, seconds = flight) {
  const a = angle * Math.PI / 180, speed = power * 3.2;
  return {
    x: origin.x + speed * Math.cos(a) * seconds,
    y: origin.y - speed * Math.sin(a) * seconds + gravity * seconds ** 2 / 2,
  };
}

export function hit({x,y}) {
  return x >= glass.left && x <= glass.right && y >= glass.top && y <= glass.bottom;
}

function advice({x,y}) {
  if (y > glass.bottom && x < glass.left) return '还差一点儿才够得着橱窗，再用点力。';
  if (y < glass.top && x > glass.right) return '扔过头了，减小一点力度。';
  if (y > glass.bottom) return '扔低了，把角度调高些，或多用点力。';
  if (y < glass.top) return '扔高了，把角度调低些，或少用点力。';
  return x < glass.left ? '落点偏左，把角度调低些。' : '落点偏右，把角度调高些。';
}

const controls = `
  <div class="deck aim">
    <div class="row">
      <div class="msg" role="status"></div>
      <div class="push note"><kbd>↑</kbd> <kbd>↓</kbd> 角度　<kbd>←</kbd> <kbd>→</kbd> 力度</div>
    </div>
    <div class="row adjust">
      <span>角度</span><button aria-label="减小角度" data-step="down">−</button>
      <b class="angle"></b><button aria-label="增大角度" data-step="up">＋</button>
      <span>力度</span><button aria-label="减小力度" data-step="left">−</button>
      <b class="power"></b><button aria-label="增大力度" data-step="right">＋</button>
      <button class="btn primary push">投掷<kbd>空格</kbd></button>
    </div>
  </div>`;
const css = `
.episode .aim .adjust {margin-top:.86cqw;gap:.7cqw}
.episode .aim .adjust b {width:6.2cqw;text-align:center;font-family:Georgia,serif;letter-spacing:0}
.episode .aim .adjust span {color:var(--gold);margin-right:.6cqw}
.episode .aim .adjust span:nth-of-type(2) {margin-left:4.3cqw}
.episode .aim [data-step] {width:4.3cqw;height:3.8cqw;border:1px solid #967352;background:#282b41;font:bold 1.9cqw Georgia}
.episode .aim .primary {width:19cqw}
`;

function stone(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.fillStyle='#17152b';
  ctx.fillRect(-5,-2,10,5); ctx.fillRect(-3,-4,6,8);
  ctx.fillStyle='#897d79'; ctx.fillRect(-4,-1,8,3); ctx.fillRect(-2,-3,5,5);
  ctx.fillStyle='#e2c5a1'; ctx.fillRect(-2,-3,4,1); ctx.fillRect(-3,-2,2,2);
  ctx.restore();
}

function sight(ctx, t) {
  const gap = 3 + Math.round(Math.sin(t*4));
  for (const sx of [-1,1]) for (const sy of [-1,1]) {
    ctx.save();
    ctx.translate(300+sx*(41+gap),112+sy*(23+gap));
    ctx.scale(-sx,-sy);
    ctx.fillStyle='#26192a';ctx.fillRect(-1,-1,12,4);ctx.fillRect(-1,-1,4,12);
    ctx.fillStyle='#ffdb75';ctx.fillRect(0,0,10,2);ctx.fillRect(0,0,2,10);
    ctx.restore();
  }
  ctx.fillStyle='#fff2ac';
  ctx.fillRect(299,107,2,10);ctx.fillRect(295,111,10,2);
}

function fragments(ctx, point, age) {
  for (let i=0; i<35; i++) {
    const vx = Math.sin(i*5)*(20+i%11*9), vy = -(i*29%103);
    const start = point.y + vy*age+165*age*age;
    const x = Math.round(point.x+vx*Math.min(age,.85));
    const floor = 155 + i%5*3;
    const y = Math.round(Math.min(start,floor));
    ctx.fillStyle = ['#fbffff','#99dbed','#c3ebff'][i%3];
    ctx.fillRect(x,y,2+i%3,y===floor?1:2);
    if (y<floor) ctx.fillRect(x+1,y-1,1,4);
  }
}

export default function mount(host) {
  const {find, canvas, on, run} = stage(host, '用石头砸碎商店的橱窗玻璃', controls, css);
  const message = find('.msg'), fire = find('.primary');
  const hint = '向左下方拖动，瞄准后松手。也可用按钮微调。';
  const knobs = [...host.root.querySelectorAll('[data-step]'),fire];
  let angle=45, power=71, phase='aim', age=0, drag=null, shots=0;
  let impact;
  canvas.style.cursor='crosshair';
  function update() {
    find('.angle').textContent = angle+'°';
    find('.power').textContent = power+'%';
    message.textContent=drag?.ready?'把金色方块对准橱窗，再松手。':hint;
  }
  update();

  function adjust(dir) {
    if (phase!=='aim' || drag) return;
    angle=clamp(angle+(dir==='up'?2:dir==='down'?-2:0),28,67);
    power=clamp(power+(dir==='right'?2:dir==='left'?-2:0),55,100);
    update();
  }
  function launch() {
    if (phase!=='aim'||drag) return;
    age=0; phase='flight'; shots++;
    knobs.forEach(b=>b.disabled=true);
    host.sound.play('step');
    message.textContent='石头朝橱窗飞去。';
  }
  for(const button of knobs) {
    on(button,'click',button===fire ? launch : () => adjust(button.dataset.step));
  }

  on(canvas,'pointerdown',e=>{
    if (phase!=='aim' || drag || e.button!==0) return;
    const b=canvas.getBoundingClientRect();
    const scale=480/b.width;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,scale,angle,power,
      startX:(e.clientX-b.left)*scale,startY:(e.clientY-b.top)*scale};
    canvas.setPointerCapture(e.pointerId);
  });
  function pull(e) {
    if (e.pointerId!==drag?.id) return;
    const dx=(drag.x-e.clientX)*drag.scale, dy=(e.clientY-drag.y)*drag.scale;
    drag.ready=dx>3 && dy>3 && Math.hypot(dx,dy)>12;
    drag.dx=dx;drag.dy=dy;
    if (!drag.ready) {
      angle=drag.angle; power=drag.power;
    } else {
      angle=clamp(Math.round(Math.atan2(dy,dx)*180/Math.PI),28,67);
      power=clamp(Math.round(Math.hypot(dx,dy)*1.5),55,100);
    }
    update();
  }
  function resetDrag() {
    if (!drag) return;
    angle=drag.angle; power=drag.power; drag=null; update();
  }
  on(canvas,'pointermove',pull);
  on(canvas,'pointerup',e=>{
    if (e.pointerId!==drag?.id) return;
    pull(e);
    const ready=drag.ready;
    drag=null;
    if(ready) launch();
  });
  on(canvas,'lostpointercapture',resetDrag);
  on(window,'blur',resetDrag);

  function frame(ctx,t,dt) {
    age+=dt;
    if (phase==='flight') {
      impact=trajectory(angle,power,Math.min(age,flight));
      if (age>=flight || impact.y>=186) {
        phase=hit(impact)?'broken':'miss'; age=0;
        host.sound.play(phase==='broken'?'glass':'fall');
        message.textContent=phase==='broken'?'玻璃碎了一地。':advice(impact);
      }
    } else if (phase==='miss' && age>.64) {
      phase='aim';
      knobs.forEach(b=>b.disabled=false);
    } else if (phase==='broken' && age>1.3) {
      host.complete({shots}); return;
    }
    drawStreet(ctx,'window',t,{brokenWindow:phase==='broken'});
    if (phase!=='broken') sight(ctx,t);
    const throwing=phase==='flight' && age<.32;
    ctx.save();ctx.translate(throwing?89:84,181);ctx.scale(2,2);
    drawActor(ctx,'soapy',0,0,'right',throwing?1:0,t);
    ctx.restore();
    if (throwing || phase==='aim') {
      ctx.fillStyle='#20223a';ctx.fillRect(87,155,throwing?22:12,7);
      ctx.fillStyle='#596883';ctx.fillRect(87,155,throwing?22:12,2);
      ctx.fillStyle='#f0ac73';ctx.fillRect(throwing?108:98,155,5,5);
    }
    if (phase==='aim') {
      const end=trajectory(angle,power);
      for (let i=1;i<22;i++) {
        const p=trajectory(angle,power,(i+(t*2%1))*flight/22);
        if (p.y>186) break;
        const x=Math.round(p.x),y=Math.round(p.y);
        ctx.fillStyle='#1613279c';ctx.fillRect(x-1,y-1,4,4);
        ctx.fillStyle=i>17?'#ffe6a8b0':'#ffe6a8';ctx.fillRect(x,y,2,2);
      }
      const x=Math.round(end.x),y=Math.min(186,Math.round(end.y));
      ctx.fillStyle='#241c2c';ctx.fillRect(x-4,y-4,9,9);
      ctx.fillStyle='#ffcd73';ctx.fillRect(x-3,y-3,7,7);
      ctx.fillStyle='#392739';ctx.fillRect(x-1,y-1,3,3);
      stone(ctx,origin.x,origin.y);
      if (drag?.ready) {
        const n=Math.ceil(Math.hypot(drag.dx,drag.dy)/4);
        for (let i=0;i<=n;i++) {
          const px=Math.round(drag.startX-drag.dx*i/n),py=Math.round(drag.startY+drag.dy*i/n);
          ctx.fillStyle='#211728';ctx.fillRect(px-1,py-1,4,4);
          ctx.fillStyle='#ffca72';ctx.fillRect(px,py,2,2);
        }
        stone(ctx,drag.startX-drag.dx,drag.startY+drag.dy);
      }
    } else if (phase==='flight') {
      stone(ctx,impact.x,impact.y);
    } else if (phase==='broken') {
      if (age<.08) {ctx.fillStyle='#f5ffffad';ctx.fillRect(259,89,83,47);}
      fragments(ctx,impact,age);
    } else {
      const bounce=Math.abs(Math.sin(age*9))*(1-age/.65);
      stone(ctx,impact.x+age*19,Math.min(186,impact.y+350*age*age)-bounce*10);
    }
  }
  return run(frame,(key,confirm)=>{
    if (confirm) launch();
    else if (key.startsWith('arrow')) adjust(key.slice(5));
    else return false;
    return true;
  });
}
