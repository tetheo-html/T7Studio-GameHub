function spawn(type){
  for(let i=0;i<80;i++){
    const x=rand(1.5,N-1.5),y=rand(1.5,N-1.5);
    if(free(x,y,0.5)&&Math.hypot(x-P.x,y-P.y)>9){
      const T=TYPES[type];
      enemies.push({type,x,y,hp:T.hp,max:T.hp,cd:rand(1,2.5),hit:0,...T});return;
    }
  }
}

function startWave(){
  wave++;
  if(wave%5==0){
    spawn('boss');
    for(let i=0;i<4;i++)spawn('filth');
    popup('BOSS WAVE '+wave,'#f00');
    return;
  }
  const n=3+wave*2;
  for(let i=0;i<n;i++){
    const r=Math.random();let t='filth';
    if(wave>=2&&r>0.5)t='strey';
    if(wave>=2&&r>0.75)t='drone';
    if(wave>=3&&r>0.9)t='brute';
    spawn(t);
  }
  popup('WAVE '+wave,'#f33');
}

function popup(t,c='#fff'){popups.unshift({t,c,life:2});if(popups.length>6)popups.pop();}

function addStyle(v,txt){
  meter=Math.min(100,meter+v);
  if(txt)popup(txt+' +'+v,'#fc3');
}

function blood(x,y,z,n,col='#c00'){
  for(let i=0;i<n;i++)parts.push({x,y,z,vx:rand(-2,2),vy:rand(-2,2),vz:rand(0.5,3),life:rand(0.4,1),col});
}

function hurtEnemy(e,d,tag){
  e.hp-=d;e.hit=0.1;
  const dist=Math.hypot(e.x-P.x,e.y-P.y);
  if(dist<8)P.hp=Math.min(100,P.hp+((e.type=='brute'||e.type=='boss')?25:8));
  blood(e.x,e.y,0.35,3);
  if(e.hp<=0){
    enemies.splice(enemies.indexOf(e),1);kills++;
    blood(e.x,e.y,0.4,22);
    const ri=rankIdx();
    score+=e.pts*(ri+1);
    let st=14,txt='KILL';
    if(tag=='ricochet'){st=26;txt='RICOCHET KILL';}
    else if(tag=='shotgun'&&dist<3.5){st=22;txt='POINT BLANK';}
    addStyle(st,txt);
    if(dist<8)P.hp=Math.min(100,P.hp+(e.type=='brute'?25:8));
    sfx(120,0.25,'sawtooth',0.15,-80);
  }
}

function hurtPlayer(d){
  if(P.hp<=0){
  P.hp=0;state='dead';bestRank=Math.max(bestRank,rankIdx());
  if(score>hiScore){hiScore=score;localStorage.setItem('uk_hi',score);}
  document.exitPointerLock();
  }
}