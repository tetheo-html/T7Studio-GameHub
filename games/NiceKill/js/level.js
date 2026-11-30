/* =========================================================
   FASE 1-1
   #  parede        X  pilar vermelho     .  chão
   D  porta de arena (fecha ao entrar, abre ao limpar a sala)
   R  porta vermelha (precisa da chave vermelha)
   B  porta azul     (precisa da chave azul)
   S  início do jogador     E  saída
   ========================================================= */
const LEVEL={
  name:'1-1  CORAÇÃO DE BRASA',
  parTime:240,        // segundos para rank S de tempo
  styleTarget:45000,  // pontos para rank S de style
  map:[
    '####################################################',
    '#................#................##################',
    '#................#................##################',
    '#................#...X........X...##################',
    '#....X......X....#................##################',
    '#................D................##################',
    '#................D.......XX.......##################',
    '#...S............D.......XX.......##################',
    '#................D................##################',
    '#................#................##################',
    '#....X......X....#...X........X...##################',
    '#................#................##################',
    '#................#................##################',
    '########################DDDD########################',
    '#................#................#................#',
    '#................#................#................#',
    '#...X........X...#................#................#',
    '#................#...X........X...#.....X....X.....#',
    '#................R................D................#',
    '#...X........X...R.......X........D................#',
    '#................R........X.......D................#',
    '#................R................D................#',
    '#...X........X...#...X........X...#.....X....X.....#',
    '#................#................#................#',
    '#................#................#................#',
    '#................#................#................#',
    '########################BBBB########################',
    '##################................#................#',
    '##################................#................#',
    '##################..X..........X..#................#',
    '##################................#................#',
    '##################................D................#',
    '##################................D.......EEE......#',
    '##################................D.......EEE......#',
    '##################................D.......EEE......#',
    '##################................#................#',
    '##################..X..........X..#................#',
    '##################................#................#',
    '##################................#................#',
    '####################################################'
  ],
  rooms:[
    {name:'INÍCIO',  x0:1, y0:1, x1:16,y1:12,waves:[]},
    {name:'ENTRADA', x0:18,y0:1, x1:33,y1:12,waves:[
      ['filth','filth','filth','filth'],
      ['filth','filth','filth','strey','strey']]},
    {name:'PÁTIO',   x0:18,y0:14,x1:33,y1:25,reward:'red',waves:[
      ['strey','strey','strey','filth','filth','filth'],
      ['drone','drone','drone','filth','filth'],
      ['brute','strey','strey']]},
    {name:'CRIPTA',  x0:1, y0:14,x1:16,y1:25,reward:'blue',waves:[
      ['drone','drone','drone','drone'],
      ['brute','brute','filth','filth','filth']]},
    {name:'ARSENAL SECRETO',x0:35,y0:14,x1:50,y1:25,reward:'heal',waves:[
      ['drone','drone','strey','strey','filth','filth'],
      ['brute','drone','drone']]},
    {name:'TRONO',   x0:18,y0:27,x1:33,y1:38,waves:[
      ['boss','filth','filth']]},
    {name:'SAÍDA',   x0:35,y0:27,x1:50,y1:38,waves:[]}
  ]
};

/* ---------- ESTADO DA FASE ---------- */
let map=[],MW=0,MH=0,rooms=[],doors=[],exitPos=null,keysHeld={red:false,blue:false};
let startPos={x:2,y:2};

function loadLevel(L){
  map=[];doors=[];exitPos=null;
  let ex=0,ey=0,en=0;
  MH=L.map.length;MW=L.map[0].length;
  for(let y=0;y<MH;y++){
    const row=[];
    for(let x=0;x<MW;x++){
      const c=L.map[y][x];let t=0;
      if(c=='#')t=1;
      else if(c=='X')t=2;
      else if(c=='D')doors.push({x,y,tile:3,kind:'arena',open:true,held:false});
      else if(c=='R'){t=4;doors.push({x,y,tile:4,kind:'red',open:false,held:false});}
      else if(c=='B'){t=5;doors.push({x,y,tile:5,kind:'blue',open:false,held:false});}
      else if(c=='E'){ex+=x+0.5;ey+=y+0.5;en++;}
      else if(c=='S')startPos={x:x+0.5,y:y+0.5};
      row.push(t);
    }
    map.push(row);
  }
  if(en)exitPos={x:ex/en,y:ey/en};
  rooms=L.rooms.map(r=>({...r,state:'idle',wave:0,timer:0,locked:[],
    doors:doors.filter(d=>d.x>=r.x0-1&&d.x<=r.x1+1&&d.y>=r.y0-1&&d.y<=r.y1+1)}));
  keysHeld={red:false,blue:false};
}

const totalEnemies=()=>LEVEL.rooms.reduce((s,r)=>s+r.waves.reduce((a,w)=>a+w.length,0),0);
const inRoom=(r,x,y,m=0)=>x>r.x0+m&&x<r.x1+1-m&&y>r.y0+m&&y<r.y1+1-m;
const currentRoom=()=>rooms.find(r=>inRoom(r,P.x,P.y));

function setDoor(d,open){d.open=open;map[d.y][d.x]=open?0:d.tile;}

function freeSpot(room,minDist,r=0.6){
  for(let i=0;i<150;i++){
    const x=rand(room.x0+1,room.x1),y=rand(room.y0+1,room.y1);
    if(free(x,y,r)&&Math.hypot(x-P.x,y-P.y)>minDist)return{x,y};
  }
  return null;
}

