import { tasks, target } from './dressing.js';
import { sparkle } from '../touch.js';

const icons=[
  'M2 16h20v2H2zM5 15l1-9 3-2h6l3 2 1 9M6 11h12',
  'M3 15L16 2l3 3L6 18zM7 17l4 4m-1-7 4 4m-1-7 4 4m-1-7 4 4',
  'M8 3h8l-2 5h-4zM10 8l-2 10 4 4 4-4-2-10',
  'M3 15l3-5 4 1 2-7 3 1-1 7 5 2v6zM6 16l1-2m2 3 1-3m2 4 1-3m2 4 1-2',
  'M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M9 9h1m4 0h1m-6 6h1m4 0h1'
];

export const content=`
  <aside class="valet">
    <div class="clockface"><svg viewBox="0 0 32 36" aria-hidden="true">
      <path d="M12 2h8m-4 0v5m-11 2L8 6m16 0 3 3"/>
      <circle cx="16" cy="20" r="13"/><path d="M16 10v1m0 18v1M6 20h1m18 0h1"/>
      <path class="hand" d="M16 20v-8"/></svg>
      <strong></strong><span></span>
    </div>
    <div class="polish"><b>体面值</b><div>${'<i></i>'.repeat(5)}</div><strong>0</strong></div>
    <div class="duties">${tasks.map(({title},i)=>`
      <button class="duty duty-${i}" aria-label="${i+1} ${title}">
        <small>${i+1}</small><svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>
        <span>${title}</span><em></em>
      </button>`).join('')}
    </div>
  </aside>
  <section class="deck mirror-deck">
    <div class="row">
      <div aria-live="polite"><b></b><p class="msg"></p></div>
      <button class="btn push practice">不限时 <kbd>T</kbd></button>
      <button class="btn primary action"></button>
    </div>
  </section>`;

export const css=`
.valet {position:absolute;right:3%;top:14.2%;width:31.6%;height:66%;padding:1.8cqw 2.12cqw;
  color:#fff6de;background:linear-gradient(145deg,#302436fa,#151729 48%,#1f1a29f7);
  border:.18cqw solid #f6c979;box-shadow:0 0 0 .38cqw #301c25,0 1.2cqw 1.5cqw #100d1b70,
    inset 0 0 0 .48cqw #291d2b,inset 0 0 0 .6cqw #ac774d;display:flex;flex-direction:column}
.valet:before,.valet:after {content:"";position:absolute;left:50%;width:1.4cqw;height:1.4cqw;
  transform:translateX(-50%) rotate(45deg);background:#e7a552;border:.14cqw solid #ffe2a1;box-shadow:inset 0 0 0 .25cqw #6a3a29}
.valet:before {top:-.9cqw}.valet:after {bottom:-.9cqw}
.clockface,.polish,.polish>div,.duty {display:flex;align-items:center}
.clockface {gap:1.5cqw;justify-content:center;height:6.5cqw;color:#ffda8f;border-bottom:.1cqw solid #976b4d;padding-bottom:.72cqw}
.clockface strong {font:bold 3.45cqw/1 Georgia,serif;font-variant-numeric:tabular-nums;min-width:6.55cqw}
.clockface span {font-size:1.44cqw;color:#ffebce}
.clockface svg {width:3.6cqw;height:4cqw}
.clockface .hand {transform-origin:16px 20px;stroke-width:2.4}
.clockface.urgent,.clockface.urgent span {color:#ff9360}
.polish {gap:1.28cqw;height:5.05cqw;color:var(--gold)}
.polish b {font:700 1.64cqw var(--serif);letter-spacing:.11em}
.polish>div {flex:1;gap:.28cqw}
.polish i {flex:1;background:#473741;height:1.05cqw;transform:skew(-15deg)}
.polish .full {background:linear-gradient(#fff0a7,#ffb953);box-shadow:0 0 .7cqw #ffb04466}
.polish strong {font:bold 2.1cqw Georgia;min-width:3.65cqw;text-align:right}
.duties {flex:1;display:grid;grid-template-rows:repeat(5,1fr);gap:.36cqw}
.duty {font-size:1.57cqw;border:.1cqw solid #c79a6c28;background:#ffffff06;letter-spacing:.12em;gap:1.35cqw;padding:0 1.22cqw}
.duty small {font:italic 1.54cqw Georgia;color:#c1a57e}
.duty svg {width:2.34cqw;height:2.34cqw;stroke:#efc584;stroke-width:1.6}
.duty em {margin-left:auto;font:700 1.4cqw sans-serif;color:var(--gold);letter-spacing:0}
.duty.current,.duty:hover:enabled {background:linear-gradient(90deg,#ac553f7a,#93473032);border-color:#ffcb73;color:#ffdf94}
.duty.done {opacity:1;color:#a2e2c1}
.duty.done em {font-size:1.8cqw;color:#a5ffc5}
.duty.done svg {stroke:#a2e2c1}
.mirror-deck .msg {margin-top:.22cqw}
.mirror-deck .action {min-width:15cqw}
.mirror-deck .practice {font-size:1.49cqw;min-height:4.1cqw}
.mirror-deck .practice kbd {margin-left:.6cqw}
.mirror-deck .practice[hidden]+.action {margin-left:auto}
.episode .mirror-deck {bottom:3.25%;padding:1.18cqw 2.2cqw}
.episode.reveal :is(.hud,.valet,.mirror-deck){display:none}
`;

