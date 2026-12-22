import { hymn, marchBpm } from './motifs.js';

// Voicings are written from the bass up. The inversions let the bass keep
// walking even when the chord stays put.
const chords = {
  D:[38,50,57,66], Df:[42,50,57,62], Dmaj:[38,49,57,66],
  D7:[38,48,54,57], Dm:[38,50,57,65],
  G:[43,50,59,62], Gm:[43,50,58,62], G7:[43,53,59,62],
  Gmaj:[43,54,59,62], Gm6:[43,52,58,62],
  C:[36,52,55,60], C7:[36,52,58,60], Cm:[36,51,55,62],
  Cm7:[36,51,58,63],
  A:[45,52,57,61], A7:[45,52,55,61], Am:[45,52,60,64],
  Asus:[45,50,55,62], Bm:[35,50,54,61],
  Em:[40,52,55,59], Em7:[40,50,55,59],
  Fs7:[42,52,58,61], F:[41,48,57,60], F7:[41,51,57,60], Fm:[41,48,56,60],
  Bb:[34,50,53,58], Bbd:[38,50,53,58], Bb7:[34,50,56,62],
  Eb:[39,51,55,58], Ebg:[43,51,58,63], Eb6:[39,48,55,58],
  Ab:[44,51,56,60], Abm:[44,51,59,63], Adim:[45,51,54,60],
};

// A column is one eighth note. Zero continues the previous note, -1 releases
// it. Each arrangement determines articulation, accents and orchestration.
function piece(title, bpm, columns, chart, arrange, {loop=true, swing=0, delay=0}={}) {
  const unit=30/bpm, events=[];
  // Match the score to the existing footsteps, wind, and glass effects.
  const musicGain=1.45;
  const seconds = tick => unit * (tick + (tick%2===1 ? swing : 0));
  chart.forEach(([symbol,...melody], bar) => {
    const chord=chords[symbol];
    const note=(voice, pitch, start, span, level)=>{
      const at=seconds(start);
      events.push([delay+bar*columns*unit+at,voice,pitch,seconds(start+span)-at,level*musicGain]);
    };
    const play=(voice, level, gate=1)=>{
      melody.forEach((n,i)=>{
        if (n<=0) return;
        let end=i+1;
        while (end<columns && !melody[end]) end++;
        const accent=i===0 ? 1 : i%2 ? .83 : .93;
        note(voice,n,i,Math.min(end-i,gate),level*accent);
      });
    };
    const pad=(voice, level, start=0, span=columns-start, tones=chord)=>{
      tones.forEach((n,i)=>note(voice,n,start,span,level*(i===0?1.45:1)));
    };
    arrange({bar,chord,note,play,pad});
  });
  events.sort((a,b)=>a[0]-b[0]);
  return {title,bpm,loop,length:delay+columns*unit*chart.length,events};
}

const [opening,answer,closing]=hymn;

const menu=piece('暮色里的纽约',72,8,[
  ['D',opening[0],0,opening[1],0,opening[2]], ['Dmaj',0,0,68,69,73,0,69],
  ['Bm',66,0,0,0,62,0,61], ['Gmaj',59,0,0,0,-1,0,62,64],
  ['Em7',67,0,66,64,62], ['A7',61,0,0,0,64,0,69],
  ['Df',66,0,0,0,62,0,59], ['Gmaj',57,0,0,0,-1],
  ['G',71,0,69,0,67,0,66], ['Dmaj',64,0,66,0,69],
  ['Em7',67,0,0,0,64,0,62], ['Asus',61,0,62,0,64,0,-1]
],({bar,chord:c,note,play})=>{
  play('felt',.126,5);
  note('felt',c[0],0,6,.092);
  [1,2,3,2].forEach((v,i)=>note('felt',c[v],1+i*2,2.4,.042-i*.004));
  if (bar>=2) note('strings',c[1],0,7.7,.036);
  if (bar%4===3) note('celesta',c[3]+12,4,3,.039);
});