function spawnIn(room,type){
  const p=type=='boss'?{x:(room.x0+room.x1+1)/2,y:(room.y0+room.y1+1)/2}:freeSpot(room,4);
  if(!p)return null;
  const T=TYPES[type];
  const e={type,x:p.x,y:p.y,hp:T.hp,max:T.hp,cd:rand(1,2.5),hit:0,room,...T};
  enemies.push(e);
  for(let k=0;k<14;k++)parts.push({x:p.x,y:p.y,z:rand(0,0.8),vx:rand(-1.5,1.5),vy:rand(-1.5,1.5),vz:rand(0,2),life:0.5,col:'#f60'});
  return e;
}

function lockRoom(r){
  for(const d of r.doors)if(d.open){setDoor(d,false);d.held=true;r.locked.push(d);}
  sfx(70,0.4,'square',0.2,-20);shake=0.2;
}

function clearRoom(r){
  r.state='done';
  for(const d of r.locked){d.held=false;setDoor(d,true);}
  r.locked=[];
  score+=1000;
  popup('SALA LIMPA +1000','#6f6');
  sfx(440,0.15,'triangle',0.15,440);
  if(r.reward){
    const c={x:(r.x0+r.x1+1)/2,y:(r.y0+r.y1+1)/2};
    const p=free(c.x,c.y,0.4)?c:(freeSpot(r,0,0.4)||c);
    pickups.push({x:p.x,y:p.y,kind:r.reward});
    popup(r.reward=='red'?'CHAVE VERMELHA APARECEU':r.reward=='blue'?'CHAVE AZUL APARECEU':'CURA APARECEU',
          r.reward=='red'?'#f44':r.reward=='blue'?'#48f':'#4f4');
  }
}

function updateRooms(dt){
  for(const r of rooms){
    if(r.state=='idle'&&inRoom(r,P.x,P.y,0.6)){
      popup(r.name,'#fff');
      if(r.waves.length){r.state='active';r.timer=0.6;lockRoom(r);}
      else r.state='done';
    }
    if(r.state=='active'&&!enemies.some(e=>e.room===r)){
      r.timer-=dt;
      if(r.timer<=0){
        if(r.wave<r.waves.length){
          for(const t of r.waves[r.wave])spawnIn(r,t);
          r.wave++;r.timer=1;
          if(r.waves.length>1)popup('ONDA '+r.wave+'/'+r.waves.length,'#f33');
        }else clearRoom(r);
      }
    }
  }

  // portas com chave
  P.lockMsg=Math.max(0,P.lockMsg-dt);
  for(const d of doors){
    if(d.kind=='arena'||d.open||d.held)continue;
    const dist=Math.hypot(d.x+0.5-P.x,d.y+0.5-P.y);
    if(dist<2.2){
      if(keysHeld[d.kind]){
        for(const o of doors)if(o.kind==d.kind&&!o.held)setDoor(o,true);
        popup('PORTA ABERTA','#fff');sfx(160,0.5,'sawtooth',0.15,200);
      }else if(P.lockMsg<=0){
        popup(d.kind=='red'?'PRECISA DA CHAVE VERMELHA':'PRECISA DA CHAVE AZUL',d.kind=='red'?'#f44':'#48f');
        P.lockMsg=2;sfx(90,0.15,'square',0.1);
      }
    }
  }

  // itens
  for(let i=pickups.length-1;i>=0;i--){
    const p=pickups[i];
    if(Math.hypot(p.x-P.x,p.y-P.y)<0.8){
      if(p.kind=='heal'){P.hp=100;popup('VIDA CHEIA','#4f4');}
      else{keysHeld[p.kind]=true;popup(p.kind=='red'?'PEGOU CHAVE VERMELHA':'PEGOU CHAVE AZUL',p.kind=='red'?'#f44':'#48f');}
      pickups.splice(i,1);sfx(880,0.2,'triangle',0.2,880);
    }
  }

  // saída
  if(exitPos&&Math.hypot(exitPos.x-P.x,exitPos.y-P.y)<1.2)finishLevel();
}

/* ---------- RANK FINAL ---------- */
function gradeTime(t,par){return t<=par?4:t<=par*1.25?3:t<=par*1.6?2:t<=par*2?1:0;}
function gradeKills(k,tot){const f=k/Math.max(1,tot);return f>=1?4:f>=0.9?3:f>=0.75?2:f>=0.5?1:0;}
function gradeStyle(s,target){const f=s/target;return f>=1?4:f>=0.75?3:f>=0.5?2:f>=0.3?1:0;}

function finishLevel(){
  const tot=totalEnemies();
  const gt=gradeTime(levelTime,LEVEL.parTime),gk=gradeKills(kills,tot),gs=gradeStyle(score,LEVEL.styleTarget);
  const final=(gt==4&&gk==4&&gs==4)?'P':LRANKS[Math.round((gt+gk+gs)/3)];
  result={time:levelTime,kills,tot,score,gt,gk,gs,final};
  state='win';
  if(score>hiScore){hiScore=score;localStorage.setItem('uk_hi',score);}
  const order='DCBASP';
  if(bestLevelRank=='-'||order.indexOf(final)>order.indexOf(bestLevelRank)){bestLevelRank=final;localStorage.setItem('uk_rank',final);}
  sfx(523,0.3,'triangle',0.2);setTimeout(()=>sfx(784,0.5,'triangle',0.2),200);
  document.exitPointerLock();
}
