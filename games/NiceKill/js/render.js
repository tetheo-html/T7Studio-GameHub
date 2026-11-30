const zbuf=new Float32Array(W);
const PL=W/(2*H);

/* cores das paredes por tipo de tile */
const WALLCOL={1:[105,60,50],2:[70,20,25],3:[85,85,95],4:[170,25,25],5:[35,65,180]};

function render(){
  const sh=shake>0?shake*6:0,ox=rand(-sh,sh),oy=rand(-sh,sh);
  ctx.save();ctx.translate(ox,oy);
  const eye=0.5+Math.min(P.z,0.8)*0.6-(P.slide>0?0.18:0);
  const bobY=Math.sin(P.bob)*1.2*(P.z>0?0:1);
  const hor=H/2+bobY;
  drawBackground(hor,eye);
  drawWalls(hor,eye);
  drawSprites(hor,eye);
  ctx.restore();
  drawHUD();
}

function drawBackground(hor,eye){
  let g=ctx.createLinearGradient(0,0,0,hor);g.addColorStop(0,'#000');g.addColorStop(1,'#2a0505');
  ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,hor+10);
  g=ctx.createLinearGradient(0,hor,0,H);g.addColorStop(0,'#1a0303');g.addColorStop(1,'#0a0a0a');
  ctx.fillStyle=g;ctx.fillRect(-10,hor,W+20,H+10);
  ctx.fillStyle='rgba(120,0,0,0.25)';
  for(let i=1;i<14;i++){const y=hor+eye*H/(i*1.1);if(y<H)ctx.fillRect(0,y,W,1);}
}

function drawWalls(hor,eye){
  const dx=Math.cos(P.a),dy=Math.sin(P.a),px=-dy*PL,py=dx*PL;
  for(let x=0;x<W;x++){
    const cx=2*x/W-1,rx=dx+px*cx,ry=dy+py*cx;
    const r=cast(P.x,P.y,rx,ry);
    const pd=Math.max(0.05,r.dist*(dx*rx+dy*ry)/(rx*rx+ry*ry));
    zbuf[x]=pd;
    const top=hor+(eye-1)*H/pd,bot=hor+eye*H/pd,h=bot-top;
    const br=Math.min(1,1.6/(1+pd*0.35))*(r.side?0.7:1);
    const [cr,cg,cb]=WALLCOL[r.t]||WALLCOL[1];
    ctx.fillStyle=`rgb(${cr*br|0},${cg*br|0},${cb*br|0})`;
    ctx.fillRect(x,top,1,h+1);
    if(r.t>=3){
      // portas: faixas verticais e luzes
      ctx.fillStyle=`rgba(0,0,0,${0.5*br})`;
      if(r.u<0.06||r.u>0.94||(r.u>0.48&&r.u<0.52))ctx.fillRect(x,top,1,h);
      const pulse=0.6+0.4*Math.sin(time*6);
      const lc=r.t==3?`rgba(255,40,40,${pulse})`:r.t==4?`rgba(255,200,60,${pulse})`:`rgba(120,220,255,${pulse})`;
      ctx.fillStyle=lc;ctx.fillRect(x,top+h*0.2,1,Math.max(1,h*0.04));ctx.fillRect(x,top+h*0.76,1,Math.max(1,h*0.04));
      continue;
    }
    ctx.fillStyle=`rgba(0,0,0,${0.45*br})`;
    for(let k=1;k<4;k++)ctx.fillRect(x,top+h*k/4,1,Math.max(1,h/40));
    if(r.u<0.04||(r.u>0.5&&r.u<0.52))ctx.fillRect(x,top,1,h);
    if(r.t==2){ctx.fillStyle=`rgb(${255*Math.min(1,br+0.3)|0},20,20)`;ctx.fillRect(x,top+h*0.45,1,h*0.1);}
  }
}