// The descending half-step on the bench returns, slower, on the walk home.
const bench=[0,0,70,0,69,0,65];
const park=piece('长椅上的枯叶',66,8,[
  ['Bb',...bench], ['Gm',62,0,0,0,-1], ['Eb',0,0,63,0,67,0,65], ['F7',60,0,0,0,-1],
  ['Gm',0,0,62,0,65,0,67], ['Bbd',69,0,70,0,65], ['Cm7',63,0,62,0,60], ['F7',57,0,0,-1],
  ['Bb',...bench], ['Dm',62,0,0,0,60,0,57], ['Eb',58,0,0,-1], ['F7',0,0,60,0,63,0,-1]
],({bar,chord:c,note,play})=>{
  play(bar<8?'clarinet':'felt',bar<8?.057:.115,4);
  note('felt',c[0],0,6,.101);
  note('felt',c[2],1,4,.061);
  note('strings',c[1],.5,7,.042);
  if (bar%2) {
    note('felt',c[3],4,2,.077);
    note('celesta',c[2]+12,6,1.8,.036);
  }
});

const plan=piece('上岛的好办法',89,8,[
  ['Bb',0,0,62,65,70,0,69,67], ['Gm',65,0,0,0,62,0,-1],
  ['Cm',63,0,67,0,72,0,70,67], ['F7',69,0,65,0,60],
  ['Bbd',62,65,70,0,74,0,72,70], ['Eb',67,0,0,-1,63,65,67],
  ['Cm7',60,0,63,0,67,0,65,63], ['F7',60,0,-1,0,57,0,60]
],({bar,chord:c,note,play})=>{
  play(bar%4<2?'clarinet':'piano',bar%4<2?.067:.125,1.8);
  note('bass',c[0],0,2,.11);
  note('pizz',c[1],4,1.5,.109);
  for (const i of [2,6]) note('felt',c[i===2?2:3],i,1.8,.078);
},{swing:.22});

function waltz({bar,chord:c,note,pad},voice) {
  note('bass',c[0],0,2.5,.126);
  pad(voice,.044,2,1.25,c.slice(1));
  if (bar%4!==3) pad(voice,.031,4,1.1,c.slice(1));
  else note('pizz',c[2],4,1,.072);
}

const restaurant=piece('野鸭与白葡萄酒',107,6,[
  ['Eb',67,0,70,75,74,72], ['Bb7',70,0,65,0,62], ['Fm',65,0,68,72,75,77], ['Bb7',74,0,70],
  ['Eb',79,0,77,75,74,72], ['Ebg',70,0,67,0,63], ['F7',65,69,72,0,75], ['Bb7',74,0,0,0,70,68],
  ['Ab',72,0,75,0,80], ['Abm',71,0,75,0,80], ['Ebg',79,77,75,74,75,70], ['C7',76,0,72],
  ['Fm',68,0,72,0,77], ['Bb7',74,72,70,68,65,62], ['Eb',63,0,67,0,70], ['Bb7',68,0,65,0,62,65]
],part=>{
  const {bar,chord:c,note,play}=part;
  waltz(part,'piano');
  play(bar>=8 && bar<14?'clarinet':'piano',bar>=8 && bar<14?.061:.134,3.8);
  if (bar%4===1 || bar>=8) note('strings',c[2],0,5.8,.04);
  if (bar%4===3) note('celesta',c[3]+12,2,2,.036);
});

const shoes=piece('领班往下一瞧',99,6,[
  ['Eb',75,0,70,67,63,0], ['Adim',60,0,54,0,51], ['Bb7',0,0,50,0,53], ['Eb',51,0,-1]
],({bar,chord:c,note,play})=>{
  play(bar===1?'clarinet':'pizz',bar===1?.072:.155,1.4);
  if (bar!==2) note('bass',c[0],0,1.8,.138);
  if (bar===3) note('pizz',63,1,2,.066);
},{loop:false,delay:.24});

const windowScore=piece('玻璃那一面',94,8,[
  ['Cm',0,0,67,-1,0,63,62,60], ['G7',59,0,-1,0,0,0,55],
  ['Cm',0,0,63,67,72,0,71,67], ['Fm',68,0,-1,0,0,65,63,60],
  ['Ab',0,0,60,-1,0,63,67,68], ['G7',71,0,-1,0,67,0,62],
  ['Cm',0,0,63,62,60,0,55], ['G7',59,0,-1,0,0,0,62,65],
  ['Fm',68,0,72,0,0,0,67,65], ['Cm',63,0,60,0,-1,0,55],
  ['Adim',0,0,60,63,66,0,63], ['G7',62,0,59,0,-1]
],({bar,chord:c,note,play})=>{
  play('clarinet',.071,1.45);
  note('bass',c[0],0,1.7,.12);
  note('pizz',c[2],1,1,.107);
  note('pizz',c[1],4,1.6,.112);
  if (bar%2) note('celesta',c[3]+12,3,1.2,.058);
  if (bar>=4) note('brush',0,6,1,.049);
},{swing:.18});

