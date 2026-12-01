/* =========================================================
   MOVIMENTO: andar, dash, slide, pulo, dash jump,
   slide jump, pulo na parede, slam e slam jump
   ========================================================= */

function wishDir(){
  const fx=Math.cos(P.a),fy=Math.sin(P.a),rx=-fy,ry=fx;
  let mx=0,my=0;
  if(keys.KeyW){mx+=fx;my+=fy}if(keys.KeyS){mx-=fx;my-=fy}
  if(keys.KeyD){mx+=rx;my+=ry}if(keys.KeyA){mx-=rx;my-=ry}
  // joystick do celular
  if(typeof touchMove!='undefined'&&Math.hypot(touchMove.x,touchMove.y)>0.2){
    const f=-touchMove.y,s=touchMove.x;
    mx+=fx*f+rx*s;my+=fy*f+ry*s;
  }
  const l=Math.hypot(mx,my);
  return l?[mx/l,my/l,true]:[fx,fy,false];
}

const onGround=()=>P.z<=0.001&&P.vz<=0;

/* direção para longe da parede encostada (ou null) */
function wallNormal(){
  let nx=0,ny=0;const d=0.42;
  if(!free(P.x+d,P.y,0.1))nx-=1;
  if(!free(P.x-d,P.y,0.1))nx+=1;
  if(!free(P.x,P.y+d,0.1))ny-=1;
  if(!free(P.x,P.y-d,0.1))ny+=1;
  const l=Math.hypot(nx,ny);
  return l?[nx/l,ny/l]:null;
}

function dust(n,col='#888'){
  for(let i=0;i<n;i++)parts.push({x:P.x+rand(-0.3,0.3),y:P.y+rand(-0.3,0.3),z:P.z+0.05,vx:rand(-2,2),vy:rand(-2,2),vz:rand(0.3,1.5),life:0.4,col,fx:true});
}

function dash(){
  if(P.stam<1||P.dashT>0||state!='play')return;
  const [dx,dy]=wishDir();
  P.dashX=dx;P.dashY=dy;P.dashT=0.18;P.stam-=1;P.slide=0;
  sfx(300,0.2,'sawtooth',0.1,-200);noise(0.15,0.1);
  addStyle(2);
}

function slide(){
  if(state!='play'||P.slide>0||!onGround())return;
  const [dx,dy]=wishDir();
  P.sx=dx;P.sy=dy;P.slide=1;
  sfx(200,0.4,'sawtooth',0.08,-120);noise(0.3,0.08);
}

function slam(){
  if(P.slamming)return;
  P.slamming=true;P.vz=-16;P.vx*=0.15;P.vy*=0.15;P.dashT=0;
  sfx(160,0.3,'sawtooth',0.15,-120);
}

/* C: slide no chão, slam no ar */
function slideOrSlam(){
  if(state!='play')return;
  if(P.z>0.05)slam();else slide();
}

function jump(){
  if(state!='play')return;
  if(onGround()){
    if(P.slamLand>0){                       // SLAM JUMP: pulo alto logo após o slam
      P.vz=JUMP*1.5;P.slamLand=0;addStyle(4,'SLAM JUMP');
    }else if(P.dashT>0&&P.stam>=1){         // DASH JUMP: gasta stamina extra, muito impulso
      P.stam-=1;P.vz=JUMP*0.95;
      P.vx=P.dashX*24;P.vy=P.dashY*24;P.dashT=0;
      addStyle(5,'DASH JUMP');
    }else if(P.slide>0){                    // SLIDE JUMP: mantém a velocidade do slide
      P.vz=JUMP;P.vx=P.sx*17;P.vy=P.sy*17;P.slide=0;
    }else{
      P.vz=JUMP;P.dashT=0;
    }
    sfx(220,0.12,'triangle',0.08,120);dust(5);
    return;
  }
  // PULO NA PAREDE: até 3 seguidos antes de tocar o chão
  const n=wallNormal();
  if(n&&P.wallJumps<3){
    P.wallJumps++;P.vz=JUMP;P.slamming=false;
    const [wx,wy,has]=wishDir();
    P.vx=n[0]*9+(has?wx*5:0);P.vy=n[1]*9+(has?wy*5:0);
    addStyle(3,'WALL JUMP');
    sfx(330+P.wallJumps*60,0.12,'triangle',0.1,200);dust(6);
  }
}

