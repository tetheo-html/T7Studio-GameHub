const WN=['REVÓLVER','SHOTGUN','RAILGUN'];

function drawWeapon(){
  const bx=W*0.64+Math.sin(P.bob*0.5)*4,by=H-8+Math.abs(Math.cos(P.bob*0.5))*3;
  const rec=P.cd>0?Math.min(1,P.cd*(P.wep==1?3:P.wep==2?1.2:0.8))*10:0;
  const air=P.z>0?Math.min(8,-P.vz*2):0;
  ctx.save();ctx.translate(bx,by+rec+(P.slide>0?10:0)+air);
  if(P.wep==1){
    ctx.fillStyle='#4a3020';ctx.fillRect(-6,-22,16,28);
    ctx.fillStyle='#bbb';ctx.fillRect(-10,-52,16,34);
    ctx.fillStyle='#ddd';ctx.fillRect(-10,-52,5,34);
    ctx.fillStyle='#e22';ctx.fillRect(-8,-30,12,3);
    ctx.fillStyle='#333';ctx.fillRect(-6,-56,8,6);
  }else if(P.wep==2){
    ctx.fillStyle='#3a2515';ctx.fillRect(-14,-18,30,26);
    ctx.fillStyle='#555';ctx.fillRect(-12,-62,10,46);ctx.fillRect(0,-62,10,46);
    ctx.fillStyle='#888';ctx.fillRect(-12,-62,3,46);ctx.fillRect(0,-62,3,46);
    ctx.fillStyle='#c33';ctx.fillRect(-14,-34,30,5);
    ctx.fillStyle='#222';ctx.fillRect(-12,-66,10,5);ctx.fillRect(0,-66,10,5);
  }else{
    ctx.fillStyle='#223';ctx.fillRect(-14,-20,30,28);
    ctx.fillStyle='#466';ctx.fillRect(-8,-72,18,54);
    ctx.fillStyle='#6ff';ctx.fillRect(-4,-68,2,46);ctx.fillRect(4,-68,2,46);
    ctx.fillStyle='#9ff';ctx.fillRect(-1,-76,4,6);
  }
  if(P.flash>0){
    const fy=P.wep==1?-60:P.wep==2?-70:-80,fr=P.wep==1?9:P.wep==2?16:20;
    ctx.fillStyle=P.wep==3?'#6ff':'#ffd24a';ctx.beginPath();ctx.arc(-1,fy,fr,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-1,fy,4,0,7);ctx.fill();
  }
  ctx.restore();
  if(P.parryT>0){
    const k=P.parryT/0.25;
    ctx.fillStyle='#d9a066';ctx.fillRect(W/2-18,H-30-(1-k)*50,36,40);
    ctx.fillStyle='#b07840';ctx.fillRect(W/2-18,H-30-(1-k)*50,36,6);
  }
}

function drawHUD(){
  if(state=='play'||state=='dead')drawWeapon();
  drawOverlays();
  if(state=='play'||state=='dead'){
    drawStats();
    drawRank();
    drawMinimap();
  }
  drawScreens();
}

function drawOverlays(){
  if(P.hurt>0){ctx.fillStyle=`rgba(255,0,0,${P.hurt})`;ctx.fillRect(0,0,W,H);}
  if(P.hp<30&&state=='play'){ctx.fillStyle=`rgba(120,0,0,${0.15+0.1*Math.sin(time*8)})`;ctx.fillRect(0,0,W,H);}
  if(P.dashT>0){ctx.fillStyle='rgba(120,200,255,0.12)';ctx.fillRect(0,0,W,H);}
  if(P.slamming){ctx.fillStyle='rgba(255,120,60,0.1)';ctx.fillRect(0,0,W,H);}
  ctx.fillStyle='#fff';ctx.fillRect(W/2-1,H/2-1,2,2);
  ctx.fillStyle='rgba(255,255,255,.6)';
  ctx.fillRect(W/2-6,H/2,3,1);ctx.fillRect(W/2+4,H/2,3,1);
}