const chase=piece('赶电车的人',143,8,[
  ['Cm',0,67,72,75,74,72,71,67], ['G7',65,67,71,74,77,0,74,71],
  ['Cm',72,75,79,0,75,72,67,63], ['Ab',60,63,68,72,75,0,72,68],
  ['Fm',65,68,72,77,75,72,68,65], ['G7',62,65,67,71,74,77,74,71],
  ['Cm',72,0,67,63,60,0,55], ['Cm',48,0,-1]
],({bar,chord:c,note,play,pad})=>{
  play(bar<6?'clarinet':'piano',bar<6?.08:.14,1);
  for(const i of bar===7?[0]:[0,4]) {
    note('bass',i?c[1]:c[0],i,1.6,.12);
    if(bar!==7) pad('pizz',.065,i+2,1,c.slice(2));
  }
},{loop:false});

// The diner's right hand anticipates the beat while the left hand strides.
const diner=piece('再来一块馅饼',115,8,[
  ['Eb6',0,67,70,72,0,70,67,63], ['C7',64,0,67,70,0,72,70,67],
  ['Fm',0,65,68,72,0,68,65,63], ['Bb7',62,0,65,68,0,70,68,65],
  ['Eb',67,0,70,75,0,74,72,70], ['G7',71,0,74,77,0,74,71,67],
  ['Cm',0,67,72,75,0,72,70,67], ['Bb7',65,0,-1,62,65,68,70,74],
  ['Ab',75,0,72,68,0,72,75,77], ['Abm',0,75,71,68,0,71,75,77],
  ['Ebg',79,0,75,70,0,67,70,75], ['C7',76,0,72,70,0,67,64,60],
  ['Fm',65,68,72,77,0,75,72,68], ['Bb7',70,68,65,62,0,65,68,70],
  ['Eb6',75,0,-1,70,0,67,63], ['Bb7',0,62,65,68,70,0,-1]
],({bar,chord:c,note,play,pad})=>{
  play('piano',.149,1.65);
  for (const i of [0,4]) {
    note('bass',i?c[1]:c[0],i,1.85,.132);
    if (bar!==7) {
      pad('piano',.047,i+2,1.1,c.slice(1));
      note('brush',0,i+2,.65,.053);
    }
  }
  if (bar>=8 && bar<14) note('clarinet',c[2],1,2.7,.037);
},{swing:.17});

const pavement=piece('左耳先着地',75,8,[
  ['Eb',0,0,43,0,46,0,51], ['Adim',54,0,57,0,60,0,-1],
  ['Bb7',0,0,65,0,62,0,56], ['Eb',55,0,-1,0,51]
],({bar,chord:c,note,play})=>{
  play(bar>=2?'clarinet':'pizz',bar>=2?.061:.155,1.7);
  if (bar) note('bass',c[0],0,2,.112);
  if (bar===3) note('felt',39,4,3.5,.11);
},{loop:false,delay:.32});

// Two speakers trade short phrases across the shop window.
const lady=piece('橱窗前的搭讪',91,6,[
  ['F',0,0,65,67,69,72], ['C7',70,0,67,0,64], ['F',0,0,60,65,69,72], ['Am',76,0,72,0,69],
  ['Dm',0,69,74,76,77,74], ['G7',71,0,67,0,65], ['C',64,67,72,0,76,74], ['C7',72,0,-1,0,70,67],
  ['Bb',0,0,65,70,74,77], ['Bbd',74,0,70,0,65], ['F',0,0,69,72,77,79], ['D7',78,0,74,0,72],
  ['Gm',70,0,67,69,70,74], ['C7',72,70,67,0,64], ['F',65,0,69,0,72], ['C7',0,0,70,0,67,64]
],({bar,chord:c,note,play})=>{
  play(bar%2?'clarinet':'piano',bar%2?.067:.133,1.85);
  note('bass',c[0],0,2.5,.126);
  note('pizz',c[1],2,1,.083);
  note('pizz',c[2],3,1.4,.1);
  if (bar%2===0) note('pizz',c[3],5,1,.074);
});

