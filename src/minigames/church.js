import { drawPlace } from '../art/places.js';
import { drawActor } from '../art/actors.js';
import { stage } from './stage.js';
import { sparkle } from './touch.js';
import { createFoley } from './foley.js';
import { flashback } from '../scene.js';

// Scale degrees 1, 2, 3, 5, 7 in D major, from the game's church theme.
// The numbers on the keyboard refer to physical keys, not scale degrees.
const pitches=[62,64,66,69,73];
const phrases=[[1,3,4],[5,4,3,2],[4,5,4,3,1]];
const colors=['#ffbb90','#ffe399','#9fe7d5','#a4cffb','#e1abff'];
const controls=`
  <div class="deck hymn">
    <div class="row">
      <b class="phrase"></b><span class="msg" role="status"></span>
      <button class="again push">重听 <kbd>R</kbd></button>
      <button class="hint">提示 <kbd>H</kbd></button>
    </div>
    <div class="row keyboard">
      ${pitches.map((_,i)=>`<button class="organ key${i+1}" style="--glass:${colors[i]}" aria-label="数字 ${i+1}">${i+1}</button>`).join('')}
    </div>
  </div>`;
const css=`
.episode .hymn .row:first-child button{padding:.38cqw .86cqw;color:#ffdda1;border:1px solid #97775e}
.episode .hymn .keyboard{margin-top:.86cqw;gap:.55cqw}
.episode .hymn .organ{flex:1;position:relative;height:5.5cqw;background:linear-gradient(#b19887,#ffefcd 60%);
  color:#342433;font:bold 2.2cqw Georgia;box-shadow:inset 0 -.54cqw #af8768;border:.12cqw solid #e6c192}
.episode .hymn .organ:before{content:'';position:absolute;top:0;left:0;right:0;height:.65cqw;background:var(--glass)}
.episode .hymn .organ.lit{transform:translateY(.3cqw);background:var(--glass);box-shadow:0 0 1.4cqw var(--glass),inset 0 -.28cqw #fff9}
.episode .hymn .organ.wrong{background:#ef8276;box-shadow:inset 0 -.34cqw #9c433e}
.episode .hymn .organ.guide{outline:.3cqw solid #ffcb77;outline-offset:.12cqw}
.episode .hymn .organ:disabled{opacity:.74}
.episode .hymn .organ.lit:disabled{opacity:1}
`;

function scene(c,t,active,age,round,progress,finished) {
  drawPlace(c,'church',t);
  drawActor(c,'soapy',249,177,'up',0,t);
  const glow=c.createRadialGradient(300,72,5,300,72,finished?145:78);
  const color=colors[active-1]||'#e6bdff';
  glow.addColorStop(0,color+(active||finished?'aa':'33'));
  glow.addColorStop(1,color+'00');
  c.fillStyle=glow;c.fillRect(150,0,300,205);
  // The length of the phrase stays visible even with audio muted.
  const n=phrases[round].length;
  for(let i=0;i<n;i++) {
    const x=120+(i-(n-1)/2)*19, y=108;
    c.fillStyle='#17152c';c.fillRect(x-7,y-7,14,14);
    c.fillStyle=i<progress?colors[phrases[round][i]-1]:'#80749a';
    c.fillRect(x-5,y-5,10,10);
    if(i>=progress){c.fillStyle='#24253e';c.fillRect(x-4,y-4,8,8);}
  }
  for(let i=0;i<24;i++){
    const x=Math.round(150+i*11+Math.sin(t+i)*5),y=168-Math.floor((t*9+i*35)%123);
    c.fillStyle=i%2?'#fff6cda6':'#f4bcf6ad';c.fillRect(x,y,1,2);
  }
  if(active){
    sparkle(c,300,72,age,39);
    const x=261+active*5,y=144-Math.round(age*45)-active*3;
    c.fillStyle=color;c.fillRect(x,y,5,4);c.fillRect(x+4,y-9,2,10);c.fillRect(x+5,y-9,4,2);
  }
}

