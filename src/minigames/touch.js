// Pointer capture keeps a single gesture in stage pixels even outside a scaled canvas.
export function touch({canvas,on}, {start,move,end,cancel,hover}) {
  let active=null;
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*480/r.width,y:(e.clientY-r.top)*270/r.height};
  }
  on(canvas,'pointerdown',e=>{
    if(active!==null || e.button!==0) return;
    const pos=point(e);
    if(!start(pos)) return;
    e.preventDefault();
    active=e.pointerId;
    canvas.setPointerCapture(active);
  });
  on(canvas,'pointermove',e=>{
    if(active===e.pointerId) move(point(e));
    else if(active===null && e.pointerType!=='touch') hover(point(e));
  });
  on(canvas,'pointerleave',()=>{if(active===null) hover(null);});
  on(canvas,'pointerup',e=>{
    if(active!==e.pointerId) return;
    active=null;
    end(point(e));
  });
  function abort(e) {
    if(active===null || (e.pointerId!=null && e.pointerId!==active)) return;
    active=null;
    cancel();
  }
  for(const name of ['lostpointercapture','pointercancel']) on(canvas,name,abort);
  on(window,'blur',abort);
}

export function sparkle(c,x,y,age,radius=23) {
  const v=age/.72;
  if(v<0 || v>1) return;
  c.save();
  c.globalAlpha=1-v*v;
  for(let i=0;i<10;i++){
    const a=i*2.4, d=(1-(1-v)**3)*radius*(.65+i%3*.24);
    const u=Math.round(x+Math.cos(a)*d), w=Math.round(y+Math.sin(a)*d-v*v*4);
    const s=Math.round((i%3+1)*(1-v));
    c.fillStyle=i%2?'#ffe690':'#fffee6';
    c.fillRect(u-s,w,1+s*2,1);
    c.fillRect(u,w-s,1,1+s*2);
  }
  c.restore();
}