function drawSprites(hor,eye){
  const dx=Math.cos(P.a),dy=Math.sin(P.a),px=-dy*PL,py=dx*PL;
  const list=[];
  for(const b of pools)list.push({x:b.x,y:b.y,k:'b',o:b});
  for(const e of enemies)list.push({x:e.x,y:e.y,k:'e',o:e});
  for(const p of projs)list.push({x:p.x,y:p.y,k:'p',o:p});
  for(const p of parts)list.push({x:p.x,y:p.y,k:'q',o:p});
  for(const c of coins)list.push({x:c.x,y:c.y,k:'c',o:c});
  for(const k of pickups)list.push({x:k.x,y:k.y,k:'k',o:k});
  if(exitPos)list.push({x:exitPos.x,y:exitPos.y,k:'x'});
  for(const s of list)s.d=(s.x-P.x)**2+(s.y-P.y)**2;
  list.sort((a,b)=>b.d-a.d);
  const inv=1/(px*dy-dx*py);
  for(const s of list){
    if(s.d>900)continue;
    const rx=s.x-P.x,ry=s.y-P.y;
    const tx=inv*(dy*rx-dx*ry),ty=inv*(-py*rx+px*ry);
    if(ty<0.15)continue;
    const sxc=(W/2)*(1+tx/ty);
    let zb=0,size=0.5,wr=0.6;
    if(s.k=='e'){size=s.o.s;wr=s.o.r*2;zb=s.o.fly?s.o.fly+Math.sin(time*3+s.o.x)*0.05:0;}
    else if(s.k=='p'){zb=0.35;size=0.18;wr=0.18;}
    else if(s.k=='q'){zb=s.o.z;size=0.04;wr=0.04;}
    else if(s.k=='b'){zb=0;size=0.01;wr=s.o.r*2;}
    else if(s.k=='k'){zb=0.25+Math.sin(time*3)*0.06;size=0.3;wr=0.22;}
    else if(s.k=='x'){zb=0;size=1.0;wr=2.6;}
    else{zb=0.45+Math.sin(time*8)*0.03;size=0.12;wr=0.12;}
    const yb=hor+(eye-zb)*H/ty,yt=hor+(eye-zb-size)*H/ty,sh=yb-yt,sw=wr*H/ty;
    const x0=Math.floor(sxc-sw/2),x1=Math.floor(sxc+sw/2);
    if(x1<0||x0>=W)continue;
    for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++){
      if(ty>=zbuf[x])continue;
      const u=(x-x0)/Math.max(1,x1-x0);
      if(s.k=='e')drawEnemyColumn(s.o,x,u,yt,yb,sh,ty);
      else if(s.k=='p'){ctx.fillStyle=s.o.rf?'#4ff':(Math.abs(u-0.5)<0.3?'#ff8a1f':'#f30');ctx.fillRect(x,yt,1,Math.max(1,sh));}
      else if(s.k=='q'){ctx.fillStyle=s.o.col;ctx.fillRect(x,yt,Math.max(1,sw),Math.max(1,sh));}
      else if(s.k=='b'){
        // poça de sangue: elipse achatada no chão
        const eh=Math.max(1,sw*0.22*Math.sqrt(Math.max(0,1-(2*u-1)**2)));
        ctx.fillStyle=`rgba(${150+60*Math.min(1,s.o.life/8)|0},0,0,${Math.min(0.9,s.o.life/2)})`;
        ctx.fillRect(x,yb-eh/2,1,eh);
      }
      else if(s.k=='k'){
        const kind=s.o.kind,c=kind=='red'?'#f33':kind=='blue'?'#39f':'#3f5';
        const hh=sh*(1-Math.abs(2*u-1));
        ctx.fillStyle=c;ctx.fillRect(x,yt+(sh-hh)/2,1,Math.max(1,hh));
        if(Math.abs(u-0.5)<0.12){ctx.fillStyle='#fff';ctx.fillRect(x,yt+sh*0.4,1,Math.max(1,sh*0.2));}
      }
      else if(s.k=='x'){
        // portal de saída: coluna de luz pulsante
        const a=(0.25+0.15*Math.sin(time*4+u*10))*(1-Math.abs(2*u-1));
        ctx.fillStyle=`rgba(255,240,200,${a})`;ctx.fillRect(x,yt,1,sh);
        if(Math.abs(u-0.5)<0.08){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x,yt,1,sh);}
      }
      else{ctx.fillStyle=Math.abs(u-0.5)<0.35?'#fd3':'#a80';ctx.fillRect(x,yt,1,Math.max(1,sh));}
    }
  }
}

function drawEnemyColumn(e,x,u,yt,yb,sh,ty){
  const flash=e.hit>0;
  const head=e.fly||(u>0.25&&u<0.75);
  const t0=head?yt:yt+sh*0.3;
  const shade=Math.min(1,1.6/(1+ty*0.3));
  ctx.fillStyle=flash?'#fff':e.col;
  ctx.fillRect(x,t0,1,yb-t0);
  if(!flash){
    ctx.fillStyle=`rgba(0,0,0,${1-shade})`;ctx.fillRect(x,t0,1,yb-t0);
    const eyes=(u>0.32&&u<0.45)||(u>0.55&&u<0.68);
    if(head&&eyes){ctx.fillStyle=e.eye;ctx.fillRect(x,yt+sh*0.1,1,Math.max(1,sh*0.07));}
    if((e.type=='brute'||e.type=='boss')&&u>0.1&&u<0.9){ctx.fillStyle='#a11';ctx.fillRect(x,yt+sh*0.5,1,sh*0.08);}
    if(e.type=='strey'&&u>0.4&&u<0.6){ctx.fillStyle='#0ff';ctx.fillRect(x,yt+sh*0.45,1,sh*0.1);}
    if(e.type=='drone'&&(u<0.12||u>0.88)){ctx.fillStyle='#f0f';ctx.fillRect(x,yt+sh*0.4,1,sh*0.2);}
    if(e.type=='boss'&&u>0.45&&u<0.55){ctx.fillStyle='#fc0';ctx.fillRect(x,yt+sh*0.2,1,sh*0.5);}
  }
  if(e.hp<e.max&&u>0.1&&u<0.9){
    ctx.fillStyle=u<0.1+0.8*e.hp/e.max?'#f22':'#400';
    ctx.fillRect(x,yt-3,1,1.5);
  }
}
