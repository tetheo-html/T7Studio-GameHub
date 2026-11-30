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
    if(r.coin){
      coins.splice(coins.indexOf(r.coin),1);
      let t=null,bd=1e9;
      for(const e of enemies){const d=Math.hypot(e.x-r.coin.x,e.y-r.coin.y);if(d<bd&&los(r.coin.x,r.coin.y,e.x,e.y)){bd=d;t=e;}}
      sfx(1400,0.2,'triangle',0.2,300);
      for(let i=0;i<8;i++)parts.push({x:r.coin.x,y:r.coin.y,z:0.5,vx:rand(-1,1),vy:rand(-1,1),vz:rand(0,2),life:0.5,col:'#fd3'});
      if(t){
        addStyle(10,'RICOCHET');hurtEnemy(t,35,'ricochet');
        for(let i=0;i<10;i++){const k=i/10;parts.push({x:r.coin.x+(t.x-r.coin.x)*k,y:r.coin.y+(t.y-r.coin.y)*k,z:0.5,vx:0,vy:0,vz:0,life:0.25,col:'#fd3'});}
      }
    }else if(r.e)hurtEnemy(r.e,10,'revolver');
  }else{
    P.cd=0.85;sfx(110,0.3,'sawtooth',0.25,-60);noise(0.25,0.35);shake=0.15;
    for(let i=0;i<8;i++){
      const r=trace(P.a+rand(-0.1,0.1));
      if(r.e){const d=r.d<3.5?7:4;hurtEnemy(r.e,d,'shotgun');}
    }
    P.vx-=Math.cos(P.a)*2;P.vy-=Math.sin(P.a)*2;
  }
}

function throwCoin(){
  if(state!='play'||coins.length>=3)return;
  const d=rand(3.5,5);
  const x=P.x+Math.cos(P.a)*d,y=P.y+Math.sin(P.a)*d;
  if(!free(x,y,0.1))return;
  coins.push({x,y,life:1.6});sfx(1800,0.08,'triangle',0.1);
}

function dash(){
  if(P.stam<1||P.dashT>0||state!='play')return;
  let mx=0,my=0;const fx=Math.cos(P.a),fy=Math.sin(P.a),rx=-fy,ry=fx;
  if(keys.KeyW){mx+=fx;my+=fy}if(keys.KeyS){mx-=fx;my-=fy}
  if(keys.KeyD){mx+=rx;my+=ry}if(keys.KeyA){mx-=rx;my-=ry}
  if(!mx&&!my){mx=fx;my=fy}
  const l=Math.hypot(mx,my);P.dashX=mx/l;P.dashY=my/l;
  P.dashT=0.18;P.stam-=1;sfx(300,0.2,'sawtooth',0.1,-200);noise(0.15,0.1);
  addStyle(2);
}