// All costumes share one skeleton. The ground anchor stays fixed when the
// actor turns, walks, or is scaled up for a conversation portrait.
const actorInk = '#111627';
const actorCream = '#ffedc9';
const actorGold = '#ffc65f';
// coat shadow, coat, light, hair, hat, distinguishing accessory
export const costumes = {
  soapy:    ['#20223a','#35425a','#596883','#452b2c','bowler','scarf'],
  cop:      ['#16233e','#254886','#4678b8','#573129','helmet','badge'],
  host:     ['#232136','#3e3447','#735063','#442729','hair','bow'],
  waiter:   ['#8a7062','#d5c5a6','#fff1d1','#784732','hair','apron'],
  lady:     ['#522845','#923c60','#cd6374','#703b35','bonnet','dress'],
  gent:     ['#1f2535','#414960','#697b90','#663929','top','cravat'],
  judge:    ['#19172a','#312a41','#524458','#d3c3a3','hair','robe'],
  boy:      ['#613c31','#95613f','#cd8c52','#7a432a','flat','suspenders'],
  mother:   ['#293d52','#417272','#76a596','#563834','bun','dress'],
  young:    ['#31415a','#56738a','#89afbc','#69412c','hair','tie'],
  merchant: ['#482f30','#74402e','#ab6543','#824627','bowler','fur'],
  friend:   ['#324337','#597052','#85996c','#b67140','flat','tie'],
};

