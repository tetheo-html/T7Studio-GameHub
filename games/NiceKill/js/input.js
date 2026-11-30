addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code=='ShiftLeft'||e.code=='ShiftRight')dash();
  if(e.code=='KeyQ')throwCoin();
  if(e.code=='Digit1')P.wep=1;
  if(e.code=='Digit2')P.wep=2;
  if(e.code=='Space'&&P.z<=0.001&&state=='play')P.vz=2.4;
  if(e.code=='KeyR'&&state=='dead')reset();
  if(e.code=='Space')e.preventDefault();
  if(e.code=='Digit3')P.wep=3;
  if(e.code=='KeyC')slide();
  if(e.code=='KeyF')parry();
});
addEventListener('keyup',e=>keys[e.code]=false);

cv.addEventListener('mousedown',e=>{
  initAudio();
  if(document.pointerLockElement!==cv){
    cv.requestPointerLock();
    if(state=='menu')reset();
    return;
  }
  if(e.button==0)mouseDown=true;
  if(e.button==2)throwCoin();
});
addEventListener('mouseup',e=>{if(e.button==0)mouseDown=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv)P.a+=e.movementX*0.0025;});
addEventListener('wheel',e=>{P.wep=e.deltaY>0?(P.wep%3)+1:((P.wep+1)%3)+1});

function reset(){
  Object.assign(P,{x:3,y:3,a:0.6,vx:0,vy:0,hp:100,stam:3,dashT:0,z:0,vz:0,wep:1,cd:0,slide:0,parryT:0,parryCd:0});
  enemies=[];projs=[];parts=[];coins=[];popups=[];
  wave=0;score=0;kills=0;meter=0;waveTimer=1;state='play';
}