const arm=piece('好哇，迈克',118,6,[
  ['Bb',77,0,0,0,74,70], ['C7',76,0,0,0,72,70], ['Am',69,0,72,0,76], ['Dm',77,0,74],
  ['Gm',79,0,77,74,70,67], ['C7',64,0,67,0,70], ['F',69,0,65], ['C7',64,0,-1,0,60]
],part=>{
  waltz(part,'pizz');
  part.play('strings',.093,5);
  if (part.bar%2) part.note('clarinet',part.chord[3],2,2,.049);
});

// The last eighth of each two-beat step falls in the centre of the gold zone.
const theater=piece('百老汇街头加演',marchBpm,8,[
  ['Eb',63,0,67,70,0,67,70,75], ['Bb7',74,0,70,65,0,62,65,68],
  ['Bb7',70,0,68,65,0,62,65,70], ['Eb',67,0,63,70,0,67,70,75],
  ['Ab',72,75,77,80,0,77,75,72], ['Ebg',70,67,70,75,0,70,67,63],
  ['F7',65,69,72,75,0,72,69,65], ['Bb7',62,65,68,70,0,74,77,74],
  ['Eb',75,0,70,67,0,70,67,63], ['G7',62,0,65,67,0,71,74,77],
  ['Cm',75,0,74,72,0,67,63,60], ['C7',64,0,67,70,0,72,70,67],
  ['Fm',65,0,68,72,0,75,72,68], ['Bb7',65,0,68,70,0,74,77,74],
  ['Eb',75,0,70,67,0,63,67,70], ['Bb7',68,0,65,62,0,65,68,70]
],({bar,chord:c,note,play,pad})=>{
  const reed=bar>=8 && bar<12;
  play(reed?'clarinet':'brass',reed?.081:.11,1.25);
  for (const i of [0,4]) {
    note('kick',0,i,.6,.091);
    note('bass',i?c[1]:c[0],i,1.8,.146);
    pad('piano',.043,i+2,.86,c.slice(1));
    note('snare',0,i+3,.55,.128);
    note('pizz',c[3],i+3,1,.093);
  }
});

const stop=piece('让他们庆贺吧',74,8,[
  ['Eb',0,0,70,0,67,0,63], ['Cm',60,0,0,-1], ['Fm',0,0,56,0,60,0,63], ['G7',59,0,-1],
  ['Cm',55,0,0,0,51,0,48], ['Cm',0]
],({bar,chord:c,note,play})=>{
  play('clarinet',.057,2.85);
  if (bar && bar!==5) note('felt',c[0],0,5,.115);
  if (bar%2) note('pizz',c[2],4,1.6,.078);
},{loop:false,delay:.55});

const umbrella=piece('黑绸伞',104,6,[
  ['Gm',0,0,62,0,58,57], ['D7',54,0,-1,0,57,60],
  ['Gm',0,0,62,0,67,69], ['Cm',70,0,67,0,63,60],
  ['Adim',0,0,63,0,60,57], ['D7',54,0,-1,0,57,62],
  ['Gm',67,0,62,0,58,55], ['D7',54,0,-1,0,50],
  ['Eb',0,0,63,0,67,70], ['F7',69,0,65,0,63],
  ['Bb',0,0,62,0,65,70], ['D7',72,0,69,0,66],
  ['Gm',67,0,65,0,62,58], ['Cm',60,0,63,0,67,63],
  ['Adim',60,0,57,0,54,51], ['D7',50,0,-1,0,57,60]
],({bar,chord:c,note,play})=>{
  play(bar%4===3?'clarinet':'pizz',bar%4===3?.063:.154,1.42);
  note('bass',c[0],0,2,.13);
  note('pizz',c[2],1,1,.065);
  note('felt',c[1],3,1.8,.082);
  if (bar%2===0) note('celesta',c[3]+12,3,1,.036);
  if (bar>=8) note('strings',c[2],0,5.2,.031);
});

const dispute=piece('这把伞究竟是谁的',97,8,[
  ['Gm',67,0,70,69,67,-1], ['D7',0,0,54,57,60,0,62],
  ['Cm',72,0,70,67,63,-1], ['Gm',0,0,55,58,62,0,67],
  ['Eb',70,0,67,63,0,60,63], ['Adim',66,0,63,60,57,0,-1],
  ['D7',0,0,57,60,66,0,62], ['Gm',55,0,-1,0,0,0,50]
],({bar,chord:c,note,play})=>{
  play(bar%2?'pizz':'clarinet',bar%2?.158:.071,1.66);
  note('bass',c[0],0,2,.12);
  note('felt',c[2],2,2,.057);
  if (bar<6) note('felt',c[1],5,2,.073);
},{swing:.21});

