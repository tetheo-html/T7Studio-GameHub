function update(dt){
  time+=dt;
  if(state!='play')return;
  levelTime+=dt;
  updatePlayer(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateEffects(dt);
  if(state=='play')updateRooms(dt);
}

function shootAt(e,ang,spd){
  projs.push({x:e.x,y:e.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,life:4});
}

function updateEnemies(dt){
  for(const e of enemies.slice()){
    e.hit=Math.max(0,e.hit-dt);e.cd-=dt;
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.max(0.01,Math.hypot(dx,dy));
    const dirx=dx/d,diry=dy/d,ang=Math.atan2(dy,dx);
    let spd=e.sp,sx=0,sy=0;

    if(e.type=='strey'){
      if(d<6)spd=-spd*0.7;else if(d<9)spd=0;
      if(e.cd<=0&&d<16&&los(e.x,e.y,P.x,P.y)){
        e.cd=rand(1.6,2.6);shootAt(e,ang,7);sfx(700,0.15,'square',0.07,-400);
      }
    }
    if(e.type=='drone'){
      e.ph=e.ph??Math.random()*6;
      if(d<5)spd=-spd;else if(d<8)spd=0;
      const s=Math.sin(time*2+e.ph)*2.2;sx=-diry*s;sy=dirx*s;
      if(e.cd<=0&&d<18&&los(e.x,e.y,P.x,P.y)){
        e.cd=rand(2,3);
        for(let k=-1;k<=1;k++)shootAt(e,ang+k*0.12,9);
        sfx(900,0.12,'square',0.06,-500);
      }
    }
    if((e.type=='brute'||e.type=='boss')&&e.cd<=0&&d<14){e.cd=3;e.charge=0.6;}
    if(e.type=='boss'){
      e.cd2=(e.cd2??4)-dt;
      if(e.cd2<=0){
        e.cd2=5;
        for(let k=0;k<12;k++)shootAt(e,k*Math.PI/6+time,5);
        if(enemies.length<9){spawnIn(e.room,'filth');spawnIn(e.room,'filth');}
        sfx(60,0.5,'sawtooth',0.25,-30);shake=0.3;
      }
    }
    if(e.charge>0){e.charge-=dt;spd=9;}

    const ex=e.x+(dirx*spd+sx)*dt,ey=e.y+(diry*spd+sy)*dt;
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
    const ranged=e.type=='strey'||e.type=='drone';
    // pular por cima evita ataques corpo a corpo
    if(!ranged&&d<e.r+0.5&&e.cd<=0&&P.z<0.35){
      e.cd=(e.type=='brute'||e.type=='boss')?1.2:0.7;
      hurtPlayer(e.type=='boss'?35:e.type=='brute'?28:9);
    }
  }
}

function updateProjectiles(dt){
  for(let i=projs.length-1;i>=0;i--){
    const p=projs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    if(!free(p.x,p.y,0.05)||p.life<=0){projs.splice(i,1);continue;}

    if(P.parryT>0&&!p.rf){
      const rx=p.x-P.x,ry=p.y-P.y,d=Math.hypot(rx,ry);
      if(d<3&&(rx*Math.cos(P.a)+ry*Math.sin(P.a))/d>0.3){
        p.rf=true;p.vx=Math.cos(P.a)*16;p.vy=Math.sin(P.a)*16;p.life=3;
        P.hp=Math.min(100,P.hp+15);addStyle(25,'PARRY');
        sfx(900,0.2,'triangle',0.25,500);shake=0.2;
        continue;
      }
    }
    if(p.rf){
      for(const e of enemies){
        if(Math.hypot(p.x-e.x,p.y-e.y)<e.r+0.2){hurtEnemy(e,60,'parry');projs.splice(i,1);break;}
      }
    }else if(P.z<0.3&&Math.hypot(p.x-P.x,p.y-P.y)<0.45){
      projs.splice(i,1);hurtPlayer(12);
    }
  }
}

/* partículas, sangue no ar, poças no chão e textos */
function updateEffects(dt){
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=8*dt;p.life-=dt;
    if(p.z<0){
      if(p.blood&&!p.landed){
        p.landed=true;
        if(Math.random()<0.45&&pools.length<220&&free(p.x,p.y,0.05))
          pools.push({x:p.x,y:p.y,life:8,amt:2.5,r:rand(0.15,0.32)});
      }
      p.z=0;p.vz=0;p.vx*=0.5;p.vy*=0.5;
    }
    // sangue no ar perto do jogador é absorvido
    if(p.blood&&!p.landed&&P.hp<100&&Math.hypot(p.x-P.x,p.y-P.y)<1.1){
      P.hp=Math.min(100,P.hp+0.7);parts.splice(i,1);continue;
    }
    if(p.life<=0)parts.splice(i,1);
  }
  // poças de sangue: passar por cima cura
  for(let i=pools.length-1;i>=0;i--){
    const b=pools[i];b.life-=dt;
    if(P.hp<100&&P.z<0.15&&Math.hypot(b.x-P.x,b.y-P.y)<0.6){
      P.hp=Math.min(100,P.hp+b.amt);pools.splice(i,1);
      if(Math.random()<0.3)sfx(300,0.05,'sine',0.05,200);
      continue;
    }
    if(b.life<=0)pools.splice(i,1);
  }
  for(let i=popups.length-1;i>=0;i--){popups[i].life-=dt;if(popups[i].life<=0)popups.splice(i,1);}
}
