const W=480,H=270,cv=document.getElementById('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;

/* ---------- JOGADOR ---------- */
const P={x:0,y:0,a:0,vx:0,vy:0,hp:100,stam:3,dashT:0,dashX:0,dashY:0,z:0,vz:0,wep:1,cd:0,flash:0,hurt:0,bob:0,
         slide:0,sx:0,sy:0,parryT:0,parryCd:0,slamming:false,slamLand:0,wallJumps:0,lockMsg:0};

/* ---------- FÍSICA ---------- */
const GRAV=12, JUMP=3.2, WALK=10, DASH_SPD=28, SLIDE_SPD=15;

/* ---------- ESTADO GLOBAL ---------- */
let enemies=[],projs=[],parts=[],coins=[],popups=[],pools=[],pickups=[];
let state='menu',score=0,kills=0,meter=0,time=0,shake=0,bestRank=0;
let levelTime=0,result=null;
let hiScore=+localStorage.getItem('uk_hi')||0;
let bestLevelRank=localStorage.getItem('uk_rank')||'-';
const keys={};
let mouseDown=false;

/* ---------- RANKS DE STYLE ---------- */
const RANKS=['D','C','B','A','S','SS','SSS','ULTRAKILL'];
const RNAMES=['DESTRUCTIVE','CHAOTIC','BRUTAL','ANARCHIC','SUPREME','SSADISTIC','SSSHITSTORM','ULTRAKILL'];
const RCOL=['#888','#6cf','#6f6','#fd3','#f93','#f55','#f0a','#ff2020'];
const rankIdx=()=>Math.min(7,Math.floor(meter/12.5));

/* ---------- RANK FINAL DA FASE ---------- */
const LRANKS=['D','C','B','A','S'];
const LRCOL={D:'#888',C:'#6cf',B:'#6f6',A:'#fd3',S:'#f93',P:'#ffd700'};

/* ---------- INIMIGOS ---------- */
const TYPES={
  filth:{hp:20,sp:3.6,r:0.35,s:0.6,col:'#6b2a1a',eye:'#ff0',pts:100},
  strey:{hp:30,sp:1.8,r:0.35,s:0.75,col:'#44304f',eye:'#0ff',pts:200},
  brute:{hp:120,sp:1.7,r:0.55,s:1.0,col:'#3a3a3a',eye:'#f22',pts:500},
  drone:{hp:25,sp:2.4,r:0.3,s:0.4,col:'#2a4a5a',eye:'#f0f',pts:250,fly:0.45},
  boss:{hp:700,sp:2.2,r:0.8,s:1.5,col:'#5a1010',eye:'#fff',pts:3000}
};
