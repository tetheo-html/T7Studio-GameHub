addEventListener('keydown',e=>{
  if(e.repeat&&e.code!='KeyW'&&e.code!='KeyA'&&e.code!='KeyS'&&e.code!='KeyD'){keys[e.code]=true;return;}
  keys[e.code]=true;
  if(e.code=='ShiftLeft'||e.code=='ShiftRight')dash();
  if(e.code=='Space'){jump();e.preventDefault();}
  if(e.code=='KeyC')slideOrSlam();
  if(e.code=='KeyQ')throwCoin();
  if(e.code=='KeyF')parry();
  if(e.code=='Digit1')P.wep=1;
  if(e.code=='Digit2')P.wep=2;
  if(e.code=='Digit3')P.wep=3;
  if(e.code=='KeyR'&&(state=='dead'||state=='win'))reset();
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
  loadLevel(LEVEL);
  Object.assign(P,{x:startPos.x,y:startPos.y,a:0,vx:0,vy:0,hp:100,stam:3,dashT:0,z:0,vz:0,wep:1,cd:0,
    slide:0,parryT:0,parryCd:0,slamming:false,slamLand:0,wallJumps:0,lockMsg:0,hurt:0});
  enemies=[];projs=[];parts=[];coins=[];popups=[];pools=[];pickups=[];
  score=0;kills=0;meter=0;levelTime=0;bestRank=0;result=null;state='play';
  popup(LEVEL.name,'#f33');
}
