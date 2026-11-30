function trace(a){
  const dx=Math.cos(a),dy=Math.sin(a),wd=cast(P.x,P.y,dx,dy).dist;
  let best=null,bd=wd;
  for(const e of enemies){
    const rx=e.x-P.x,ry=e.y-P.y,al=rx*dx+ry*dy;
    if(al<0.1||al>=bd)continue;
    if(Math.abs(rx*dy-ry*dx)<e.r){best=e;bd=al;}
  }
  let coin=null,cd=bd;
  for(const c of coins){
    const rx=c.x-P.x,ry=c.y-P.y,al=rx*dx+ry*dy;
    if(al<0.1||al>=cd)continue;
    if(Math.abs(rx*dy-ry*dx)<0.4){coin=c;cd=al;}
  }
  return{e:best,d:bd,coin,cd};
}

function fire(){
  if(P.cd>0||state!='play')return;
  P.flash=0.08;
  if(P.wep==1){
    P.cd=0.28;sfx(500,0.12,'square',0.15,-350);noise(0.06,0.15);
    const r=trace(P.a);
    if(r.coin){coins.splice(coins.indexOf(r.coin),1);coinRicochet(r.coin,35);}
    else if(r.e)hurtEnemy(r.e,10,'revolver');
  }else if(P.wep==2){
    P.cd=0.85;sfx(110,0.3,'sawtooth',0.25,-60);noise(0.25,0.35);shake=0.15;
    for(let i=0;i<8;i++){
      const r=trace(P.a+rand(-0.1,0.1));
      if(r.e)hurtEnemy(r.e,r.d<3.5?7:4,'shotgun');
    }
    P.vx-=Math.cos(P.a)*2;P.vy-=Math.sin(P.a)*2;
  }else{
    P.cd=1.6;P.flash=0.15;shake=0.35;
    sfx(80,0.5,'sawtooth',0.3,300);noise(0.3,0.3);
    const dx=Math.cos(P.a),dy=Math.sin(P.a),wd=cast(P.x,P.y,dx,dy).dist;
    for(let d=0.5;d<wd;d+=0.4)parts.push({x:P.x+dx*d,y:P.y+dy*d,z:0.45,vx:0,vy:0,vz:0,life:0.3,col:'#6ff',fx:true});
    for(const e of enemies.slice()){
      const rx=e.x-P.x,ry=e.y-P.y,al=rx*dx+ry*dy;
      if(al>0.1&&al<wd&&Math.abs(rx*dy-ry*dx)<e.r+0.1)hurtEnemy(e,70,'rail');
    }
    for(const c of coins.slice()){
      const rx=c.x-P.x,ry=c.y-P.y,al=rx*dx+ry*dy;
      if(al>0.1&&al<wd&&Math.abs(rx*dy-ry*dx)<0.4){coins.splice(coins.indexOf(c),1);coinRicochet(c,90);}
    }
    P.vx-=dx*3;P.vy-=dy*3;
  }
}

function coinRicochet(c,dmg){
  let t=null,bd=1e9;
  for(const e of enemies){
    const d=Math.hypot(e.x-c.x,e.y-c.y);
    if(d<bd&&los(c.x,c.y,e.x,e.y)){bd=d;t=e;}
  }
  sfx(1400,0.2,'triangle',0.2,300);
  for(let i=0;i<8;i++)parts.push({x:c.x,y:c.y,z:0.5,vx:rand(-1,1),vy:rand(-1,1),vz:rand(0,2),life:0.5,col:'#fd3',fx:true});
  if(t){
    addStyle(10,'RICOCHET');
    for(let i=0;i<10;i++){const k=i/10;parts.push({x:c.x+(t.x-c.x)*k,y:c.y+(t.y-c.y)*k,z:0.5,vx:0,vy:0,vz:0,life:0.25,col:'#fd3',fx:true});}
    hurtEnemy(t,dmg,'ricochet');
  }
}

function throwCoin(){
  if(state!='play'||coins.length>=3)return;
  const d=rand(3.5,5);
  const x=P.x+Math.cos(P.a)*d,y=P.y+Math.sin(P.a)*d;
  if(!free(x,y,0.1))return;
  coins.push({x,y,life:1.6});sfx(1800,0.08,'triangle',0.1);
}

function parry(){
  if(state!='play'||P.parryCd>0)return;
  P.parryT=0.25;P.parryCd=0.45;sfx(250,0.12,'square',0.15,-100);
  const fx=Math.cos(P.a),fy=Math.sin(P.a);
  for(const e of enemies.slice()){
    const rx=e.x-P.x,ry=e.y-P.y,d=Math.hypot(rx,ry);
    if(d<2.2&&(rx*fx+ry*fy)/d>0.4){
      hurtEnemy(e,25,'punch');
      const nx=e.x+rx/d*1.2,ny=e.y+ry/d*1.2;
      if(free(nx,ny,e.r)){e.x=nx;e.y=ny;}
      shake=0.2;
    }
  }
}