function drawStats(){
  ctx.font='bold 10px monospace';ctx.textBaseline='top';ctx.textAlign='left';
  const hx=TOUCH?118:8; // no celular sai de baixo do joystick
  // vida
  ctx.fillStyle='#200';ctx.fillRect(hx,H-20,104,10);
  ctx.fillStyle='#e11';ctx.fillRect(hx+2,H-18,P.hp,6);
  ctx.fillStyle='#fff';ctx.fillText(Math.ceil(P.hp),hx+108,H-20);
  // stamina
  for(let i=0;i<3;i++){
    ctx.fillStyle='#012';ctx.fillRect(hx+i*36,H-32,34,6);
    const f=Math.max(0,Math.min(1,P.stam-i));
    ctx.fillStyle=f>=1?'#2cf':'#168';ctx.fillRect(hx+1+i*36,H-31,32*f,4);
  }
  // pulos na parede restantes
  for(let i=0;i<3;i++){ctx.fillStyle=i<3-P.wallJumps?'#fd3':'#430';ctx.fillRect(hx+i*6,H-52,4,4);}
  ctx.fillStyle='#fff';ctx.fillText('ARMA: '+WN[P.wep-1]+(TOUCH?'':'  [1/2/3]'),hx,H-44);
  ctx.fillStyle=P.parryCd>0?'#555':'#fa4';if(!TOUCH)ctx.fillText('PARRY [F]',140,H-32);
  ctx.fillStyle=P.slide>0||P.slamming?'#6cf':'#888';if(!TOUCH)ctx.fillText(P.z>0.05?'SLAM [C]':'SLIDE [C]',140,H-20);

  // topo esquerdo
  ctx.fillStyle='#fff';ctx.fillText('SCORE '+score,8,6);
  ctx.fillStyle='#f55';ctx.fillText('TEMPO '+fmtTime(levelTime)+'  KILLS '+kills+'/'+totalEnemies(),8,18);
  ctx.fillStyle='#fd3';ctx.fillText('MOEDAS: '+(3-coins.length),8,30);
  // chaves
  drawKey(8,44,'#f33',keysHeld.red);
  drawKey(22,44,'#39f',keysHeld.blue);
  // sala atual
  const r=currentRoom();
  if(r){
    ctx.fillStyle='#aaa';ctx.fillText(r.name,40,44);
    if(r.state=='active'){
      const n=enemies.filter(e=>e.room===r).length;
      ctx.fillStyle='#f44';ctx.fillText('ONDA '+r.wave+'/'+r.waves.length+'  INIMIGOS '+n,40,56);
    }
  }
  drawBossBar();
}

function drawKey(x,y,c,has){
  ctx.fillStyle=has?c:'#222';
  ctx.fillRect(x,y+2,6,6);ctx.fillRect(x+2,y,2,10);
  ctx.strokeStyle=c;ctx.lineWidth=1;ctx.strokeRect(x-1.5,y-1.5,9,13);
}

function drawBossBar(){
  const b=enemies.find(e=>e.type=='boss');
  if(!b)return;
  const w=200,x=(W-w)/2,y=8;
  ctx.fillStyle='#200';ctx.fillRect(x-2,y-2,w+4,10);
  ctx.fillStyle='#c00';ctx.fillRect(x,y,w*b.hp/b.max,6);
  ctx.textAlign='center';ctx.font='bold 9px monospace';ctx.fillStyle='#fff';
  ctx.fillText('O GUARDIÃO DO TRONO',W/2,y+10);
  ctx.textAlign='left';ctx.font='bold 10px monospace';
}

