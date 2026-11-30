function popup(t,c='#fff'){popups.unshift({t,c,life:2.2});if(popups.length>6)popups.pop();}

function addStyle(v,txt){
  meter=Math.min(100,meter+v);
  if(txt)popup(txt+' +'+v,'#fc3');
}

/* sangue: partículas que, ao cair no chão, viram poças que curam */
function blood(x,y,z,n){
  for(let i=0;i<n;i++)parts.push({x,y,z,vx:rand(-2.5,2.5),vy:rand(-2.5,2.5),vz:rand(0.5,3),life:rand(0.6,1.2),col:'#c00',blood:true});
}

function hurtEnemy(e,d,tag){
  if(!enemies.includes(e))return;
  e.hp-=d;e.hit=0.1;
  blood(e.x,e.y,0.35,4);
  if(e.hp<=0){
    enemies.splice(enemies.indexOf(e),1);kills++;
    blood(e.x,e.y,0.4,e.type=='boss'?60:24);
    const ri=rankIdx();
    score+=e.pts*(ri+1);
    const dist=Math.hypot(e.x-P.x,e.y-P.y);
    let st=14,txt='KILL';
    if(tag=='ricochet'){st=26;txt='RICOCHET KILL';}
    else if(tag=='slam'){st=24;txt='GROUND POUND';}
    else if(tag=='parry'){st=24;txt='PARRY KILL';}
    else if(tag=='punch'){st=20;txt='DISRESPECT';}
    else if(tag=='rail'){st=18;txt='OVERKILL';}
    else if(tag=='shotgun'&&dist<3.5){st=22;txt='POINT BLANK';}
    if(P.z>0.15&&tag!='slam'){st+=8;txt='AIRSHOT '+txt;}
    addStyle(st,txt);
    sfx(120,0.25,'sawtooth',0.15,-80);
  }
}

function hurtPlayer(d){
  if(P.dashT>0||state!='play')return; // dash dá invencibilidade
  P.hp-=d;P.hurt=0.3;shake=0.3;meter=Math.max(0,meter-25);
  sfx(90,0.2,'sawtooth',0.2,-50);
  if(P.hp<=0){
    P.hp=0;state='dead';bestRank=Math.max(bestRank,rankIdx());
    if(score>hiScore){hiScore=score;localStorage.setItem('uk_hi',score);}
    document.exitPointerLock();
  }
}