const home=piece('往长椅走去',58,8,[
  ['Gm',...bench], ['Bbd',62,0,0,0,-1], ['Eb',0,0,63,0,67,0,65], ['Gm',62,0,0,-1],
  ['Gm6',0,0,58,0,57,0,55], ['Dm',53,0,0,0,-1], ['Em7',0,0,55,0,59,0,62], ['Asus',57,0,0,0,-1]
],({bar,chord:c,note,play})=>{
  play('felt',.109,4.5);
  note('strings',c[0],0,7.6,.055);
  note('felt',c[1],0,4,.07);
  if (bar%2) note('felt',c[2],5,2.6,.049);
},{delay:.46});

// Leave an audible breath between the organist's three phrases. The top
// voice is exactly what the player will be asked to remember.
const church=piece('紫窗里的赞美诗',62,8,[
  ['D',opening[0],0,opening[1],0,opening[2]], ['Df'],
  ['A',answer[0],0,answer[1],0,answer[2]], ['Em7',answer[3],0,0,0,0,-1],
  ['Dmaj',closing[0],0,0,0,closing[1]], ['Bm',closing[2],0,0,0,closing[3]],
  ['D',closing[4]], ['D']
],({bar,chord:c,note,play,pad})=>{
  play('organ',.078,7.85);
  // Keep the inner voices below the melody, with the pedal held through.
  pad('organ',bar===7?.017:.029,0,bar===7?5.9:7.8,[c[0],c[1],c[2]]);
  if (bar===1) note('organ',54,0,4.8,.032);
  if (bar===3 || bar===7) note('organ',bar===3?61:54,4,2,.025);
});

const memory=piece('母亲和窗台上的玫瑰',71,6,[
  ['Gmaj',74,0,71,0,69], ['Df',66,0,0,0,62], ['Em7',64,0,67,69,71], ['A',69,0,0,0,-1],
  ['Bm',66,0,69,0,73], ['Gmaj',71,0,67,0,66], ['D',62,0,66,0,69], ['A7',64,0,0,0,-1]
],({bar,chord:c,note,play})=>{
  play('celesta',.081,3.8);
  [0,1,2,3,2,1].forEach((v,i)=>note('felt',c[v],i,2.8,v===0?.093:.051));
  note('strings',c[1],.2,5.7,.034);
  if(bar%2===1) note('organ',c[2],0,4.6,.025);
});

const present=piece('冰凉的铁栏杆',56,8,[
  ['Bm',66,0,0,0,62], ['Fs7',61,0,0,-1], ['Gmaj',59,0,0,0,62], ['D',57,0,0,-1],
  ['Em',55,0,0,0,59], ['Bm',54,0,0,-1], ['Em7',52,0,0,0,55], ['Asus',57,0,0,-1]
],({bar,chord:c,note,play})=>{
  play('felt',.11,4);
  note('organ',c[0],0,7.7,.037);
  note('strings',c[2],1,6,.041);
  if (bar%2) note('felt',c[1],5,2,.07);
});

const hope=piece('明天一早',74,8,[
  ['D',62,0,66,0,69], ['Gmaj',71,0,0,0,69,0,67], ['Df',66,0,69,0,74], ['A',73,0,0,0,69],
  ['Bm',74,0,73,0,71,0,69], ['G',67,0,0,0,71], ['Em7',69,0,67,0,64], ['A7',61,0,64,0,69]
],({bar,chord:c,note,play,pad})=>{
  play('strings',.081,4);
  play('felt',.081,3);
  pad('organ',.021,0,7.8,c.slice(0,3));
  [0,1,2,3].forEach((v,i)=>note('felt',c[v],i*2,3.4,i?.046:.084));
  if (bar===2 || bar===4) note('celesta',74,bar===2?4:0,3,.044);
});

const coda=piece('三个月',61,8,[
  ['Dmaj',closing[0],0,closing[1],0,closing[2],0,closing[3]],
  ['D',closing[4]]
],({bar,note,play})=>{
  play('felt',.122,6);
  if (bar===1) {
    note('organ',38,0,6,.031);
    note('organ',54,0,6,.024);
    note('felt',50,0,6,.077);
  }
},{loop:false,delay:2.2});


