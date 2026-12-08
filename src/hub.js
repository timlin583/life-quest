'use strict';
/* ================= 營地（戶外 Hub） =================
 * 北邊是石牆懸崖，瀑布落入水潭，河流蜿蜒向南，木橋連到東岸的商人。
 * 光線跟著現實時間：白天明亮、黃昏偏橘、夜晚只剩營火與火把，河邊有螢火蟲。
 */
const HUB=(()=>{
  const W=480,H=270,T=16,MW=40,MH=26,TAU=Math.PI*2;
  const cv=$('hub'),ctx=cv.getContext('2d');const view=crisp(cv,W,H);
  const tx_=x=>x*T+8,ty_=y=>y*T+12;
  const ST=[
    {id:'settings',name:'篝火',x:tx_(16),y:ty_(13),npc:null,lines:['溫暖的火光…在這裡休息、調整設定。']},
    {id:'quests',name:'任務告示板',x:tx_(12)+4,y:ty_(8),npc:'knight_f',face:1,lines:['今天的任務完成了嗎？','完成任務就能拿到挑戰券。','每日任務別忘了！']},
    {id:'focus',name:'修練祭壇',x:tx_(22),y:ty_(6),npc:'wizard_m',face:-1,lines:['靜下心來，專注是最強的魔法。','修練 25 分鐘，換一張挑戰券。']},
    {id:'dungeon',name:'地牢入口',x:tx_(7),y:ty_(4)+2,npc:null,lines:['洞窟深處傳來低沉的咆哮…']},
    {id:'shop',name:'旅行商人',x:tx_(35),y:ty_(12),npc:'elf_f',face:-1,lines:['好刀配好俠客，要看看嗎？','過橋辛苦了～']},
    {id:'camp',name:'營地工頭',x:tx_(8),y:ty_(13),npc:'lizard_m',face:1,lines:['營地要擴建了嗎？','給我金幣，我幫你蓋設施。']},
    {id:'stats',name:'冒險日誌',x:tx_(11),y:ty_(19),npc:'wizard_f',face:1,lines:['你的每一步我都記下來了。']},
    {id:'ach',name:'英靈碑',x:tx_(22),y:ty_(19),npc:null,lines:['刻著歷代英雄的名字。']},
  ];
  const FAC={library:{x:tx_(14),y:ty_(20)},gym:{x:tx_(4),y:ty_(10)},forge:{x:tx_(19),y:ty_(10)},market:{x:tx_(33),y:ty_(16)},shrine:{x:tx_(25),y:ty_(12)}};
  const P={x:tx_(16),y:ty_(15),face:1,t:0,moving:false,hw:4,hh:3,stepT:0,tx:null,ty:null,auto:null};
  window.__hub={P};
  const cam={x:0,y:0};let near=null,lastNear=null,lineIdx=0,lineT=0,hintA=1,started=false;
  let embers=[],spray=[],flies=[],birdT=3,glints=[];
  const keys={},touch={on:false,id:null,ox:0,oy:0,mx:0,my:0};

  /* ---------- 地形 ---------- */
  const G=[];for(let y=0;y<MH;y++){G.push(new Array(MW).fill('g'))}
  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<MW&&y<MH)G[y][x]=v};
  const at=(x,y)=>(x<0||y<0||x>=MW||y>=MH)?'X':G[y][x];
  const WF={x0:28,x1:30,y0:0,y1:3}; // 瀑布
  const props=[]; // {x,y,r,draw}
  let seed=11;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  function buildTerrain(){
    for(let y=0;y<=3;y++)for(let x=0;x<MW;x++)set(x,y,y<=1?'top':'cliff');
    for(let y=0;y<=3;y++)for(let x=WF.x0;x<=WF.x1;x++)set(x,y,'fall');
    for(let y=4;y<=7;y++)for(let x=26;x<=32;x++){if((y===7&&(x===26||x===32))||(y===4&&(x===26||x===32)))continue;set(x,y,'w')}
    const river=[[8,13,29,30],[14,18,30,31],[19,25,31,32]];river.forEach(([a,b,x0,x1])=>{for(let y=a;y<=b;y++)for(let x=x0;x<=x1;x++)set(x,y,'w')});
    for(let x=29;x<=32;x++)set(x,13,'w');for(let x=30;x<=32;x++)set(x,18,'w');
    for(let x=29;x<=32;x++)if(at(x,16)==='w')set(x,16,'bridge');
    // 廣場
    for(let y=10;y<=16;y++)for(let x=12;x<=20;x++)if(Math.hypot((x-16)*1,(y-13)*1.25)<4.2)set(x,y,'plaza');
    // 小徑
    const path=(pts)=>{for(let i=0;i<pts.length-1;i++){let[x,y]=pts[i];const[x2,y2]=pts[i+1];while(x!==x2||y!==y2){if(at(x,y)==='g')set(x,y,'p');if(x!==x2)x+=Math.sign(x2-x);else y+=Math.sign(y2-y)}if(at(x2,y2)==='g')set(x2,y2,'p')}};
    path([[13,11],[12,9]]);path([[14,10],[14,6],[7,6],[7,4]]);path([[19,11],[22,8],[22,7]]);path([[20,14],[28,14],[28,16],[33,16],[34,13]]);
    path([[12,14],[9,14]]);path([[14,16],[12,19],[11,19]]);path([[18,16],[22,19]]);
    // 水邊高草、花
    for(let y=4;y<MH;y++)for(let x=0;x<MW;x++){if(at(x,y)!=='g')continue;const nearW=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(x+a,y+b)==='w');const r=rr();
      if(nearW&&r<0.35)set(x,y,'tall');else if(r<0.05)set(x,y,'flowers');else if(r<0.1)set(x,y,'g2');else if(r<0.13)set(x,y,'lit')}
  }
  const blocked=(x,y)=>['top','cliff','fall','w','X'].includes(at(x,y));
  function placeProps(){
    const free=(x,y,r=1)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const v=at(x+dx,y+dy);if(v!=='g'&&v!=='g2'&&v!=='lit'&&v!=='flowers'&&v!=='tall')return false}
      if(ST.some(s=>Math.hypot(s.x-tx_(x),s.y-ty_(y))<40))return false;if(Object.values(FAC).some(f=>Math.hypot(f.x-tx_(x),f.y-ty_(y))<30))return false;return!props.some(p=>Math.hypot(p.x-tx_(x),p.y-ty_(y))<18)};
    const tree=(x,y,n)=>props.push({x:tx_(x),y:ty_(y)+2,r:6,n,big:true});
    // 邊緣森林
    for(let y=4;y<MH;y++){[0,1,MW-1,MW-2].forEach(x=>{if(rr()<0.75&&free(x,y,0))tree(x,y,rr()<0.5?'pine':'tree')})}
    for(let x=0;x<MW;x++){[MH-1,MH-2].forEach(y=>{if(rr()<0.7&&free(x,y,0))tree(x,y,rr()<0.4?'pine':rr()<0.5?'tree':'tree_autumn')})}
    for(let k=0;k<60;k++){const x=2+Math.floor(rr()*(MW-4)),y=5+Math.floor(rr()*(MH-7));if(free(x,y,1))tree(x,y,pick(['tree','pine','bush','tree','tree_autumn']))}
    for(let k=0;k<18;k++){const x=2+Math.floor(rr()*(MW-4)),y=5+Math.floor(rr()*(MH-7));if(free(x,y,0))props.push({x:tx_(x),y:ty_(y),r:5,n:pick(['rock','boulder','stump','mushroom','rock'])})}
    // 商人的柵欄與貨物
    [[33,10],[34,10],[36,10],[37,10]].forEach(([x,y])=>props.push({x:tx_(x),y:ty_(y),r:6,n:'fence_h'}));
    props.push({x:tx_(36),y:ty_(12)+2,r:7,n:'crate'},{x:tx_(37),y:ty_(12)+2,r:7,n:'barrel'},{x:tx_(36)+6,y:ty_(13)+4,r:6,n:'barrel'});
    // 工頭工具
    props.push({x:tx_(7),y:ty_(12),r:7,n:'crate'},{x:tx_(6),y:ty_(13),r:7,n:'barrel'});
    // 日誌桌
    props.push({x:tx_(12),y:ty_(19),r:7,n:'crate',book:true});
    // 路牌
    props.push({x:tx_(14),y:ty_(7),r:4,n:'sign'},{x:tx_(27),y:ty_(15),r:4,n:'sign'});
  }
  /* ---------- 預先繪製地面 ---------- */
  const ground=document.createElement('canvas');ground.width=MW*T;ground.height=MH*T;
  const waterTiles=[];
  function buildGround(){
    const x=ground.getContext('2d');x.imageSmoothingEnabled=false;
    for(let y=0;y<MH;y++)for(let xx=0;xx<MW;xx++){const v=at(xx,y),px=xx*T,py=y*T;
      const base=v==='g2'?'grass_b':v==='lit'?'grass_lit':v==='flowers'?'grass_flowers':v==='tall'?'grass_tall':'grass';
      if(v==='top'){ter(x,'grass_c',px,py);if((xx*7+y*3)%5===0)ter(x,'bush',px,py)}
      else if(v==='cliff'){ter(x,y===2?'wall_top':'wall_brick',px,py);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px,py,T,T)}
      else if(v==='plaza'){ter(x,(xx+y)%3?'flagstone':'flagstone_b',px,py)}
      else if(v==='p'){ter(x,'grass',px,py);const m=['n','e','s','w'].filter((d,i)=>{const[a,b]=[[0,-1],[1,0],[0,1],[-1,0]][i];const n=at(xx+a,y+b);return n==='p'||n==='plaza'||n==='bridge'||n==='dungeon'}).join('');ter(x,'path_'+(m||'x'),px,py)}
      else if(v==='w'||v==='fall'||v==='bridge'){waterTiles.push({x:px,y:py,v,m:waterMask(xx,y)})}
      else ter(x,base,px,py);
    }
  }
  function waterMask(xx,y){const w=v=>v==='w'||v==='fall'||v==='bridge';return['n','e','s','w'].filter((d,i)=>{const[a,b]=[[0,-1],[1,0],[0,1],[-1,0]][i];const n=at(xx+a,y+b);return w(n)||n==='X'||n==='top'&&y<=4}).join('')}

  /* ---------- 輸入：WASD、點擊地面移動、點 NPC 互動、手把 ---------- */
  const active=()=>!document.body.classList.contains('infight')&&$('sheetBg').classList.contains('hidden')&&!document.querySelector('.modal-bg');
  addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(k==='escape'&&!$('sheetBg').classList.contains('hidden')&&!document.querySelector('.modal-bg')){closeSheet();return}
    if(!active())return;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
    keys[k]=true;if((k==='e'||k==='f'||k==='enter'||k===' ')&&!e.repeat)interact();
  });
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
  addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
  const toWorld=(cx,cy)=>{const r=cv.getBoundingClientRect();return{x:(cx-r.left)/r.width*W+cam.x,y:(cy-r.top)/r.height*H+cam.y}};
  const stationAt=w=>ST.find(s=>Math.hypot(w.x-s.x,w.y-(s.y-10))<20);
  cv.addEventListener('mousedown',e=>{if(!active())return;const w=toWorld(e.clientX,e.clientY),s=stationAt(w);
    if(s){if(Math.hypot(P.x-s.x,P.y-s.y)<34){near=s;interact()}else{P.auto=s;P.tx=s.x;P.ty=s.y+14}}else{P.auto=null;P.tx=w.x;P.ty=w.y}});
  cv.addEventListener('mousemove',e=>{const w=toWorld(e.clientX,e.clientY);cv.style.cursor=stationAt(w)?'pointer':'default'});
  cv.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];touch.on=true;touch.id=t.identifier;touch.ox=touch.mx=t.clientX;touch.oy=touch.my=t.clientY},{passive:false});
  cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===touch.id){touch.mx=t.clientX;touch.my=t.clientY}},{passive:false});
  cv.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(t.identifier===touch.id){touch.on=false;if(Math.hypot(touch.mx-touch.ox,touch.my-touch.oy)<8){const w=toWorld(t.clientX,t.clientY),s=stationAt(w);if(s){P.auto=s;P.tx=s.x;P.ty=s.y+14}else{P.tx=w.x;P.ty=w.y}}}});
  document.querySelector('.hubpad [data-h=act]').addEventListener('touchstart',e=>{e.preventDefault();if(active())interact()},{passive:false});
  let padA=false;
  function interact(){if(!near)return;P.tx=null;P.auto=null;if(near.id==='quests')state.flags.board=true;AUDIO.play('page',0.6);openSheet(near.id)}

  /* ---------- 碰撞 ---------- */
  function solid(px,py){const x=Math.floor(px/T),y=Math.floor(py/T);if(blocked(x,y))return true;
    for(const p of props)if(Math.hypot(px-p.x,(py-p.y)*1.4)<p.r)return true;
    for(const s of ST)if(s.npc&&Math.hypot(px-s.x,(py-s.y)*1.4)<6)return true;
    if(Math.hypot(px-tx_(16),(py-ty_(13))*1.4)<8)return true;if(Math.hypot(px-tx_(22),(py-ty_(19))*1.4)<8)return true;
    for(const f of Object.values(FAC))if(state&&state.camp&&Math.hypot(px-f.x,(py-f.y+4)*1.4)<9)return true;
    return false}
  function boxHit(x,y){return solid(x-P.hw,y-P.hh)||solid(x+P.hw,y-P.hh)||solid(x-P.hw,y+P.hh)||solid(x+P.hw,y+P.hh)}
  function move(mx,my){if(!boxHit(P.x+mx,P.y))P.x+=mx;if(!boxHit(P.x,P.y+my))P.y+=my}

  /* ---------- 時間（現實時鐘） ---------- */
  function daylight(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;
    if(h>=7&&h<17)return{night:0,tint:null,name:'白天'};
    if(h>=17&&h<19){const k=(h-17)/2;return{night:k*0.7,tint:`rgba(255,120,40,${0.12*(1-k)})`,name:'黃昏'}}
    if(h>=5&&h<7){const k=1-(h-5)/2;return{night:k*0.7,tint:`rgba(255,170,120,${0.1*(1-k)})`,name:'清晨'}}
    return{night:0.72,tint:null,name:'夜晚'}}

  /* ---------- 更新 ---------- */
  function update(dt){
    P.t+=dt;lineT+=dt;const DL=daylight();
    let mx=0,my=0;
    const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g):null;
    if(active()){
      mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
      if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(Math.hypot(ax,ay)>0.25){mx=ax;my=ay}const a=gp.buttons[0]&&gp.buttons[0].pressed;if(a&&!padA)interact();padA=a}
      if(touch.on){const dx=touch.mx-touch.ox,dy=touch.my-touch.oy,l=Math.hypot(dx,dy);if(l>10){mx=dx/l;my=dy/l;P.tx=null}}
      if(mx||my){P.tx=null;P.auto=null}
      else if(P.tx!=null){const dx=P.tx-P.x,dy=P.ty-P.y,l=Math.hypot(dx,dy);if(l<3){P.tx=null;if(P.auto){near=P.auto;interact()}}else{mx=dx/l;my=dy/l}}
    }
    const l=Math.hypot(mx,my);P.moving=l>0.1;
    if(P.moving){if(l>1){mx/=l;my/=l}if(mx)P.face=mx<0?-1:1;const bx=P.x,by=P.y;move(mx*84*dt,my*84*dt);if(P.tx!=null&&Math.hypot(P.x-bx,P.y-by)<0.2)P.tx=null;
      hintA=Math.max(0,hintA-dt*0.12);P.stepT-=dt;if(P.stepT<=0){P.stepT=0.32;const g=at(Math.floor(P.x/T),Math.floor(P.y/T));AUDIO.play(g==='plaza'||g==='bridge'?'step':'grass',g==='bridge'?0.35:0.25)}}
    near=null;let bd=26;for(const s of ST){const d=Math.hypot(P.x-s.x,P.y-s.y-6);if(d<bd){bd=d;near=s}}
    if(near!==lastNear){lastNear=near;lineT=0;if(near)lineIdx=Math.floor(Math.random()*near.lines.length)}
    // 粒子
    if(Math.random()<0.6)embers.push({x:tx_(16)+rnd(-4,4),y:ty_(13)-6,vy:-rnd(14,30),vx:rnd(-6,6),life:rnd(0.6,1.3)});
    for(let i=0;i<3;i++)spray.push({x:rnd(WF.x0*T,(WF.x1+1)*T),y:(WF.y1+1)*T+rnd(-2,4),vx:rnd(-20,20),vy:-rnd(10,40),life:rnd(0.4,0.9),m:0.9});
    if(DL.night>0.3&&flies.length<26&&Math.random()<0.2)flies.push({x:rnd(24*T,34*T),y:rnd(6*T,24*T),ph:Math.random()*6,life:rnd(4,9)});
    if(Math.random()<0.08){const w=waterTiles[Math.floor(Math.random()*waterTiles.length)];if(w&&w.v==='w')glints.push({x:w.x+rnd(2,14),y:w.y+rnd(2,14),life:0.8})}
    embers.forEach(e=>{e.x+=e.vx*dt;e.y+=e.vy*dt;e.life-=dt});embers=embers.filter(e=>e.life>0);
    spray.forEach(e=>{e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=60*dt;e.life-=dt});spray=spray.filter(e=>e.life>0);
    flies.forEach(f=>{f.ph+=dt;f.x+=Math.cos(f.ph*0.7)*8*dt;f.y+=Math.sin(f.ph*1.1)*6*dt;f.life-=dt});flies=flies.filter(f=>f.life>0);
    glints.forEach(g=>{g.y+=10*dt;g.life-=dt});glints=glints.filter(g=>g.life>0);
    cam.x+=(Math.max(0,Math.min(MW*T-W,P.x-W/2))-cam.x)*Math.min(1,dt*6);cam.y+=(Math.max(0,Math.min(MH*T-H,P.y-H/2-8))-cam.y)*Math.min(1,dt*6);
    // 環境音：瀑布／河流音量跟距離走；白天有鳥叫；營火劈啪
    const dW=Math.hypot(P.x-(WF.x0+1.5)*T,P.y-4*T);let dR=999;for(const w of waterTiles){const d=Math.hypot(P.x-w.x-8,P.y-w.y-8);if(d<dR)dR=d}
    AUDIO.ambient('river',Math.max(0.15*Math.max(0,1-dR/240),0.9*Math.max(0,1-dW/260)));
    AUDIO.ambient('fire',0.7*Math.max(0,1-Math.hypot(P.x-tx_(16),P.y-ty_(13))/120));
    AUDIO.ambient('dungeon',0);
    birdT-=dt;if(birdT<=0){birdT=rnd(4,10);if(DL.night<0.3)AUDIO.ambient('birds',0.35,0.2),setTimeout(()=>AUDIO.ambient('birds',0,0.6),1800)}
  }
  /* ---------- 繪製 ---------- */
  function shadow(x,y,w=6){ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,y,w,2.5,0,0,TAU);ctx.fill()}
  function bubble(x,y,txt,col='#f1e7d6',bg='rgba(10,8,13,.85)'){
    ctx.font='11px Cubic11';const w=Math.ceil(ctx.measureText(txt).width)+10;const bx=Math.round(x-w/2),by=Math.round(y-14);
    ctx.fillStyle=bg;ctx.fillRect(bx,by,w,14);ctx.fillRect(Math.round(x)-2,by+14,4,2);ctx.strokeStyle='#4a3f58';ctx.lineWidth=1;ctx.strokeRect(bx+.5,by+.5,w-1,13);
    ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(txt,Math.round(x),by+11)}
  function drawWater(t){
    const f=Math.floor(t*4)%4;
    for(const w of waterTiles){
      if(w.v==='fall'){ctx.fillStyle='#3f7fd0';ctx.fillRect(w.x,w.y,T,T);continue}
      const m=w.m;const name=m==='nesw'?'water':'shore_'+(m||'x');ter(ctx,name,w.x,w.y,name==='water'?f:Math.floor(t*2)%2);
      if(w.v==='bridge'){ter(ctx,'plank_h',w.x,w.y);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(w.x,w.y+T-2,T,2)}}
    // 瀑布
    const x0=WF.x0*T,x1=(WF.x1+1)*T,y0=WF.y0*T,y1=(WF.y1+1)*T;
    const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#4f9ae6');g.addColorStop(1,'#a9d6ff');ctx.fillStyle=g;ctx.fillRect(x0,y0,x1-x0,y1-y0);
    for(let i=0;i<22;i++){const sx=x0+((i*7.3)%(x1-x0)),len=10+(i%4)*6,sy=y0+((t*140+i*37)%(y1-y0+len))-len;ctx.fillStyle=i%3?'rgba(255,255,255,.55)':'rgba(200,235,255,.8)';ctx.fillRect(Math.round(sx),Math.round(sy),1,len)}
    ctx.fillStyle='rgba(20,60,120,.35)';ctx.fillRect(x0,y0,2,y1-y0);ctx.fillRect(x1-2,y0,2,y1-y0);
    // 瀑布底部白沫
    for(let i=0;i<8;i++){const fx=x0+4+((i*13+Math.floor(t*10))%(x1-x0-8)),fy=y1+2+Math.sin(t*6+i)*1.5;ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.ellipse(fx,fy,4+i%3,2,0,0,TAU);ctx.fill()}
    // 河面反光
    glints.forEach(g=>{ctx.fillStyle=`rgba(255,255,255,${g.life})`;ctx.fillRect(Math.round(g.x),Math.round(g.y),3,1)});
  }
  function drawFacility(id,lv,t){
    const p=FAC[id];
    if(!lv){ctx.fillStyle='rgba(90,60,30,.35)';ctx.fillRect(p.x-12,p.y-6,24,10);ter(ctx,'sign',p.x-8,p.y-18);return}
    if(id==='library'){spr(ctx,'crate',p.x-14,p.y-20);spr(ctx,'crate',p.x,p.y-20);spr(ctx,'flask_big_blue',p.x-12,p.y-32);spr(ctx,'flask_small_blue',p.x+2,p.y-30);if(lv>1)spr(ctx,'flask_big_green',p.x+6,p.y-32)}
    if(id==='gym'){['weapon_spear','weapon_axe','weapon_knight_sword','weapon_big_hammer'].slice(0,lv+1).forEach((n,i)=>{const[w,h]=sz(n);spr(ctx,n,p.x-12+i*8-w/2,p.y-h+2)})}
    if(id==='forge'){spr(ctx,fr('wall_fountain_basin_red',t,6),p.x-8,p.y-14);spr(ctx,'weapon_big_hammer',p.x+8,p.y-26)}
    if(id==='market'){spr(ctx,'chest_full_open_anim_f1',p.x-12,p.y-14);spr(ctx,fr('coin',t,8),p.x+4,p.y-8);spr(ctx,'crate',p.x+2,p.y-24)}
    if(id==='shrine'){spr(ctx,'mini_carpet_blue',p.x-8,p.y-6);spr(ctx,fr('wall_fountain_basin_blue',t,6),p.x-8,p.y-14)}
    ctx.font='11px Cubic11';ctx.textAlign='center';ctx.fillStyle='rgba(242,193,78,.9)';ctx.fillText('★'.repeat(lv),p.x,p.y+10);
  }
  function draw(){
    const S=view.S;ctx.setTransform(S,0,0,S,0,0);ctx.imageSmoothingEnabled=false;
    const t=P.t,cx=Math.round(cam.x),cy=Math.round(cam.y),DL=daylight();
    ctx.fillStyle='#1d3a1a';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate(-cx,-cy);
    ctx.drawImage(ground,0,0);drawWater(t);
    // 地牢入口：懸崖上的洞窟與火把
    spr(ctx,'doors_leaf_closed',6*T,2*T);
    // 新手腳印
    if(state&&!state.flags.board){const a={x:tx_(16),y:ty_(13)},b={x:tx_(12)+4,y:ty_(8)+6};ctx.save();
      for(let i=1;i<9;i++){const k=i/9,px=a.x+(b.x-a.x)*k+(i%2?3:-3),py=a.y+(b.y-a.y)*k,al=0.35+0.55*Math.max(0,Math.sin(t*4-i*0.7));ctx.fillStyle=`rgba(255,230,120,${al})`;ctx.fillRect(px-2,py-3,4,6);ctx.fillRect(px-1,py+4,2,2)}ctx.restore()}
    if(state)CAMP.forEach(f=>drawFacility(f.id,state.camp[f.id]||0,t));
    const list=[];
    props.forEach(p=>list.push({y:p.y,d:()=>{if(p.big){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(p.x,p.y,7,3,0,0,TAU);ctx.fill();const sw=Math.sin(t*1.5+p.x*0.05)*0.6;ter(ctx,p.n,p.x-8+sw,p.y-15)}else ter(ctx,p.n,p.x-8,p.y-14);if(p.book)spr(ctx,'flask_small_red',p.x-2,p.y-24)}}));
    ST.forEach(s=>{if(s.npc)list.push({y:s.y,d:()=>{shadow(s.x,s.y);const n=fr(s.npc+'_idle',t+s.x*0.01,5),[w,h]=sz(n);spr(ctx,n,s.x-w/2,s.y-h+1,(s.face||1)<0)}})});
    // 任務告示板
    list.push({y:ty_(8)-6,d:()=>{const x=tx_(12)-12,y=ty_(8)-30;ctx.fillStyle='#4a2e18';ctx.fillRect(x+2,y+14,2,14);ctx.fillRect(x+18,y+14,2,14);ctx.fillStyle='#7a4e2a';ctx.fillRect(x,y,22,16);ctx.fillStyle='#5a3a20';ctx.fillRect(x,y+14,22,2);
      [[2,2,7,6],[11,1,8,7],[4,9,10,4]].forEach(([dx,dy,w,h])=>{ctx.fillStyle='#efe4c8';ctx.fillRect(x+dx,y+dy,w,h);ctx.fillStyle='#b8a888';ctx.fillRect(x+dx+1,y+dy+2,w-2,1)});ctx.fillStyle='#e2484a';ctx.fillRect(x+4,y+3,2,2);ctx.fillRect(x+14,y+2,2,2)}});
    // 修練祭壇
    list.push({y:ty_(6)-8,d:()=>{const x=tx_(21)-4,y=ty_(6)-4;spr(ctx,'mini_carpet_blue',x-8,y-6);ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(127,208,255,${0.35+0.2*Math.sin(t*3)})`;ctx.beginPath();ctx.ellipse(x,y,12,5,0,0,TAU);ctx.stroke();ctx.restore();
      spr(ctx,'column_base',x-8,y-20);spr(ctx,'column_mid',x-8,y-36);spr(ctx,'column_top',x-8,y-52);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(127,208,255,.7)';ctx.beginPath();ctx.arc(x,y-56+Math.sin(t*2)*2,3,0,TAU);ctx.fill();ctx.restore()}});
    // 英靈碑
    list.push({y:ty_(19)-2,d:()=>{const x=tx_(22)-8,y=ty_(19);spr(ctx,'column_base',x,y-16);spr(ctx,'column_mid',x,y-32);spr(ctx,'column_top',x,y-48);sprRot(ctx,'weapon_golden_sword',x+8,y-52+Math.sin(t*2)*2,0,5,11)}});
    // 篝火（插在地上的劍）
    list.push({y:ty_(13),d:()=>{const x=tx_(16),y=ty_(13)-2;ctx.fillStyle='#5a5560';[[-7,0],[-4,2],[0,3],[4,2],[7,0],[-5,-2],[5,-2]].forEach(([a,b])=>ctx.fillRect(x+a-1,y+b-1,3,2));
      ctx.fillStyle='#3a2414';ctx.fillRect(x-5,y-2,10,2);sprRot(ctx,'weapon_knight_sword',x,y-2,0.12,4,20);
      ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const ph=t*9+i*1.7,fh=6+Math.sin(ph)*3+(i%3)*2;ctx.fillStyle=i%2?'rgba(255,140,40,.85)':'rgba(255,210,90,.8)';ctx.fillRect(x-4+i,y-2-fh,2,fh)}ctx.restore()}});
    // 洞口火把
    [5,9].forEach(tx=>list.push({y:4*T,d:()=>{const x=tx*T+8,y=3*T+12;ctx.fillStyle='#3a2414';ctx.fillRect(x-1,y-8,2,10);ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const fh=4+Math.sin(t*12+i*2+tx)*2;ctx.fillStyle=i%2?'rgba(255,140,40,.9)':'rgba(255,220,100,.85)';ctx.fillRect(x-2+i,y-8-fh,1,fh)}ctx.restore()}}));
    list.push({y:P.y,d:()=>{shadow(P.x,P.y);const hero=state?state.char.hero:'knight_m',n=fr(hero+(P.moving?'_run':'_idle'),t,P.moving?10:6),[w,h]=sz(n);spr(ctx,n,P.x-w/2,P.y-h+1,P.face<0)}});
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
    // 水花、火星
    ctx.save();ctx.globalCompositeOperation='lighter';
    spray.forEach(e=>{ctx.fillStyle=`rgba(220,240,255,${Math.min(0.8,e.life)})`;ctx.fillRect(Math.round(e.x),Math.round(e.y),1,1)});
    embers.forEach(e=>{ctx.fillStyle=`rgba(255,${150+Math.floor(e.life*80)},60,${Math.min(1,e.life)})`;ctx.fillRect(Math.round(e.x),Math.round(e.y),1,1)});
    ctx.restore();
    const mist=ctx.createRadialGradient((WF.x0+1.5)*T,4.3*T,2,(WF.x0+1.5)*T,4.3*T,40);mist.addColorStop(0,'rgba(255,255,255,.28)');mist.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=mist;ctx.fillRect((WF.x0-2)*T,2*T,7*T,5*T);
    if(P.tx!=null){ctx.strokeStyle='rgba(255,230,120,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(P.tx,P.ty,5,2.5,0,0,TAU);ctx.stroke()}
    ctx.restore();
    // 時段光影
    if(DL.tint){ctx.fillStyle=DL.tint;ctx.fillRect(0,0,W,H)}
    if(DL.night>0.02){
      dx.setTransform(1,0,0,1,0,0);dx.globalCompositeOperation='source-over';dx.clearRect(0,0,W,H);dx.fillStyle=`rgba(10,14,40,${DL.night})`;dx.fillRect(0,0,W,H);dx.globalCompositeOperation='destination-out';
      const light=(x,y,r,a)=>{const g=dx.createRadialGradient(x-cx,y-cy,0,x-cx,y-cy,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.fillRect(x-cx-r,y-cy-r,r*2,r*2)};
      light(tx_(16),ty_(13),120+Math.sin(t*7)*5,1);light(P.x,P.y-10,60,0.6);[5,9].forEach(x=>light(x*T+8,3*T,46,0.9));light(tx_(21),ty_(6)-50,40,0.7);light(tx_(22),ty_(19)-50,30,0.6);
      flies.forEach(f=>light(f.x,f.y,10,0.8));
      ctx.imageSmoothingEnabled=true;ctx.drawImage(dark,0,0,W,H);ctx.imageSmoothingEnabled=false;
      ctx.save();ctx.globalCompositeOperation='lighter';flies.forEach(f=>{const a=0.5+0.5*Math.sin(f.ph*4);ctx.fillStyle=`rgba(220,255,140,${a*Math.min(1,f.life)})`;ctx.fillRect(Math.round(f.x-cx),Math.round(f.y-cy),1,1)});ctx.restore();
    }
    ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(tx_(16)-cx,ty_(13)-cy,0,tx_(16)-cx,ty_(13)-cy,70);g.addColorStop(0,`rgba(255,130,40,${0.12+0.2*DL.night})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(tx_(16)-cx-70,ty_(13)-cy-70,140,140);ctx.restore();
    drawHUD(t,DL);
    // 互動提示（最上層）
    ctx.save();ctx.translate(-cx,-cy);
    if(near){const s=near,yy=s.y-(s.npc?30:s.id==='dungeon'?28:s.id==='ach'?60:s.id==='quests'?34:20);
      if(lineT<3.5)bubble(s.x,yy-15,s.lines[lineIdx]);bubble(s.x,yy+(lineT<3.5?0:-2),(matchMedia('(pointer:coarse)').matches?'點「互動」':'E／點擊')+'　'+s.name,'#f2c14e','rgba(42,29,5,.9)')}
    else ST.forEach(s=>{if(Math.hypot(P.x-s.x,P.y-s.y)<130){ctx.font='11px Cubic11';ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillText(s.name,s.x+1,s.y+13);ctx.fillStyle='rgba(255,250,235,.9)';ctx.fillText(s.name,s.x,s.y+12)}});
    ctx.restore();
  }
  const dark=document.createElement('canvas');dark.width=W;dark.height=H;const dx=dark.getContext('2d');
  function drawHUD(t,DL){
    if(!state)return;const c=state.char,y0=H-44;
    ctx.fillStyle='rgba(10,8,13,.72)';ctx.fillRect(6,y0,140,38);ctx.strokeStyle='#4a3f58';ctx.lineWidth=1;ctx.strokeRect(6.5,y0+.5,139,37);
    spr(ctx,fr(c.hero+'_idle',t,6),10,y0+3);
    ctx.font='11px Cubic11';ctx.textAlign='left';ctx.fillStyle='#f1e7d6';ctx.fillText(c.name,30,y0+12);ctx.fillStyle='#f2c14e';ctx.textAlign='right';ctx.fillText('Lv.'+c.level,140,y0+12);ctx.textAlign='left';
    const bar=(y,k,col)=>{ctx.fillStyle='#0a080d';ctx.fillRect(30,y,108,4);ctx.fillStyle=col;ctx.fillRect(30,y,Math.round(108*Math.max(0,Math.min(1,k))),4)};
    bar(y0+16,c.hp/c.maxHp,'#e2484a');bar(y0+22,c.exp/needExp(c.level),'#4fa4e0');
    spr(ctx,fr('coin',t,8),31,y0+27);ctx.fillStyle='#ffd84a';ctx.fillText(c.gold+'',42,y0+34);ctx.fillStyle='#f1e7d6';ctx.fillText('挑戰券 '+state.tickets,86,y0+34);
    ctx.textAlign='right';ctx.fillStyle='rgba(10,8,13,.6)';ctx.fillRect(W-62,6,56,16);ctx.fillStyle='#f1e7d6';const d=new Date();ctx.fillText(`${DL.name} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,W-10,18);
    ctx.textAlign='left';
    if(focusRun){const left=Math.max(0,focusRun.end-Date.now()),s=Math.ceil(left/1000);ctx.fillStyle='rgba(10,8,13,.72)';ctx.fillRect(6,y0-20,112,16);ctx.fillStyle='#7fd0ff';ctx.fillText(`修練中 ${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,10,y0-8)}
    if(hintA>0.02){ctx.globalAlpha=hintA;ctx.textAlign='right';ctx.fillStyle='rgba(10,8,13,.72)';ctx.fillRect(W-232,H-22,226,16);ctx.fillStyle='#d8cfe0';ctx.fillText('WASD／點擊地面移動・E 或點人物互動',W-10,H-10);ctx.globalAlpha=1}
    if(!state.flags.board){ctx.textAlign='center';ctx.fillStyle='rgba(10,8,13,.72)';ctx.fillRect(W/2-104,6,208,16);ctx.fillStyle=`rgba(242,193,78,${0.6+0.4*Math.sin(t*4)})`;ctx.fillText('▶ 跟著發光腳印，去任務告示板看看',W/2,18)}
  }
  let last=performance.now();
  function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;
    if(!document.body.classList.contains('infight')){update(dt);draw()}
    requestAnimationFrame(loop)}
  function start(){if(started)return;started=true;buildTerrain();placeProps();buildGround();
    AUDIO.music('hub');requestAnimationFrame(loop);
    addEventListener('pointerdown',()=>{const h=$('startHint');if(h)h.remove()},{once:true});addEventListener('keydown',()=>{const h=$('startHint');if(h)h.remove()},{once:true});
  }
  return{start,P,get near(){return near},ST};
})();