export default function mount(host) {
  const {find,on,run}=stage(host,'跟着琴声，在心里哼这首赞美诗',controls,css);
  const fx=createFoley(host.sound,host.signal);
  const keys=pitches.map((_,i)=>find('.key'+(i+1)));
  const msg=find('.msg'), hint=find('.hint'), again=find('.again');
  let round=0, progress=0, phase='listen', timer=0, demo=0, age=1;
  let active=0, wrong=false, assist=false, selected=1, mistakes=0;
  // Keep the street music from playing over the hymn.
  const track=host.sound.id;
  host.sound.scene?.('organ');
  host.signal.addEventListener('abort',()=>{
    if(host.sound.id==='organ')host.sound.scene(track);
  },{once:true});

  function update() {
    const input=phase==='answer';
    again.disabled=!input;hint.disabled=!input;
    find('.phrase').textContent='第 '+(round+1)+' 句　'+progress+' / '+phrases[round].length;
    for(const [i,key] of keys.entries()) {
      key.disabled=!input;
      key.classList.toggle('lit',active===i+1);
      key.classList.toggle('wrong',active===i+1&&wrong);
      key.classList.toggle('guide',input&&selected===i+1);
    }
  }
  function note(k,miss=false) {
    active=k;wrong=miss;age=0;
    fx('organ',pitches[k-1]-69);
  }
  function listen() {
    phase='listen';timer=.48;demo=0;active=0;
    msg.textContent='先听一遍，记住数字亮起的顺序。';
    update();
  }
  function prompt() {
    phase='answer';
    msg.textContent=progress?'从第 '+(progress+1)+' 个音接着哼。':'按刚才的顺序点数字，或按数字键 1 至 5。';
    update();
  }
  function reveal() {
    if(phase!=='answer')return;
    assist=true;
    selected=phrases[round][progress];
    msg.textContent='下一个音选 '+selected+'。点金框里的数字，或按空格。';
    update();
  }
  function play(k) {
    if(phase!=='answer')return;
    selected=k;
    const miss=k!==phrases[round][progress];
    note(k,miss);
    if(miss) {
      mistakes++;
      msg.textContent='走音了，从这个音接着哼。按 H 看提示。';
    } else if(++progress===phrases[round].length) {
      phase=round===phrases.length-1?'finish':'pause';timer=phase==='finish'?1.8:1.1;
      msg.textContent=['窗台上，母亲刚换了一瓶玫瑰。','窗外有人吹着口哨，催他快点下楼。','马车停在门前。那份差事，他还记得。'][round];
    } else msg.textContent='这一句还剩 '+(phrases[round].length-progress)+' 个音。';
    if(assist&&phase==='answer')reveal();
    else update();
  }
  keys.forEach((key,i)=>on(key,'click',()=>play(i+1)));
  on(again,'click',()=>{if(phase==='answer')listen();});
  on(hint,'click',reveal);
  listen();
  return run((c,t,dt)=>{
    age+=dt;timer-=dt;
    if(active&&age>=.48){active=0;update();}
    if(timer<=0) {
      if(phase==='finish')return host.complete({mistakes});
      if(phase==='pause') {
        round++;progress=0;assist=false;selected=1;listen();
      } else if(phase==='listen') {
        if(demo<phrases[round].length) {
          const k=phrases[round][demo++];
          note(k);timer=.72;
          msg.textContent='记住数字亮起的顺序　'+k;
          update();
        } else if(assist) {phase='answer';reveal();}
        else prompt();
      }
    }
    scene(c,t,active,age,round,progress,phase==='finish');
    if(phase==='pause'||phase==='finish'){
      c.save();
      c.globalAlpha=Math.min(1,age*4,Math.max(0,timer*3));
      flashback(c,['memory','friends','merchant'][round],t);
      c.restore();
    }
  },(key,confirm,repeat)=>{
    if(repeat||phase!=='answer')return false;
    if(confirm)play(selected);
    else if(/^[1-5]$/.test(key))play(Number(key));
    else if(key==='h')reveal();
    else if(key==='r')listen();
    else if(key==='arrowleft'||key==='arrowright') {
      selected=1+(selected+(key==='arrowleft'?3:5))%5;update();
    } else return false;
    return true;
  });
}
