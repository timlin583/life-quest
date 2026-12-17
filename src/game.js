'use strict';
/* ================= 地牢資料（魂系版） ================= */
const LEVELS=[
  {id:'d1',name:'1-1 拖延地牢',ui:'#24324a',desc:'一切從「等一下再做」開始。教學關：巨魔出招後會打呵欠，那就是反擊的時機。',rooms:5,waves:2,diff:1,banner:'wall_banner_blue',fountain:'blue',tint:null,
   pool:['goblin','zombie_tiny','imp'],reward:{exp:80,gold:80},
   boss:{sprite:'ogre',name:'拖延巨魔',hp:700,dmg:20,yawn:3}},
  {id:'d2',name:'1-2 熬夜墓穴',ui:'#1f3a2c',desc:'凌晨三點的墓穴。屍王會抓人、吐腐霧，別貪刀，管好耐力。',rooms:6,waves:2,diff:1.6,banner:'wall_banner_green',fountain:'blue',tint:'rgba(30,90,60,.16)',
   pool:['skelet','zombie','necromancer','muddy'],reward:{exp:160,gold:160},
   boss:{sprite:'zombie_big',name:'熬夜屍王',hp:1300,dmg:24}},
  {id:'d3',name:'1-3 期末魔殿',ui:'#4a1f24',desc:'所有截止日匯聚之地。大魔王的倒數爆炸只有翻滾無敵能躲——或者在出手瞬間彈反他。',rooms:7,waves:3,diff:2.3,banner:'wall_banner_red',fountain:'red',tint:'rgba(140,20,20,.14)',
   pool:['orc_warrior','orc_shaman','chort','wogol','swampy'],reward:{exp:300,gold:300},
   boss:{sprite:'demon_big',name:'期末大魔王',hp:2200,dmg:30}},
];
// 原型：scout 斥候 / heavy 重裝 / caster 術士 / charger 衝鋒 / swarm 群體
const MOBS={
  goblin:{kind:'scout',hp:30,po:28,spd:56,dmg:10,reach:18,wind:.38,rec:.45,combo:2,c:'#6cc552'},
  chort:{kind:'scout',hp:45,po:32,spd:62,dmg:13,reach:18,wind:.35,rec:.4,combo:2,c:'#e2484a'},
  zombie_tiny:{kind:'swarm',hp:22,po:14,spd:42,dmg:7,reach:16,wind:.42,rec:.5,combo:1,c:'#7ab05a'},
  skelet:{kind:'swarm',hp:30,po:18,spd:50,dmg:9,reach:17,wind:.38,rec:.45,combo:1,c:'#e8e0d0'},
  orc_warrior:{kind:'heavy',hp:90,po:80,spd:38,dmg:18,reach:22,wind:.62,rec:.75,combo:1,c:'#5aa04a'},
  zombie:{kind:'heavy',hp:80,po:70,spd:30,dmg:15,reach:20,wind:.6,rec:.7,combo:1,c:'#6a9a4a'},
  imp:{kind:'caster',hp:24,po:20,spd:40,dmg:9,cd:2.6,wind:.6,rec:.5,orbs:1,os:75,c:'#ff6a3d'},
  necromancer:{kind:'caster',hp:45,po:24,spd:30,dmg:11,cd:2.8,wind:.6,rec:.5,orbs:3,os:70,c:'#b07cff'},
  orc_shaman:{kind:'caster',hp:55,po:28,spd:32,dmg:12,cd:2.4,wind:.55,rec:.5,orbs:3,os:80,c:'#7dff6a'},
  swampy:{kind:'caster',hp:60,po:30,spd:28,dmg:12,cd:2.6,wind:.65,rec:.6,orbs:8,ring:true,os:65,c:'#9adc5a'},
  muddy:{kind:'charger',hp:60,po:55,spd:26,dmg:15,wind:.65,rec:.5,c:'#8a6a4a'},
  wogol:{kind:'charger',hp:65,po:55,spd:34,dmg:17,wind:.6,rec:.5,c:'#8a4fd1'},
};
// 訓練場：不耗挑戰券；每間房一個課題，完成才開門
const TRAIN={id:'tut',name:'0 新兵訓練場',ui:'#3a3424',diff:0.6,waves:1,rooms:10,banner:'wall_banner_yellow',fountain:'blue',tint:null,pool:['goblin'],
  boss:{sprite:'ogre',name:'—'},reward:{exp:40,gold:60,tickets:1},desc:'教官會一步一步教你移動、攻擊、翻滾、格擋與彈反。每完成一個課題才能進下一間。'};
const TSTAGES=[
  {dt:'用左半邊拖曳出虛擬搖桿移動，走到三個發光的符文上',t:'移動',d:'用 WASD 走到三個發光的符文上',g:[['rune',3,'踩亮符文']]},
  {dt:'點右下角的 ⚔ 攻擊稻草人（會自動瞄準）',t:'攻擊',d:'把滑鼠移到稻草人身上，按左鍵攻擊',g:[['hit',5,'攻擊稻草人']],dummy:1},
  {dt:'連續點 ⚔ 打完整套連段（揮劍時也能走動）',t:'連擊',d:'連續按左鍵打完整套連段，最後一擊最重（揮劍時也能走動）',g:[['combo',2,'打完整套連段']],dummy:1},
  {dt:'按住 ⚡ 蓄力，放開打出重擊',t:'蓄力重擊',d:'按住 Shift＋左鍵（或 F）蓄力，放開打出重擊',g:[['heavy',2,'重擊命中']],dummy:1},
  {dt:'點 💨 朝搖桿方向翻滾，翻滾途中無敵',t:'翻滾',d:'按空白鍵朝移動方向翻滾，翻滾途中無敵',g:[['roll',3,'翻滾']]},
  {dt:'教官出招前會閃白光「!」，按住 🛡 格擋',t:'格擋',d:'教官出招前會閃白光「!」，按住右鍵朝他格擋',g:[['block',2,'擋下攻擊']],trainer:'melee'},
  {dt:'在教官出手的瞬間才按 🛡＝彈反，接著點 ⚔ 處決',t:'完美彈反',d:'在教官出手的瞬間才按下右鍵＝彈反，接著靠近按左鍵處決',g:[['parry',1,'完美彈反'],['rip',1,'處決']],trainer:'melee'},
  {dt:'紅光「!!」的衝撞擋不住，看準時機點 💨 翻滾穿過去',t:'閃避紅光',d:'紅光「!!」的衝撞擋不住，看準時機按空白鍵翻滾穿過去',g:[['dodge',2,'翻滾閃避']],trainer:'charger'},
  {dt:'點 ✦ 施放戰技「一閃」打中稻草人，再點 🧪 喝元素瓶',t:'戰技與補血',d:'按 Q 施放戰技「一閃」打中稻草人，再按 E 喝元素瓶',g:[['art',1,'一閃命中'],['drink',1,'喝元素瓶']],dummy:1},
  {t:'實戰',d:'把學到的全部用上，擊敗所有哥布林',g:[]},
];
// Boss 招式：每招是一串步驟；ub = 不可格擋（紅光）
const MOVES={
  ogre:{
    sweep:{far:false,steps:[{k:'melee',wind:.65,reach:42,arc:2.4,mul:1,lunge:70}]},
    triple:{far:false,steps:[{k:'melee',wind:.5,reach:34,arc:1.7,mul:.8,lunge:45},{k:'melee',wind:.36,reach:34,arc:1.7,mul:.8,lunge:45},{k:'melee',wind:.95,reach:38,arc:1.9,mul:1.1,lunge:55}]},
    jump:{far:true,steps:[{k:'slam',wind:.95,r:46,mul:1.5}]},
    quake:{far:true,p2:true,steps:[{k:'slam',wind:.75,r:40,mul:1.3,wave:true},{k:'slam',wind:.75,r:40,mul:1.3,wave:true}]},
  },
  zombie_big:{
    pounce:{far:true,steps:[{k:'charge',wind:.6,speed:240,dur:.7,mul:1.2}]},
    grab:{far:false,steps:[{k:'melee',wind:.75,reach:26,arc:1.4,mul:1.9,ub:true,lunge:60}]},
    fog:{far:true,steps:[{k:'fog',wind:.55,n:3}]},
    swipes:{far:false,steps:[{k:'melee',wind:.5,reach:32,arc:1.9,mul:.8,lunge:40},{k:'melee',wind:.32,reach:32,arc:1.9,mul:.8,lunge:40}]},
    frenzy:{far:false,p2:true,steps:[{k:'melee',wind:.45,reach:32,arc:1.9,mul:.75,lunge:40},{k:'melee',wind:.3,reach:32,arc:1.9,mul:.75,lunge:40},{k:'melee',wind:.3,reach:32,arc:1.9,mul:.75,lunge:40},{k:'melee',wind:.8,reach:36,arc:2.2,mul:1.1,lunge:50}]},
    summon:{far:true,p2:true,steps:[{k:'summon',wind:.8,n:2}]},
  },
  demon_big:{
    flame:{far:false,steps:[{k:'melee',wind:.5,reach:42,arc:2.2,mul:.9,lunge:50,fire:true},{k:'melee',wind:.36,reach:42,arc:2.2,mul:.9,lunge:50,fire:true},{k:'melee',wind:.36,reach:46,arc:2.4,mul:1.1,lunge:60,fire:true}]},
    pillars:{far:true,steps:[{k:'pillars',wind:.3,n:4}]},
    orbs:{far:true,steps:[{k:'orbs',wind:.5,n:12,speed:75,mul:.7}]},
    summon:{far:true,steps:[{k:'summon',wind:.8,n:2}]},
    deadline:{far:false,p2:true,steps:[{k:'countdown',wind:0,r:150,time:3,mul:1.8}]},
  },
};

