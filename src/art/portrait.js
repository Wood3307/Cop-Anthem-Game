import { costumes } from './actors.js';
import { cast } from '../story.js';

// Hold Soapy's reaction over selected narration, keeping the speaker label intact.
export function portraitFor({line:[speaker],cue,room,lines,index}) {
  const reaction={turned:'awkward',arm:'awkward',chase:'low',fall:'hurt',stop:'low',discard:'angry',arrest:'startled'};
  const role=cast[speaker] || (reaction[cue] && 'soapy');
  if (!role) return null;
  let mood='calm';
  if (role==='soapy') {
    if (!speaker) mood=reaction[cue];
    else if (cue==='arrest') mood='low';
    else if (room.id==='church') mood='relief';
    else if (cue==='discard'||(cue==='take'&&index>1)) mood='angry';
    else if (lines===room.before || lines===room.after || cue==='take') mood='proud';
    else if (['away','stop'].includes(cue)) mood='awkward';
  } else if(speaker==='小男孩'&&!['parents','door'].includes(cue))mood='hurt';
  else if(role==='judge'||role==='cop') mood=['salute','offer','answer'].includes(cue)?'happy':cue==='stop'?'proud':'stern';
  else if(role==='gent'&&cue==='take') mood=index?'awkward':'angry';
  else if(role==='lady'||role==='boy') mood='happy';
  else if(role==='waiter'&&lines===room.after) mood='angry';
  return {role,mood};
}

// 48px bust. Reuse street costumes, but give eyes, brows and mouth their own pixels.
export function drawPortrait(c,{role,mood},blink=false) {
  const [shade,coat,rim,hair,hat]=costumes[role];
  const ink='#201a2a',skin='#f2b078',sun='#ffda98',shadow='#b9614b',ivory='#fff1c4';
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  c.clearRect(0,0,48,48);
  const child=role==='boy', lady=role==='lady', severe=['angry','stern'].includes(mood);
  const shy=['awkward','low','hurt'].includes(mood), proud=mood==='proud';
  const wide=mood==='startled'||mood==='awkward',smile=['happy','relief'].includes(mood);
  // Collar, lapels and scarf.
  r(7,43,34,5,ink);r(13,39,22,5,ink);r(9,44,30,4,coat);r(14,40,20,4,rim);
  r(18,39,13,9,shade);r(20,40,9,6,ivory);r(23,44,4,4,ink);
  if(role==='soapy'){r(15,40,18,4,'#8b3536');r(16,40,16,2,'#ee8759');r(18,43,5,5,'#af4640');}
  if(role==='cop')r(33,44,4,4,'#ffca61');
  c.save();c.translate(0,shy?2:proud?-1:0);
  r(11,12,25,22,ink);r(14,33,19,5,ink);r(17,37,13,3,ink);
  r(12,14,23,19,hair);r(14,17,19,16,shadow);
  r(17,16,17,18,skin);r(15,31,17,5,skin);r(18,35,11,3,skin);
  r(11,26,4,5,shadow);r(12,26,3,3,skin);r(32,18,2,11,sun);
  r(14,16,3,8,hair);r(16,16,5,4,hair);
  if(lady){r(9,21,5,17,hair);r(12,32,4,8,hair);r(34,22,4,15,hair);}
  for(const left of [true,false]) {
    const x=left?18:28, y=wide?20:proud&&left?21:22;
    const dy=(severe?2:shy?-2:proud?-1:0)*(left?1:-1);
    r(x-1,y-(dy>0?dy:0),3,2,ink);r(x+2,y+(dy<0?dy:0),3,2,ink);
    if(blink||mood==='relief'||mood==='hurt')r(x,26,4,1,ink);
    else {
      r(x,25,4,wide?4:3,ivory);
      r(x+(shy?0:2),25,2,wide?4:3,ink);
      if(proud||severe)r(x,25,4,1,shadow);
    }
    if(lady||mood==='awkward'||mood==='angry')r(x-1,29,5,2,'#e37a5e');
    if(role==='judge'){r(x-1,24,6,1,shade);r(x-1,28,6,1,shade);r(x-1,25,1,3,shade);r(x+4,25,1,3,shade);}
  }
  r(25,26,2,5,shadow);r(26,27,2,3,sun);
  if(['cop','gent'].includes(role)){r(20,31,12,2,hair);r(18,32,4,2,hair);r(30,32,4,2,hair);}
  if(wide){r(24,33,4,3,ink);r(25,35,2,1,'#e17664');}
  else if(severe){r(22,33,8,3,ink);r(23,34,6,1,ivory);}
  else {
    r(22,34,7,1,ink);r(28,shy?35:smile||proud?33:34,2,1,ink);
    if(smile||shy)r(21,shy?35:33,2,1,ink);
    if(proud)r(30,32,1,2,ink);
  }
  if(hat==='hair'){
    r(13,10,20,7,hair);r(17,8,13,4,hair);r(23,10,8,2,ivory);r(10,15,5,11,hair);
  }else{
    const top=hat==='top'?1:child?9:5;
    r(10,top+4,26,12-top,ink);r(13,top,20,6,ink);
    r(12,top+5,22,11-top,shade);r(14,top+1,18,5,coat);
    r(14,top+2,6,2,rim);r(12,13,22,2,role==='soapy'?'#ad4c40':rim);
    r(6,16,35,3,ink);r(9,16,29,1,rim);
    if(role==='cop'){r(21,8,7,5,'#ef9d39');r(23,7,3,8,'#ffda75');}
    if(lady){r(10,6,6,8,'#f67263');r(8,8,10,4,'#ec6454');r(11,9,4,3,'#ffd67c');}
  }
  if(mood==='awkward'){r(8,21,1,6,'#acebff');r(7,24,3,4,'#adeaff');}
  if(mood==='angry'){r(39,20,2,5,'#ff8c65');r(37,22,6,1,'#ff8c65');}
  c.restore();
}
