const W=480,H=270,cv=document.getElementById('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;

/* ---------- MAPA ---------- */
const N=24, map=[];
for(let y=0;y<N;y++){map.push([]);for(let x=0;x<N;x++)map[y].push((x==0||y==0||x==N-1||y==N-1)?1:0);}
function block(x,y,w,h,t){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j][i]=t;}
block(5,5,2,2,2);block(17,5,2,2,2);block(5,17,2,2,2);block(17,17,2,2,2);
block(10,3,4,1,1);block(10,20,4,1,1);block(3,10,1,4,1);block(20,10,1,4,1);
block(11,11,2,2,2);

/* ---------- ESTADO GLOBAL ---------- */
const P={x:3,y:3,a:0.6,vx:0,vy:0,hp:100,stam:3,dashT:0,dashX:0,dashY:0,z:0,vz:0,wep:1,cd:0,flash:0,hurt:0,bob:0};
let enemies=[],projs=[],parts=[],coins=[],popups=[];
let state='menu',wave=0,score=0,kills=0,meter=0,waveTimer=0,time=0,shake=0,bestRank=0;
const keys={};
let mouseDown=false;

/* ---------- RANKS ---------- */
const RANKS=['D','C','B','A','S','SS','SSS','ULTRAKILL'];
const RNAMES=['DESTRUCTIVE','CHAOTIC','BRUTAL','ANARCHIC','SUPREME','SSADISTIC','SSSHITSTORM','ULTRAKILL'];
const RCOL=['#888','#6cf','#6f6','#fd3','#f93','#f55','#f0a','#ff2020'];
const rankIdx=()=>Math.min(7,Math.floor(meter/12.5));

/* ---------- INIMIGOS (dados) ---------- */
const TYPES={
  filth:{hp:20,sp:3.6,r:0.35,s:0.6,col:'#6b2a1a',eye:'#ff0',pts:100},
  strey:{hp:30,sp:1.8,r:0.35,s:0.75,col:'#44304f',eye:'#0ff',pts:200},
  brute:{hp:120,sp:1.7,r:0.55,s:1.0,col:'#3a3a3a',eye:'#f22',pts:500}
};