function guide(c,x,y,i,t) {
  const angle=[-Math.PI/2,0,-Math.PI*.59,0,0][i];
  const wave=(1-Math.cos(t*5))*.5;
  c.save();
  c.translate(Math.round(x),Math.round(y));
  // Brackets leave enough space for the fabric itself to remain visible.
  const u=i===3?19:10, v=i===3?13:i===4?6:8;
  for(const dx of [-1,1]) for(const dy of [-1,1]) {
    for(let n=1;n>=0;n--){
      c.fillStyle=n?'#312135':'#ffde74';
      c.fillRect(dx*u,dy*v+n,-dx*5,-dy*2);
      c.fillRect(dx*u,dy*v+n,-dx*2,-dy*4);
    }
  }
  if(i===4){
    c.translate(23+Math.floor(wave*3),0);c.rotate(Math.PI);
  } else {
    c.rotate(angle);
    c.translate((i===3?24:14)+Math.floor(wave*6),0);
  }
  c.fillStyle='#281828';c.fillRect(-2,-3,11,7);
  for(let k=0;k<=6;k++)c.fillRect(4+k,k-6,2,13-2*k);
  c.fillStyle='#ffde74';c.fillRect(-1,-1,7,3);
  for(let k=0;k<=4;k++)c.fillRect(5+k,k-4,1,9-2*k);
  c.restore();
}

// The same little gold type as the highlights on the list, drawn on the pixel grid.
const twenty=['00001110111','01000010101','11101110101','01001000101','00001110111'];
function points(c,x,y,age) {
  const u=Math.round(x+24),v=Math.round(y-6-age*19);
  c.save();
  c.globalAlpha=Math.min(1,(.75-age)*3);
  for(let bg=1;bg>=0;bg--){
    c.fillStyle=bg?'#331827':'#ffe390';
    twenty.forEach((row,j)=>{
      for(let i=0;i<row.length;i++) if(row[i]==='1')
        c.fillRect(u+2*i-bg,v+2*j-bg,2+bg*2,2+bg*2);
    });
  }
  c.restore();
}

function glint(c,x,y,t) {
  if(t<=0 || t>=.39) return;
  const s=Math.round(Math.sin(t*Math.PI/.39)*8);
  c.fillStyle='#ffc15f';c.fillRect(x-2,y-2,5,5);
  c.fillStyle='#fff6c7';c.fillRect(x-s,y,s*2+1,1);c.fillRect(x,y-s,1,s*2+1);
  c.fillRect(x-1,y-1,3,3);
}

// Keep the handoff to the next gesture visible through a short burst of gold.
export function feedback(c,t,view) {
  const {state,selected,over,phase,flashes}=view;
  if(phase==='ready'||phase==='playing') {
    const i=over===-1?selected:over;
    const pos=target(state,i);
    guide(c,pos.x,pos.y,i,t);
  }
  if(phase==='won') {
    const age=t-view.wonAt;
    glint(c,143,71,age-.18);
    glint(c,190,153,age-.39);
    glint(c,246,158,age-.55);
  }
  for(const f of flashes){
    const age=t-f.time;
    sparkle(c,f.x,f.y,age,f.full?24:13);
    if(f.full) points(c,f.x,f.y,age);
    if(f.dust && age<.55){
      c.save();
      c.globalAlpha=1-age/.55;
      for(let i=0;i<18;i++){
        c.fillStyle=i%2?'#bbaca1':'#f0d79c';
        const x=f.x+Math.sin(i*4.5)*(12+age*63);
        const y=f.y+Math.cos(i*2)*9-age*(21+i*2);
        c.fillRect(Math.round(x),Math.round(y),2,2);
      }
      c.restore();
    }
  }
}