/* ================= 戰鬥 ================= */
function startDungeon(lid){
  const TUT=lid==='tut',L=TUT?TRAIN:LEVELS.find(l=>l.id===lid);
  if(!TUT&&state.tickets<1)return toast('🎫 挑戰券不足，完成任務或專注修練來獲得！');
  if(!TUT){state.tickets--;state.stats.runs=(state.stats.runs||0)+1;save();render()}
  const SET=state.settings,ASSIST=SET.assist,SHAKE=SET.shake/100;
  // 彈反判定：在攻擊命中前這麼多秒內按下格擋就算彈反（武器可再加）
  const PARRY_WIN={easy:0.20,normal:0.15,hard:0.11},parryWin=()=>(PARRY_WIN[SET.parry]||PARRY_WIN.easy)+(W_().parry||0);
  const S=combatStats(state.char),hero=state.char.hero,TAU=Math.PI*2,T=16;let W=400,H=225;
  const weapons=state.char.weapons.slice();
  const hpMul=1+(L.diff-1)*0.35,wMul=ASSIST?1.3:1;
  const BK=L.boss.sprite,BM=MOVES[BK];

  /* ---------- DOM ---------- */
  document.body.classList.add('infight');
  const bg=document.createElement('div');bg.className='fight-bg';
  bg.innerHTML=`<div class="fight"><canvas width="${W}" height="${H}"></canvas><div class="rotate-hint">手機橫放更好玩・左半邊拖曳移動</div></div>
    <button class="btn sm ghost fight-quit" data-q>⏸ 暫停</button><div class="pause hidden"><div class="panel"><h2>暫停</h2><p class="muted">${TOUCH?'⚔ 攻擊（自動瞄準）・按住 ⚡ 蓄力重擊・按住 🛡 格擋（出手瞬間按＝彈反）<br>💨 翻滾・✦ 戰技・🧪 元素瓶・◎ 鎖定・左半邊拖曳移動':`左鍵 攻擊・Shift＋左鍵／F 蓄力重擊・右鍵 格擋（出手瞬間按＝彈反）<br>空白鍵 翻滾・Q 戰技・E 元素瓶・滾輪／1-4 換武器・Tab 鎖定・M 地圖`}</p><button class="btn" data-resume>繼續戰鬥</button><button class="btn red" data-leave>撤退回營地</button></div></div>
    <div class="tpad"><button data-t="light" class="b-atk"><i>⚔</i><span>攻擊</span></button><button data-t="roll" class="b-roll"><i>💨</i><span>翻滾</span></button><button data-t="block" class="b-blk"><i>🛡</i><span>格擋</span></button><button data-t="heavy" class="b-hvy"><i>⚡</i><span>重擊</span></button><button data-t="art" class="b-art"><i>✦</i><span>戰技</span><em class="cd"></em></button><button data-t="drink" class="b-drk"><i>🧪</i><span>喝藥</span><b>3</b></button><button data-t="lock" class="b-lock"><i>◎</i></button></div>`;
  document.body.appendChild(bg);WORLD_UI.fight(bg);
  const cv=bg.querySelector('canvas'),mctx=cv.getContext('2d');let ctx=mctx;
  // 場景畫在較低解析度的離屏畫布，最後放大貼上；HUD、橫幅、衝擊畫面用全解析度
  const wcv=document.createElement('canvas'),wctx=wcv.getContext('2d');
  const LT=makeLight(),vig=document.createElement('canvas');
  const view=pixelView(cv,{h:225,minW:innerWidth<innerHeight?220:300,maxW:560,maxH:innerWidth<innerHeight?420:340,onResize:(w,h)=>{W=w;H=h;LT.resize(w+1,h+1);vig.width=w;vig.height=h;const v=vig.getContext('2d'),g=v.createRadialGradient(w/2,h/2,h*0.38,w/2,h/2,Math.hypot(w,h)*0.58);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');v.fillStyle=g;v.fillRect(0,0,w,h)}});
  // 每關的環境光色：未清場較暗，清場後稍亮
  const AMB={d1:[[72,66,108],[116,108,146]],d2:[[56,84,68],[96,124,104]],d3:[[96,50,50],[140,86,82]]}[L.id]||[[78,70,112],[120,112,150]];

  /* ---------- 地圖 ---------- */
  const G=TUT?genTraining(TSTAGES.length):genDungeon(L),{rooms}=G,pre=prerenderMap(G,L),locked=new Set();
  /* ---------- 戰鬥痕跡（貼花）：直接畫進一張跟地圖一樣大的畫布，離開房間才清掉 ---------- */
  const dec=document.createElement('canvas');dec.width=G.cols*T;dec.height=G.rows*T;const dcx=dec.getContext('2d');let decRoom=null;
  const shadeC=(hex,k)=>{const[r,g,b]=hex2rgb(hex);return`rgb(${r*k|0},${g*k|0},${b*k|0})`};
  const onFloor=(x,y)=>{const v=G.get(Math.floor(x/T),Math.floor(y/T));return v===1};
  const dPix=(x,y,c,w=1,h=1)=>{if(onFloor(x,y)){dcx.fillStyle=c;dcx.fillRect(Math.round(x),Math.round(y),w,h)}};
  function decBlood(x,y,c,n=6,spread=9,ang=null){const a0=shadeC(c,0.42),a1=shadeC(c,0.6);
    for(let i=0;i<n;i++){const a=ang==null?Math.random()*TAU:ang+rnd(-0.6,0.6),d=Math.random()*spread,s=1+Math.floor(Math.random()*2.4);dPix(x+Math.cos(a)*d,y+Math.sin(a)*d*0.6,i%3?a0:a1,s,Math.max(1,s-1))}}
  function decPool(x,y,c,r=6){const a0=shadeC(c,0.38),a1=shadeC(c,0.55);for(let yy=-r;yy<=r;yy++)for(let xx=-r*1.6;xx<=r*1.6;xx++){const d=Math.hypot(xx/1.6,yy)/r+Math.random()*0.3;if(d<1)dPix(x+xx,y+yy*0.6,d<0.45&&Math.random()<0.35?a1:a0)}
    decBlood(x,y,c,10,r*2.2)}
  function decSlash(x,y,ang,len=14){for(let i=-len/2;i<=len/2;i++){const px=x+Math.cos(ang)*i,py=y+Math.sin(ang)*i*0.6,w=Math.abs(i)<len*0.28?2:1;dPix(px,py,'rgba(8,5,12,.8)',1,w);dPix(px,py-1,'rgba(210,200,220,.22)')}}
  function decCrack(x,y,r){const n=5+Math.floor(r/10);for(let k=0;k<n;k++){let a=k/n*TAU+rnd(-0.3,0.3),px=x,py=y;const len=r*(0.45+Math.random()*0.6);
      for(let s=0;s<len;s++){a+=rnd(-0.3,0.3);px+=Math.cos(a);py+=Math.sin(a)*0.6;dPix(px,py,'rgba(6,3,10,.85)');if(s>len*0.4&&Math.random()<0.05){let b=a+rnd(-1,1),bx=px,by=py;for(let u=0;u<len*0.3;u++){b+=rnd(-0.3,0.3);bx+=Math.cos(b);by+=Math.sin(b)*0.6;dPix(bx,by,'rgba(6,3,10,.7)')}}}}
    for(let i=0;i<r*1.5;i++){const a=Math.random()*TAU,d=Math.random()*r*0.28;dPix(x+Math.cos(a)*d,y+Math.sin(a)*d*0.6,'rgba(6,3,10,.45)',2,1)}}
  function decScorch(x,y,r){for(let i=0;i<r*r*0.7;i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*r;dPix(x+Math.cos(a)*d,y+Math.sin(a)*d*0.6,`rgba(14,6,4,${(0.25+0.45*(1-d/r)).toFixed(2)})`)}
    for(let i=0;i<r*0.7;i++){const a=Math.random()*TAU,d=Math.random()*r*0.9;dPix(x+Math.cos(a)*d,y+Math.sin(a)*d*0.6,'rgba(255,110,40,.6)')}}
  const tile=(tx,ty)=>G.get(tx,ty);
  const solidT=(tx,ty)=>{const t=tile(tx,ty);return t!==1||locked.has(tx+','+ty)};
  const solidP=(x,y)=>solidT(Math.floor(x/T),Math.floor(y/T));

  /* ---------- 狀態 ---------- */
  const start=rooms[0];
  const P={x:start.cx*T+8,y:(start.cy+1)*T+8,hw:4,hh:3,hp:S.hp,st:S.stamina,stLag:S.stamina,stT:0,face:1,aim:0,t:0,moving:false,act:null,inv:0,hurtT:0,
    flasks:S.flasks,artT:0,wi:Math.max(0,weapons.indexOf(state.char.weapon)),lx:1,ly:0,blockT:-1,parryCd:0,comboT:0,lastStep:-1,buffer:null,stepT:0,trail:[],dodged:false,lock:null};
  const cam={x:P.x-W/2,y:P.y-H/2,z:1};
  const run={coins:0,kills:0,time:0,phase:'play',room:start,wave:0,cine:0,lockT:0,banner:null,fade:1,parries:0,ripostes:0,lb:0,flash:0,mapT:3,mapOn:false,hudA:1,hudT:0,snap:'',hint:TUT?0:(state.stats.runs||0)<=2?9:0,deadT:0};
  let glints=[],enemies=[],orbs=[],markers=[],coins=[],pickups=[],chests=[],parts=[],sparks=[],texts=[],rings=[],slashes=[],ghosts=[],queue=[],teles=[],fogs=[],waves=[],bombs=[];
  let boss=null,portal=null,shake=0,freeze=0,timeScale=1,slowT=0,done=false,raf,tokens=ASSIST?1:2;
  /* ---------- 地牢氛圍：老鼠、蝙蝠、滴水、火星、霧 ---------- */
  let rats=[],bats=[],drips=[],embersA=[];
  function roomLife(r){rats=[];bats=[];if(!r||r.type==='boss')return;const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const side=Math.random()<0.5;rats.push({x:(side?r.x0:r.x1)*T+8,y:(r.y0+1+Math.random()*(r.y1-r.y0-1))*T+10,vx:0,vy:0,t:Math.random()*2,face:1,hide:0})}
    if(L.id==='d1'||L.id==='d2')for(let i=0;i<2;i++)bats.push({cx:(r.x0+2+Math.random()*(r.x1-r.x0-4))*T,cy:(r.y0+1)*T+6,t:Math.random()*9,r:20+Math.random()*30})}
  const motes=[...Array(40)].map(()=>({x:Math.random()*W,y:Math.random()*H,s:rnd(4,12),p:Math.random()*6}));
  rooms.filter(r=>r.type==='chest').forEach(r=>chests.push({x:r.cx*T+8,y:r.cy*T+12,open:false,t:0,big:true}));
  AUDIO.music('dungeon');AUDIO.ambient('river',0);AUDIO.ambient('fire',0);AUDIO.ambient('dungeon',0.5,1);

  /* ---------- 輸入：滑鼠＋鍵盤（主要）、手把、觸控 ---------- */
  const keys={},touch={on:false,id:null,ox:0,oy:0,mx:0,my:0};let mouseL=false,heavyHeld=false,paused=false;const mouse={x:W/2,y:H/2,on:false},gpPrev={},pad={aim:null};
  const buf=a=>{P.buffer={a,t:0.3}};
  const kd=e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(k))e.preventDefault();
    if(e.repeat)return;keys[k]=true;
    if(k==='escape'){togglePause();return}if(paused)return;
    if(k===' ')buf('roll');if(k==='q')buf('art');if(k==='e'||k==='r')buf('drink');if(k==='f'){heavyHeld=true;buf('heavy')}
    if('1234'.includes(k)&&k.length===1){const i=+k-1;if(i<weapons.length)swapTo(i)}
    if(k==='m')run.mapOn=!run.mapOn;if(k==='tab')toggleLock()};
  const ku=e=>{const k=e.key.toLowerCase();keys[k]=false;if(k==='f'&&!mouseL){heavyHeld=false;heavyRelease()}};
  const mu=e=>{if(e.button===0){mouseL=false;if(heavyHeld&&!keys.f){heavyHeld=false;heavyRelease()}}if(e.button===2)blockUp()};
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('mouseup',mu);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('mousedown',e=>{if(paused)return;if(e.button===0){mouseL=true;if(keys.shift){heavyHeld=true;buf('heavy')}else buf('light')}if(e.button===2)blockDown()});
  cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H;mouse.on=true});
  cv.addEventListener('wheel',e=>{e.preventDefault();if(weapons.length>1)swapTo((P.wi+(e.deltaY>0?1:weapons.length-1))%weapons.length)},{passive:false});
  // 虛擬搖桿：只在左半邊起手；拖超過半徑時底座會跟著手指走，換方向更靈敏
  cv.addEventListener('touchstart',e=>{e.preventDefault();mouse.on=false;for(const t of e.changedTouches){if(touch.on)break;if(t.clientX>innerWidth*0.55){buf('light');continue}touch.on=true;touch.id=t.identifier;touch.ox=touch.mx=t.clientX;touch.oy=touch.my=t.clientY}},{passive:false});
  cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===touch.id){touch.mx=t.clientX;touch.my=t.clientY;const R=Math.min(70,innerHeight*0.12),dx=touch.mx-touch.ox,dy=touch.my-touch.oy,l=Math.hypot(dx,dy);if(l>R){touch.ox+=dx/l*(l-R);touch.oy+=dy/l*(l-R)}}},{passive:false});
  cv.addEventListener('touchcancel',()=>{touch.on=false});
  cv.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(t.identifier===touch.id)touch.on=false});
  bg.querySelectorAll('.tpad button').forEach(b=>{const t=b.dataset.t;
    const down=e=>{e.preventDefault();e.stopPropagation();mouse.on=false;b.classList.add('on');vib(8);if(t==='block')blockDown();else if(t==='heavy'){heavyHeld=true;buf('heavy')}else if(t==='lock')toggleLock();else buf(t)};
    const up=e=>{e.preventDefault();b.classList.remove('on');if(t==='block')blockUp();if(t==='heavy'){heavyHeld=false;heavyRelease()}};
    b.addEventListener('touchcancel',up);
    b.addEventListener('touchstart',down,{passive:false});b.addEventListener('touchend',up);b.addEventListener('mousedown',down);b.addEventListener('mouseup',up)});
  const pauseEl=bg.querySelector('.pause'),tb=k=>bg.querySelector('.tpad .b-'+k),tArt=tb('art'),tDrk=tb('drk'),tRoll=tb('roll'),tHvy=tb('hvy'),tLock=tb('lock');let tpSnap='';
  function syncPad(){if(!TOUCH)return;const k=[P.artT>0?(P.artT/S.artCd).toFixed(2):0,P.flasks,P.st<=0,!!P.lock].join();if(k===tpSnap)return;tpSnap=k;tArt.style.setProperty('--cd',P.artT>0?P.artT/S.artCd:0);tDrk.querySelector('b').textContent=P.flasks;tDrk.classList.toggle('off',P.flasks<=0);tRoll.classList.toggle('off',P.st<=0);tHvy.classList.toggle('off',P.st<=0);tLock.classList.toggle('on',!!P.lock)}
  function togglePause(){if(run.phase!=='play'&&run.phase!=='cine'&&!paused)return;if(pauseEl.dataset.closing)return;
    if(paused){
      pauseEl.dataset.closing='1';
      WORLD_UI.effect(pauseEl.firstElementChild,'pause',false,()=>{
        delete pauseEl.dataset.closing;paused=false;pauseEl.classList.add('hidden');AUDIO.muffle(false)
      });return
    }
    paused=true;pauseEl.classList.remove('hidden');WORLD_UI.effect(pauseEl.firstElementChild,'pause',true);AUDIO.muffle(true);if(paused){for(const k in keys)keys[k]=false;mouseL=false;blockUp()}}
  bg.querySelector('[data-q]').onclick=togglePause;bg.querySelector('[data-resume]').onclick=togglePause;bg.querySelector('[data-leave]').onclick=()=>{paused=false;quit()};
  function quit(){if(run.phase==='play'||run.phase==='cine')finish(false,true)}
  function pollPad(){const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;if(!gp)return null;
    const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),edge=i=>{const v=b(i),was=gpPrev[i];gpPrev[i]=v;return v&&!was?1:(!v&&was?-1:0)};
    if(edge(9)===1)togglePause();if(paused)return gp;
    if(edge(5)===1)buf('light');const rt=edge(7);if(rt===1){heavyHeld=true;buf('heavy')}if(rt===-1){heavyHeld=false;heavyRelease()}
    const lb=edge(4);if(lb===1)blockDown();if(lb===-1)blockUp();
    if(edge(0)===1)buf('roll');if(edge(2)===1)buf('art');if(edge(1)===1)buf('drink');if(edge(3)===1&&weapons.length>1)swapTo((P.wi+1)%weapons.length);if(edge(11)===1)toggleLock();if(edge(8)===1)run.mapOn=!run.mapOn;
    const ax=gp.axes[2]||0,ay=gp.axes[3]||0;pad.aim=Math.hypot(ax,ay)>0.35?Math.atan2(ay,ax):null;if(Math.abs(gp.axes[0]||0)+Math.abs(gp.axes[1]||0)>0.3)mouse.on=false;
    return gp}

  /* ---------- 工具 ---------- */
  const W_=()=>WEAPONS[weapons[P.wi]];
  const part=(x,y,c,n=8,sp=80,life=.5,size=2,add=false,g=0)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=sp*(0.3+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:life*(0.6+Math.random()*0.6),max:life,c,size,add,g})}};
  const spark=(x,y,n=20,ang=null,sp=170)=>{for(let i=0;i<n;i++){const a=ang==null?Math.random()*TAU:ang+rnd(-1.1,1.1),s=sp*(0.35+Math.random()*0.9);sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,life:rnd(.25,.55),max:.55})}};
  const txt=(x,y,t,c='#fff',big=0)=>texts.push({x:x+rnd(-3,3),y,t,c,big,life:big?1:0.75,max:big?1:0.75,vx:rnd(-14,14),age:0});
  const banner=(t,sub,c='#f2c14e',life=1.6)=>{run.banner={t,sub,c,life,max:life}};
  const shakeIt=v=>{shake=Math.max(shake,v*SHAKE)};
  const slow=(ts,dur)=>{if(!SET.slow)return;timeScale=Math.min(timeScale,ts);slowT=Math.max(slowT,dur);AUDIO.slowmo(true)};
  const zoom=z=>{cam.z=Math.max(cam.z,z)};
  const roomAt=(x,y)=>{const tx=x/T,ty=y/T;return rooms.find(r=>tx>r.x0+0.35&&tx<r.x1+0.65&&ty>r.y0+0.3&&ty<r.y1+0.75)};
  const hgt=e=>e.isBoss?52:e.type==='dummy'?20:sz(fr(e.type+'_idle',0))[1];
  const cen=e=>({x:e.x,y:e.y-hgt(e)/2});
  const angDiff=(a,b)=>{const d=a-b;return Math.atan2(Math.sin(d),Math.cos(d))};
  function boxHit(x,y,e){return solidP(x-e.hw,y-e.hh)||solidP(x+e.hw,y-e.hh)||solidP(x-e.hw,y+e.hh)||solidP(x+e.hw,y+e.hh)}
  function move(e,mx,my){let hit=false;const steps=Math.ceil(Math.max(Math.abs(mx),Math.abs(my))/6)||1;
    for(let i=0;i<steps;i++){const sx=mx/steps,sy=my/steps;
      if(!boxHit(e.x+sx,e.y,e))e.x+=sx;else{hit=true;if(e===P&&sx)for(const k of[3,-3,6,-6])if(!boxHit(e.x+sx,e.y+k,e)){e.y+=Math.sign(k)*Math.min(Math.abs(sx),1);break}}
      if(!boxHit(e.x,e.y+sy,e))e.y+=sy;else{hit=true;if(e===P&&sy)for(const k of[3,-3,6,-6])if(!boxHit(e.x+k,e.y+sy,e)){e.x+=Math.sign(k)*Math.min(Math.abs(sy),1);break}}}return hit}
  function freeSpot(r,minD=64){for(let k=0;k<60;k++){const tx=Math.floor(rnd(r.x0+1,r.x1)),ty=Math.floor(rnd(r.y0+1,r.y1));
    if(tile(tx,ty)!==1)continue;const x=tx*T+8,y=ty*T+10;if(Math.hypot(x-P.x,y-P.y)>=minD)return{x,y}}return{x:r.cx*T+8,y:r.cy*T+8}}
  const foes=()=>{const l=enemies.filter(e=>!e.dead&&e.spawn<=0);if(boss&&boss.active&&!boss.dead)l.push(boss);return l};
  function nearest(maxD,pred=()=>true){let best=null,bd=maxD;for(const e of foes()){if(!pred(e))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;best=e}}return best}
  function toggleLock(){if(P.lock){P.lock=null;return}P.lock=nearest(160)}

  /* ---------- 房間流程 ---------- */
  function enterRoom(r){
    if(r!==run.room)roomLife(r);
    if(decRoom&&decRoom!==r)dcx.clearRect(0,0,dec.width,dec.height);decRoom=r;
    const first=!r.seen;run.room=r;r.seen=true;if(first)run.mapT=2.2;
    if(r.cleared)return;
    if(r.type==='train'){startStage(r);return}
    if(TUT&&r.type==='fight'){tut.i=r.stage;tut.prog=[];banner(`課題 ${r.stage+1}／${TSTAGES.length}：實戰`,TSTAGES[r.stage].d,'#e2484a',2.2)}
    if(r.type==='fight'){lock(r);run.wave=0;setTimeout(()=>nextWave(r),500)}
    if(r.type==='boss'){lock(r);spawnBoss(r)}
  }
  function lock(r){r.doors.forEach(d=>locked.add(d.x+','+d.y));run.lockT=0;shakeIt(.18);r.locked=true;AUDIO.play('door_close',0.8);AUDIO.play('latch',0.6);
    r.doors.forEach(d=>part(d.x*T+8,d.y*T+8,'#a79bb5',3,40,.4))}
  function unlock(r){r.doors.forEach(d=>locked.delete(d.x+','+d.y));r.locked=false;AUDIO.play('door_open',0.8)}
  function nextWave(r){if(run.phase!=='play')return;run.wave++;const n=2+run.wave+Math.floor(L.diff*0.6);
    banner(`第 ${run.wave} / ${L.waves} 波`,'','#e2484a',1.1);
    for(let i=0;i<n;i++){const p=freeSpot(r,72);markers.push({x:p.x,y:p.y,t:0.9+i*0.12,max:0.9+i*0.12,type:pick(L.pool)})}
    // 拖延分身：逾期 3 天以上的任務，第一波會混進一隻菁英怪（每趟最多 2 隻）
    if(!TUT&&!run.pmDone){run.pmDone=true;const td=today();
      state.quests.filter(q=>!q.daily&&!q.done&&q.due&&q.due<td&&-dayDiff(td,q.due)>=3).slice(0,2).forEach((q,i)=>{const p=freeSpot(r,72);
        markers.push({x:p.x,y:p.y,t:1.3+i*0.3,max:1.3+i*0.3,type:pick(L.pool.filter(k=>MOBS[k].kind!=='caster'))||L.pool[0],elite:{id:q.id,title:q.title,days:-dayDiff(td,q.due)}})});
      if(state.quests.some(q=>!q.daily&&!q.done&&q.due&&q.due<td&&-dayDiff(td,q.due)>=3))setTimeout(()=>banner('拖延分身出現','你拖了太久的任務，追進地牢了','#b07cff',1.6),900)}}
  function clearRoom(r){r.cleared=true;unlock(r);const bn=()=>banner(TUT?'訓練完成':'淨空',TUT?'走進傳送門回到營地':'房間內的敵人已被擊倒','#6cc552',1.4);if(run.fin)setTimeout(bn,Math.max(0,(run.fin.dur-run.fin.t)*1000-150));else{bn();slow(0.35,0.5)}if(TUT){portal={x:r.cx*T+8,y:r.cy*T+8,t:0};AUDIO.play('levelup',0.6)}
    chests.push({x:r.cx*T+8,y:r.cy*T+12,open:false,t:0,big:false,pop:0.4});coins.forEach(c=>c.mag=true)}

  /* ---------- 訓練場 ---------- */
  const tut={i:-1,prog:[],runes:[],ents:[],done:false};
  function tutEv(k,e){if(!TUT||tut.i<0||tut.done)return;const st=TSTAGES[tut.i];let hit=false;
    st.g.forEach((g,j)=>{const ok=g[0]===k||(g[0]==='block'&&k==='parry');if(ok&&tut.prog[j]<g[1]){if(j>0&&tut.prog[j-1]<st.g[j-1][1])return;tut.prog[j]++;hit=true}});
    if(!hit)return;AUDIO.play('confirm',0.5,1.2);run.tutPing=0.5;
    if(st.g.every((g,j)=>tut.prog[j]>=g[1]))stageDone()}
  function startStage(r){const st=TSTAGES[r.stage];tut.i=r.stage;tut.prog=st.g.map(()=>0);tut.done=false;tut.runes=[];tut.ents=[];
    lock(r);banner(`課題 ${r.stage+1}／${TSTAGES.length}：${st.t}`,TOUCH&&st.dt?st.dt:st.d,'#f2c14e',2.6);
    if(st.g.some(g=>g[0]==='rune'))[[-4,-2],[4,-2],[0,3]].forEach(([dx,dy])=>tut.runes.push({x:(r.cx+dx)*T+8,y:(r.cy+dy)*T+8,on:false}));
    if(st.dummy){const e=mkTrain('dummy',(r.cx+2)*T+8,r.cy*T+12);tut.ents.push(e)}
    if(st.trainer==='melee')tut.ents.push(mkTrain('melee',(r.cx+3)*T+8,r.cy*T+12));
    if(st.trainer==='charger')tut.ents.push(mkTrain('charger',(r.cx+4)*T+8,r.cy*T+12));
    if(st.g.some(g=>g[0]==='drink')&&P.flasks<1)P.flasks=1}
  function stageDone(){tut.done=true;const r=run.room;r.cleared=true;
    banner('課題完成！',tut.i+1<TSTAGES.length?'門開了，往右邊前進':'','#6cc552',1.6);slow(0.35,0.5);AUDIO.play('levelup',0.5);
    tut.ents.forEach(e=>{e.dead=true;give(e);part(e.x,e.y-8,'#fff3b0',14,80,.5,2,true)});tut.ents=[];
    setTimeout(()=>unlock(r),600)}
  function mkTrain(kind,x,y){
    const D={dummy:{kind:'dummy',hp:999,po:9999,spd:0,dmg:0,c:'#d8b060',train:true,spr:'dummy'},
      melee:{kind:'scout',hp:999,po:9999,spd:34,dmg:4,reach:18,wind:.8,rec:1.1,combo:1,c:'#e8e0d0',train:true},
      charger:{kind:'charger',hp:999,po:9999,spd:24,dmg:5,wind:.9,rec:1.3,c:'#8a4fd1',train:true}}[kind];
    const type=kind==='melee'?'orc_warrior':kind==='charger'?'wogol':'dummy';
    const e={type,d:D,x,y,hp:999,max:999,po:D.po,poT:0,vx:0,vy:0,flash:0,t:0,face:-1,state:'move',st:0,cd:1.2,hw:4,hh:3,token:false,spawn:0.3,combo:0,ang:Math.PI,strafe:1,wob:0};
    enemies.push(e);part(x,y-6,'#fff3b0',12,60,.5,2,true);return e}

  /* ---------- 敵人 ---------- */
  function mkEnemy(type,x,y){const d=MOBS[type],hp=Math.round(d.hp*hpMul);
    enemies.push({type,d,x,y,hp,max:hp,po:d.po,poT:0,vx:0,vy:0,flash:0,t:Math.random()*5,face:1,state:'move',st:0,cd:rnd(0.6,1.6),hw:4,hh:3,token:false,spawn:0.3,combo:0,ang:0,strafe:Math.random()<.5?1:-1});
    part(x,y-6,'#b07cff',14,70,.5,2,true);return enemies[enemies.length-1]}
  const take=e=>{if(e.token)return true;if(tokens>0){tokens--;e.token=true;return true}return false};
  const give=e=>{if(e.token){e.token=false;tokens++}};
  function enemyAttackResolve(e){
    const d=e.d,c=cen(e);
    const dist=Math.hypot(P.x-e.x,P.y-e.y),da=Math.abs(angDiff(Math.atan2(P.y-e.y,P.x-e.x),e.ang));
    slashes.push({x:c.x,y:c.y+2,a:e.ang,life:.14,max:.14,r:d.reach,enemy:true});
    if(dist<d.reach+8&&da<0.9){const res=playerHit(d.dmg*(e.dmgMul||1),e.x,e.y,{src:e});if(res==='parry'){staggerE(e,ASSIST?1.8:1.4)}}
  }
  function staggerE(e,dur){e.state='stagger';e.st=dur;e.combo=0;give(e);e.po=e.d.po}
  function castOrbs(e){const d=e.d,c=cen(e),a=Math.atan2(P.y-8-c.y,P.x-c.x);AUDIO.play('whoosh',0.3,0.7);
    if(d.ring){for(let i=0;i<d.orbs;i++)orb(c.x,c.y,a+i*TAU/d.orbs,d.os,d.dmg,d.c)}
    else for(let i=0;i<d.orbs;i++)orb(c.x,c.y,a+(i-(d.orbs-1)/2)*0.25,d.os,d.dmg,d.c)}
  function orb(x,y,a,s,dmg,c,r=4,ub=false){orbs.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r,dmg,c,p:false,life:6,tr:[],ub})}
  function dmgE(e,base,ang,o={}){
    if(e.dead||(e.isBoss&&!e.active))return 0;
    const crit=o.rip||Math.random()<S.crit,v=Math.max(1,Math.round(base*(crit&&!o.rip?2:1)*(0.92+Math.random()*0.16)));
    e.hp-=v;e.flash=0.1;const c=cen(e);
    if(TUT&&!e.isBoss){const pa=P.act;tutEv(o.rip?'rip':o.art?'art':o.heavy?'heavy':'hit',e);if(!o.rip&&!o.art&&!o.heavy&&pa&&pa.k==='atk'&&pa.step===W_().combo.length-1)tutEv('combo',e);if(e.d.train)e.hp=e.max,e.wob=0.35}
    if(!e.isBoss){
      const po=o.po||0;e.po-=po;e.poT=2;
      if(e.po<=0&&e.state!=='stagger'){staggerE(e,1.2);txt(c.x,c.y-14,'破防','#ffd84a',0);AUDIO.play('block',0.5,0.8)}
      else if(e.d.po<=20&&e.state!=='stagger'&&e.state!=='charge'){e.state='flinch';e.st=0.25;give(e)}
      const kb=o.kb||60;e.vx+=Math.cos(ang)*kb;e.vy+=Math.sin(ang)*kb;
    }else{
      if(!o.rip){e.bal=Math.min(100,(e.bal||0)+(o.heavy?8:o.art?6:2));e.balT=3;if(e.bal>=100&&e.state!=='down')bossDown()}
    }
    if(crit||o.rip)txt(c.x,c.y-hgt(e)/2-2,v+(o.rip?'':'!'),o.rip?'#ff5a3a':'#ffd84a',1);
    const bc=e.isBoss?'#c0303a':e.d.c;part(c.x,c.y,bc,crit?14:8,110,.45,2,false,160);
    decBlood(e.x,e.y,bc,crit||o.heavy?10:4,crit||o.heavy?16:9,ang);if(o.heavy||o.rip||crit)decSlash(e.x+Math.cos(ang)*3,e.y+1,ang+Math.PI/2+rnd(-0.4,0.4),o.heavy||o.rip?20:13);spark(c.x,c.y,crit?8:3,ang,120);
    freeze=Math.max(freeze,o.rip?0.15:o.heavy?0.08:crit?0.06:0.045);shakeIt(o.heavy||crit?0.12:0.05);
    AUDIO.play(o.heavy||o.rip?'heavy':'hit',o.heavy?0.9:0.7);if(o.rip)AUDIO.play('clash',0.9,0.7);
    if(e.hp<=0)kill(e);return v}
  function kill(e){
    if(e.isBoss)return bossDie();if(e.d.train){e.hp=e.max;return}
    e.dead=true;give(e);run.kills++;const c=cen(e);decPool(e.x,e.y,e.d.c,4+Math.min(4,e.max/25));
    part(c.x,c.y,e.d.c,20,120,.7,3,false,200);part(c.x,c.y,'#fff',8,70,.3,2,true);rings.push({x:c.x,y:c.y,r:2,max:20,life:.3,c:'rgba(255,255,255,'});
    freeze=Math.max(freeze,0.06);
    const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++)coins.push({x:c.x,y:c.y,vx:rnd(-60,60),vy:rnd(-70,-20),z:6,vz:rnd(40,80),t:Math.random(),mag:false,age:0});
    if(Math.random()<0.08)pickups.push({x:c.x,y:e.y,t:0});
    if(e.elite){for(let i=0;i<8;i++)coins.push({x:c.x,y:c.y,vx:rnd(-80,80),vy:rnd(-90,-30),z:6,vz:rnd(50,90),t:Math.random(),mag:false,age:0});part(c.x,c.y,'#b07cff',26,140,.8,3,true);
      run.pmKills=(run.pmKills||0)+1;banner('擊退拖延分身',`「${e.elite.title}」——但真正的任務還在等你`,'#b07cff',1.8);AUDIO.play('beastdie',0.8)}
    const R=run.room;if(R&&R.locked&&R.type==='fight'&&run.wave>=L.waves&&enemies.filter(x=>!x.dead).length===0&&markers.length===0)finisher(e,c);
  }

  /* ---------- 最後一擊：拉近、慢動作、背景暗下來只留聚光 ---------- */
  function finisher(e,c){if(!SET.slow){slow(0.3,0.6);return}
    run.fin={t:0,dur:1.35,x:(P.x+c.x)/2,y:(P.y-9+c.y)/2,ex:c.x,ey:c.y,ang:Math.atan2(c.y-(P.y-9),c.x-P.x)};
    timeScale=0.12;slowT=Math.max(slowT,1.05);AUDIO.slowmo(true);AUDIO.ducking(0.2,1.3);AUDIO.play('unsheathe',0.8,0.7);AUDIO.play('whoosh',0.8,0.55);
    vib([30,40,60]);run.lb=Math.max(run.lb,1.2);freeze=Math.max(freeze,0.08);spark(c.x,c.y,24,run.fin.ang,200);decSlash(e.x,e.y+1,run.fin.ang+Math.PI/2,26)}

  /* ---------- Boss ---------- */
  function spawnBoss(r){const b=L.boss;
    boss={isBoss:true,type:b.sprite,name:b.name,d:{r:15,c:'#e2484a'},x:r.cx*T+8,y:(r.y0+4)*T,hp:b.hp,max:b.hp,flash:0,t:0,face:1,hw:9,hh:4,
      active:false,state:'idle',st:1.2,bal:0,balT:0,rage:false,mv:null,last:null,count:0,air:0,ang:0,room:r};
    run.phase='cine';run.cine=2.8;shakeIt(.3);AUDIO.stopMusic(0.6);setTimeout(()=>{AUDIO.play('roar',1);shakeIt(.5)},700)}
  const bs=()=>boss.rage?1.25:1;
  function pickMove(){const b=boss,dist=Math.hypot(P.x-b.x,P.y-b.y),far=dist>85;
    let names=Object.keys(BM).filter(n=>(!BM[n].p2||b.rage)&&n!==b.last);
    const pref=names.filter(n=>BM[n].far===far);if(pref.length&&Math.random()<0.75)names=pref;
    if(b.rage&&BM.deadline&&b.last!=='deadline'&&Math.random()<0.25)return 'deadline';
    return pick(names)}
  function startMove(n){const b=boss;b.last=n;b.count++;b.mv={n,i:0,ph:'wind',t:0,step:BM[n].steps[0]};beginStep()}
  function beginStep(){const b=boss,s=b.mv.step;b.mv.ph='wind';b.mv.t=0;b.mv.wind=(s.wind||0)*(b.rage?0.85:1)*wMul;b.ang=Math.atan2(P.y-b.y,P.x-b.x);
    if(s.k==='slam'){b.jx0=b.x;b.jy0=b.y;b.jx=P.x;b.jy=P.y;teles.push({x:P.x,y:P.y,r:s.r,t:0,dur:b.mv.wind,follow:true})}
    if(s.k==='countdown'){bombs.push({x:b.x,y:b.y-10,r:s.r,t:s.time,max:s.time,mul:s.mul,lastN:4});banner('截止日倒數','用翻滾的無敵時間躲過爆炸！','#e2484a',1.6);AUDIO.play('roar',0.9)}
    if(s.k==='pillars'){const n=s.n+(b.rage?2:0);for(let i=0;i<n;i++)queue.push({t:i*0.32,fn:()=>teles.push({x:P.x+rnd(-6,6),y:P.y+rnd(-4,4),r:22,t:0,dur:.8*wMul,pillar:true,mul:1})})}
    if(s.ub)txt(b.x,b.y-62,'!!','#ff5a5a',1);
  }
  function endStep(){const b=boss,m=b.mv;m.i++;if(m.i<BM[m.n].steps.length){m.step=BM[m.n].steps[m.i];beginStep()}else{b.mv=null;b.state='idle';b.st=(b.rage?0.55:0.85)*wMul;
    const y=L.boss.yawn;if(y&&b.count%(b.rage?y+1:y)===0){b.state='yawn';b.st=2.2;txt(b.x,b.y-60,'呵～欠','#bfe3ff',1)}}}
  function doStep(){const b=boss,s=b.mv.step,dmg=L.boss.dmg*(s.mul||1);
    if(s.k==='melee'){b.mv.ph='act';b.mv.t=0;
      const c=cen(b);slashes.push({x:c.x,y:c.y+8,a:b.ang,life:.2,max:.2,r:s.reach,enemy:true,big:true,fire:s.fire});AUDIO.play('whoosh',0.6,0.7);AUDIO.play('swing',0.6,0.7);
      if(s.fire)for(let i=0;i<10;i++){const a=b.ang+rnd(-s.arc/2,s.arc/2),r=rnd(10,s.reach);part(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r-8,pick(['#ff6a3d','#ffd84a']),2,40,.5,2,true)}
      const dist=Math.hypot(P.x-b.x,P.y-b.y),da=Math.abs(angDiff(Math.atan2(P.y-b.y,P.x-b.x),b.ang));
      if(dist<s.reach+8&&da<s.arc/2+0.15){const res=playerHit(dmg,b.x,b.y,{ub:s.ub,src:b});if(res==='parry'){b.mv=null;b.state='reel';b.st=0.9*(ASSIST?1.4:1);b.bal=Math.min(100,b.bal+20);b.balT=3;if(b.bal>=100)bossDown();return}}
      b.mv.recT=0.32;b.mv.ph='rec';return}
    if(s.k==='slam'){b.state='air';b.mv.ph='rec';b.mv.recT=0.35;b.air=0;decCrack(b.x,b.y,s.r);
      shakeIt(.45);AUDIO.play('explode',0.7,0.8);rings.push({x:b.x,y:b.y,r:6,max:s.r,life:.35,c:'rgba(226,72,74,'});part(b.x,b.y,'#a79bb5',22,150,.6,3,false,120);
      if(Math.hypot(P.x-b.x,P.y-b.y)<s.r)playerHit(dmg,b.x,b.y,{ub:true,src:b});
      if(s.wave||b.rage&&BK==='ogre')waves.push({x:b.x,y:b.y,r:10,max:150,speed:120,dmg:L.boss.dmg*0.7,hit:false});
      if(boxHit(b.x,b.y,b)){b.x=b.jx0;b.y=b.jy0}return}
    if(s.k==='charge'){b.state='charge';b.mv.ph='act';b.mv.t=0;b.chT=s.dur;b.chHit=false;AUDIO.play('growl',0.7);return}
    if(s.k==='orbs'){const c=cen(b),o=Math.random()*TAU,n=s.n+(b.rage?6:0);for(let i=0;i<n;i++)orb(c.x,c.y,o+i*TAU/n,s.speed*bs(),dmg,'#ff6a3d',4);rings.push({x:c.x,y:c.y,r:6,max:40,life:.35,c:'rgba(255,120,60,'});AUDIO.play('whoosh',0.5,0.6)}
    if(s.k==='fog'){for(let i=0;i<s.n;i++){const tx=P.x+rnd(-40,40),ty=P.y+rnd(-30,30),c=cen(b);queue.push({t:0.45,fn:()=>{fogs.push({x:tx,y:ty,r:24,life:4.5,max:4.5});part(tx,ty,'#7ab05a',10,40,.6,3)}});
      const a=Math.atan2(ty-c.y,tx-c.x),dd=Math.hypot(tx-c.x,ty-c.y);orbs.push({x:c.x,y:c.y,vx:Math.cos(a)*dd/0.45,vy:Math.sin(a)*dd/0.45,r:4,dmg:0,c:'#9adc5a',p:false,life:0.45,tr:[],fake:true})}}
    if(s.k==='summon'){for(let i=0;i<s.n;i++){const p=freeSpot(b.room,50);markers.push({x:p.x,y:p.y,t:0.9,max:0.9,type:pick(L.pool)})}txt(b.x,b.y-62,'召喚','#b07cff',1)}
    b.mv.ph='rec';b.mv.recT=s.k==='countdown'?s.time+0.3:0.45;
  }
  function bossDown(){const b=boss;b.mv=null;b.state='down';b.st=3;b.bal=100;banner('失衡！','靠近按左鍵處決','#ffd84a',1.4);shakeIt(.3);AUDIO.play('plate',0.8);slow(0.4,0.4)}
  function bossDie(){
    const b=boss;b.dead=true;run.kills++;decPool(b.x,b.y,'#c0303a',14);decCrack(b.x,b.y,46);state.stats.bosses++;timeScale=0.2;slowT=1.6;AUDIO.slowmo(true);shakeIt(.9);zoom(1.15);
    enemies.forEach(e=>{if(!e.dead){e.hp=0;kill(e)}});orbs=[];markers=[];teles=[];queue=[];bombs=[];waves=[];fogs=[];
    for(let i=0;i<12;i++)queue.push({t:i*0.06,fn:()=>{const x=b.x+rnd(-24,24),y=b.y-rnd(0,48);part(x,y,pick(['#ffd84a','#ff6a3d','#e2484a','#fff']),18,150,.7,3,true);spark(x,y,10);rings.push({x,y,r:4,max:32,life:.4,c:'rgba(255,200,90,'})}});
    for(let i=0;i<18;i++)coins.push({x:b.x,y:b.y-20,vx:rnd(-90,90),vy:rnd(-90,10),z:10,vz:rnd(60,110),t:Math.random(),mag:false,age:0});
    AUDIO.stopMusic(0.3);AUDIO.play('explode',1,0.7);AUDIO.play('bossdie',1);
    banner('強敵討伐',b.name+' 倒下了','#ffd84a',3);
    setTimeout(()=>{AUDIO.music('victory',0.5);boss=null;const r=b.room;r.cleared=true;unlock(r);portal={x:r.cx*T+8,y:r.cy*T+8,t:0};coins.forEach(c=>c.mag=true)},1100);
  }

  /* ---------- 玩家：受擊判定（彈反／格擋／閃避／受傷） ---------- */
  function playerHit(dmg,sx,sy,o={}){
    if(run.phase!=='play')return 'none';
    const a=P.act;
    if(P.inv>0){ // 無敵幀閃避
      if(a&&a.k==='roll'&&!P.dodged){P.dodged=true;tutEv('dodge');slow(0.55,0.3);ghosts.push({x:P.x,y:P.y,n:fr(hero+'_run',P.t,10),face:P.face<0,life:.4,blue:true});txt(P.x,P.y-34,'閃避','#7fd0ff',0)}
      return 'dodge'}
    const toSrc=Math.atan2(sy-P.y,sx-P.x),front=Math.abs(angDiff(toSrc,P.aim))<1.25;
    if(!o.ub&&P.blockT>=0&&front&&(!a||a.k==='block')){
      const win=parryWin();
      const cx=(P.x+sx)/2,cy=(P.y-10+sy-10)/2;
      if(P.blockT<=win){parryFx(cx,cy,toSrc);tutEv('parry');return 'parry'}
      // 格擋
      tutEv('block');decBlood(P.x,P.y,'#a8a0b8',2,6);P.hp-=Math.round(dmg*0.2);P.st-=dmg*1.2;P.stT=0.8;spark(cx,cy,12,toSrc+Math.PI,140);glints.push({x:cx,y:cy,life:.12,max:.12,s:10});AUDIO.play('block',0.8);freeze=Math.max(freeze,0.05);shakeIt(.08);
      if(P.st<=0){P.st=0;P.act={k:'stun',t:0,dur:1.0};P.blockT=-1;txt(P.x,P.y-34,'破防','#ff5a5a',1);AUDIO.play('plate',0.7)}
      if(P.hp<=0)die();return 'block'}
    // 受傷
    const hyper=a&&a.hyper;if(!hyper){P.act={k:'stun',t:0,dur:0.3};P.blockT=-1;const kb=Math.atan2(P.y-sy,P.x-sx);move(P,Math.cos(kb)*8,Math.sin(kb)*8)}
    vib(45);decBlood(P.x,P.y,'#b02020',7,11,Math.atan2(P.y-sy,P.x-sx));P.hp-=Math.round(dmg);P.hurtT=0.3;P.inv=0.45;freeze=Math.max(freeze,0.06);shakeIt(.22);
    part(P.x,P.y-12,'#e2484a',10,90,.4,2,false,160);AUDIO.play('hit',0.9,0.8);run.hudA=1;
    if(P.hp<=0)die();return 'hit'}
  function parryFx(x,y,ang){
    vib([20,30,40]);run.parries++;run.imp={t:0,x,y,seed:1+Math.floor(Math.random()*1e6)};freeze=Math.max(freeze,0.12);slow(0.3,0.45);zoom(1.08);shakeIt(.25);
    spark(x,y,34,ang+Math.PI,230);spark(x,y,14,ang,150);rings.push({x,y,r:3,max:30,life:.3,c:'rgba(255,255,255,'});rings.push({x,y,r:2,max:16,life:.2,c:'rgba(255,216,74,'});glints.push({x,y,life:.22,max:.22,s:22});
    if(SET.flash)run.flash=0.5;txt(x,y-18,'彈反！','#ffd84a',1);
    AUDIO.play('clash',1);AUDIO.play('metal',0.5);AUDIO.ducking(0.3,0.7);
  }
  function die(){if(run.phase==='dead')return;P.hp=0;run.phase='dead';run.deadT=0;timeScale=0.3;slowT=1.2;AUDIO.slowmo(true);AUDIO.stopMusic(1.5);AUDIO.play('hurt',1,0.8);AUDIO.play('die',0.8);
    setTimeout(()=>finish(false),2600)}

  /* ---------- 玩家動作 ---------- */
  function blockDown(){if(P.parryCd<=0){P.blockT=0;P.parryCd=0.35}else P.blockT=1}
  function blockUp(){P.blockT=-1}
  const free=()=>!P.act||P.act.k==='block';
  function canCancel(k){const a=P.act;if(!a||a.k==='block')return true;
    if(a.k==='atk'){const p=a.p,e=p.s+p.a;if(k==='roll')return a.t>=e&&!a.heavy||a.t>=e+0.12;if(k==='light')return a.t>=e+p.r*0.35&&!a.heavy;return false}
    if(a.k==='roll')return a.t>=a.dur-0.08&&k!=='roll';
    return false}
  function tryAction(){const b=P.buffer;if(!b)return;
    if(!canCancel(b.a))return;
    if(b.a!=='drink'&&b.a!=='heavy'&&P.st<=0){P.buffer=null;return}
    P.buffer=null;
    if(b.a==='light'){const tgt=ripTarget();if(tgt)return riposte(tgt);lightAtk()}
    else if(b.a==='heavy'){if(P.st<=0)return;P.act={k:'charge',t:0,hyper:true}}
    else if(b.a==='roll')roll();
    else if(b.a==='art'){if(P.artT>0){txt(P.x,P.y-34,'戰技冷卻中','#a79bb5');return}art()}
    else if(b.a==='drink'){if(P.flasks<=0){txt(P.x,P.y-34,'元素瓶用完了','#a79bb5');return}P.flasks--;P.act={k:'drink',t:0,dur:0.7};AUDIO.play('bottle',0.7);setTimeout(()=>AUDIO.play('swallow',0.9),280)}
  }
  function baseAim(){if(mouse.on){return Math.atan2(cam.y+mouse.y-(P.y-9),cam.x+mouse.x-P.x)}if(pad.aim!=null)return pad.aim;return null}
  function faceTarget(range=70){ // 有滑鼠／右搖桿時朝游標，並對游標方向附近的敵人做輕度吸附；沒有時自動對準最近敵人
    if(P.lock&&!P.lock.dead){const t=P.lock,c=t.isBoss?{x:t.x,y:t.y-20}:cen(t);P.aim=Math.atan2(c.y-(P.y-9),c.x-P.x);return t}
    const base=baseAim();
    if(base!=null){let best=null,bd=range+30;for(const e of foes()){const c=e.isBoss?{x:e.x,y:e.y-20}:cen(e),d=Math.hypot(c.x-P.x,c.y-P.y);if(d<bd&&Math.abs(angDiff(Math.atan2(c.y-(P.y-9),c.x-P.x),base))<0.6){bd=d;best=e}}
      if(best){const c=best.isBoss?{x:best.x,y:best.y-20}:cen(best);P.aim=Math.atan2(c.y-(P.y-9),c.x-P.x)}else P.aim=base;return best}
    const t=nearest(range);if(t){const c=t.isBoss?{x:t.x,y:t.y-20}:cen(t);P.aim=Math.atan2(c.y-(P.y-9),c.x-P.x)}return t}
  function blockFace(){ // 格擋時自動面向正在出招的敵人（俯視角讀不出精準朝向，這是公平性修正）
    let best=null,bd=90;for(const e of foes()){const w=e.isBoss?(e.mv&&e.mv.ph==='wind')||e.state==='move'&&e.mv:e.state==='wind'||e.state==='act';if(!w)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;best=e}}
    for(const o of orbs){if(o.p||o.fake)continue;const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd*0.7){bd=d;best={x:o.x,y:o.y+8,orb:true}}}
    const base=baseAim();if(best&&(base==null||Math.abs(angDiff(Math.atan2(best.y-P.y,best.x-P.x),base))<1.3)){P.aim=Math.atan2(best.y-P.y,best.x-P.x);return}if(base!=null){P.aim=base;return}faceTarget(110)}
  function lightAtk(){const w=W_(),ca=P.act&&P.act.k==='atk'&&!P.act.heavy?P.act.step:-1,idx=ca>=0?(ca+1)%w.combo.length:P.comboT>0?(P.lastStep+1)%w.combo.length:0,p=w.combo[idx];
    faceTarget();P.st-=p.st;P.stT=0.6;P.act={k:'atk',t:0,p,step:idx,mul:p.m,po:p.po,hit:new Set(),side:idx%2?-1:1,heavy:false,hyper:!!w.hyper,swung:false};P.comboT=0;}
  function heavyRelease(){const a=P.act;if(!a||a.k!=='charge')return;const w=W_(),h=w.heavy,k=Math.max(0,Math.min(1,(a.t-0.3)/0.3));
    P.st-=h.st;P.stT=0.8;P.act={k:'atk',t:0,p:{s:0.06,a:h.a,r:h.r},mul:h.m+(h.mx-h.m)*k,po:h.po,hit:new Set(),side:1,heavy:true,hyper:true,charge:k,swung:false};
    if(k>=1){txt(P.x,P.y-36,'蓄力滿！','#ffd84a',0)}}
  function roll(){let dx=0,dy=0;const mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    const g=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;if(!mx&&!my&&g&&Math.hypot(g.axes[0]||0,g.axes[1]||0)>0.3){mx=g.axes[0];my=g.axes[1]}
    if(mx||my){const l=Math.hypot(mx,my);dx=mx/l;dy=my/l}else if(touch.on&&Math.hypot(touch.mx-touch.ox,touch.my-touch.oy)>10){const l=Math.hypot(touch.mx-touch.ox,touch.my-touch.oy);dx=(touch.mx-touch.ox)/l;dy=(touch.my-touch.oy)/l}
    else{dx=-Math.cos(P.aim);dy=-Math.sin(P.aim)}
    P.st-=S.rollCost;P.stT=0.6;P.act={k:'roll',t:0,dur:0.42,dx,dy};tutEv('roll');P.dodged=false;P.blockT=-1;if(dx)P.face=dx<0?-1:1;AUDIO.play('roll',0.8);part(P.x,P.y,'#8a7f96',6,40,.4,2)}
  function art(){const t=faceTarget(120);P.st-=30;P.stT=0.8;P.artT=S.artCd;P.act={k:'art',t:0,dur:0.45,dx:Math.cos(P.aim),dy:Math.sin(P.aim),hit:new Set(),sx:P.x,sy:P.y};AUDIO.play('unsheathe',0.9);AUDIO.play('whoosh',0.6,1.3)}
  function ripTarget(){for(const e of foes()){const ok=e.isBoss?e.state==='down':e.state==='stagger';if(ok&&Math.hypot(e.x-P.x,e.y-P.y)<(e.isBoss?40:30))return e}return null}
  function riposte(e){P.act={k:'rip',t:0,dur:0.62,e,done:false};P.inv=0.62;P.aim=Math.atan2(e.y-P.y,e.x-P.x);P.face=Math.cos(P.aim)<0?-1:1;run.lb=0.7;slow(0.25,0.62);zoom(1.12);AUDIO.play('unsheathe',0.9);AUDIO.ducking(0.3,1)}
  function swapTo(i){if(weapons.length<2||!free()||i===P.wi)return;P.wi=i;txt(P.x,P.y-36,W_().name,'#f2c14e',0);AUDIO.play('unsheathe',0.5);run.hudA=1;run.hudT=0}
  function swingHits(){const a=P.act,w=W_(),reach=w.reach+(a.heavy?4:0),arc=w.arc+(a.heavy?0.3:0);
    for(const e of foes()){if(a.hit.has(e))continue;const c=e.isBoss?{x:e.x,y:e.y-16}:cen(e);const d=Math.hypot(c.x-P.x,c.y-(P.y-9));
      if(d>reach+(e.isBoss?14:e.d.r||6))continue;if(Math.abs(angDiff(Math.atan2(c.y-(P.y-9),c.x-P.x),P.aim))>arc/2&&d>10)continue;
      a.hit.add(e);dmgE(e,S.atk*a.mul,P.aim,{po:a.po,heavy:a.heavy,kb:a.heavy?160:70})}
    // 刀劍彈開子彈
    orbs.forEach(o=>{if(o.p||o.fake||o.ub)return;const d=Math.hypot(o.x-P.x,o.y-(P.y-9));if(d<reach&&Math.abs(angDiff(Math.atan2(o.y-(P.y-9),o.x-P.x),P.aim))<arc/2){reflect(o);spark(o.x,o.y,10,P.aim,140);AUDIO.play('block',0.6,1.3)}})}
  function reflect(o){o.p=true;const s=Math.hypot(o.vx,o.vy)*1.6,a=boss&&boss.active?Math.atan2(boss.y-20-o.y,boss.x-o.x):Math.atan2(-o.vy,-o.vx);o.vx=Math.cos(a)*s;o.vy=Math.sin(a)*s;o.c='#ffd84a';o.dmg=S.atk*1.5;o.life=2}

  /* ---------- 更新 ---------- */
  function update(dt,rdt){
    run.time+=dt;P.t+=dt;run.lockT+=dt;run.mapT-=rdt;if(!(TOUCH&&run.banner))run.hint-=rdt;run.lb=Math.max(0,run.lb-rdt);run.flash=Math.max(0,run.flash-rdt*4);
    if(slowT>0){slowT-=rdt;if(slowT<=0){timeScale=1;AUDIO.slowmo(false)}}
    cam.z+=(1-cam.z)*Math.min(1,rdt*5);
    if(run.banner){run.banner.life-=rdt;if(run.banner.life<=0)run.banner=null}
    if(run.fade>0&&run.phase!=='won')run.fade=Math.max(0,run.fade-rdt*2);
    // 特效
    parts.forEach(p=>{p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.9;p.vy*=p.g?0.97:0.9;p.life-=dt});parts=parts.filter(p=>p.life>0);
    sparks.forEach(p=>{p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.life-=dt});sparks=sparks.filter(p=>p.life>0);
    texts.forEach(t=>{t.age+=dt;t.y-=(46*Math.max(0,1-t.age*2.4)+6)*dt;t.x+=t.vx*dt*Math.max(0,1-t.age*2);t.life-=dt});texts=texts.filter(t=>t.life>0);
    rings.forEach(r=>{r.life-=dt;r.r+=(r.max-r.r)*Math.min(1,dt*12)});rings=rings.filter(r=>r.life>0);
    slashes.forEach(s=>s.life-=dt);slashes=slashes.filter(s=>s.life>0);
    ghosts.forEach(g=>g.life-=dt);ghosts=ghosts.filter(g=>g.life>0);
    glints.forEach(g=>g.life-=dt);glints=glints.filter(g=>g.life>0);
    P.trail.forEach(p=>p.life-=dt);P.trail=P.trail.filter(p=>p.life>0);
    {const R=run.room;
      for(const m of rats){m.t-=dt;const dx=m.x-P.x,dy=m.y-P.y,d=Math.hypot(dx,dy);if(d<40){m.vx=dx/d*70;m.vy=dy/d*40;m.t=0.6}else if(m.t<=0){m.t=1+Math.random()*2;if(Math.random()<0.5){m.vx=m.vy=0}else{m.vx=(Math.random()-0.5)*60;m.vy=(Math.random()-0.5)*30}}
        const nx=m.x+m.vx*dt,ny=m.y+m.vy*dt;if(G.get(Math.floor(nx/T),Math.floor(ny/T))===1){m.x=nx;m.y=ny}else{m.vx*=-1;m.vy*=-1}if(Math.abs(m.vx)>1)m.face=m.vx>0?1:-1}
      for(const b of bats)b.t+=dt;
      if(R&&Math.random()<dt*1.6){const tx=R.x0+Math.random()*(R.x1-R.x0+1),ty=R.y0+0.5+Math.random()*(R.y1-R.y0);drips.push({x:tx*T,y0:(R.y0-1)*T+12,y1:ty*T,t:0})}
      drips.forEach(d=>d.t+=dt);drips=drips.filter(d=>d.t<1.6);
      if(L.id==='d3'&&R&&Math.random()<dt*14)embersA.push({x:(R.x0+Math.random()*(R.x1-R.x0+1))*T,y:(R.y1+1)*T,vx:(Math.random()-0.5)*8,vy:-14-Math.random()*20,l:2+Math.random()*2});
      pre.lava.forEach(p=>{if(Math.random()<dt*0.08)embersA.push({x:p.x,y:p.y,vx:(Math.random()-0.5)*6,vy:-10-Math.random()*12,l:1.2})});
      pre.braziers.forEach(b=>{if(Math.random()<dt*10)embersA.push({x:b.x+(Math.random()-0.5)*6,y:b.y-14,vx:(Math.random()-0.5)*10,vy:-20-Math.random()*20,l:0.8+Math.random()*0.6})});
      embersA.forEach(e=>{e.x+=e.vx*dt+Math.sin(e.y*0.1)*dt*6;e.y+=e.vy*dt;e.l-=dt});embersA=embersA.filter(e=>e.l>0)}
    shake=Math.max(0,shake-rdt);
    queue.forEach(q=>q.t-=dt);const due=queue.filter(q=>q.t<=0);queue=queue.filter(q=>q.t>0);due.forEach(q=>q.fn());
    // 鏡頭
    if(run.fin){run.fin.t+=rdt;const k=run.fin.t/run.fin.dur;cam.z=Math.max(cam.z,1+0.38*Math.min(1,run.fin.t*5)*(k<0.75?1:Math.max(0,1-(k-0.75)*4)));if(run.fin.t>=run.fin.dur)run.fin=null}
    const focus=run.phase==='cine'&&boss?{x:boss.x,y:boss.y-24}:run.fin?{x:run.fin.x,y:run.fin.y}:{x:P.x,y:P.y-10};const cs=run.phase==='cine'?2.5:run.fin?10:7;
    const ck=1-Math.exp(-rdt*cs);cam.x+=(focus.x-W/2-cam.x)*ck;cam.y+=(focus.y-H/2-cam.y)*ck;
    if(run.phase==='cine'){run.cine-=rdt;if(run.cine<=0){run.phase='play';boss.active=true;AUDIO.music('boss',0.3);banner(L.boss.name,'','#e2484a',1.2)}return}
    if(run.phase==='won'){run.fade=Math.min(1,run.fade+rdt*1.2);return}
    if(run.phase==='dead'){run.deadT+=rdt;return}
    if(run.phase!=='play')return;

    // ---- 玩家 ----
    const gp=pollPad();if(paused)return;
    if(P.buffer){P.buffer.t-=rdt;if(P.buffer.t<=0)P.buffer=null}
    tryAction();
    let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(Math.hypot(ax,ay)>0.25){mx=ax;my=ay}}
    if(touch.on){const ddx=touch.mx-touch.ox,ddy=touch.my-touch.oy,l=Math.hypot(ddx,ddy);if(l>10){mx=ddx/l;my=ddy/l}}
    const ml=Math.hypot(mx,my);if(ml>0){mx/=ml;my/=ml;P.lx=mx;P.ly=my}
    P.moving=false;P.inv-=dt;P.hurtT-=dt;P.artT-=dt;P.parryCd-=dt;P.comboT-=dt;if(P.blockT>=0)P.blockT+=dt;
    if(P.lock&&(P.lock.dead||Math.hypot(P.lock.x-P.x,P.lock.y-P.y)>200))P.lock=null;
    const a=P.act;
    if(a){a.t+=dt;
      if(a.k==='atk'){const p=a.p,w=W_();
        if(a.t<p.s+p.a){const lunge=w.lunge*(a.heavy?1.2:1)*(1-a.t/(p.s+p.a));move(P,Math.cos(P.aim)*lunge*dt,Math.sin(P.aim)*lunge*dt)}
        // 揮劍時可以移動：出招中 50%、收招 75%、重擊 30%；出招前還能微調方向
        if(ml>0){const mk=a.heavy?0.3:a.t<p.s+p.a?0.5:0.75;P.moving=true;move(P,mx*S.speed*mk*dt,my*S.speed*mk*dt)}
        if(a.t<p.s&&!a.heavy)faceTarget();
        if(!a.swung&&a.t>=p.s){a.swung=true;AUDIO.play('swing',a.heavy?0.9:0.6,a.heavy?0.75:1);AUDIO.play('whoosh',a.heavy?0.5:0.22,a.heavy?0.75:1.25)}
        if(a.t>=p.s&&a.t<=p.s+p.a+0.02)swingHits();
        if(a.t>=p.s+p.a+p.r){P.act=null;if(!a.heavy){P.comboT=0.35;P.lastStep=a.step}}}
      else if(a.k==='charge'){P.moving=ml>0;move(P,mx*S.speed*0.35*dt,my*S.speed*0.35*dt);faceTarget(90);
        if(Math.random()<0.6){const r=rnd(10,18),an=Math.random()*TAU;parts.push({x:P.x+Math.cos(an)*r,y:P.y-10+Math.sin(an)*r,vx:-Math.cos(an)*r*3,vy:-Math.sin(an)*r*3,life:.3,max:.3,c:a.t>0.6?'#ffd84a':'#fff3b0',size:1,add:true})}
        if(!heavyHeld||a.t>=0.9)heavyRelease()}
      else if(a.k==='roll'){const k=a.t/a.dur,v=267*(1-k);move(P,a.dx*v*dt,a.dy*v*dt);const lo=ASSIST?0.03:0.06,hi=ASSIST?0.34:0.30;P.inv=(a.t>=lo&&a.t<=hi)?0.02:Math.min(P.inv,0);
        if(Math.random()<0.5)ghosts.push({x:P.x,y:P.y,n:fr(hero+'_run',P.t,10),face:P.face<0,life:.18,rot:k*TAU*P.face});if(a.t>=a.dur)P.act=null}
      else if(a.k==='art'){if(a.t>=0.08&&a.t<=0.23){const ox=P.x,oy=P.y;move(P,a.dx*330*dt,a.dy*330*dt);P.inv=0.05;ghosts.push({x:P.x,y:P.y,n:fr(hero+'_run',P.t,10),face:P.face<0,life:.25,gold:true});
          for(const e of foes()){if(a.hit.has(e))continue;const c=e.isBoss?{x:e.x,y:e.y-16}:cen(e);if(Math.hypot(c.x-P.x,c.y-(P.y-9))<(e.isBoss?22:16)){a.hit.add(e);dmgE(e,S.art+S.atk,P.aim,{po:30,art:true,kb:120})}}}
        if(a.t>=0.23&&!a.drawn){a.drawn=true;slashes.push({line:true,x0:a.sx,y0:a.sy-9,x1:P.x,y1:P.y-9,life:.35,max:.35});if(a.hit.size){slow(0.4,0.25);shakeIt(.15)}AUDIO.play('swing',0.9,1.3)}
        if(a.t>=a.dur)P.act=null}
      else if(a.k==='drink'){P.moving=ml>0;move(P,mx*S.speed*0.3*dt,my*S.speed*0.3*dt);if(Math.random()<0.5)parts.push({x:P.x+rnd(-6,6),y:P.y-rnd(0,20),vx:0,vy:-20,life:.5,max:.5,c:'#6cc552',size:2,add:true});
        if(a.t>=a.dur){const h=Math.round(S.hp*0.4);P.hp=Math.min(S.hp,P.hp+h);txt(P.x,P.y-36,'+'+h,'#6cc552',1);P.act=null;AUDIO.play('heal',0.6);tutEv('drink')}}
      else if(a.k==='stun'){if(a.t>=a.dur)P.act=null}
      else if(a.k==='rip'){const e=a.e;if(!a.done&&a.t>=0.16){a.done=true;const crit=S.atk*W_().combo[0].m*S.ripMul*(e.isBoss?1.6:1);
          if(e.isBoss){e.state='idle';e.st=0.8;e.bal=0}dmgE(e,crit,P.aim,{rip:true,kb:120});run.ripostes++;spark(e.x,e.y-14,30,P.aim,220);part(e.x,e.y-14,'#c0303a',26,160,.7,3,false,220);
          if(W_().ripHeal){const h=Math.round(S.hp*W_().ripHeal);P.hp=Math.min(S.hp,P.hp+h);txt(P.x,P.y-36,'+'+h,'#6cc552',0)}
          if(!e.dead&&!e.isBoss){e.state='move';e.st=0}}
        if(a.t>=a.dur)P.act=null}}
    if(!P.act||P.act.k==='block'){
      const blocking=P.blockT>=0&&(keys.k||P.blockT>=0);
      if(blocking){P.act={k:'block'};blockFace()}else if(P.act&&P.act.k==='block')P.act=null;
      const sp=S.speed*(P.blockT>=0?0.45:1);if(ml>0){P.moving=true;move(P,mx*sp*dt,my*sp*dt);if(P.blockT<0&&!P.lock&&baseAim()==null)P.aim=Math.atan2(my,mx)}
      if(P.blockT<0&&!P.lock&&baseAim()!=null)P.aim=baseAim();
      if(P.lock)faceTarget(200);
      if(P.moving){P.stepT-=dt;if(P.stepT<=0){P.stepT=0.32;AUDIO.play('step',0.2);parts.push({x:P.x+rnd(-3,3),y:P.y,vx:rnd(-10,10),vy:-8,life:.35,max:.35,c:'#8a7f96',size:2})}}
    }
    P.face=Math.cos(P.aim)<0?-1:1;
    // 耐力
    P.stT-=dt;if(P.stT<=0&&(!P.act||P.act.k==='block'||P.act.k==='drink'))P.st=Math.min(S.stamina,P.st+S.stRegen*dt*(P.blockT>=0?0.35:1));
    P.stLag+=(P.st-P.stLag)*Math.min(1,dt*(P.stLag>P.st?2.2:20));
    // 刀光拖影
    if(P.act&&P.act.k==='atk'){const p=P.act.p,k=Math.max(0,Math.min(1,(P.act.t-p.s)/p.a));if(P.act.t>=p.s-0.02&&P.act.t<=p.s+p.a+0.05){const sa=swingAngle(P.act),r=W_().reach;P.trail.push({a:sa,x:P.x,y:P.y-9,r,life:.12,heavy:P.act.heavy})}}

    // 訓練場：符文、受傷保護
    if(TUT){run.tutPing=Math.max(0,(run.tutPing||0)-rdt);
      tut.runes.forEach(u=>{if(!u.on&&Math.hypot(P.x-u.x,P.y-u.y)<10){u.on=true;part(u.x,u.y,'#7fd0ff',12,60,.5,2,true);tutEv('rune')}});
      if(P.hp<S.hp*0.4)P.hp=Math.min(S.hp,P.hp+S.hp*0.25*dt)}
    // 房間
    const r=roomAt(P.x,P.y);if(r&&r!==run.room)enterRoom(r);
    markers.forEach(m=>{m.t-=dt;if(m.t<=0){m.dead=true;const e=mkEnemy(m.type,m.x,m.y);if(m.elite&&e){e.elite=m.elite;e.max=e.hp=Math.round(e.hp*2.6);e.po=e.d.po*1.6;e.dmgMul=1.25}}});markers=markers.filter(m=>!m.dead);

    // ---- 敵人 ----
    for(const e of enemies){if(e.dead)continue;
      e.t+=dt;e.flash-=dt;e.spawn-=dt;e.poT-=dt;if(e.poT<=0)e.po=e.d.po;
      const d=e.d,dxp=P.x-e.x,dyp=P.y-e.y,dist=Math.hypot(dxp,dyp)||1;let ex=0,ey=0,spd=d.spd;
      if(d.kind==='dummy'){e.vx=e.vy=0;e.wob=Math.max(0,(e.wob||0)-dt);e.state='move';continue}
      if(e.state!=='wind'&&e.state!=='act'&&e.state!=='charge')e.face=dxp<0?-1:1;
      if(e.spawn>0){}
      else if(e.state==='stagger'||e.state==='flinch'){e.st-=dt;if(e.st<=0){e.state='move';e.cd=rnd(0.3,0.8)}}
      else if(e.state==='wind'){e.st-=dt;if(e.st<=0){
          if(d.kind==='caster'){castOrbs(e);e.state='rec';e.st=d.rec}
          else if(d.kind==='charger'){e.state='charge';e.st=0.55;e.cvx=Math.cos(e.ang);e.cvy=Math.sin(e.ang);e.hitP=false;AUDIO.play('growl',0.4,1.3)}
          else{e.state='act';e.st=0.1;enemyAttackResolve(e)}}}
      else if(e.state==='act'){ex=Math.cos(e.ang)*2.2;ey=Math.sin(e.ang)*2.2;e.st-=dt;if(e.st<=0){if(e.state!=='stagger'){if(e.combo>1){e.combo--;e.state='wind';e.st=0.3*wMul;e.ang=Math.atan2(dyp,dxp)}else{e.state='rec';e.st=d.rec}}}}
      else if(e.state==='charge'){ex=e.cvx;ey=e.cvy;spd=d.spd*4.5;e.st-=dt;if(Math.random()<0.5)parts.push({x:e.x,y:e.y,vx:0,vy:-5,life:.3,max:.3,c:'#8a7f96',size:2});
        if(!e.hitP&&dist<12){e.hitP=true;playerHit(d.dmg,e.x,e.y,{ub:true,src:e})}
        if(e.wallHit){e.state='stagger';e.st=1.3;give(e);shakeIt(.15);AUDIO.play('plate',0.5);txt(e.x,e.y-24,'暈眩','#ffd84a',0);part(e.x,e.y-8,'#a79bb5',10,80,.4,2)}
        else if(e.st<=0){e.state='rec';e.st=d.rec}}
      else if(e.state==='rec'){e.st-=dt;if(e.st<=0){e.state='move';e.cd=rnd(0.8,1.8)*(ASSIST?1.4:1);give(e)}}
      else{ // move
        e.cd-=dt;
        if(d.kind==='caster'){if(dist>130){ex=dxp/dist;ey=dyp/dist}else if(dist<85){ex=-dxp/dist;ey=-dyp/dist}else{ex=-dyp/dist*e.strafe;ey=dxp/dist*e.strafe;spd*=0.6}
          if(e.cd<=0&&dist<200&&take(e)){e.state='wind';e.st=d.wind*wMul;e.cd=d.cd}}
        else if(d.kind==='charger'){ex=dxp/dist*0.7;ey=dyp/dist*0.7;if(e.cd<=0&&dist<160&&take(e)){e.state='wind';e.st=d.wind*wMul;e.ang=Math.atan2(dyp,dxp)}}
        else{const engage=d.reach+6;
          if(e.token||(e.cd<=0&&take(e))){if(dist>engage){ex=dxp/dist;ey=dyp/dist}else if(e.cd<=0){e.state='wind';e.st=d.wind*wMul;e.combo=d.combo;e.ang=Math.atan2(dyp,dxp);if(!e.token)take(e)}}
          else{const want=48;if(dist>want+10){ex=dxp/dist;ey=dyp/dist}else if(dist<want-10){ex=-dxp/dist;ey=-dyp/dist}else{ex=-dyp/dist*e.strafe;ey=dxp/dist*e.strafe;spd*=0.5}}}
      }
      for(const o of enemies){if(o===e||o.dead)continue;const ox=e.x-o.x,oy=e.y-o.y,od=Math.hypot(ox,oy);if(od<12&&od>0){e.vx+=ox/od*240*dt;e.vy+=oy/od*240*dt}}
      e.wallHit=move(e,(ex*spd+e.vx)*dt,(ey*spd+e.vy)*dt)&&e.state==='charge';e.vx*=0.84;e.vy*=0.84;
    }
    enemies=enemies.filter(e=>!e.dead);

    // ---- Boss ----
    if(boss&&boss.active&&!boss.dead){const b=boss;b.t+=dt;b.flash-=dt;b.balT-=dt;if(b.balT<=0&&b.state!=='down')b.bal=Math.max(0,b.bal-6*dt);
      if(!b.rage&&b.hp<b.max/2){b.rage=true;b.mv=null;b.state='roar';b.st=1.4;shakeIt(.6);banner('第二階段',b.name+' 暴走了','#e2484a',1.6);AUDIO.play('roar',1,0.85);AUDIO.music('boss2',0.8);
        rings.push({x:b.x,y:b.y-25,r:6,max:120,life:.6,c:'rgba(226,72,74,'});orbs=orbs.filter(o=>o.p)}
      const dxp=P.x-b.x,dyp=P.y-b.y,dist=Math.hypot(dxp,dyp)||1;
      if(!b.mv&&b.state!=='charge')b.face=dxp<0?-1:1;
      if(b.state==='idle'){const want=dist>70?1:dist<36?-0.6:0;move(b,dxp/dist*want*34*bs()*dt,dyp/dist*want*34*bs()*dt);b.st-=dt;if(b.st<=0)startMove(pickMove())}
      else if(b.state==='yawn'||b.state==='reel'||b.state==='down'||b.state==='roar'){b.st-=dt;if(b.st<=0){if(b.state==='down')b.bal=0;b.state='idle';b.st=0.5}}
      if(b.mv){const m=b.mv,s=m.step;m.t+=dt;b.state='move';
        if(m.ph==='wind'){if(m.t<m.wind*0.55){b.ang=Math.atan2(dyp,dxp);b.face=dxp<0?-1:1;if(s.k==='slam'){b.jx=P.x;b.jy=P.y;const tl=teles.find(t=>t.follow);if(tl){tl.x=P.x;tl.y=P.y}}}
          if(s.k==='slam'){const k=Math.min(1,m.t/m.wind);b.x=b.jx0+(b.jx-b.jx0)*k;b.y=b.jy0+(b.jy-b.jy0)*k;b.air=Math.sin(k*Math.PI)*50}
          if(m.t>=m.wind)doStep()}
        else if(m.ph==='act'){
          if(s.k==='melee'){const lg=s.lunge*bs()*(1-m.t/0.12);if(m.t<0.12)move(b,Math.cos(b.ang)*lg*dt,Math.sin(b.ang)*lg*dt)}
          if(s.k==='charge'){const hit=move(b,Math.cos(b.ang)*s.speed*bs()*dt,Math.sin(b.ang)*s.speed*bs()*dt);b.chT-=dt;if(Math.random()<0.7)part(b.x,b.y,'#8a7f96',1,20,.4,3);
            if(!b.chHit&&dist<20){b.chHit=true;const res=playerHit(L.boss.dmg*s.mul,b.x,b.y,{src:b});if(res==='parry'){b.mv=null;b.state='reel';b.st=1.1;b.bal=Math.min(100,b.bal+25);b.balT=3;if(b.bal>=100)bossDown()}}
            if(b.mv&&(hit||b.chT<=0)){if(hit){shakeIt(.4);AUDIO.play('plate',0.8);part(b.x,b.y,'#a79bb5',16,120,.5,3);b.mv=null;b.state='reel';b.st=1.2;txt(b.x,b.y-60,'撞牆了！','#ffd84a',0)}else{b.mv.ph='rec';b.mv.recT=0.4}}}}
        if(b.mv&&b.mv.ph==='rec'){b.mv.recT-=dt;if(b.mv.recT<=0)endStep()}
      }
    }
    // 地面招式
    teles.forEach(t=>{t.t+=dt;if(t.t>=t.dur&&!t.done){t.done=true;if(t.pillar){decScorch(t.x,t.y,t.r*0.75);part(t.x,t.y-10,'#ff6a3d',18,120,.6,3,true,-80);spark(t.x,t.y,8);rings.push({x:t.x,y:t.y,r:4,max:t.r,life:.3,c:'rgba(255,120,60,'});shakeIt(.12);AUDIO.play('explode',0.4,1.3);
      if(Math.hypot(P.x-t.x,P.y-t.y)<t.r)playerHit(L.boss.dmg*t.mul,t.x,t.y,{ub:true})}}});teles=teles.filter(t=>!t.done);
    waves.forEach(w=>{w.r+=w.speed*dt;const d=Math.hypot(P.x-w.x,P.y-w.y);if(!w.hit&&Math.abs(d-w.r)<7){w.hit=true;playerHit(w.dmg,w.x,w.y,{ub:true})}});waves=waves.filter(w=>w.r<w.max);
    fogs.forEach(f=>{f.life-=dt;if(Math.random()<0.3)parts.push({x:f.x+rnd(-f.r,f.r),y:f.y+rnd(-f.r*0.5,f.r*0.5),vx:0,vy:-6,life:.8,max:.8,c:'rgba(120,176,90,.7)',size:3});
      if(Math.hypot(P.x-f.x,(P.y-f.y)*1.6)<f.r&&P.inv<=0){P.hp-=8*dt;P.hurtT=Math.max(P.hurtT,0.05);run.hudA=1;if(P.hp<=0)die()}});fogs=fogs.filter(f=>f.life>0);
    bombs.forEach(bm=>{bm.t-=dt;const n=Math.ceil(bm.t);if(n<bm.lastN&&n>0){bm.lastN=n;AUDIO.play('bell',0.6,n===1?1.3:1);txt(bm.x,bm.y-40,n+'','#ff5a5a',1)}
      if(bm.t<=0&&!bm.done){bm.done=true;decScorch(bm.x,bm.y,bm.r*0.7);decCrack(bm.x,bm.y,bm.r*0.8);shakeIt(.9);freeze=0.1;AUDIO.play('explode',1,0.65);AUDIO.play('plate',0.8);if(SET.flash)run.flash=0.7;
        for(let i=0;i<40;i++){const a=Math.random()*TAU,r=Math.random()*bm.r;part(bm.x+Math.cos(a)*r,bm.y+Math.sin(a)*r*0.6,pick(['#ff6a3d','#ffd84a','#e2484a']),1,80,.8,3,true,-60)}
        rings.push({x:bm.x,y:bm.y,r:10,max:bm.r,life:.5,c:'rgba(255,120,60,'});
        if(Math.hypot(P.x-bm.x,(P.y-bm.y)*1.6)<bm.r)playerHit(L.boss.dmg*bm.mul,bm.x,bm.y,{ub:true})}});bombs=bombs.filter(b=>!b.done);

    // 子彈
    for(const o of orbs){o.tr.push(o.x,o.y);if(o.tr.length>10)o.tr.splice(0,2);o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;
      if(o.life<=0||(!o.fake&&solidP(o.x,o.y+4))){o.dead=true;if(!o.fake)part(o.x,o.y,o.c,5,60,.25,2,true);continue}
      if(o.fake)continue;
      if(o.p){for(const e of foes()){const c=e.isBoss?{x:e.x,y:e.y-20}:cen(e);if(Math.hypot(o.x-c.x,o.y-c.y)<(e.isBoss?16:e.d.r||6)+o.r){dmgE(e,o.dmg,Math.atan2(o.vy,o.vx),{po:20});o.dead=true;break}}}
      else if(Math.hypot(o.x-P.x,o.y-(P.y-8))<o.r+4){const res=playerHit(o.dmg,o.x-o.vx*0.1,o.y-o.vy*0.1+8,{ub:o.ub});if(res==='parry'){reflect(o)}else if(res!=='dodge')o.dead=true}}
    orbs=orbs.filter(o=>!o.dead);

    // 波次
    const R=run.room;
    if(R&&R.locked&&R.type==='fight'&&enemies.length===0&&markers.length===0&&run.wave>0){if(run.wave<L.waves)nextWave(R);else clearRoom(R)}
    // 金幣 / 道具 / 寶箱 / 傳送門
    for(const c of coins){c.t+=dt;c.age+=dt;
      if(c.z>0||c.vz>0){c.x+=c.vx*dt;c.y+=c.vy*dt*0.3;c.vz-=260*dt;c.z+=c.vz*dt;if(c.z<=0){c.z=0;c.vz=c.vz<-40?-c.vz*0.4:0;c.vx*=0.5}}
      const d=Math.hypot(P.x-c.x,P.y-4-c.y);
      if((c.mag||d<40)&&c.age>0.45){const s=Math.max(120,260-d);c.x+=(P.x-c.x)/d*s*dt;c.y+=(P.y-4-c.y)/d*s*dt}
      if(d<7&&c.age>0.3){c.dead=true;run.coins++;if(Math.random()<0.5)AUDIO.play('coin',0.2,1.2);part(c.x,c.y,'#ffd84a',3,40,.25,1,true)}}
    coins=coins.filter(c=>!c.dead);
    for(const p of pickups){p.t+=dt;if(Math.hypot(P.x-p.x,P.y-p.y)<10){p.dead=true;if(P.flasks<S.flasks+2){P.flasks++;txt(P.x,P.y-34,'元素瓶 +1','#6cc552',0)}else{const h=Math.round(S.hp*0.2);P.hp=Math.min(S.hp,P.hp+h);txt(P.x,P.y-34,'+'+h,'#6cc552',0)}AUDIO.play('pickup',0.6)}}
    pickups=pickups.filter(p=>!p.dead);
    for(const c of chests){if(c.pop>0)c.pop-=dt;
      if(!c.open&&Math.hypot(P.x-c.x,P.y-c.y)<14){c.open=true;c.t=0;shakeIt(.1);AUDIO.play('chest',0.8);AUDIO.play('coins',0.6);
        const n=c.big?14:6;for(let i=0;i<n;i++)coins.push({x:c.x,y:c.y-6,vx:rnd(-70,70),vy:rnd(-60,20),z:8,vz:rnd(60,110),t:Math.random(),mag:false,age:0});
        if(c.big||Math.random()<0.4)pickups.push({x:c.x+rnd(-14,14),y:c.y+12,t:0});part(c.x,c.y-8,'#ffd84a',16,100,.6,2,true)}
      if(c.open)c.t+=dt}
    if(portal){portal.t+=dt;if(Math.random()<0.6)parts.push({x:portal.x+rnd(-12,12),y:portal.y+rnd(-4,4),vx:0,vy:-rnd(15,35),life:.8,max:.8,c:pick(['#7fd0ff','#b07cff','#fff']),size:2,add:true});
      if(Math.hypot(P.x-portal.x,P.y-portal.y)<12){run.phase='won';AUDIO.play('portal',0.9);banner('地牢攻略成功','','#ffd84a',2);setTimeout(()=>finish(true),1300)}}
    // HUD 淡出
    const snap=[Math.ceil(P.hp),P.flasks,run.coins,P.wi,Math.round(P.st/10)].join();if(snap!==run.snap){run.snap=snap;run.hudT=0;run.hudA=1}else run.hudT+=rdt;
    if(run.hudT>3)run.hudA=Math.max(0,run.hudA-rdt/0.6);
  }
  function swingAngle(a){const p=a.p,k=Math.max(0,Math.min(1,(a.t-p.s)/p.a)),arc=W_().arc+(a.heavy?0.3:0);
    if(a.t<p.s)return P.aim-a.side*(arc/2+0.3)*(a.t/p.s);return P.aim-a.side*arc/2+a.side*arc*k}

  /* ---------- 繪製 ---------- */
  function drawEnt(e){
    if(e.type==='dummy'){const w=Math.sin(run.time*40)*(e.wob||0)*6,x=Math.round(e.x),y=Math.round(e.y);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y,6,2.5,0,0,TAU);ctx.fill();
      ctx.save();ctx.translate(x,y);ctx.rotate(w*0.05);ctx.fillStyle='#5a3a20';ctx.fillRect(-1,-20,2,20);ctx.fillRect(-7,-15,14,2);ctx.fillStyle='#d8b060';ctx.fillRect(-4,-17,8,10);ctx.fillStyle='#b8903a';ctx.fillRect(-4,-12,8,1);ctx.fillRect(-4,-9,8,1);
      ctx.fillStyle='#e8c878';ctx.fillRect(-3,-23,6,6);ctx.fillStyle='#5a3a20';ctx.fillRect(-2,-21,1,1);ctx.fillRect(1,-21,1,1);ctx.fillStyle='#e2484a';ctx.fillRect(-1,-14,2,2);
      if(e.flash>0){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(-4,-23,8,16)}ctx.restore();return}
    const isB=e.isBoss,sc=isB?1.45:e.elite?1.3:1;
    const moving=isB?(e.state==='move'||e.state==='idle'||e.state==='charge'):!(e.state==='stagger'||e.state==='wind');
    const n=fr(e.type+(moving?'_run':'_idle'),e.t,isB?7:9),[w,h]=sz(n),air=e.air||0;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(e.x,e.y,w*sc*0.38,2.5*sc,0,0,TAU);ctx.fill();
    if(e.spawn>0)ctx.globalAlpha=Math.max(0,1-e.spawn/0.3);
    let x=e.x-w*sc/2,y=e.y-h*sc+1-air;
    const winding=isB?(e.mv&&e.mv.ph==='wind'):e.state==='wind';const ub=isB?(e.mv&&(e.mv.step.ub||e.mv.step.k==='slam')):e.d.kind==='charger';
    if(winding){x+=Math.cos(e.ang||0)*-2;}
    if(e.state==='down'||e.state==='stagger'){y+=isB?6:2}
    const drawS=()=>{const f=ATLAS.f[n];ctx.save();ctx.translate(Math.round(x)+(e.face<0?w*sc:0),Math.round(y));ctx.scale(e.face<0?-sc:sc,sc);ctx.drawImage(IMG,f[0],f[1],w,h,0,0,w,h);ctx.restore()};
    drawS();
    const glow=(c,al)=>{ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;drawS();ctx.globalAlpha=al*0.6;ctx.fillStyle=c;ctx.beginPath();ctx.arc(e.x,e.y-h*sc/2,w*sc*0.7,0,TAU);ctx.globalCompositeOperation='lighter';ctx.fill();ctx.restore()};
    if(e.flash>0)glow('rgba(255,255,255,.0)',0.9);
    if(winding){const pulse=0.35+0.35*Math.sin(run.time*30);if(ub)glow('rgba(255,40,40,.35)',pulse);else glow('rgba(255,255,255,.2)',pulse*0.8)}
    ctx.globalAlpha=1;
    if(!isB&&e.hp<e.max){ctx.fillStyle='#0a080d';ctx.fillRect(Math.round(e.x-8),Math.round(y-4),16,3);ctx.fillStyle='#e2484a';ctx.fillRect(Math.round(e.x-7),Math.round(y-3),Math.ceil(14*e.hp/e.max),1)}
    if(winding){ctx.font='11px Cubic11';ctx.textAlign='center';ctx.fillStyle=ub?'#ff4a4a':'#ffffff';ctx.fillText(ub?'!!':'!',e.x,y-6)}
    if(e.elite&&!e.dead){const nm=Array.from(e.elite.title);ptext(ctx,(nm.length>7?nm.slice(0,7).join('')+'…':e.elite.title),e.x,Math.round(y-(winding?14:7)),{align:'center',c:'#d8b8ff',ol:'#1a0a2a'});
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(150,90,220,${0.12+0.06*Math.sin(run.time*4)})`;ctx.beginPath();ctx.ellipse(e.x,e.y-h*sc/2,w*sc*0.9,h*sc*0.7,0,0,TAU);ctx.fill();ctx.restore()}
    if(e.state==='stagger'||e.state==='down'){for(let i=0;i<3;i++){const a=run.time*5+i*TAU/3;ctx.fillStyle='#ffd84a';ctx.fillRect(Math.round(e.x+Math.cos(a)*8),Math.round(y-4+Math.sin(a)*2),2,2)}}
    if(isB&&e.state==='yawn'){ctx.font='11px Cubic11';ctx.fillStyle='#bfe3ff';ctx.textAlign='left';ctx.fillText('Zzz',e.x+16,y+8-Math.sin(run.time*3)*3)}
  }
  function drawWeapon(){const a=P.act,w=W_(),[ww,wh]=sz(w.spr);let ang;
    if(a&&a.k==='atk')ang=swingAngle(a);else if(a&&a.k==='charge')ang=P.aim-P.face*1.9;else if(a&&a.k==='block')ang=P.aim-P.face*0.4;else if(a&&a.k==='rip')ang=P.aim;else ang=P.aim+P.face*0.9;
    const hx=P.x+Math.cos(P.aim)*3,hy=P.y-9;sprRot(ctx,w.spr,hx,hy,ang+Math.PI/2,ww/2,wh-2);
    if(a&&a.k==='charge'&&a.t>0.6){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,216,74,${0.3+0.3*Math.sin(run.time*40)})`;ctx.beginPath();ctx.arc(hx+Math.cos(ang)*wh*0.6,hy+Math.sin(ang)*wh*0.6,4,0,TAU);ctx.fill();ctx.restore()}}
  function drawPlayer(){
    const a=P.act,blink=P.hurtT>0&&Math.floor(run.time*30)%2;
    ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(P.x,P.y,6,2.5,0,0,TAU);ctx.fill();
    const anim=P.hurtT>0?'_hit':P.moving||a&&(a.k==='roll'||a.k==='art')?'_run':'_idle';
    const n=fr(hero+anim,P.t,P.moving?11:6)||fr(hero+'_idle',P.t,6),[w,h]=sz(n);
    const behind=Math.sin(P.aim)<-0.3;
    if(a&&a.k==='roll'){const k=a.t/a.dur;ctx.save();ctx.translate(P.x,P.y-h/2+2);ctx.rotate(k*TAU*P.face);ctx.scale(1,0.85);spr(ctx,n,-w/2,-h/2,P.face<0);ctx.restore();return}
    if(behind)drawWeapon();
    if(!blink)spr(ctx,n,P.x-w/2,P.y-h+1,P.face<0);
    if(P.hurtT>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.5;spr(ctx,n,P.x-w/2,P.y-h+1,P.face<0);ctx.restore()}
    if(!behind)drawWeapon();
    if(a&&a.k==='block'){const pw=P.blockT<=parryWin();ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=pw?'rgba(255,230,140,.9)':'rgba(180,200,255,.55)';ctx.lineWidth=pw?2:1;
      ctx.beginPath();ctx.arc(P.x,P.y-10,13,P.aim-1.1,P.aim+1.1);ctx.stroke();ctx.restore()}
  }
  function draw(){
    const S_=view.S,wS=Math.min(S_,GFX.worldS),zm=cam.z,gq=wS*zm;
    const sx=shake>0?rnd(-1,1)*shake*12:0,sy=shake>0?rnd(-1,1)*shake*12:0;
    PXS=S_*zm;const cxT=snap(P.x)-snap(P.x-cam.x-sx),cyT=snap(P.y)-snap(P.y-cam.y-sy);
    const cx=Math.floor(cxT*gq)/gq,cy=Math.floor(cyT*gq)/gq,bx=(cx-cxT)*zm,by=(cy-cyT)*zm;
    const ww=(W+1)*wS,wh=(H+1)*wS;if(wcv.width!==ww||wcv.height!==wh){wcv.width=ww;wcv.height=wh}
    ctx=wctx;ctx.setTransform(wS,0,0,wS,0,0);ctx.imageSmoothingEnabled=false;PXS=gq;W++;H++;
    const icx=Math.floor(cx),icy=Math.floor(cy),fox=(icx-cx)*cam.z,foy=(icy-cy)*cam.z;
    ctx.fillStyle='#07050b';ctx.fillRect(0,0,W,H);
    ctx.save();
    if(run.phase==='dead')ctx.filter=`grayscale(${Math.min(1,run.deadT*1.2)})`;
    if(cam.z>1.001){ctx.translate(W/2,H/2);ctx.scale(cam.z,cam.z);ctx.translate(-W/2,-H/2)}
    ctx.translate(-cx,-cy);
    ctx.drawImage(pre.canvas,0,0);ctx.drawImage(dec,0,0);
    pre.fountains.forEach(f=>{spr(ctx,fr('wall_fountain_mid_'+f.c,run.time,6),f.x,f.y);spr(ctx,fr('wall_fountain_basin_'+f.c,run.time,6),f.x,f.y+16)});
    pre.torches.forEach(t=>{const x=t.x+8,y=t.y+6;ctx.fillStyle='#3a2414';ctx.fillRect(x-1,y,2,7);ctx.fillStyle='#6a4a2a';ctx.fillRect(x-2,y,4,2);ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const fh=4+Math.sin(run.time*12+i*2+t.x)*2;ctx.fillStyle=i%2?'rgba(255,140,40,.9)':'rgba(255,220,100,.85)';ctx.fillRect(x-2+i,y-fh,1,fh)}ctx.restore()});
    if(TUT)tut.runes.forEach(u=>{const k=u.on?1:0.5+0.5*Math.sin(run.time*4);ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=u.on?'rgba(127,208,255,.95)':`rgba(242,193,78,${0.4+0.5*k})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(u.x,u.y,8,4,0,0,TAU);ctx.stroke();ctx.fillStyle=u.on?'rgba(127,208,255,.35)':`rgba(242,193,78,${0.15*k})`;ctx.fill();if(!u.on){ctx.fillStyle='rgba(242,193,78,.8)';ctx.fillRect(u.x-1,u.y-10-k*3,2,4)}ctx.restore()});
    locked.forEach(k=>{const[tx,ty]=k.split(',').map(Number);const fl=ATLAS.a.floor_spikes;spr(ctx,fl[Math.min(fl.length-1,Math.floor(run.lockT*14))],tx*T,ty*T)});
    // 地面：腐霧、預兆
    fogs.forEach(f=>{ctx.fillStyle=`rgba(110,170,80,${0.22*Math.min(1,f.life)})`;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r,f.r*0.6,0,0,TAU);ctx.fill()});
    teles.forEach(t=>{const k=t.t/t.dur;ctx.fillStyle=`rgba(226,72,74,${0.12+0.18*k})`;ctx.beginPath();ctx.ellipse(t.x,t.y,t.r,t.r*0.6,0,0,TAU);ctx.fill();
      ctx.strokeStyle='#e2484a';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='rgba(226,72,74,.35)';ctx.beginPath();ctx.ellipse(t.x,t.y,t.r*k,t.r*k*0.6,0,0,TAU);ctx.fill()});
    bombs.forEach(bm=>{const k=1-bm.t/bm.max;ctx.fillStyle=`rgba(226,72,74,${0.08+0.14*k+0.06*Math.sin(run.time*12)})`;ctx.beginPath();ctx.ellipse(bm.x,bm.y,bm.r,bm.r*0.62,0,0,TAU);ctx.fill();
      ctx.strokeStyle='#ff5a3a';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='rgba(255,90,58,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(bm.x,bm.y,bm.r*k,bm.r*k*0.62,0,0,TAU);ctx.stroke()});
    waves.forEach(w=>{ctx.strokeStyle='rgba(226,72,74,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(w.x,w.y,w.r,w.r*0.6,0,0,TAU);ctx.stroke();ctx.strokeStyle='rgba(255,200,160,.5)';ctx.lineWidth=1;ctx.stroke()});
    // 敵人出招的扇形預兆
    const wedge=(x,y,a,r,arc,k,ub)=>{ctx.fillStyle=ub?`rgba(226,60,60,${0.1+0.2*k})`:`rgba(255,255,255,${0.07+0.14*k})`;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,a-arc/2,a+arc/2);ctx.closePath();ctx.fill()};
    enemies.forEach(e=>{if(e.state==='wind'&&e.d.kind!=='caster'){const k=1-e.st/(e.d.wind*wMul);if(e.d.kind==='charger'){ctx.save();ctx.translate(e.x,e.y-4);ctx.rotate(e.ang);ctx.fillStyle=`rgba(226,60,60,${0.1+0.2*k})`;ctx.fillRect(0,-6,120,12);ctx.restore()}else wedge(e.x,e.y-4,e.ang,e.d.reach+6,1.8,k,false)}});
    if(boss&&boss.mv&&boss.mv.ph==='wind'){const s=boss.mv.step,k=boss.mv.t/boss.mv.wind;if(s.k==='melee')wedge(boss.x,boss.y-4,boss.ang,s.reach+6,s.arc,k,s.ub);
      if(s.k==='charge'){ctx.save();ctx.translate(boss.x,boss.y-6);ctx.rotate(boss.ang);ctx.fillStyle=`rgba(226,72,74,${0.12+0.2*k})`;ctx.fillRect(0,-12,300,24);ctx.restore()}}
    markers.forEach(m=>{const k=1-m.t/m.max;ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(176,124,255,${0.4+k*0.6})`;ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(m.x,m.y,10*(0.5+k*0.5),5*(0.5+k*0.5),0,0,TAU);ctx.stroke();ctx.fillStyle=`rgba(176,124,255,${k*0.3})`;ctx.fillRect(m.x-1,m.y-18*k,2,18*k);ctx.restore()});
    if(portal){const p=portal;ctx.save();ctx.globalCompositeOperation='lighter';
      for(let i=0;i<4;i++){ctx.strokeStyle=`rgba(${i%2?'176,124,255':'127,208,255'},${0.8-i*0.15})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,(14-i*3)*(1+0.08*Math.sin(p.t*5+i)),(7-i*1.5),p.t*(i%2?2:-2),0,TAU);ctx.stroke()}ctx.restore();
      ctx.font='11px Cubic11';ctx.textAlign='center';ctx.fillStyle='#bfe3ff';ctx.fillText('傳送門',p.x,p.y-16)}
    chests.forEach(c=>{const fl=ATLAS.a.chest_full_open,n=c.open?fl[Math.min(fl.length-1,Math.floor(c.t*10))]:fl[0],s=c.pop>0?1+c.pop:1;
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(c.x,c.y,7,2.5,0,0,TAU);ctx.fill();const f=ATLAS.f[n];ctx.drawImage(IMG,f[0],f[1],16,16,Math.round(c.x-8*s),Math.round(c.y-15*s),16*s,16*s)});
    pickups.forEach(p=>spr(ctx,'flask_big_red',p.x-8,p.y-16+Math.sin(p.t*4)*1.5));
    coins.forEach(c=>spr(ctx,fr('coin',c.t,10),c.x-4,c.y-4-c.z));
    // 殘影
    ghosts.forEach(g=>{const[w,h]=sz(g.n);ctx.save();ctx.globalAlpha=g.life/(g.blue||g.gold?0.4:0.2)*0.5;if(g.blue||g.gold){ctx.globalCompositeOperation='lighter'}
      if(g.rot!=null){ctx.translate(g.x,g.y-h/2+2);ctx.rotate(g.rot);spr(ctx,g.n,-w/2,-h/2,g.face)}else spr(ctx,g.n,g.x-w/2,g.y-h+1,g.face);ctx.restore()});
    // 氛圍：蠟燭、火盆、岩漿光、老鼠、滴水、蝙蝠、火星
    {const tm=run.time;
      pre.candles.forEach(c=>{for(let i=0;i<c.n;i++){const x=c.x-4+i*4,h=3+((i*7+c.x)%3);ctx.fillStyle='#e8e0c8';ctx.fillRect(x,c.y-h,2,h);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x-1,c.y,4,1);
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=Math.sin(tm*11+i*2+c.x)>0.3?'#ffd27a':'#ff9a3a';ctx.fillRect(x,c.y-h-2-(Math.sin(tm*17+i)>0.7?1:0),2,2);ctx.restore()}});
      pre.braziers.forEach(b=>{ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(b.x,b.y,7,2.5,0,0,TAU);ctx.fill();ctx.fillStyle='#3a3440';ctx.fillRect(b.x-1,b.y-9,2,9);ctx.fillRect(b.x-4,b.y-1,8,1);
        ctx.fillStyle='#5a5060';ctx.fillRect(b.x-6,b.y-13,12,4);ctx.fillStyle='#7a7080';ctx.fillRect(b.x-6,b.y-13,12,1);
        ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const fh=5+Math.sin(tm*13+i*1.7+b.x)*3;ctx.fillStyle=i%2?'rgba(255,120,40,.9)':'rgba(255,214,100,.9)';ctx.fillRect(b.x-5+i*2,b.y-13-fh,2,fh)}ctx.restore()});
      if(pre.lava.length){ctx.save();ctx.globalCompositeOperation='lighter';pre.lava.forEach((p,i)=>{const a=0.25+0.2*Math.sin(tm*2+i);ctx.fillStyle=`rgba(255,110,40,${a})`;ctx.fillRect(Math.round(p.x)-2,Math.round(p.y)-1,5,3)});ctx.restore()}
      for(const m of rats){const x=Math.round(m.x),y=Math.round(m.y),f=m.face,run_=Math.abs(m.vx)+Math.abs(m.vy)>2&&Math.sin(tm*30)>0?1:0;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x-3,y+1,7,1);
        ctx.fillStyle='#5a5060';ctx.fillRect(x-3,y-2,6,3);ctx.fillRect(x+(f>0?3:-5),y-1,2,2);ctx.fillStyle='#ff8aa0';ctx.fillRect(x+(f>0?5:-6),y,1,1);ctx.fillRect(x-(f>0?5:-4),y-run_,3,1);ctx.fillStyle='#0a080d';ctx.fillRect(x+(f>0?4:-5),y-1,1,1)}
      for(const d of drips){if(d.t<0.5){const k=d.t/0.5,y=d.y0+(d.y1-d.y0)*k*k;ctx.fillStyle='rgba(170,200,255,.8)';ctx.fillRect(Math.round(d.x),Math.round(y),1,2)}else{const q=(d.t-0.5)/1.1;ctx.strokeStyle=`rgba(170,200,255,${0.5*(1-q)})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(d.x,d.y1,1+q*7,0.5+q*2.5,0,0,TAU);ctx.stroke()}}
      ctx.save();ctx.globalCompositeOperation='lighter';embersA.forEach(e=>{ctx.fillStyle=`rgba(255,${140+Math.round(80*Math.random())},60,${Math.min(1,e.l)})`;ctx.fillRect(Math.round(e.x),Math.round(e.y),1,1)});ctx.restore()}
    // 投影：敵人的影子背向玩家的光；牆上火把也會把附近角色的影子往外推
    ctx.restore();ctx.save();
    if(!GFX.low){const z=cam.z,scr=(x,y)=>[((x-icx)-W/2)*z+W/2,((y-icy)-H/2)*z+H/2];LT.shadowsBegin();
      const ents=enemies.filter(e=>!e.dead&&e.spawn<=0);if(boss&&!boss.dead&&boss.active)ents.push(boss);
      const entN=e=>{const isB=e.isBoss,moving=isB?(e.state==='move'||e.state==='idle'||e.state==='charge'):!(e.state==='stagger'||e.state==='wind');return fr(e.type+(moving?'_run':'_idle'),e.t,isB?7:9)};
      const shade=(n,x,y,flip,sc,ox,oy,R,a0)=>{const dx=x-ox,dy=y-oy,d=Math.hypot(dx,dy);if(d<4||d>R)return;const len=0.3+d/R*1.1,[sx_,sy_]=scr(x,y);LT.cast(n,false,sx_,sy_,flip,sc*z,dx/d*len,dy/d*len*0.75,a0*(1-d/R))};
      const torchNear=(x,y)=>{let b=null,bd=110;for(const t of pre.torches){const d=Math.hypot(t.x+8-x,t.y+8-y);if(d<bd){bd=d;b=t}}return b};
      for(const e of ents){if(e.air)continue;const n=entN(e),sc=e.isBoss?1.45:1;shade(n,e.x,e.y+1,e.face<0,sc,P.x,P.y-4,170,1);const tc=torchNear(e.x,e.y);if(tc)shade(n,e.x,e.y+1,e.face<0,sc,tc.x+8,tc.y+8,110,0.7)}
      const pa=P.act,pn=fr(hero+(P.moving?'_run':'_idle'),P.t,P.moving?11:6)||fr(hero+'_idle',P.t,6),tc=torchNear(P.x,P.y);if(tc&&!(pa&&pa.k==='roll'))shade(pn,P.x,P.y+1,P.face<0,1,tc.x+8,tc.y+8,110,0.8);
      LT.shadowsEnd(ctx,[10,6,22],0.5,fox,foy)}
    ctx.restore();ctx.save();
    if(run.phase==='dead')ctx.filter=`grayscale(${Math.min(1,run.deadT*1.2)})`;
    if(cam.z>1.001){ctx.translate(W/2,H/2);ctx.scale(cam.z,cam.z);ctx.translate(-W/2,-H/2)}
    ctx.translate(-cx,-cy);
    // 角色
    const list=[...enemies.filter(e=>!e.dead)];if(boss&&!boss.dead)list.push(boss);list.push({isP:true,y:P.y});
    list.sort((a,b)=>a.y-b.y).forEach(e=>e.isP?drawPlayer():drawEnt(e));
    drawParryCue();
    // 刀光（玩家拖影）
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=1;i<P.trail.length;i++){const p0=P.trail[i-1],p1=P.trail[i];const al=p1.life/0.12;const r=p1.r;
      ctx.fillStyle=p1.heavy?`rgba(255,220,120,${0.55*al})`:`rgba(220,235,255,${0.45*al})`;ctx.beginPath();
      ctx.moveTo(p0.x+Math.cos(p0.a)*6,p0.y+Math.sin(p0.a)*6);ctx.lineTo(p0.x+Math.cos(p0.a)*r,p0.y+Math.sin(p0.a)*r);ctx.lineTo(p1.x+Math.cos(p1.a)*r,p1.y+Math.sin(p1.a)*r);ctx.lineTo(p1.x+Math.cos(p1.a)*6,p1.y+Math.sin(p1.a)*6);ctx.fill()}
    // 敵人刀光／一閃
    slashes.forEach(s=>{const k=1-s.life/s.max;
      if(s.line){ctx.strokeStyle=`rgba(255,255,255,${1-k})`;ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.moveTo(s.x0,s.y0);ctx.lineTo(s.x1,s.y1);ctx.stroke();ctx.strokeStyle=`rgba(255,216,74,${0.8-k})`;ctx.lineWidth=1;ctx.stroke();return}
      ctx.strokeStyle=s.fire?`rgba(255,120,50,${1-k})`:`rgba(255,180,180,${0.8-k})`;ctx.lineWidth=(s.big?5:3)*(1-k)+1;ctx.beginPath();ctx.arc(s.x,s.y,s.r*(0.7+k*0.3),s.a-1,s.a+1);ctx.stroke()});
    // 子彈
    orbs.forEach(o=>{for(let i=0;i<o.tr.length;i+=2){ctx.fillStyle=hexA(o.c,(i/o.tr.length)*0.5);ctx.beginPath();ctx.arc(o.tr[i],o.tr[i+1],o.r*(0.4+i/o.tr.length*0.5),0,TAU);ctx.fill()}
      ctx.fillStyle=hexA(o.c,0.35);ctx.beginPath();ctx.arc(o.x,o.y,o.r+3,0,TAU);ctx.fill();ctx.fillStyle=o.c;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x,o.y,Math.max(1,o.r-2),0,TAU);ctx.fill()});
    glints.forEach(g=>{const k=g.life/g.max,r=g.s*(0.4+0.6*(1-k));ctx.strokeStyle=`rgba(255,255,255,${k})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(g.x-r,g.y);ctx.lineTo(g.x+r,g.y);ctx.moveTo(g.x,g.y-r*0.7);ctx.lineTo(g.x,g.y+r*0.7);ctx.stroke();
      ctx.strokeStyle=`rgba(255,216,74,${k})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(g.x-r*0.5,g.y-r*0.5);ctx.lineTo(g.x+r*0.5,g.y+r*0.5);ctx.moveTo(g.x+r*0.5,g.y-r*0.5);ctx.lineTo(g.x-r*0.5,g.y+r*0.5);ctx.stroke();
      const gg=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,r);gg.addColorStop(0,`rgba(255,255,230,${0.8*k})`);gg.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(g.x,g.y,r,0,TAU);ctx.fill()});
    // 火花（線狀，白→金→橘）
    sparks.forEach(p=>{const k=p.life/p.max;ctx.strokeStyle=k>0.7?'rgba(255,255,255,1)':k>0.4?`rgba(255,216,74,${k+0.2})`:`rgba(255,120,40,${k*1.5})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*0.03,p.y-p.vy*0.03);ctx.stroke()});
    ctx.restore();
    parts.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life/p.max*1.5);if(p.add)ctx.globalCompositeOperation='lighter';ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x-p.size/2),Math.round(p.y-p.size/2),p.size,p.size);ctx.globalCompositeOperation='source-over'});ctx.globalAlpha=1;
    rings.forEach(r=>{ctx.strokeStyle=r.c+Math.min(1,r.life*2.5).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*0.6,0,0,TAU);ctx.stroke()});
    ctx.textAlign='center';
    texts.forEach(t=>{const pop=t.age<0.09?1+(0.09-t.age)*(t.big?9:6):1;ctx.globalAlpha=Math.min(1,t.life*4);ctx.save();ctx.translate(Math.round(t.x),Math.round(t.y));ctx.scale(pop,pop);
      ptext(ctx,t.t,0,0,{size:t.big?22:11,align:'center',grad:t.big?['#ffffff',t.c]:null,c:t.c});ctx.restore()});ctx.globalAlpha=1;
    ctx.restore();

    for(const b of bats){const x=Math.round(b.cx+Math.cos(b.t*1.3)*b.r),y=Math.round(b.cy+Math.sin(b.t*2.1)*8),w=Math.sin(b.t*18)>0?1:0;ctx.fillStyle='#1a1422';ctx.fillRect(x-1,y,3,2);ctx.fillRect(x-4,y-w,3,1);ctx.fillRect(x+2,y-w,3,1);ctx.fillStyle='#ff3b4b';ctx.fillRect(x,y,1,1)}
    // 光影：環境色 × 光源（玩家提燈、火把、噴泉、法術、傳送門），再加泛光
    const R=run.room,lit=R&&R.cleared,z=cam.z,scr=(x,y)=>[((x-icx)-W/2)*z+W/2,((y-icy)-H/2)*z+H/2];
    const add=(x,y,r,rgb,a,bl)=>{const[px,py]=scr(x,y);LT.add(px,py,r*z,rgb,a,bl)};
    // 遮擋物：柱子＋不是正面牆的實心格（同一列相鄰的合併成一個矩形），正面牆保持被照亮
    const occAt=(x,y,r)=>occWorld(x,y,r).map(([a,b,c,d])=>{const[p,q]=scr(a,b),[u,v]=scr(c,d);return[p,q,u,v]});
    const addO=(x,y,r,rgb,a,bl)=>{const[px,py]=scr(x,y);if(GFX.low)LT.add(px,py,r*z,rgb,a,bl);else LT.addOcc(px,py,r*z,rgb,a,bl,occAt(x,y,r))};
    if(run.phase!=='dead'){
      LT.begin(AMB[lit?1:0]);
      addO(P.x,P.y-6,124,[255,234,204],0.95,0);
      pre.torches.forEach(t=>{const jx=Math.sin(run.time*13+t.x)*0.9+Math.sin(run.time*31+t.y)*0.5,jy=Math.cos(run.time*11+t.x)*0.6;addO(t.x+8+jx,t.y+8+jy,92,[255,146,62],0.72+0.1*Math.sin(run.time*9+t.x)+0.05*Math.sin(run.time*23+t.y),0.16)});
      pre.fountains.forEach(f=>add(f.x+8,f.y+18,72,f.c==='red'?[255,96,56]:[90,158,255],0.75,0.14));
      orbs.forEach(o=>add(o.x,o.y,26,hex2rgb(o.c),0.85,0.35));
      if(portal)add(portal.x,portal.y,92,[170,128,255],0.9+0.1*Math.sin(portal.t*5),0.2);
      if(boss&&boss.active&&!boss.dead)add(boss.x,boss.y-18,76,L.id==='d3'?[255,104,64]:L.id==='d2'?[130,220,120]:[200,170,255],0.45,0.08);
      bombs.forEach(b=>add(b.x,b.y,b.r+8,[255,70,48],0.35+0.2*Math.sin(run.time*12),0.15));
      glints.forEach(g=>add(g.x,g.y,56,[255,240,200],g.life/g.max,0.3));
      pre.candles.forEach(c=>add(c.x,c.y-6,30,[255,190,100],0.55+0.08*Math.sin(run.time*9+c.x),0.18));pre.braziers.forEach(b=>add(b.x,b.y-16,74,[255,140,50],0.8+0.1*Math.sin(run.time*11+b.x),0.2));
      for(let i=0;i<pre.lava.length;i+=2){const p=pre.lava[i];add(p.x,p.y,26,[255,90,30],0.45+0.15*Math.sin(run.time*2+i),0.1)}
      if(TUT)tut.runes.forEach(u=>add(u.x,u.y,30,u.on?[127,208,255]:[242,193,78],0.7,0.25));
      slashes.forEach(sl=>{if(sl.fire)add(sl.x,sl.y,48,[255,120,50],sl.life/sl.max,0.25)});
      LT.apply(ctx,fox,foy);
    }
    ctx.fillStyle='rgba(255,240,200,.25)';motes.forEach(m=>{m.p+=0.016;const x=(m.x-cx*0.3)%W,y=(m.y+Math.sin(m.p)*m.s-cy*0.3)%H;ctx.fillRect((x+W)%W,(y+H)%H,1,1)});
    if(L.id==='d2'&&!GFX.low){ctx.save();for(let i=0;i<5;i++){const fx=((i*137+run.time*(6+i*2))%(W+160))-80,fy=H*0.35+i*H*0.14+Math.sin(run.time*0.4+i)*8;const g=ctx.createRadialGradient(fx,fy,0,fx,fy,90);g.addColorStop(0,'rgba(150,200,170,.09)');g.addColorStop(1,'rgba(150,200,170,0)');ctx.fillStyle=g;ctx.fillRect(fx-90,fy-90,180,180)}ctx.restore()}
    ctx.imageSmoothingEnabled=true;ctx.drawImage(vig,0,0,W,H);ctx.imageSmoothingEnabled=false;
    if(boss&&boss.rage&&!boss.dead){ctx.fillStyle=`rgba(226,72,74,${0.05+0.04*Math.sin(run.time*6)})`;ctx.fillRect(0,0,W,H)}
    const low=P.hp/S.hp<0.3&&run.phase==='play';if(P.hurtT>0||low){const a=low?0.25+0.2*Math.sin(run.time*7):P.hurtT;const g=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,W*0.6);g.addColorStop(0,'rgba(226,40,40,0)');g.addColorStop(1,`rgba(226,40,40,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    if(run.flash>0&&!run.imp){ctx.fillStyle=`rgba(255,255,255,${run.flash*0.6})`;ctx.fillRect(0,0,W,H)}
    if(run.fin){const f=run.fin,k=f.t/f.dur,a=Math.min(1,f.t*6)*(k<0.7?1:Math.max(0,1-(k-0.7)/0.3)),[fx,fy]=[((f.x-cx)-W/2)*cam.z+W/2,((f.y-cy)-H/2)*cam.z+H/2];
      const g=ctx.createRadialGradient(fx,fy,26*cam.z,fx,fy,70*cam.z);g.addColorStop(0,'rgba(4,2,8,0)');g.addColorStop(1,`rgba(4,2,8,${0.78*a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      if(f.t<0.4){const[ex,ey]=[((f.ex-cx)-W/2)*cam.z+W/2,((f.ey-cy)-H/2)*cam.z+H/2],L2=90*(1-Math.pow(1-f.t/0.4,3)),al=1-f.t/0.4,pa=f.ang+0.5;
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ex-Math.cos(pa)*L2,ey-Math.sin(pa)*L2);ctx.lineTo(ex+Math.cos(pa)*L2,ey+Math.sin(pa)*L2);ctx.stroke();
        ctx.strokeStyle=`rgba(255,216,74,${al*0.8})`;ctx.lineWidth=1;ctx.stroke();ctx.restore()}}
    W--;H--;ctx=mctx;PXS=S_*zm;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(wcv,0,0,ww,wh,Math.round(bx*S_),Math.round(by*S_),(W+1)*S_,(H+1)*S_);
    ctx.setTransform(S_,0,0,S_,0,0);
    postImpact(cxT,cyT);
    drawHUD();
    // 黑邊（Boss 登場／處決）
    const lb=run.phase==='cine'?Math.min(1,(2.8-run.cine)*3):run.lb>0?Math.min(1,run.lb*4):0;
    if(lb>0){ctx.fillStyle='#000';ctx.fillRect(0,0,W,24*lb);ctx.fillRect(0,H-24*lb,W,24*lb)}
    if(run.phase==='cine'&&run.cine<2.1){const k=Math.min(1,(2.1-run.cine)*2);ctx.globalAlpha=k;ptext(ctx,'— BOSS —',W/2,H-64,{align:'center',sp:6,c:'#c8a040'});ptext(ctx,L.boss.name,W/2,H-40,{size:22,align:'center',sp:1+6*(1-k),grad:['#ffb0a0','#c0303a']});ctx.globalAlpha=1}
    if(run.banner){const b=run.banner,age=b.max-b.life,a=Math.min(1,age*6,b.life*3),y=Math.round(H*0.3),grow=1-Math.pow(1-Math.min(1,age*2.6),3);
      ctx.globalAlpha=a;const gr=ctx.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(8,6,12,0)');gr.addColorStop(0.5,'rgba(8,6,12,.78)');gr.addColorStop(1,'rgba(8,6,12,0)');ctx.fillStyle=gr;ctx.fillRect(0,y-26,W,b.sub?46:36);
      const lw=Math.round(grow*Math.min(W*0.36,170));ctx.fillStyle=hexA(b.c,0.85);ctx.fillRect(Math.round(W/2-lw),y-24,lw*2,1);ctx.fillRect(Math.round(W/2-lw*0.8),y+(b.sub?19:9),Math.round(lw*1.6),1);
      [[W/2-lw,y-24],[W/2+lw,y-24]].forEach(([x,yy])=>{ctx.fillStyle=b.c;ctx.fillRect(Math.round(x)-1,yy-1,3,3)});
      ptext(ctx,b.t,W/2,y+3,{size:22,align:'center',sp:2+10*Math.pow(Math.max(0,1-age*3),2),grad:[lighten(b.c,0.6),b.c]});
      if(b.sub){ctx.globalAlpha=a*Math.min(1,Math.max(0,(age-0.12)*5));ptext(ctx,b.sub,W/2,y+15+Math.round((1-Math.min(1,age*4))*4),{align:'center',c:'#f1e7d6'})}
      ctx.globalAlpha=1}
    if(run.phase==='dead'&&run.deadT>0.5){const a=Math.min(1,(run.deadT-0.5)*1.2);ctx.globalAlpha=a;const g=ctx.createLinearGradient(0,H/2-28,0,H/2+20);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.5,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,H/2-28,W,48);
      ptext(ctx,'你倒下了',W/2,H/2+7,{size:22,align:'center',sp:4+Math.min(10,run.deadT*3),grad:['#ff6a5a','#8a1010'],ol:'#1a0404'});ctx.globalAlpha=1}
    if(run.fade>0){ctx.fillStyle=`rgba(0,0,0,${run.fade})`;ctx.fillRect(0,0,W,H)}
  }
  /* ---------- 彈反提示：找出最快打到玩家、而且可以彈反的攻擊，在頭上畫收縮的時機圈 ---------- */
  let cueSrc=null;
  function parryThreat(){let best=null;const cand=(tti,src,x,y)=>{if(tti>=0&&(!best||tti<best.tti))best={tti,src,x,y}};
    for(const e of enemies){if(e.dead||e.state!=='wind'||e.d.kind==='caster'||e.d.kind==='charger')continue;
      if(Math.hypot(P.x-e.x,P.y-e.y)<e.d.reach+30)cand(e.st,e,e.x,e.y-8)}
    if(boss&&!boss.dead&&boss.mv&&boss.mv.ph==='wind'){const s=boss.mv.step;if(s.k==='melee'&&!s.ub&&Math.hypot(P.x-boss.x,P.y-boss.y)<s.reach+36)cand(boss.mv.wind-boss.mv.t,boss,boss.x,boss.y-14)}
    for(const o of orbs){if(o.ub||o.p||o.fake||!(o.dmg>0))continue;const dx=P.x-o.x,dy=P.y-8-o.y,d=Math.hypot(dx,dy),sp=Math.hypot(o.vx,o.vy);
      if(d<150&&sp>1&&(dx*o.vx+dy*o.vy)/(d*sp)>0.94)cand(Math.max(0,d-o.r-4)/sp,o,o.x,o.y)}
    return best}
  function drawParryCue(){
    if(SET.parryCue===false||run.phase!=='play'){cueSrc=null;return}
    const th=parryThreat(),win=parryWin();
    if(!th||th.tti>win){if(!th)cueSrc=null;return}
    const o=th.src;
    if(o!==cueSrc){cueSrc=o;o._glintT=run.time;AUDIO.play('metal',0.28,2.1)}   // 刀光亮起時一聲「鏘」
    // 刀光位置：攻擊者朝玩家那一側的武器上；法術彈就在彈體上
    const a=Math.atan2(P.y-8-th.y,P.x-th.x),off=o.isBoss?16:o.vx!=null&&o.d==null?0:9;
    const gx=Math.round(th.x+Math.cos(a)*off),gy=Math.round(th.y+Math.sin(a)*off-2);
    const age=run.time-(o._glintT||run.time),u=Math.min(1,age/Math.max(0.08,win));
    const pop=age<0.07?age/0.07:1-0.55*Math.min(1,(age-0.07)/Math.max(0.05,win-0.07));   // 先爆開再慢慢收
    const L=Math.round((o.isBoss?22:15)*pop),l2=Math.round(L*0.45);
    ctx.save();ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(gx,gy,0,gx,gy,L);g.addColorStop(0,`rgba(255,250,225,${0.75*pop})`);g.addColorStop(0.35,`rgba(255,214,120,${0.3*pop})`);g.addColorStop(1,'rgba(255,190,80,0)');
    ctx.fillStyle=g;ctx.fillRect(gx-L,gy-L,L*2,L*2);
    // 十字長芒＋斜向短芒（像素線條）
    ctx.fillStyle=`rgba(255,255,255,${0.95*pop})`;ctx.fillRect(gx-L,gy,L*2+1,1);ctx.fillRect(gx,gy-Math.round(L*0.7),1,Math.round(L*1.4)+1);
    ctx.fillStyle=`rgba(255,216,110,${0.85*pop})`;for(let k=1;k<=l2;k++){ctx.fillRect(gx+k,gy+k,1,1);ctx.fillRect(gx-k,gy-k,1,1);ctx.fillRect(gx+k,gy-k,1,1);ctx.fillRect(gx-k,gy+k,1,1)}
    ctx.fillStyle='#ffffff';ctx.fillRect(gx-1,gy-1,3,3);
    // 亮起瞬間的細環
    if(age<0.12){const rr=4+age*120;ctx.strokeStyle=`rgba(255,240,200,${1-age/0.12})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(gx,gy,rr,0,TAU);ctx.stroke()}
    ctx.restore()}
  function hexA(h,a){if(h[0]!=='#')return h;const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${(n>>8)&255},${n&255},${Math.max(0,Math.min(1,a)).toFixed(2)})`}
  function bar(x,y,w,h,k,c,lag=null){ctx.fillStyle='#0a080d';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle='#2a2233';ctx.fillRect(x,y,w,h);
    if(lag!=null){ctx.fillStyle='#e8c24a';ctx.fillRect(x,y,Math.round(w*Math.max(0,Math.min(1,lag))),h)}
    ctx.fillStyle=c;ctx.fillRect(x,y,Math.round(w*Math.max(0,Math.min(1,k))),h);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x,y,Math.round(w*Math.max(0,Math.min(1,k))),1)}
  // 完美彈反衝擊畫面：兩格黑白（反相→正片）＋色差＋放射速度線
  const fxA=document.createElement('canvas'),fxB=document.createElement('canvas'),fxC=document.createElement('canvas');
  function occWorld(x,y,r){const out=[],t0x=Math.floor((x-r)/T),t1x=Math.floor((x+r)/T),t0y=Math.floor((y-r)/T),t1y=Math.floor((y+r)/T);
    for(let ty=t0y;ty<=t1y;ty++){let r0=null;for(let tx=t0x;tx<=t1x+1;tx++){const v=tx>t1x?1:G.get(tx,ty),bl=G.get(tx,ty+1),occ=tx<=t1x&&(v===0||v===2)&&bl!==1&&bl!==3;
        if(v===3&&tx<=t1x)out.push([tx*T+3,ty*T+3,tx*T+13,ty*T+14]);
        if(occ&&r0==null)r0=tx;if(!occ&&r0!=null){out.push([r0*T,ty*T,tx*T,ty*T+T]);r0=null}}}return out}
  function postImpact(cx,cy){const im=run.imp;if(!im)return;const k=im.t,z=cam.z,fl=SET.flash,w=cv.width,h=cv.height;
    const sx=((im.x-cx)-W/2)*z+W/2,sy=((im.y-cy)-H/2)*z+H/2;
    if(fxA.width!==w||fxA.height!==h)[fxA,fxB,fxC].forEach(c=>{c.width=w;c.height=h});
    const A=fxA.getContext('2d');A.setTransform(1,0,0,1,0,0);A.globalCompositeOperation='copy';A.drawImage(cv,0,0);A.globalCompositeOperation='source-over';
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
    if(GFX.low){}else if(k<0.1&&fl){ctx.filter=k<0.05?'grayscale(1) contrast(9) brightness(1.5) invert(1)':'grayscale(1) contrast(9) brightness(1.15)';ctx.globalCompositeOperation='copy';ctx.drawImage(fxA,0,0);ctx.filter='none'}
    else{const p=fl?Math.max(0,1-(k-0.1)/0.26):Math.max(0,1-k/0.3),d=Math.round(p*4*view.S);
      if(d>0){[[fxB,'#ff0000'],[fxC,'#00ffff']].forEach(([c,col])=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.drawImage(fxA,0,0);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'});
        ctx.globalCompositeOperation='copy';ctx.drawImage(fxB,-d,0);ctx.globalCompositeOperation='lighter';ctx.drawImage(fxC,d,0)}}
    ctx.restore();
    const la=k<0.1?1:Math.max(0,1-(k-0.1)/0.26);if(la<=0)return;const ink=k<0.05&&fl;
    ctx.save();ctx.fillStyle=ink?'#000':`rgba(255,255,255,${(0.8*la).toFixed(2)})`;const R=Math.hypot(W,H);let sd=im.seed;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let i=0;i<48;i++){const an=rr()*TAU,r0=22+rr()*34+(1-la)*40,wd=0.004+rr()*0.016;ctx.beginPath();ctx.moveTo(sx+Math.cos(an)*r0,sy+Math.sin(an)*r0);ctx.lineTo(sx+Math.cos(an-wd)*R,sy+Math.sin(an-wd)*R);ctx.lineTo(sx+Math.cos(an+wd)*R,sy+Math.sin(an+wd)*R);ctx.closePath();ctx.fill()}
    ctx.restore()}
  function drawHUD(){
    ctx.font='11px Cubic11';
    const low=P.hp/S.hp<0.3;const A=Math.max(run.hudA,low?1:0,P.st<S.stamina-1?0.85:0);
    if(A>0.01){ctx.globalAlpha=A;const x0=TOUCH?12:W-118,y0=TOUCH?12:H-44;
      WORLD_UI.frame(ctx,x0-6,y0-6,116,41,'#ad7454');
      spr(ctx,'heart_full',x0-2,y0-3);bar(x0+12,y0-1,86,5,P.hp/S.hp,low?(Math.floor(run.time*4)%2?'#ff3b4b':'#a02020'):'#e2484a');
      bar(x0+12,y0+8,Math.min(86,56+S.stamina*0.2),3,P.st/S.stamina,'#6cc552',P.stLag/S.stamina);
      spr(ctx,'flask_big_red',x0-4,y0+12);ctx.textAlign='left';ctx.fillStyle='#f1e7d6';ctx.fillText('×'+P.flasks,x0+11,y0+25);
      spr(ctx,fr('coin',run.time,8),x0+32,y0+18);ctx.fillStyle='#ffd84a';ctx.fillText(run.coins+'',x0+43,y0+25);
      const w=W_();sprRot(ctx,w.spr,x0+82,y0+21,Math.PI/4,sz(w.spr)[0]/2,sz(w.spr)[1]/2);
      if(P.artT>0){ctx.strokeStyle='#7fd0ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x0+100,y0+21,5,-Math.PI/2,-Math.PI/2+TAU*(1-P.artT/S.artCd));ctx.stroke()}else if(!TOUCH){ctx.fillStyle='#7fd0ff';ctx.fillText('Q',x0+97,y0+25)}
      ctx.globalAlpha=1}
    // Boss 血條（下方中央）
    if(boss&&boss.active&&!boss.dead){const bw=Math.min(196,W-140),bx=Math.round(W/2-bw/2-(TOUCH?0:34)),by=TOUCH?24:H-16;ctx.textAlign='left';ctx.fillStyle='#f1e7d6';ctx.fillText(boss.name+(boss.rage?'　·　第二階段':''),bx,by-5);
      bar(bx,by,bw,4,boss.hp/boss.max,boss.rage?'#ff3b4b':'#c0303a');ctx.fillStyle='#0a080d';ctx.fillRect(bx,by+6,bw,2);ctx.fillStyle=boss.bal>=100?'#ffd84a':'#e8c24a';ctx.fillRect(bx,by+6,Math.round(bw*(boss.bal||0)/100),2)}
    // 小地圖
    if(!TUT&&(run.mapT>0||run.mapOn)){const mw=12,mh=8,ox=TOUCH?Math.round(W/2-2*(mw+4)):W-6-4*(mw+4),oy=TOUCH?8:Math.ceil(60*W/(cv.clientWidth||W))+5,al=run.mapOn?1:Math.min(1,run.mapT*2);ctx.globalAlpha=al;
      WORLD_UI.frame(ctx,ox-4,oy-4,4*(mw+4)+4,3*(mh+4)+4,'#95846c');
      rooms.forEach(r=>{const known=r.seen||r.links.some(i=>rooms[i].seen);if(!known)return;
        r.links.forEach(i=>{const o=rooms[i];if(o.i<r.i)return;ctx.fillStyle='#5a4e6e';const ax=ox+r.gx*(mw+4)+mw/2,ay=oy+r.gy*(mh+4)+mh/2,bx=ox+o.gx*(mw+4)+mw/2,by=oy+o.gy*(mh+4)+mh/2;ctx.fillRect(Math.min(ax,bx)-1,Math.min(ay,by)-1,Math.abs(bx-ax)+2,Math.abs(by-ay)+2)})});
      rooms.forEach(r=>{const known=r.seen||r.links.some(i=>rooms[i].seen);if(!known)return;const x=ox+r.gx*(mw+4),y=oy+r.gy*(mh+4);
        ctx.fillStyle=r===run.room?'#f1e7d6':r.seen?'#4a3f58':'#2a2233';ctx.fillRect(x,y,mw,mh);const ic={boss:'#e2484a',chest:'#ffd84a',start:'#6cc552'}[r.type];if(ic){ctx.fillStyle=ic;ctx.fillRect(x+mw/2-2,y+mh/2-2,4,4)}});ctx.globalAlpha=1}
    // 訓練場課題面板
    if(TUT&&tut.i>=0){const st=TSTAGES[tut.i],lines=st.g.length?st.g.map((g,j)=>[`${tut.prog[j]>=g[1]?'✔':'・'} ${g[2]}`,`${Math.min(tut.prog[j],g[1])}／${g[1]}`,tut.prog[j]>=g[1]]):[['・ 擊敗所有哥布林','',false]];
      const sd=TOUCH&&st.dt?st.dt:st.d;ctx.font='11px Cubic11';const pw=Math.min(W-12,Math.max(150,Math.ceil(ctx.measureText(sd).width)+16)),ph=34+lines.length*13,x0=6,y0=TOUCH?50:6;
      WORLD_UI.frame(ctx,x0,y0,pw,ph,run.tutPing>0?'#ffd84a':'#956856');
      ctx.textAlign='left';ctx.fillStyle='#f2c14e';ctx.fillText(`課題 ${tut.i+1}／${TSTAGES.length}・${st.t}`,x0+8,y0+13);ctx.fillStyle='#d8cfe0';ctx.fillText(sd,x0+8,y0+27);
      lines.forEach(([a,b,ok],i)=>{ctx.fillStyle=ok?'#6cc552':'#f1e7d6';ctx.textAlign='left';ctx.fillText(a,x0+8,y0+42+i*13);ctx.textAlign='right';ctx.fillText(b,x0+pw-8,y0+42+i*13)});ctx.textAlign='left'}
    // 教學提示
    if(run.hint>0&&!(TOUCH&&run.banner)){const a=Math.min(1,run.hint);ctx.globalAlpha=a;ctx.font='11px Cubic11';ctx.fillStyle='rgba(10,8,13,.7)';ctx.fillRect(6,TOUCH?48:H-74,TOUCH?Math.min(W-12,200):170,68);ctx.textAlign='left';ctx.fillStyle='#a79bb5';
      (TOUCH?['左半邊拖曳＝移動','⚔ 攻擊（自動瞄準）','按住 ⚡ 蓄力重擊','按住 🛡 格擋・出手瞬間＝彈反','💨 翻滾（無敵）・✦ 戰技・🧪 喝藥']:['左鍵 攻擊（朝游標方向）','Shift＋左鍵／F 蓄力重擊','右鍵 格擋・出手瞬間按＝彈反','空白鍵 翻滾（無敵）','Q 戰技・E 元素瓶・Esc 暫停']).forEach((l,i)=>ctx.fillText(l,10,(TOUCH?62:H-60)+i*12));ctx.globalAlpha=1}
    // 準星
    if(mouse.on&&run.phase==='play'){const x=Math.round(mouse.x),y=Math.round(mouse.y);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+.5,y+.5,4,0,TAU);ctx.stroke();ctx.fillStyle='#ffd84a';ctx.fillRect(x,y,1,1)}
    if(state.settings.fps){ctx.font='11px Cubic11';ctx.textAlign='left';const fx=TUT?W-64:6,fy=TUT?14:14;ctx.fillStyle='rgba(10,8,13,.6)';ctx.fillRect(fx-2,fy-10,58,13);ctx.fillStyle=FPS.v>=50?'#6cc552':FPS.v>=30?'#ffd84a':'#e2484a';ctx.fillText(FPS.v+' FPS',fx,fy)}
    // 虛擬搖桿
    if(TOUCH){const rc=cv.getBoundingClientRect(),k=W/rc.width,R=Math.min(70,innerHeight*0.12)*k;
      if(touch.on){const ox=(touch.ox-rc.left)*k,oy=(touch.oy-rc.top)*k;let mx=(touch.mx-touch.ox)*k,my=(touch.my-touch.oy)*k;const l=Math.hypot(mx,my);if(l>R){mx=mx/l*R;my=my/l*R}
        ctx.fillStyle='rgba(10,8,13,.35)';ctx.beginPath();ctx.arc(ox,oy,R,0,TAU);ctx.fill();ctx.strokeStyle='rgba(241,231,214,.45)';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='rgba(242,193,78,.75)';ctx.beginPath();ctx.arc(ox+mx,oy+my,R*0.42,0,TAU);ctx.fill()}
      else if(run.phase==='play'){const ox=R+22*k+10,oy=H-R-22*k-10;ctx.strokeStyle='rgba(241,231,214,.18)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(ox,oy,R,0,TAU);ctx.stroke();ctx.fillStyle='rgba(241,231,214,.14)';ctx.beginPath();ctx.arc(ox,oy,R*0.42,0,TAU);ctx.fill();
        if(run.time<20){ctx.globalAlpha=0.6;ptext(ctx,'拖曳移動',ox,oy+4,{align:'center',ol:null});ctx.globalAlpha=1}}}
  }

  /* ---------- 迴圈 / 結束 ---------- */
  let last=performance.now();
  function loop(now){const rdt=Math.min(0.033,(now-last)/1000);last=now;
    FPS.tick(now);if(run.imp){run.imp.t+=rdt;if(run.imp.t>0.36)run.imp=null}if(paused){pollPad()}else if(freeze>0){freeze-=rdt}else update(rdt*timeScale,rdt);
    draw();syncPad();if(!done)raf=requestAnimationFrame(loop)}
  raf=requestAnimationFrame(loop);
  window.__game={P,rooms,run,S,tut,cam,occWorld,G,get W(){return W},get H(){return H},get enemies(){return enemies},get boss(){return boss},get orbs(){return orbs},playerHit,startMove:n=>boss&&startMove(n)};
  if(TUT){run.mapT=0;startStage(start)}else banner(L.name,'找到 Boss 房並擊敗牠','#f2c14e',2.2);

  function finish(win,quit){
    if(done)return;done=true;cancelAnimationFrame(raf);AUDIO.slowmo(false);
    pauseEl.remove();removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('mouseup',mu);bg.remove();document.body.classList.remove('infight');
    const c=state.char,t=+run.time.toFixed(1),gold=Math.round(run.coins*S.goldMul);
    if(run.pmKills){state.stats.pmElite=(state.stats.pmElite||0)+run.pmKills;log('pm',`在地牢擊退 ${run.pmKills} 隻拖延分身`)}
    c.gold+=gold;state.stats.kills+=run.kills;state.stats.parries=(state.stats.parries||0)+run.parries;state.stats.ripostes=(state.stats.ripostes||0)+run.ripostes;
    AUDIO.music('hub',1.5);AUDIO.ambient('dungeon',0,1);
    const tech=`彈反 ${run.parries} 次・處決 ${run.ripostes} 次`;
    if(win&&TUT){const first=!state.dungeon.cleared.tut;state.dungeon.cleared.tut=true;let up=false;
      if(first){up=gainExp(L.reward.exp);c.gold+=L.reward.gold;state.tickets+=L.reward.tickets}
      log('dungeon',`完成「${L.name}」，${tech}`);commit();
      modal(`<h2>🎖 訓練完成</h2><p>你學會了移動、連擊、重擊、翻滾、格擋、彈反與處決。<br>${first?`獎勵：+${L.reward.exp} EXP・+${L.reward.gold} G・🎫 挑戰券 +${L.reward.tickets}<br>🔓 解鎖：${LEVELS[0].name}`:'隨時都可以回來複習。'}</p>`,[{t:'回營地',fn:()=>{if(up)celebrate()}}]);
      return}
    if(win){
      const first=!state.dungeon.cleared[L.id],rw=first?L.reward:{exp:L.reward.exp>>1,gold:L.reward.gold>>1};
      state.dungeon.cleared[L.id]=true;if(!state.dungeon.best[L.id]||t<state.dungeon.best[L.id])state.dungeon.best[L.id]=t;
      const up=gainExp(rw.exp);c.gold+=rw.gold;
      log('dungeon',`通關「${L.name}」！用時 ${t}s，${tech}，+${rw.exp} EXP +${rw.gold+gold} G`);commit();
      const next=LEVELS[LEVELS.indexOf(L)+1];
      modal(`<h2>🏆 強敵討伐</h2><p>你打倒了 <b>${L.boss.name}</b>！<br>用時 ${t} 秒・擊倒 ${run.kills} 隻・${tech}<br>撿到金幣 ${gold} G＋通關獎勵 ${rw.gold} G・+${rw.exp} EXP${first&&next?`<br>🔓 解鎖新地牢：${next.name}`:''}${first&&!next?'<br>👑 你征服了所有地牢！':''}</p>`,[{t:'凱旋而歸',fn:()=>{if(up)celebrate()}}]);
    }else{
      log('dungeon',`${quit?'撤退':'戰敗'}於「${L.name}」，擊倒 ${run.kills}，${tech}，帶回 ${gold} G`);commit();
      modal(`<h2>${quit?'🏃 撤退':'💀 你倒下了'}</h2><p>擊倒 <b>${run.kills}</b> 隻・${tech}・帶回金幣 <b>${gold}</b> G<br><br>💡 敵人身上的<b>白光</b>可以彈反、<b style="color:#ff7a6a">紅光</b>要翻滾。<br>運動任務 → 攻擊、生活 → 耐力、學業 → 戰技、社交 → 爆擊與處決。<br>覺得太難？到篝火打開「輔助模式」。</p>`,[{t:'回營地休息'}]);
    }
  }
}