function drawRank(){
  const ri=rankIdx();
  ctx.textAlign='right';
  ctx.font='bold 34px monospace';ctx.fillStyle=RCOL[ri];
  ctx.fillText(RANKS[ri].length>3?RANKS[ri][0]:RANKS[ri],W-10,8);
  ctx.font='bold 9px monospace';ctx.fillText(RNAMES[ri],W-10,46);
  ctx.fillStyle='#222';ctx.fillRect(W-110,58,100,5);
  ctx.fillStyle=RCOL[ri];ctx.fillRect(W-110,58,ri==7?100:(meter%12.5)/12.5*100,5);
  if(TOUCH)ctx.textAlign='center';
  popups.forEach((p,i)=>{ctx.globalAlpha=Math.min(1,p.life);ctx.fillStyle=p.c;ctx.fillText(p.t,TOUCH?W/2:W-10,TOUCH?72+i*11:70+i*11);});
  ctx.globalAlpha=1;ctx.textAlign='left';
}

function drawMinimap(){
  // no celular o minimapa vai para o canto superior esquerdo (os botões ficam embaixo)
  const ms=TOUCH?1.3:1.6,mx0=TOUCH?6:W-MW*ms-6,my0=TOUCH?70:H-MH*ms-6;
  ctx.globalAlpha=0.65;
  ctx.fillStyle='#000';ctx.fillRect(mx0-2,my0-2,MW*ms+4,MH*ms+4);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const t=map[y][x];
    if(!t)continue;
    ctx.fillStyle=t==2?'#822':t==3?'#999':t==4?'#f33':t==5?'#39f':'#444';
    ctx.fillRect(mx0+x*ms,my0+y*ms,ms,ms);
  }
  for(const p of pickups){ctx.fillStyle=p.kind=='red'?'#f33':p.kind=='blue'?'#39f':'#3f5';ctx.fillRect(mx0+p.x*ms-2,my0+p.y*ms-2,4,4);}
  if(exitPos){ctx.fillStyle='#fff';ctx.fillRect(mx0+exitPos.x*ms-2,my0+exitPos.y*ms-2,4,4);}
  for(const e of enemies){
    const s=e.type=='boss'?4:2;
    ctx.fillStyle=e.type=='boss'?'#fc0':e.type=='drone'?'#f0f':'#f33';
    ctx.fillRect(mx0+e.x*ms-s/2,my0+e.y*ms-s/2,s,s);
  }
  ctx.fillStyle='#3f3';ctx.fillRect(mx0+P.x*ms-1.5,my0+P.y*ms-1.5,3,3);
  ctx.strokeStyle='#3f3';ctx.beginPath();ctx.moveTo(mx0+P.x*ms,my0+P.y*ms);
  ctx.lineTo(mx0+(P.x+Math.cos(P.a)*3)*ms,my0+(P.y+Math.sin(P.a)*3)*ms);ctx.stroke();
  ctx.globalAlpha=1;
}

