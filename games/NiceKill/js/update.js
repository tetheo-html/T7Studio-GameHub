function update(dt){
  time+=dt;
  if(state!='play')return;
  updatePlayer(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateEffects(dt);
  if(enemies.length==0){waveTimer-=dt;if(waveTimer<=0){startWave();waveTimer=2.5;}}
}

function updatePlayer(dt){
  const fx=Math.cos(P.a),fy=Math.sin(P.a),rx=-fy,ry=fx;
  let mx=0,my=0;
  if(keys.KeyW){mx+=fx;my+=fy}if(keys.KeyS){mx-=fx;my-=fy}
  if(keys.KeyD){mx+=rx;my+=ry}if(keys.KeyA){mx-=rx;my-=ry}
  const l=Math.hypot(mx,my)||1;
  const sp=P.z>0?11:10, acc=P.z>0?30:70;
  const k=Math.min(1,acc*dt/sp);
  P.vx+=(mx/l*sp-P.vx)*k;P.vy+=(my/l*sp-P.vy)*k;
  let vx=P.vx,vy=P.vy;
  if(P.dashT>0){P.dashT-=dt;vx=P.dashX*28;vy=P.dashY*28;P.vx=P.dashX*10;P.vy=P.dashY*10;}
  const nx=P.x+vx*dt,ny=P.y+vy*dt;
  if(free(nx,P.y))P.x=nx;else P.vx=0;
  if(free(P.x,ny))P.y=ny;else P.vy=0;
  if(mx||my)P.bob+=dt*10;
  if(P.z>0||P.vz>0){P.vz-=9*dt;P.z+=P.vz*dt;if(P.z<=0){P.z=0;P.vz=0}}
  if(P.stam<3)P.stam=Math.min(3,P.stam+dt/1.4);
  P.cd=Math.max(0,P.cd-dt);P.flash=Math.max(0,P.flash-dt);
  P.hurt=Math.max(0,P.hurt-dt);shake=Math.max(0,shake-dt);
  if(mouseDown)fire();
  const ri=rankIdx();
  meter=Math.max(0,meter-(3+ri*2.2)*dt);
  bestRank=Math.max(bestRank,ri);
  for(let i=coins.length-1;i>=0;i--){coins[i].life-=dt;if(coins[i].life<=0)coins.splice(i,1);}
}

function updateEnemies(dt){
  for(const e of enemies){
    e.hit=Math.max(0,e.hit-dt);e.cd-=dt;
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy);
    const dirx=dx/d,diry=dy/d;
    let spd=e.sp*(1+wave*0.03);
    if(e.type=='strey'){
      if(d<6)spd=-spd*0.7;else if(d<9)spd=0;
      if(e.cd<=0&&d<16&&los(e.x,e.y,P.x,P.y)){
        e.cd=rand(1.6,2.6);
        projs.push({x:e.x,y:e.y,vx:dirx*7,vy:diry*7,life:4});
        sfx(700,0.15,'square',0.07,-400);
      }
    }
    if(e.type=='brute'&&e.cd<=0&&d<14){e.cd=3;e.charge=0.6;}
    if(e.charge>0){e.charge-=dt;spd=9;}
    const ex=e.x+dirx*spd*dt,ey=e.y+diry*spd*dt;
    if(free(ex,e.y,e.r))e.x=ex;
    if(free(e.x,ey,e.r))e.y=ey;
    for(const o of enemies)if(o!==e){
      const ox=e.x-o.x,oy=e.y-o.y,od=Math.hypot(ox,oy);
      if(od>0&&od<0.6){
        const nx=e.x+ox/od*dt*2,ny=e.y+oy/od*dt*2;
        if(free(nx,e.y,e.r))e.x=nx;
        if(free(e.x,ny,e.r))e.y=ny;
      }
    }
    if(e.type!='strey'&&d<e.r+0.5&&e.cd<=0){
      e.cd=e.type=='brute'?1.2:0.7;
      hurtPlayer(e.type=='brute'?28:9);
    }
  }
}

function updateProjectiles(dt){
  for(let i=projs.length-1;i>=0;i--){
    const p=projs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    if(!free(p.x,p.y,0.05)||p.life<=0){projs.splice(i,1);continue;}
    if(Math.hypot(p.x-P.x,p.y-P.y)<0.45){projs.splice(i,1);hurtPlayer(12);}
  }
}

function updateEffects(dt){
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=8*dt;p.life-=dt;
    if(p.z<0){p.z=0;p.vz=0;p.vx*=0.5;p.vy*=0.5}
    if(p.life<=0)parts.splice(i,1);
  }
  for(let i=popups.length-1;i>=0;i--){popups[i].life-=dt;if(popups[i].life<=0)popups.splice(i,1);}
}