// The opening keeps the film's original five-bar tune. The half-second grid
// leaves the collision at 1.5s and footsteps at 3s in the foreground.
const film=piece('一块玻璃',60,8,[
  ['Am',64,0,67], ['Em',0,0,0,0,59,62,64],
  ['Am',69,0,0,67,64,0,59], ['F',60,0,64,0,67],
  ['C',72,0,71,67,64]
],({bar,chord:c,note,play})=>{
  play(bar===3?'organ':'felt',bar===3?.076:.13,bar===0?1:3);
  const bass=bar===4?48:c[0];
  if (bar!==1) note('strings',bass,0,bar===0?2.8:6,.059);
  if (bar>0) {
    note('felt',bass,4,3,.098);
    note('felt',bass+7,4,3,.056);
  }
  if (bar===4) note('celesta',76,4,3,.046);
},{loop:false});

// A lighter answer to the restaurant's opening figure. The same gesture
// follows Soapy when he holds a door or quietly puts the stone back.
const courtesy=piece('劳驾，您先请',90,6,[
  ['Eb',67,0,70,0,75], ['Bb7',74,72,70,0,65],
  ['Fm',68,0,65,0,60], ['Eb',63,0,0,0,-1],
  ['Ab',72,0,75,0,77], ['Ebg',75,0,70,0,67],
  ['Bb7',68,0,65,0,62], ['Eb',63,0,0,0,-1]
],({bar,chord:c,note,play})=>{
  play('felt',.119,3);
  note('bass',c[0],0,2.8,.109);
  note('pizz',c[2],2,1.5,.072);
  note('clarinet',c[1],3,bar%2?2:2.7,.046);
});

const wash=piece('三个盘子换碗汤',96,8,[
  ['F',65,69,72,0,0,69,67,65], ['C7',64,0,67,0,70,0,67],
  ['Bb',65,70,74,0,0,70,69,65], ['F',60,0,65,0,69,0,-1],
  ['Dm',69,0,74,72,69,0,65], ['G7',67,0,71,0,74,0,72,71],
  ['C',72,0,67,64,60,0,64], ['C7',67,0,70,0,67,0,-1]
],({bar,chord:c,note,play})=>{
  play('felt',.129,2);
  note('bass',c[0],0,2.5,.122);
  note('bass',c[1],4,2,.099);
  for (const i of [2,6]) {
    note('brush',0,i,.8,.068);
    note('pizz',c[2],i,1.3,.083);
  }
  if (bar%2) note('celesta',c[3]+12,4,1.6,.042);
},{swing:.14});

const busker=piece('街头琴师的末一句',97,6,[
  ['D',62,66,69,0,74,73], ['G',71,0,67,0,62],
  ['Em7',64,66,67,0,71,69], ['A',64,0,61,0,64],
  ['Df',closing[0],0,closing[1]], ['Bm',closing[2],0,closing[3]],
  ['D',closing[4]], ['D']
],({bar,chord:c,note,play})=>{
  play('strings',.104,4.9);
  if (bar<7) {
    note('pizz',c[1],0,2,.121);
    note('pizz',c[2],3,1,.084);
  }
},{loop:false});

const lottery=piece('金星的末班票',115,8,[
  ['Cm',0,67,72,0,0,67,63,60], ['G7',59,0,62,0,65,0,62],
  ['Cm',0,67,72,0,75,74,72,67], ['Ab',68,0,-1,0,63,0,60],
  ['Fm',65,68,72,0,0,68,65,60], ['Bb7',62,0,65,0,70,0,68],
  ['Eb',67,70,75,0,0,70,67,63], ['G7',62,0,59,0,-1,0,62,65]
],({bar,chord:c,note,play,pad})=>{
  play(bar%2?'clarinet':'piano',bar%2?.067:.137,1.7);
  for (const i of [0,4]) {
    note('bass',c[i?1:0],i,1.78,.12);
    pad('pizz',.057,i+2,1,c.slice(2));
  }
  if (bar%2===0) note('celesta',c[3]+12,3,2,.054);
},{swing:.22});

