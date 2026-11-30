function drawWeapon(){
  const bx=W*0.64+Math.sin(P.bob*0.5)*4,by=H-8+Math.abs(Math.cos(P.bob*0.5))*3;
  const rec=P.cd>0?Math.min(1,P.cd*(P.wep==1?3:1.2))*10:0;
  ctx.save();ctx.translate(bx,by+rec);
  if(P.wep==1){
    ctx.fillStyle='#4a3020';ctx.fillRect(-6,-22,16,28);
    ctx.fillStyle='#bbb';ctx.fillRect(-10,-52,16,34);
    ctx.fillStyle='#ddd';ctx.fillRect(-10,-52,5,34);
    ctx.fillStyle='#e22';ctx.fillRect(-8,-30,12,3);
    ctx.fillStyle='#333';ctx.fillRect(-6,-56,8,6);
  }else{
    ctx.fillStyle='#3a2515';ctx.fillRect(-14,-18,30,26);
    ctx.fillStyle='#555';ctx.fillRect(-12,-62,10,46);ctx.fillRect(0,-62,10,46);
    ctx.fillStyle='#888';ctx.fillRect(-12,-62,3,46);ctx.fillRect(0,-62,3,46);
    ctx.fillStyle='#c33';ctx.fillRect(-14,-34,30,5);
    ctx.fillStyle='#222';ctx.fillRect(-12,-66,10,5);ctx.fillRect(0,-66,10,5);
  }
  if(P.flash>0){
    const fy=P.wep==1?-60:-70,fr=P.wep==1?9:16;
    ctx.fillStyle='#ffd24a';ctx.beginPath();ctx.arc(-1,fy,fr,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-1,fy,4,0,7);ctx.fill();
  }
  ctx.restore();
}

function drawHUD(){
  if(state=='play'||state=='dead')drawWeapon();
  drawOverlays();
  drawStats();
  drawRank();
  drawMinimap();
  drawScreens();
}

function drawOverlays(){
  if(P.hurt>0){ctx.fillStyle=`rgba(255,0,0,${P.hurt})`;ctx.fillRect(0,0,W,H);}
  if(P.hp<30&&state=='play'){ctx.fillStyle=`rgba(120,0,0,${0.15+0.1*Math.sin(time*8)})`;ctx.fillRect(0,0,W,H);}
  ctx.fillStyle='#fff';ctx.fillRect(W/2-1,H/2-1,2,2);
  ctx.fillStyle='rgba(255,255,255,.6)';
  ctx.fillRect(W/2-6,H/2,3,1);ctx.fillRect(W/2+4,H/2,3,1);
}

function drawStats(){
  ctx.font='bold 10px monospace';ctx.textBaseline='top';ctx.textAlign='left';
  ctx.fillStyle='#200';ctx.fillRect(8,H-20,104,10);
  ctx.fillStyle='#e11';ctx.fillRect(10,H-18,P.hp,6);
  ctx.fillStyle='#fff';ctx.fillText(Math.ceil(P.hp),116,H-20);
  for(let i=0;i<3;i++){
    ctx.fillStyle='#012';ctx.fillRect(8+i*36,H-32,34,6);
    const f=Math.max(0,Math.min(1,P.stam-i));
    ctx.fillStyle=f>=1?'#2cf':'#168';ctx.fillRect(9+i*36,H-31,32*f,4);
  }
  ctx.fillStyle='#fff';ctx.fillText('ARMA: '+(P.wep==1?'REVÓLVER':'SHOTGUN')+'  [1/2]',8,H-44);
  ctx.fillText('SCORE '+score,8,6);
  ctx.fillStyle='#f55';ctx.fillText('WAVE '+wave+'  KILLS '+kills,8,18);
  ctx.fillStyle='#fd3';ctx.fillText('MOEDAS: '+(3-coins.length),8,30);
}

function drawRank(){
  const ri=rankIdx();
  ctx.textAlign='right';
  ctx.font='bold 34px monospace';ctx.fillStyle=RCOL[ri];
  ctx.fillText(RANKS[ri].length>2?RANKS[ri][0]:RANKS[ri],W-10,8);
  ctx.font='bold 9px monospace';ctx.fillText(RNAMES[ri],W-10,46);
  ctx.fillStyle='#222';ctx.fillRect(W-110,58,100,5);
  ctx.fillStyle=RCOL[ri];ctx.fillRect(W-110,58,(meter%12.5)/12.5*100,5);
  popups.forEach((p,i)=>{ctx.globalAlpha=Math.min(1,p.life);ctx.fillStyle=p.c;ctx.fillText(p.t,W-10,70+i*11);});
  ctx.globalAlpha=1;ctx.textAlign='left';
}

function drawMinimap(){
  const ms=3,mx0=W-N*ms-6,my0=H-N*ms-6;
  ctx.globalAlpha=0.6;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(map[y][x]){ctx.fillStyle=map[y][x]==2?'#822':'#555';ctx.fillRect(mx0+x*ms,my0+y*ms,ms,ms);}
  ctx.fillStyle='#f33';for(const e of enemies)ctx.fillRect(mx0+e.x*ms-1,my0+e.y*ms-1,2,2);
  ctx.fillStyle='#3f3';ctx.fillRect(mx0+P.x*ms-1,my0+P.y*ms-1,3,3);
  ctx.globalAlpha=1;
}

function drawScreens(){
  if(state=='menu'){
    ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';
    ctx.font='bold 44px monospace';ctx.fillStyle='#e11';ctx.fillText('ULTRAKILL-ISH',W/2,40);
    ctx.font='bold 11px monospace';ctx.fillStyle='#fff';
    ['WASD mover  |  MOUSE mirar  |  ESQ atirar','DIR / Q moeda  |  SHIFT dash  |  ESPAÇO pular','1 / 2 trocar arma','','Acerte a moeda com o revólver p/ ricochete.','Mate de perto para recuperar vida (sangue).','Mantenha o STYLE alto para multiplicar pontos.','','CLIQUE PARA COMEÇAR'].forEach((t,i)=>ctx.fillText(t,W/2,110+i*14));
    ctx.textAlign='left';
  }
  if(state=='dead'){
    ctx.fillStyle='rgba(60,0,0,.75)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';
    ctx.font='bold 40px monospace';ctx.fillStyle='#e11';ctx.fillText('VOCÊ MORREU',W/2,70);
    ctx.font='bold 12px monospace';ctx.fillStyle='#fff';
    ctx.fillText('SCORE '+score+'   WAVE '+wave+'   KILLS '+kills,W/2,130);
    ctx.fillStyle=RCOL[bestRank];ctx.fillText('MELHOR RANK: '+RNAMES[bestRank],W/2,150);
    ctx.fillStyle='#fff';ctx.fillText('Aperte R e clique para reiniciar',W/2,185);
    ctx.textAlign='left';
  }
  if(state=='play'&&document.pointerLockElement!==cv){
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.font='bold 14px monospace';ctx.fillStyle='#fff';
    ctx.fillText('PAUSADO - CLIQUE PARA CONTINUAR',W/2,H/2);ctx.textAlign='left';
  }
}