/** @param {number} step 0 for idle, 1 and 2 for alternating strides. */
export function drawActor(ctx, role, x, y, dir = 'down', step = 0, t = 0, cold = false, pose = null) {
  const [shade, coat, light, hair, hat, trim] = costumes[role] || costumes.gent;
  const side = dir === 'right' || dir === 'left';
  const back = dir === 'up';
  const walking = step === 1 || step === 2;
  const dress = trim === 'dress' || trim === 'robe';
  const blink = (t + hair.charCodeAt(3) * .27) % 4.27 < .095;
  const skin = role === 'waiter' ? '#ce885b' : '#f0ac73';
  const cheek = '#c27050';
  let kid = false;
  const r = (u,v,w,h,color) => {
    ctx.fillStyle = color;
    if (kid) {
      // Snap the child's shorter proportions to the same pixel grid.
      const x0 = Math.round(u*.88), y0 = Math.round(v*.84);
      ctx.fillRect(x0,y0,Math.round((u+w)*.88)-x0,Math.round((v+h)*.84)-y0);
    } else ctx.fillRect(u,v,w,h);
  };
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  if (dir === 'left') ctx.scale(-1,1);
  if (!pose?.noShadow) {
    r(-8,-1,16,2,'#0c0a1c69');
    r(-6,-2,12,4,'#0c0a1c48');
  }
  kid = role === 'boy';
  // Feet and worn trouser cuffs. The far foot is lifted in a side stride.
  for (const leg of [-1,1]) {
    // Rotate only the kicking boot and trouser leg, around the hip.
    const kick=leg>0 && pose?.kick;
    if(kick) {
      ctx.save();
      ctx.translate(2,-7);
      ctx.rotate(-kick);
      ctx.translate(-2,7);
    }
    const high = walking && (step === 1 ? leg < 0 : leg > 0);
    const dx = side ? (walking && step === 1 ? (high ? -5 : 1) : leg-2) : leg*2-2;
    const dy = high ? -1 : 0;
    r(dx,-9,4,7,actorInk);
    r(dx+1,-7,2,5,role === 'soapy' ? '#725451' : shade);
    r(dx+1,-6,1,3,role === 'soapy' ? '#a47857' : coat);
    const shoe = dx + (side || leg > 0 ? 0 : -1);
    r(shoe,-2+dy,5,2,actorInk);
    r(shoe+1,-2+dy,2,1,role === 'soapy' ? '#9b6652' : '#4c4857');
    if(kick)ctx.restore();
  }
  if (step === 2) ctx.translate(0,1);
  // Body silhouette, lapels and hem.
  const w = side ? 4 : 5;
  r(-w,-16,w*2,10,actorInk);
  r(1-w,-17,w*2-2,2,actorInk);
  r(1-w,-15,w*2-2,8,coat);
  r(w-3,-15,2,8,shade);
  r(1-w,-15,1,7,light);
  if (dress) {
    r(-w-1,-9,w*2+2,5,actorInk);
    r(-w-2,-6,w*2+4,3,actorInk);
    r(-w,-10,w*2,5,coat);
    r(-w-1,-6,w*2+2,2,coat);
    for (const u of [-w+1,0,w-2]) r(u,-8,1,4,shade);
    r(-w,-5,3,1,light);
  }
  if (!back) {
    const u = side ? 3 : 0;
    r(u-3,-16,side ? 4 : 6,2,actorCream);
    r(u-2,-14,side ? 3 : 4,2,actorCream);
    r(u-1,-15,side ? 1 : 2,4,actorInk);
    r(u-1,-12,1,4,shade);
    r(u-1,-12,1,1,actorGold);
    r(u-1,-9,1,1,actorGold);
    if (trim === 'badge') {
      r(u-3,-15,side ? 4 : 6,3,coat);
      r(-w+1,-12,w*2-2,2,actorInk);
      r(u-2,-11,2,1,actorGold);
      r(u-3,-15,2,2,actorGold);
      r(u-3,-15,1,1,actorCream);
      r(u,-14,1,1,actorGold);
      r(u,-12,1,1,actorGold);
      if (!side) r(3,-10,1,5,'#986039');
    } else if (trim === 'bow' || trim === 'apron') {
      r(u-2,-15,side ? 3 : 4,2,'#942d33');
      if (trim === 'apron') {
        r(-w+1,-11,w*2-2,4,actorInk);
        r(-w+1,-11,w*2-2,1,'#5e5460');
        r(u-2,-10,side ? 3 : 5,3,actorCream);
      }
    } else if (trim === 'cravat' || trim === 'dress' || trim === 'robe') {
      r(u-1,-15,2,3,actorCream);
      r(u-1,-15,2,1,trim === 'robe' ? '#eee2c5' : actorGold);
    } else if (trim === 'fur') {
      r(-w+1,-16,2,5,'#c59468');
      r(w-3,-16,2,5,'#e2ab6f');
    } else if (trim === 'suspenders') {
      r(-3,-15,1,7,actorInk);
      r(2,-15,1,7,actorInk);
    }
  }
  const gesture = side && pose?.hand;
  const arms = cold || gesture ? [] : side ? [0] : [-1,1];
  if(cold) {
    const dy=Math.round(Math.sin(t*19));
    r(side?-2:-6,-14,side?8:12,5,actorInk);
    r(side?-1:-5,-13,side?7:10,3,coat);
    r(side?4:-2,-14+dy,3,3,skin);
    r(side?5:0,-13-dy,3,2,cheek);
  }
  for (const a of arms) {
    const swing = walking ? (step === 1 ? 1 : -1) : 0;
    const ax = a ? (a < 0 ? -7 : 3) : -2;
    const ay = a ? swing*a : 0;
    const hand = ax+(side ? swing*2 : 0);
    r(ax,-15,4,6,actorInk);
    r(ax+1,-14,2,4,coat);
    r(ax+1,-14,1,3,light);
    r(hand,-12+ay,4,5,actorInk);
    r(hand+1,-12+ay,2,3,coat);
    r(hand+1,-10+ay,2,1,trim === 'badge' ? actorGold : light);
    r(hand+1,-9+ay,2,1,skin);
    r(hand+1,-8+ay,2,1,cheek);
  }
  if (trim === 'scarf') {
    r(-5,-17,10,2,'#862d37');
    r(-5,-17,7,1,'#d04c39');
    const tail = side ? -6 : back ? 2 : -4;
    r(tail,-16,2,5,'#a43737');
    r(tail-(side && walking ? 1 : 0),-12,2,1,'#e46542');
    if (side) r(1,-15,1,3,actorCream);
    if (back) r(-3,-10,2,2,'#916857');
  }
  // Hair and face. A turned head has one eye, ear and a projecting nose.
  r(-5,-25,10,7,actorInk);
  r(-4,-26,8,9,actorInk);
  r(-3,-27,6,2,actorInk);
  r(-4,-25,8,6,hair);
  r(-3,-26,6,1,hair);
  if (back) {
    r(-3,-20,6,2,hair);
    r(-3,-21,1,2,shade);
    r(2,-21,1,2,shade);
  } else {
    const left = side ? 0 : -3;
    r(left,-23,3-left,6,skin);
    r(-4,-21,1,2,cheek);
    r(3,-21,1,2,cheek);
    r(left,-18,3-left,1,cheek);
    if (side) {
      r(-1,-21,2,2,cheek);
      r(2,-22,2,4,skin);
      r(4,-21,2,2,actorInk);
      r(4,-21,1,1,skin);
    } else {
      r(-3,-23,4,1,'#ffd38c');
      r(-3,-20,1,1,cheek);
      r(2,-20,1,1,cheek);
    }
    for (const eye of (side ? [2] : [-2,1])) {
      r(eye,-22,1,blink ? 0 : 2,actorInk);
      if (blink) r(eye,-21,1,1,'#6a3730');
      if (role === 'judge') {
        r(eye-1,-22,3,1,actorCream);
        r(eye-1,-20,3,1,shade);
      }
    }
    if (['cop','host','gent','merchant','judge'].includes(role)) {
      r(side ? 2 : -2,-19,side ? 2 : 4,1,hair);
    } else r(side ? 3 : -1,-19,1,1,'#913c3a');
  }
  if (trim === 'dress') {
    r(-6,-23,2,6,actorInk);
    if (!side) r(4,-23,2,6,actorInk);
    r(-5,-22,2,5,hair);
    if (!side) r(3,-22,2,5,hair);
    r(-4,-19,1,1,actorGold);
  }
  if (pose?.hatLift) ctx.translate(0,-Math.round(pose.hatLift));
  if (hat === 'hair' || hat === 'bun') {
    r(-4,-24,5,2,hair);
    r(-3,-25,4,1,role === 'judge' ? actorCream : '#bb7954');
    r(-3,-23,2,2,hair);
    if (hat === 'bun') {
      const bx=side ? -6 : -3;
      r(bx,-28,6,4,actorInk);
      r(bx+1,-27,4,3,hair);
      r(bx+1,-26,2,1,'#935836');
    }
  } else if (hat === 'helmet') {
    r(-5,-27,10,5,actorInk);
    r(-3,-29,6,2,actorInk);
    r(-1,-30,2,2,actorGold);
    r(-3,-28,6,5,coat);
    r(-4,-26,8,3,coat);
    r(-3,-27,1,3,light);
    r(side ? -4 : -6,-24,12,1,actorInk);
    if (!back) r(side ? 2 : -1,-27,2,3,actorGold);
  } else {
    const h = hat === 'top' ? 8 : hat === 'flat' ? 4 : 6;
    const crown = hat === 'flat' ? '#9a6d4a' : hat === 'bowler' ? '#905035' : coat;
    const brim = hat === 'bonnet' ? 8 : 7;
    r(-5,-22-h,10,h,actorInk);
    r(-4,-23-h,8,1,actorInk);
    r(-4,-22-h,8,h-1,crown);
    r(-3,-22-h,5,1,hat === 'bowler' ? '#d79058' : light);
    r(2,-21-h,2,h-2,shade);
    r(-4,-25,8,1,hat === 'top' ? '#8f7771' : shade);
    r(-brim,-24,brim*2,2,actorInk);
    r(1-brim,-24,brim*2-2,1,crown);
    if (hat === 'bonnet') {
      r(-6,-27,4,3,'#d86b56');
      r(-5,-28,2,4,actorGold);
    }
  }
  if (pose?.hatLift) ctx.translate(0,Math.round(pose.hatLift));
  if (gesture) {
    // Replace the side sleeve all the way from shoulder to cuff.
    // A prop or another sleeve stays at the requested position even on
    // the walking frame where the torso bobs down by one pixel.
    const hx=Math.round(gesture[0]),hy=Math.round(gesture[1])-(step===2?1:0);
    // A raised arm bends outwards, clear of the eyes and the hat brim.
    const ex=hy<=-20?Math.max(7,hx-1):Math.round(hx/2)-2;
    const ey=Math.round((-14+hy)/2)+3;
    for (const [w,color] of [[4,actorInk],[2,coat]]) {
      for(const [a,b,u,v] of [[0,-14,ex,ey],[ex,ey,hx,hy]]) {
        const n=Math.max(1,Math.abs(u-a),Math.abs(v-b));
        for(let i=0;i<=n;i++)r(Math.round(a+(u-a)*i/n)-w/2,Math.round(b+(v-b)*i/n)-w/2,w,w,color);
      }
    }
    r(hx-1,hy-1,2,2,skin);r(hx-1,hy,2,1,cheek);
  }
  ctx.restore();
}

// The cane, fist and tapping spark share one tip, in either direction.
export function carryUmbrella(c,x,y,dir,step,t,lift=0,role='soapy') {
  const sign=dir==='left'?-1:1;
  const tipX=x+sign*10,tipY=y-Math.round(lift);
  c.save();
  c.translate(tipX,tipY);
  c.scale(sign,1);
  const r=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
  r(-1,-21,3,21,actorInk);
  r(-1,-22,6,2,'#d19656');r(3,-21,2,4,'#d19656');
  r(0,-22,4,1,actorGold);
  for(let i=0;i<11;i++){
    const w=Math.floor((12-i)/3);
    r(-w,-12+i,2*w+1,1,'#161329');
  }
  r(1,-11,1,7,'#837491');r(-3,-9,7,1,'#997983');
  r(-1,-1,3,2,actorGold);
  c.restore();
  drawActor(c,role,x,y,dir,step,t,false,{hand:[10,tipY-y-15]});
  return [tipX,tipY];
}