function land(){
  P.z=0;P.vz=0;P.wallJumps=0;
  if(P.slamming){
    P.slamming=false;P.slamLand=0.25;shake=0.35;
    sfx(50,0.4,'sawtooth',0.3,-20);noise(0.3,0.3);dust(20,'#a66');
    let hit=0;
    for(const e of enemies.slice()){
      const d=Math.hypot(e.x-P.x,e.y-P.y);
      if(d<3.2&&!e.fly){
        hit++;hurtEnemy(e,22,'slam');
        if(enemies.includes(e)&&d>0.01){
          const nx=e.x+(e.x-P.x)/d*1.0,ny=e.y+(e.y-P.y)/d*1.0;
          if(free(nx,ny,e.r)){e.x=nx;e.y=ny;}
        }
      }
    }
    if(hit)addStyle(4,'GROUND SLAM');
  }
}

function updatePlayer(dt){
  const [wx,wy,has]=wishDir();
  const ground=onGround();

  if(P.dashT>0){
    P.dashT-=dt;P.vx=P.dashX*DASH_SPD;P.vy=P.dashY*DASH_SPD;P.vz=0;
    if(P.dashT<=0){P.vx=P.dashX*12;P.vy=P.dashY*12;}
  }else if(P.slide>0){
    if(!keys.KeyC||!ground)P.slide=0;
    else{
      // pequena curva durante o slide
      if(has){P.sx+=(wx-P.sx)*dt*1.5;P.sy+=(wy-P.sy)*dt*1.5;const l=Math.hypot(P.sx,P.sy);P.sx/=l;P.sy/=l;}
      P.vx=P.sx*SLIDE_SPD;P.vy=P.sy*SLIDE_SPD;
      if(Math.random()<0.5)dust(1,'#a55');
    }
  }
  if(P.dashT<=0&&!(P.slide>0)){
    if(ground){
      const k=Math.min(1,70*dt/WALK);
      const tx=has?wx*WALK:0,ty=has?wy*WALK:0;
      P.vx+=(tx-P.vx)*k;P.vy+=(ty-P.vy)*k;
    }else{
      // no ar: controle limitado, mas mantém o impulso (dash jump, wall jump)
      const old=Math.hypot(P.vx,P.vy);
      if(has){P.vx+=wx*30*dt;P.vy+=wy*30*dt;}
      const sp=Math.hypot(P.vx,P.vy),cap=Math.max(11,old-5*dt);
      if(sp>cap){P.vx*=cap/sp;P.vy*=cap/sp;}
    }
  }

  const nx=P.x+P.vx*dt,ny=P.y+P.vy*dt;
  if(free(nx,P.y))P.x=nx;else if(ground)P.vx=0;
  if(free(P.x,ny))P.y=ny;else if(ground)P.vy=0;
  if(has&&ground)P.bob+=dt*10;

  // gravidade
  if(P.dashT<=0&&(P.z>0||P.vz!=0)){
    P.vz-=GRAV*dt;
    // deslizar na parede: cai devagar quando encostado
    if(!P.slamming&&P.vz<-1.5&&wallNormal())P.vz=-1.5;
    P.z+=P.vz*dt;
    if(P.z<=0)land();
  }

  if(P.stam<3)P.stam=Math.min(3,P.stam+dt/1.4);
  P.slamLand=Math.max(0,P.slamLand-dt);
  P.cd=Math.max(0,P.cd-dt);P.flash=Math.max(0,P.flash-dt);
  P.hurt=Math.max(0,P.hurt-dt);shake=Math.max(0,shake-dt);
  P.parryT=Math.max(0,P.parryT-dt);P.parryCd=Math.max(0,P.parryCd-dt);
  if(mouseDown)fire();

  const ri=rankIdx();
  meter=Math.max(0,meter-(3+ri*2.2)*dt);
  bestRank=Math.max(bestRank,ri);
  for(let i=coins.length-1;i>=0;i--){coins[i].life-=dt;if(coins[i].life<=0)coins.splice(i,1);}
}