const escort=piece('蓝门前的两盏灯',81,6,[
  ['G',67,0,71,0,74], ['Df',69,0,0,0,66],
  ['Em',67,0,64,0,59], ['C',60,0,64,0,67],
  ['G',71,0,69,67,62], ['Am',64,0,67,0,72],
  ['D7',69,0,66,0,64], ['G',62,0,0,0,-1]
],({bar,chord:c,note,play})=>{
  play(bar%4===0?'celesta':'felt',bar%4===0?.091:.123,3.9);
  note('strings',c[1],0,5.8,.049);
  note('felt',c[0],0,4,.095);
  note('felt',c[2],2,2.2,.061);
  if (bar%2) note('celesta',c[3]+12,4,2,.036);
});

const jackpot=piece('五分换五万',129,6,[
  ['Eb',67,70,75,77,79,0], ['Ab',80,0,75,0,72],
  ['Bb7',74,70,65,68,70,74], ['Eb',75,0,0,0,70,67],
  ['Ab',68,72,75,0,80], ['Ebg',79,77,75,0,70],
  ['Bb7',74,0,70,0,65], ['Eb',67,0,63,0,-1]
],part=>{
  const {bar,chord:c,note,play}=part;
  waltz(part,'piano');
  play(bar<4?'brass':'strings',.105,2.6);
  if (!(bar%2)) note('celesta',c[2]+24,4,2,.063);
},{loop:false});

const seized=piece('空着的签名栏',60,8,[
  ['Cm',0,0,67,0,63,0,60], ['G7',59,0,0,0,-1],
  ['Cm',0,0,55,0,51,0,48], ['Cm']
],({bar,chord:c,note,play})=>{
  play('felt',.124,2.6);
  if (bar<3) note('strings',c[0],0,7.5,.062);
  if (bar===1) note('pizz',47,4,1,.076);
},{delay:.42,loop:false});

const work=piece('两道车辙',101,8,[
  ['D',62,0,66,69,0,66,64,62], ['G',59,0,62,0,67,0,71],
  ['A7',69,0,67,64,0,61,59,57], ['D',62,0,-1,0,66,0,69],
  ['G',71,0,67,0,62,64,67,71], ['D',69,0,66,0,62,0,57],
  ['Em7',64,0,67,71,0,67,64,62], ['A7',61,0,64,0,69,0,-1]
],({bar,chord:c,note,play})=>{
  play(bar%2?'clarinet':'piano',bar%2?.065:.13,1.75);
  for (const i of [0,4]) {
    note('bass',c[i?1:0],i,1.45,.135);
    note('pizz',c[2],i+1,1,.075);
    note('pizz',c[3],i+3,1,.088);
  }
},{swing:.16});

const morning=piece('清晨六点开门',88,8,[
  ['D',62,66,69,0,0,66,64,62], ['G',59,0,62,0,67,0,69],
  ['Bm',71,0,69,66,62,0,66], ['A',64,0,61,0,-1],
  ['Gmaj',62,0,67,0,71,0,74], ['Df',69,0,66,0,62],
  ['Em7',64,0,67,0,71,0,69,67], ['A7',64,0,61,0,57,0,-1]
],({bar,chord:c,note,play})=>{
  play('felt',.128,3);
  note('organ',c[1],0,7.84,.032);
  note('strings',c[2],1,6.8,.045);
  note('bass',c[0],0,3,.137);
  if (bar%2) note('celesta',c[3]+12,4,3,.04);
});

const spring=piece('第二年春天',84,6,[
  ['G',71,0,74,0,79], ['D',78,0,74,0,69], ['Em',67,0,71,0,76], ['C',72,0,67],
  ['Am',69,0,72,74,76,72], ['G',71,0,67,0,62], ['D7',66,0,69,0,72], ['G',71,0,67],
  ['Em7',64,0,67,0,71], ['C',72,0,67,0,64], ['D7',66,0,69,0,74], ['G',67,0,0,0,-1]
],({bar,chord:c,note,play})=>{
  play(bar>=4&&bar<8?'clarinet':'felt',bar>=4&&bar<8?.059:.13,3.8);
  note('felt',c[0],0,4,.095);
  [1,2,3,2].forEach((v,i)=>note('felt',c[v],1+i,2,.052-i*.004));
  if (bar%2) note('celesta',c[3]+12,3,2,.037);
  if (bar>=2) note('strings',c[1],0,5.8,.04);
});

export const scores={
  menu, park, plan, restaurant, shoes, window:windowScore, chase, diner, pavement,
  lady, arm, theater, stop, umbrella, dispute, home, church, memory, present, hope, coda,
  opening:film, courtesy, wash, busker, lottery, escort, jackpot, seized, work, morning, spring
};
