/* ---------- ÁUDIO ---------- */
let AC=null;
function initAudio(){if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();}
function sfx(f,d,type='square',v=0.1,slide=0){
  if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,AC.currentTime);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),AC.currentTime+d);
  g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+d);
  o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);
}
function noise(d,v=0.2){
  if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(AC.destination);s.start();
}

/* ---------- UTIL ---------- */
const rand=(a,b)=>a+Math.random()*(b-a);
const fmtTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');

function free(x,y,r=0.25){
  for(const [ox,oy] of [[-r,-r],[r,-r],[-r,r],[r,r]]){
    const mx=Math.floor(x+ox),my=Math.floor(y+oy);
    if(mx<0||my<0||mx>=MW||my>=MH||map[my][mx])return false;
  }return true;
}

function cast(px,py,rx,ry){
  let mx=Math.floor(px),my=Math.floor(py);
  const ddx=Math.abs(1/(rx||1e-9)),ddy=Math.abs(1/(ry||1e-9));
  let sx,sy,sdx,sdy;
  if(rx<0){sx=-1;sdx=(px-mx)*ddx}else{sx=1;sdx=(mx+1-px)*ddx}
  if(ry<0){sy=-1;sdy=(py-my)*ddy}else{sy=1;sdy=(my+1-py)*ddy}
  let side=0,t=0;
  for(let i=0;i<128;i++){
    if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}
    if(mx<0||my<0||mx>=MW||my>=MH){t=1;break}
    if(map[my][mx]){t=map[my][mx];break}
  }
  const dist=side==0?sdx-ddx:sdy-ddy;
  const hx=px+rx*dist,hy=py+ry*dist;
  return{dist,side,t,u:side==0?hy-Math.floor(hy):hx-Math.floor(hx)};
}

function los(x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy);
  if(d<0.01)return true;
  return cast(x1,y1,dx/d,dy/d).dist>d;
}
