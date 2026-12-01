/* =========================================================
   SUPORTE MOBILE
   - lado esquerdo: joystick (aparece onde o dedo tocar)
   - lado direito: arraste para mirar
   - botão ATIRAR também mira enquanto arrasta
   ========================================================= */
let TOUCH=matchMedia('(hover: none) and (pointer: coarse)').matches;
let paused=false,stateSince=0,lastState='';
const touchMove={x:0,y:0};
const LOOK_SENS=0.0065;

const gameEl=document.getElementById('game');
const ov=document.getElementById('touch');
const stickEl=document.getElementById('stick'),knobEl=document.getElementById('knob');
const stick={id:null,ox:0,oy:0};
const looks={};      // identificador do toque -> último X (mira)
const btnTouch={};   // identificador do toque -> botão

function enableTouch(){
  if(TOUCH&&document.body.classList.contains('touch'))return;
  TOUCH=true;document.body.classList.add('touch');
}
if(TOUCH)document.body.classList.add('touch');
addEventListener('touchstart',enableTouch,{passive:true});

/* o jogo roda quando: celular e não pausado, ou PC com o mouse travado */
function gameActive(){return TOUCH?!paused:document.pointerLockElement===cv;}

function goFullscreen(){
  const el=document.documentElement;
  const req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(req&&!document.fullscreenElement){
    try{
      const p=req.call(el);
      if(p&&p.then)p.then(()=>{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}).catch(()=>{});
    }catch(e){}
  }
}

function resizeTouchUI(){
  gameEl.style.setProperty('--u',(gameEl.clientHeight/100)+'px');
}
addEventListener('resize',resizeTouchUI);
addEventListener('orientationchange',()=>setTimeout(resizeTouchUI,200));
resizeTouchUI();

/* chamado a cada frame pelo main.js */
function syncTouchUI(){
  if(state!=lastState){lastState=state;stateSince=time;}
  document.body.classList.toggle('playing',TOUCH&&state=='play'&&!paused);
}

function stickRadius(){return gameEl.clientHeight*0.13;}

function placeStick(x,y){
  const s=stickEl.offsetWidth/2;
  x=Math.max(s,x);y=Math.min(innerHeight-s,y);   // não deixa sair da tela
  stick.ox=x;stick.oy=y;
  stickEl.style.left=(x-s)+'px';
  stickEl.style.bottom=(innerHeight-y-s)+'px';
}
function resetStick(){
  stick.id=null;touchMove.x=touchMove.y=0;
  knobEl.style.transform='';stickEl.classList.remove('active');
  stickEl.style.left='';stickEl.style.bottom='';
}

function press(act,t,el){
  el.classList.add('on');btnTouch[t.identifier]={act,el};
  switch(act){
    case 'fire':mouseDown=true;looks[t.identifier]=t.clientX;break;
    case 'jump':jump();break;
    case 'dash':dash();break;
    case 'slide':keys.KeyC=true;slideOrSlam();break;
    case 'coin':throwCoin();break;
    case 'parry':parry();break;
    case 'weapon':P.wep=P.wep%3+1;sfx(600,0.05,'square',0.05);break;
    case 'pause':paused=true;mouseDown=false;keys.KeyC=false;resetStick();break;
  }
}
function release(id){
  const b=btnTouch[id];
  if(!b)return;
  b.el.classList.remove('on');
  if(b.act=='fire')mouseDown=false;
  if(b.act=='slide')keys.KeyC=false;
  delete btnTouch[id];
}

ov.addEventListener('touchstart',e=>{
  e.preventDefault();initAudio();
  // menus: toque para começar / recomeçar / continuar
  if(state=='menu'){goFullscreen();reset();paused=false;return;}
  if(state=='dead'||state=='win'){if(time-stateSince>1){reset();paused=false;}return;}
  if(paused){paused=false;return;}

  for(const t of e.changedTouches){
    const btn=t.target.closest&&t.target.closest('[data-act]');
    if(btn){press(btn.dataset.act,t,btn);continue;}
    if(t.clientX<innerWidth*0.42){
      if(stick.id==null){
        stick.id=t.identifier;stick.ox=t.clientX;stick.oy=t.clientY;
        placeStick(t.clientX,t.clientY);stickEl.classList.add('active');
      }
    }else looks[t.identifier]=t.clientX;
  }
},{passive:false});

ov.addEventListener('touchmove',e=>{
  e.preventDefault();
  for(const t of e.changedTouches){
    if(t.identifier===stick.id){
      const R=stickRadius();
      let dx=t.clientX-stick.ox,dy=t.clientY-stick.oy;
      const d=Math.hypot(dx,dy);
      if(d>R){dx*=R/d;dy*=R/d;}
      touchMove.x=dx/R;touchMove.y=dy/R;
      knobEl.style.transform=`translate(${dx}px,${dy}px)`;
    }
    if(looks[t.identifier]!==undefined&&state=='play'&&!paused){
      P.a+=(t.clientX-looks[t.identifier])*LOOK_SENS;
      looks[t.identifier]=t.clientX;
    }
  }
},{passive:false});

function endTouch(e){
  e.preventDefault();
  for(const t of e.changedTouches){
    if(t.identifier===stick.id)resetStick();
    delete looks[t.identifier];
    release(t.identifier);
  }
}
ov.addEventListener('touchend',endTouch,{passive:false});
ov.addEventListener('touchcancel',endTouch,{passive:false});

/* pausa sozinho se o app for para segundo plano */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&TOUCH&&state=='play')paused=true;});