function drawScreens(){
  ctx.textBaseline='top';
  if(state=='menu'){
    ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';
    ctx.font='bold 40px monospace';ctx.fillStyle='#e11';ctx.fillText('ULTRAKILL-ISH',W/2,22);
    ctx.font='bold 11px monospace';ctx.fillStyle='#f66';ctx.fillText(LEVEL.name,W/2,66);
    ctx.font='bold 10px monospace';ctx.fillStyle='#fff';
    (TOUCH?['ESQUERDA: joystick | DIREITA: arraste para mirar',
     'ATIRAR também mira enquanto você arrasta',
     'PULO na parede = WALL JUMP | DASH + PULO = DASH JUMP',
     'SLIDE no chão (segure) | no ar = SLAM | PULO após slam',
     'MOEDA, PARRY e ARMA nos botões amarelos','']:
    ['WASD mover | MOUSE mirar | ESQ atirar | DIR/Q moeda',
     'ESPAÇO pular (encostado na parede = WALL JUMP, até 3x)',
     'SHIFT dash (invencível) | SHIFT+ESPAÇO = DASH JUMP',
     'C no chão = SLIDE | C no ar = SLAM | ESPAÇO após slam = SLAM JUMP',
     'F parry | 1/2/3 armas','']).concat([
     'Sangue cura: fique perto dos inimigos e pise nas poças.',
     'Limpe as salas, pegue as chaves e chegue à saída.',
     'Rank P: tempo, kills e style no máximo.']).forEach((t,i)=>ctx.fillText(t,W/2,88+i*13));
    ctx.fillStyle='#fd3';ctx.fillText('RECORDE: '+hiScore+'   MELHOR RANK: '+bestLevelRank,W/2,218);
    ctx.font='bold 12px monospace';ctx.fillStyle=Math.sin(time*5)>0?'#fff':'#f55';
    ctx.fillText((TOUCH?'TOQUE':'CLIQUE')+' PARA COMEÇAR',W/2,240);
    ctx.textAlign='left';
  }
  if(state=='dead'){
    ctx.fillStyle='rgba(60,0,0,.75)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';
    ctx.font='bold 40px monospace';ctx.fillStyle='#e11';ctx.fillText('VOCÊ MORREU',W/2,60);
    ctx.font='bold 12px monospace';ctx.fillStyle='#fff';
    ctx.fillText('SCORE '+score+'   TEMPO '+fmtTime(levelTime)+'   KILLS '+kills,W/2,125);
    ctx.fillStyle=RCOL[bestRank];ctx.fillText('MELHOR STYLE: '+RNAMES[bestRank],W/2,145);
    ctx.fillStyle='#fd3';ctx.fillText('RECORDE: '+hiScore,W/2,165);
    ctx.fillStyle='#fff';ctx.fillText(TOUCH?'Toque para recomeçar a fase':'Aperte R para recomeçar a fase',W/2,195);
    ctx.textAlign='left';
  }
  if(state=='win'&&result)drawResults();
  if(state=='play'&&!gameActive()){
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.font='bold 14px monospace';ctx.fillStyle='#fff';
    ctx.fillText('PAUSADO - '+(TOUCH?'TOQUE':'CLIQUE')+' PARA CONTINUAR',W/2,H/2);ctx.textAlign='left';
  }
}

function drawResults(){
  const R=result;
  ctx.fillStyle='rgba(0,0,0,.88)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  ctx.font='bold 26px monospace';ctx.fillStyle='#e11';ctx.fillText('FASE CONCLUÍDA',W/2,16);
  ctx.font='bold 10px monospace';ctx.fillStyle='#f66';ctx.fillText(LEVEL.name,W/2,46);
  const rows=[
    ['TEMPO',fmtTime(R.time)+'  (S: '+fmtTime(LEVEL.parTime)+')',R.gt],
    ['KILLS',R.kills+' / '+R.tot,R.gk],
    ['STYLE',R.score+'  (S: '+LEVEL.styleTarget+')',R.gs]
  ];
  ctx.font='bold 12px monospace';
  rows.forEach((r,i)=>{
    const y=72+i*24,L=LRANKS[r[2]];
    ctx.textAlign='left';ctx.fillStyle='#aaa';ctx.fillText(r[0],70,y);
    ctx.fillStyle='#fff';ctx.fillText(r[1],140,y);
    ctx.fillStyle='#111';ctx.fillRect(W-110,y-4,22,20);
    ctx.textAlign='center';ctx.fillStyle=LRCOL[L];ctx.fillText(L,W-99,y);
  });
  ctx.textAlign='center';
  ctx.font='bold 11px monospace';ctx.fillStyle='#aaa';ctx.fillText('RANK FINAL',W/2,150);
  const pulse=R.final=='P'?1+0.08*Math.sin(time*6):1;
  ctx.save();ctx.translate(W/2,190);ctx.scale(pulse,pulse);
  ctx.font='bold 56px monospace';ctx.fillStyle=LRCOL[R.final];ctx.textBaseline='middle';
  ctx.fillText(R.final,0,0);ctx.restore();ctx.textBaseline='top';
  ctx.font='bold 10px monospace';ctx.fillStyle='#fff';
  ctx.fillText(R.final=='P'?'PERFEITO. VOCÊ É O SANGUE.':(TOUCH?'Toque para tentar de novo':'Aperte R para tentar de novo'),W/2,232);
  ctx.fillStyle='#fd3';ctx.fillText('RECORDE: '+hiScore+'   MELHOR RANK: '+bestLevelRank,W/2,248);
  ctx.textAlign='left';
}
