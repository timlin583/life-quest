'use strict';
/* ================= 營地（戶外 Hub） =================
 * 北邊是石牆懸崖，瀑布落入水潭，河流蜿蜒向南，木橋連到東岸的商人。
 * 光線跟著現實時間：白天明亮、黃昏偏橘、夜晚只剩營火與火把，河邊有螢火蟲。
 */
const HUB=(()=>{
  const T=16,MW=40,MH=26,TAU=Math.PI*2;let W=480,H=270;
  const LT=makeLight();
  const cv=$('hub'),mctx=cv.getContext('2d');let ctx=mctx,cssW=0;// cssW：畫布在頁面上的寬度，縮放時更新一次，避免每幀讀版面
  // 場景先畫在較低解析度的離屏畫布（wS 倍），最後一次放大貼上；文字、HUD、對話框再用全解析度畫在上面
  const wcv=document.createElement('canvas'),wctx=wcv.getContext('2d');
  const staticSh={c:document.createElement('canvas'),key:null};staticSh.x=staticSh.c.getContext('2d');let staticCasters=[];const view=pixelView(cv,{h:270,minW:300,maxW:MW*T,maxH:MH*T,onResize:(w,h)=>{W=w;H=h;LT.resize(w+1,h+1);cssW=cv.getBoundingClientRect().width||w}});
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
    {id:'train',name:'新兵訓練場',x:tx_(4)+4,y:ty_(15),npc:'orc_masked',face:1,lines:['菜鳥！先來把基本功練好！','翻滾、格擋、彈反，一個都不能少。','訓練不收挑戰券，隨時來。']},
  ];
  const FAC={library:{x:tx_(14),y:ty_(20)},gym:{x:tx_(4),y:ty_(10)},forge:{x:tx_(19),y:ty_(10)},market:{x:tx_(33),y:ty_(16)},shrine:{x:tx_(25),y:ty_(12)}};
  const P={x:tx_(16),y:ty_(15),face:1,t:0,moving:false,hw:4,hh:2.5,stepT:0,tx:null,ty:null,auto:null,path:null,stuck:0,retried:false};
  window.__hub={P,get cam(){return cam},get pm(){return PM.list},view,goTo:(x,y)=>goTo(x,y),dbg:(w,h,x,y)=>{W=w;H=h;LT.resize(w,h);cv.width=w;cv.height=h;view.S=1;cam.x=x;cam.y=y;view.fit=()=>{};P.x=x+w/2;P.y=y+h/2+8}};
  const cam={x:0,y:0};let near=null,lastNear=null,lineIdx=0,lineT=0,hintA=1,started=false;
  let embers=[],spray=[],flies=[],birdT=3,glints=[],leaves=[];
  /* ---------- 營地裡的生命：鴨子、雞、貓、蝴蝶、飛鳥、跳魚、村民、炊煙 ---------- */
  let NIGHT=0,smoke=[],fishJ=[],birds=[],butter=[],ducks=[],chicks=[],folk=[],cat=null;
  function initLife(){
    ducks=[0,1,2].map(i=>({x:X(27.4+i*1.4),y:Y(5.6+(i%2)*0.8),vx:0,vy:0,t:Math.random()*5,face:1,wake:[]}));
    chicks=[0,1,2,3].map(i=>({x:X(33.6+i*0.9),y:Y(8.6+(i%2)*0.5),tx:0,ty:0,t:Math.random()*3,face:1,peck:0,state:'idle'}));
    cat={x:X(13.9),y:Y(13.9),t:0};
    butter=[...Array(6)].map((_,i)=>({x:X([20,12,34,16,36,24][i]),y:Y([12,15,21,23,8,19][i]),hx:0,hy:0,t:Math.random()*9,c:['#ffd84a','#f1e7d6','#ff8ac0','#7fd0ff','#ffd84a','#b07cff'][i]})).map(b=>({...b,hx:b.x,hy:b.y}));
    const loopA=[[16,15.6],[20,16.6],[24,16.6],[27.5,16.6],[24,16.6],[20,16.6],[16,15.6],[12.5,14.3],[9.5,14.3],[12.5,14.3]],loopB=[[30.5,16.6],[34,16.6],[34.4,18.8],[34,16.6],[30.5,16.6],[27,16.6]];
    folk=[{spr:'elf_m',path:loopA,i:0,x:X(16),y:Y(15.6),wait:1,face:1,moving:false},{spr:'lizard_f',path:loopB,i:0,x:X(30.5),y:Y(16.6),wait:2,face:1,moving:false}]}
  const inPond=(x,y)=>x>X(26.4)&&x<X(32.2)&&y>Y(4.4)&&y<Y(7.1);
  function updateLife(dt,t){
    // 鴨子：在水潭裡慢慢游，靠近時游開
    for(const d of ducks){d.t-=dt;if(d.t<=0){d.t=2+Math.random()*4;const a=Math.random()*TAU,sp=4+Math.random()*6;d.vx=Math.cos(a)*sp;d.vy=Math.sin(a)*sp*0.6}
      const px=P.x-d.x,py=P.y-d.y,pd=Math.hypot(px,py);if(pd<34){d.vx-=px/pd*30*dt;d.vy-=py/pd*30*dt}
      const nx=d.x+d.vx*dt,ny=d.y+d.vy*dt;if(inPond(nx,ny)&&!(nx>X(27.6)&&nx<X(30.4)&&ny<Y(5.2))){d.x=nx;d.y=ny}else{d.vx*=-1;d.vy*=-1}
      if(Math.abs(d.vx)>0.3)d.face=d.vx>0?1:-1;if(Math.hypot(d.vx,d.vy)>2&&Math.random()<dt*4)d.wake.push({x:d.x-d.face*3,y:d.y+1,l:1});d.wake.forEach(w=>w.l-=dt*0.8);d.wake=d.wake.filter(w=>w.l>0)}
    // 雞：閒晃、啄地，人靠近就跑開
    for(const c of chicks){c.t-=dt;const px=P.x-c.x,py=P.y-c.y,pd=Math.hypot(px,py);
      if(pd<26){c.state='flee';c.tx=c.x-px/pd*30;c.ty=c.y-py/pd*20;c.t=0.6}
      else if(c.t<=0){if(Math.random()<0.5){c.state='peck';c.t=1+Math.random()*1.5}else{c.state='walk';c.tx=X(33.2)+Math.random()*X(4.2)-X(0)+8;c.ty=Y(8.2)+Math.random()*24;c.t=3}}
      if(c.state==='walk'||c.state==='flee'){const dx=c.tx-c.x,dy=c.ty-c.y,l=Math.hypot(dx,dy);if(l<2){c.state='idle';c.t=0.5+Math.random()}else{const sp=c.state==='flee'?55:16;c.x+=dx/l*sp*dt;c.y+=dy/l*sp*dt;c.face=dx>0?1:-1}}
      c.x=Math.max(X(32.6),Math.min(X(38.6),c.x));c.y=Math.max(Y(7.8),Math.min(Y(9.9),c.y))}
    // 蝴蝶（白天）
    for(const b of butter){b.t+=dt;b.x=b.hx+Math.sin(b.t*0.7)*22+Math.sin(b.t*1.9)*6;b.y=b.hy+Math.cos(b.t*0.5)*12+Math.sin(b.t*2.3)*4}
    // 飛鳥：偶爾一群從畫面上方飛過，地上有影子
    if(NIGHT<0.3&&Math.random()<dt*0.06&&!birds.length){const dir=Math.random()<0.5?1:-1,by=cam.y+20+Math.random()*80,bx=dir>0?cam.x-40:cam.x+W+40;for(let i=0;i<5;i++)birds.push({x:bx-dir*i*10,y:by+(i%2)*8+i*3,dir,ph:Math.random()*6})}
    birds.forEach(b=>{b.x+=b.dir*46*dt;b.ph+=dt*9});birds=birds.filter(b=>b.dir>0?b.x<cam.x+W+80:b.x>cam.x-80);
    // 跳魚
    if(Math.random()<dt*0.35){const ty=8+Math.floor(Math.random()*16),tx=[29,30,31,32].find(x=>at(x,ty)==='w'&&at(x+1,ty)==='w');if(tx!=null)fishJ.push({x:X(tx)+8,y:Y(ty),t:0})}
    fishJ.forEach(f=>f.t+=dt);fishJ=fishJ.filter(f=>f.t<1.4);
    // 村民：沿著小路來回走，偶爾停下來
    for(const f of folk){if(f.wait>0){f.wait-=dt;f.moving=false;continue}const[a,b]=f.path[f.i],tx=X(a),ty=Y(b),dx=tx-f.x,dy=ty-f.y,l=Math.hypot(dx,dy);
      if(l<2){f.i=(f.i+1)%f.path.length;if(Math.random()<0.35)f.wait=1+Math.random()*3}else{f.x+=dx/l*30*dt;f.y+=dy/l*30*dt;f.face=dx>=0?1:-1;f.moving=true}}
    // 炊煙
    for(const h of HOUSES)if(Math.random()<dt*5)smoke.push({x:h.x+12+Math.random()*2,y:h.y-48,vx:4+Math.random()*4,vy:-10-Math.random()*6,l:2.2,s:1});
    smoke.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx+=Math.sin(t+p.y*0.05)*dt*3;p.l-=dt;p.s+=dt*1.6});smoke=smoke.filter(p=>p.l>0);
    cat.t+=dt}

  /* ---------- 拖延怪：逾期沒完成的主線任務，會變成在營地遊蕩的怪物 ----------
   * 名字就是那個任務；拖越久長越大（1–2 天小殭屍、3–6 天小惡魔、7 天以上大殭屍）。
   * 完成或改期任務牠就會消失；靠近按 E 可以直接處理。 */
  const PM={list:[],fx:[],homes:null,syncT:0};
  const pmDays=q=>-dayDiff(today(),q.due);
  const pmShort=s=>{const a=Array.from(s);return a.length>8?a.slice(0,8).join('')+'…':s};
  function pmHomes(){if(PM.homes)return PM.homes;if(!OBS.length)OBS=obstacles();const out=[];
    for(let y=14;y<=23;y++)for(let x=6;x<=31;x++){const px=x*T+8,py=y*T+10;let ok=true;
      for(const[a,c]of[[0,0],[14,0],[-14,0],[0,10],[0,-12],[10,8],[-10,8],[10,-8],[-10,-8]])if(!freeAt(px+a,py+c)){ok=false;break}
      if(!ok||ST.some(s=>Math.hypot(s.x-px,s.y-py)<64)||props.some(p=>!p.draw&&Math.abs(p.x-px)<20&&py<p.y&&p.y-py<40))continue;out.push([px,py])}
    return PM.homes=out}
  function pmSync(){if(!state)return;const t=today(),want=state.quests.filter(q=>!q.daily&&!q.done&&q.due&&q.due<t);
    for(const m of PM.list){const q=want.find(q=>q.id===m.id);if(!q&&!m.dying){m.dying=0.001;const gone=state.quests.find(x=>x.id===m.id);m.won=!!(gone&&gone.done)}}
    for(const q of want){let m=PM.list.find(m=>m.id===q.id);const days=pmDays(q),kind=days>=7?'zombie_big':days>=3?'chort':'zombie_tiny';
      if(!m){const hs=pmHomes();let h=0;for(const ch of q.id)h=(h*31+ch.charCodeAt(0))>>>0;const[hx,hy]=hs.length?hs[h%hs.length]:[tx_(20),ty_(17)];
        m={id:q.id,pm:true,x:hx,y:hy,hx,hy,tx:hx,ty:hy,wait:Math.random()*2,face:1,moving:false,t:Math.random()*5,born:0,dying:0};PM.list.push(m)}
      m.q=q;m.days=days;m.npc=kind;m.sc=days>=7?1:days>=3?1.15:1.25;m.name='拖延怪・'+pmShort(q.title);
      m.lines=['明天再做也來得及啦～','再滑一下手機嘛……',`已經拖了 ${days} 天了喔，嘿嘿`,'反正還有時間，對吧？','你打不倒我的——除非你真的去做。']}}
  function pmUpdate(dt){PM.syncT-=dt;if(PM.syncT<=0){PM.syncT=0.5;pmSync()}
    for(const m of PM.list){m.t+=dt;m.born=Math.min(1,m.born+dt*1.5);
      if(m.dying){m.dying+=dt;if(m.dying<0.05){PM.fx.push(...[...Array(18)].map(()=>({x:m.x+rnd(-6,6),y:m.y-8+rnd(-8,6),vx:rnd(-30,30),vy:-rnd(10,40),l:rnd(0.5,1),c:m.won?pick(['#ffd84a','#fff3b0','#f1e7d6']):pick(['#6a4a8a','#3a2a4a','#8a6aa8'])})));
          if(Math.hypot(P.x-m.x,P.y-m.y)<260)AUDIO.play(m.won?'beastdie':'portal',0.6)}continue}
      const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy);let tx=m.tx,ty=m.ty,sp=13;
      if(d<80&&d>26&&Math.hypot(P.x-m.hx,P.y-m.hy)<120){tx=P.x-dx/d*22;ty=P.y-dy/d*22;sp=17}   // 黏著玩家碎碎念
      else if(Math.hypot(tx-m.x,ty-m.y)<2){m.wait-=dt;if(m.wait<=0){m.wait=1+Math.random()*3;const a=Math.random()*TAU,r=10+Math.random()*36;m.tx=m.hx+Math.cos(a)*r;m.ty=m.hy+Math.sin(a)*r*0.6}}
      const ex=tx-m.x,ey=ty-m.y,l=Math.hypot(ex,ey);m.moving=l>2;
      if(m.moving){const nx=m.x+ex/l*sp*dt,ny=m.y+ey/l*sp*dt;if(freeAt(nx,ny)){m.x=nx;m.y=ny}else{m.tx=m.hx;m.ty=m.hy}if(Math.abs(ex)>0.5)m.face=ex>0?1:-1}
      if(Math.random()<dt*6)PM.fx.push({x:m.x+rnd(-5,5),y:m.y-4,vx:rnd(-3,3),vy:-rnd(6,14),l:rnd(0.6,1.2),c:'rgba(90,60,120,.8)',smoke:true})}
    PM.list=PM.list.filter(m=>!m.dying||m.dying<0.6);
    PM.fx.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.smoke)p.vy+=60*dt;p.l-=dt});PM.fx=PM.fx.filter(p=>p.l>0)}
  function pmList(list,t){for(const m of PM.list)list.push({y:m.y,d:()=>{
      const k=m.dying?Math.max(0,1-m.dying/0.35):m.born,n=fr(m.npc+(m.moving?'_run':'_idle'),m.t,m.moving?8:5),[w,h]=sz(n),sc=m.sc*(m.dying?1+m.dying*0.8:1);
      ctx.fillStyle=`rgba(40,10,60,${0.35*k})`;ctx.beginPath();ctx.ellipse(m.x,m.y,w*sc*0.45,3,0,0,TAU);ctx.fill();
      ctx.save();ctx.globalAlpha=k;ctx.translate(Math.round(m.x),Math.round(m.y+(1-m.born)*10));ctx.scale(sc,sc);
      ctx.beginPath();ctx.rect(-w,-h-2,w*2,h+2);ctx.clip();spr(ctx,n,-w/2,-h+1+(1-m.born)*h,m.face<0);ctx.restore();
      if(!m.dying&&NIGHT>0.3){const ey=Math.round(m.y-h*sc*0.62);ctx.fillStyle=`rgba(255,80,80,${0.6+0.3*Math.sin(t*3+m.x)})`;ctx.fillRect(Math.round(m.x)-2,ey,1,1);ctx.fillRect(Math.round(m.x)+1,ey,1,1)}}})}
  function pmDrawFx(){for(const p of PM.fx){ctx.globalAlpha=Math.min(1,p.l);ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x),Math.round(p.y),p.smoke?2:1,p.smoke?2:1)}ctx.globalAlpha=1}
  function pmLabels(t){for(const m of PM.list){if(m===near||m.dying)continue;const d=Math.hypot(P.x-m.x,P.y-m.y);if(d>260)continue;const[,h]=sz(fr(m.npc+'_idle',0,5));
      ctx.globalAlpha=Math.min(1,(260-d)/50)*m.born;ptext(ctx,pmShort(m.q.title),m.x,Math.round(m.y-h*m.sc-6+Math.sin(t*3+m.x)*1.5),{align:'center',c:'#ffb0a0',ol:'#2a0a14'});ctx.globalAlpha=1}}
  function pmModal(m){const q=m.q;if(!q)return;
    const el=modal(`<h2>👾 拖延怪「${esc(q.title)}」</h2><p>這個任務已經逾期 <b>${m.days}</b> 天。牠會一直在營地遊蕩，拖越久長得越大，晚上眼睛還會發光。</p><p class="muted">完成任務就能擊退牠；真的做不完，也可以誠實地改期。</p>`,
      [{t:'先不管',cls:'ghost'},{t:'改期',cls:'ghost',fn:()=>setTimeout(()=>pmResched(q),50)},{t:'我完成了！擊退牠',cls:'green',fn:()=>{completeQuest(q.id,cv);state.stats.pmKills=(state.stats.pmKills||0)+1;save()}}])}
  function pmResched(q){const t=today(),def=addDays(t,1);
    const el=modal(`<h2>📅 改期「${esc(q.title)}」</h2><p>新的截止日：<input type="date" id="pmDue" min="${t}" value="${def}"></p><p class="muted">改期會寫進冒險日誌。</p>`,
      [{t:'取消',cls:'ghost'},{t:'確定改期',fn:()=>{const v=(document.getElementById('pmDue')||{}).value||def;if(v<t)return;q.due=v;q.penalized=false;log('resched',`把「${q.title}」改期到 ${v.slice(5)}`,{type:q.type});commit();toast('📅 已改期，拖延怪暫時退散了')}}])}
  function drawLifeWater(t){
    for(const d of ducks){d.wake.forEach(w=>{ctx.fillStyle=`rgba(255,255,255,${0.35*w.l})`;ctx.fillRect(Math.round(w.x-2-(1-w.l)*3),Math.round(w.y),2,1);ctx.fillRect(Math.round(w.x+1+(1-w.l)*3),Math.round(w.y),2,1)});
      const x=Math.round(d.x),y=Math.round(d.y+Math.sin(t*2+d.x)*0.5),f=d.face;ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x-3,y+1,7,1);
      R(x-3,y-3,7,3,'#f4f0e6');R(x-3,y-1,7,1,'#c8c0b0');R(x+(f>0?2:-3),y-6,3,3,'#3a8a4a');R(x+(f>0?5:-4),y-5,2,1,'#e8922a');R(x+(f>0?3:-2),y-5,1,1,'#0a080d');R(x-(f>0?3:-3),y-4,2,1,'#f4f0e6')}
    for(const f of fishJ){const k=f.t/0.7;if(k<1){const hx=f.x+(k-0.5)*10,hy=f.y-Math.sin(k*Math.PI)*10;R(hx-2,hy-1,4,2,'#c0d0e0');R(hx+(k<0.5?2:-3),hy-1,1,1,'#8aa0b8')}
      const rk=Math.min(1,(f.t-(k<1?0:0.7))/0.7);[0,0.7].forEach(st=>{const q=(f.t-st)/0.7;if(q>0&&q<1){ctx.strokeStyle=`rgba(255,255,255,${0.5*(1-q)})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(f.x+(st?5:-5),f.y+1,2+q*6,1+q*2,0,0,TAU);ctx.stroke()}})}}
  function lifeList(list,t){
    for(const c of chicks)list.push({y:c.y,d:()=>{const x=Math.round(c.x),y=Math.round(c.y),f=c.face,pk=c.state==='peck'&&Math.sin(t*14+c.x)>0?2:0,step=c.state!=='idle'&&c.state!=='peck'&&Math.sin(t*20)>0?1:0;
      blob(x,y,3,.2);R(x-2,y-5,5,4,'#f8f4ea');R(x-3+(f>0?0:4),y-4,1,2,'#e8e0d0');R(x+(f>0?1:-2),y-7+pk,3,3,'#f8f4ea');R(x+(f>0?2:-1),y-8+pk,1,1,'#e2484a');R(x+(f>0?4:-3),y-6+pk,1,1,'#e8922a');R(x+(f>0?2:-2),y-6+pk,1,1,'#0a080d');
      R(x-1,y-1,1,1+step,'#e8922a');R(x+1,y-1,1,2-step,'#e8922a')}});
    if(cat)list.push({y:cat.y,d:()=>{const x=Math.round(cat.x),y=Math.round(cat.y);blob(x,y,6,.25);R(x-5,y-5,10,5,'#7a7a86');R(x-5,y-5,10,1,'#9a9aa6');R(x+3,y-7,4,4,'#7a7a86');R(x+3,y-8,1,1,'#7a7a86');R(x+6,y-8,1,1,'#7a7a86');R(x+4,y-5,1,1,'#2a2a34');R(x+6,y-5,1,1,'#2a2a34');
      const tw=Math.round(Math.sin(cat.t*1.3)*1.5);R(x-7,y-2+tw,3,1,'#7a7a86');R(x-8,y-3+tw,1,1,'#7a7a86');
      if(NIGHT>0.3){const k=(cat.t*0.5)%1;ctx.globalAlpha=1-k;ptext(ctx,'z',x+8+k*4,y-9-k*8,{ol:null,c:'#d8cfe0',shadow:false});ctx.globalAlpha=1}}});
    for(const f of folk)list.push({y:f.y,d:()=>{shadow(f.x,f.y);const n=fr(f.spr+(f.moving?'_run':'_idle'),t+f.x*0.01,f.moving?9:5),[w,h]=sz(n);spr(ctx,n,f.x-w/2,f.y-h+1,f.face<0)}})}
  function drawLifeAir(t){
    if(NIGHT<0.35)for(const b of butter){const fl=Math.sin(t*16+b.hx)>0;R(b.x-(fl?2:1),b.y-1,fl?2:1,2,b.c);R(b.x+1,b.y-1,fl?2:1,2,b.c);R(b.x,b.y-1,1,2,'#2a2233')}
    for(const p of smoke){const a=Math.min(1,p.l)*0.35,s=Math.round(p.s*2);ctx.fillStyle=NIGHT>0.4?`rgba(120,120,150,${a})`:`rgba(230,230,235,${a})`;ctx.fillRect(Math.round(p.x-s/2),Math.round(p.y-s/2),s,s)}
    for(const b of birds){const w=Math.sin(b.ph)>0?1:0;R(b.x-3,b.y-w,3,1,'#2a2233');R(b.x+1,b.y-w,3,1,'#2a2233');R(b.x,b.y,1,1,'#2a2233');ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(Math.round(b.x-2),Math.round(b.y+46),4,1)}}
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
    // 各站點的地面：讓每個 NPC 有自己的「場地」
    const patch=(cx,cy,rx,ry,v)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1&&at(x,y)==='g')set(x,y,v)}};
    patch(12,8.4,2.3,1.6,'cobble');patch(22,5.8,2.6,1.6,'flag');patch(7,4.6,3.2,1.2,'cobble');patch(35.6,12.4,2.6,1.8,'cobble');
    patch(7.2,13.2,2.6,1.6,'dirt');patch(11.8,19.2,1.8,1.3,'dirt');patch(22,19.3,2.2,1.6,'cobble');
    for(let y=17;y<=21;y++)for(let x=3;x<=8;x++)if(at(x,y)==='g')set(x,y,'sand');
    // 小徑
    const path=(pts)=>{for(let i=0;i<pts.length-1;i++){let[x,y]=pts[i];const[x2,y2]=pts[i+1];while(x!==x2||y!==y2){if(at(x,y)==='g')set(x,y,'p');if(x!==x2)x+=Math.sign(x2-x);else y+=Math.sign(y2-y)}if(at(x2,y2)==='g')set(x2,y2,'p')}};
    path([[13,11],[12,9]]);path([[14,10],[14,6],[7,6],[7,4]]);path([[19,11],[22,8],[22,7]]);path([[20,14],[28,14],[28,16],[33,16],[34,13]]);
    path([[12,14],[9,14],[9,15],[6,15],[6,17]]);path([[14,16],[12,19],[11,19]]);path([[18,16],[22,19]]);
    // 水邊高草、花
    for(let y=4;y<MH;y++)for(let x=0;x<MW;x++){if(at(x,y)!=='g')continue;const nearW=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(x+a,y+b)==='w');const r=rr();
      if(nearW&&r<0.6)set(x,y,'tall');else if(r<0.05)set(x,y,'flowers');else if(r<0.1)set(x,y,'g2');else if(r<0.13)set(x,y,'lit')}
    // 零星的高草叢（走過去會被撥開）
    [[24,9],[26,15],[18,21],[33,21],[36,7],[13,23],[27,23],[3,8],[20,8],[37,18]].forEach(([cx,cy])=>{for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){const v=at(x,y);if((v==='g'||v==='g2'||v==='lit')&&Math.hypot(x-cx,(y-cy)*1.2)<1.9+rr()*0.8)set(x,y,'tall')}});
  }
  const blocked=(x,y)=>['top','cliff','fall','w','X'].includes(at(x,y));
  function placeProps(){
    const free=(x,y,r=1)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const v=at(x+dx,y+dy);if(v!=='g'&&v!=='g2'&&v!=='lit'&&v!=='flowers'&&v!=='tall')return false}
      if(ST.some(s=>Math.hypot(s.x-tx_(x),s.y-ty_(y))<40))return false;if(Object.values(FAC).some(f=>Math.hypot(f.x-tx_(x),f.y-ty_(y))<30))return false;return!props.some(p=>Math.hypot(p.x-tx_(x),p.y-ty_(y))<18)};
    const tree=(x,y,n)=>props.push({x:tx_(x),y:ty_(y)+2,r:6,n,big:true});
    buildDecor();
    // 邊緣森林
    for(let y=4;y<MH;y++){[0,1,MW-1,MW-2].forEach(x=>{if(rr()<0.75&&free(x,y,0))tree(x,y,rr()<0.5?'pine':'tree')})}
    for(let x=0;x<MW;x++){[MH-1,MH-2].forEach(y=>{if(rr()<0.7&&free(x,y,0))tree(x,y,rr()<0.4?'pine':rr()<0.5?'tree':'tree_autumn')})}
    for(let k=0;k<60;k++){const x=2+Math.floor(rr()*(MW-4)),y=5+Math.floor(rr()*(MH-7));if(free(x,y,1))tree(x,y,pick(['tree','pine','bush','tree','tree_autumn']))}
    for(let k=0;k<18;k++){const x=2+Math.floor(rr()*(MW-4)),y=5+Math.floor(rr()*(MH-7));if(free(x,y,0))props.push({x:tx_(x),y:ty_(y),r:5,n:pick(['rock','boulder','stump','mushroom','rock'])})}
  }
  /* ---------- 場景擺設（手繪像素小物） ---------- */
  const under=[],decoLights=[];
  const X=x=>x*T+8,Y=y=>y*T+12;
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const blob=(x,y,w=6,a=.25)=>{ctx.fillStyle=`rgba(0,0,0,${a})`;ctx.beginPath();ctx.ellipse(x,y,w,2.2,0,0,TAU);ctx.fill()};
  const add=(x,y,r,draw,lt)=>{const[rx,ry]=Array.isArray(r)?r:[Math.max(3,r-1.5),Math.max(2,r*0.4)];props.push({x,y,r:Math.max(rx,ry),rx,ry,draw});if(lt)decoLights.push(lt)};
  const D={
    bench(x,y){blob(x,y,9);R(x-9,y-6,18,3,'#8a5a32');R(x-9,y-6,18,1,'#b07a48');R(x-8,y-3,2,3,'#4a2e18');R(x+6,y-3,2,3,'#4a2e18')},
    log(x,y){blob(x,y,7);R(x-6,y-6,12,5,'#7a4e2a');R(x-6,y-6,12,1,'#a06a3a');R(x-7,y-6,2,5,'#d0a878');R(x-7,y-4,1,1,'#8a5a32');R(x+5,y-6,2,5,'#d0a878')},
    post(x,y,t){blob(x,y,4);R(x,y-22,1,22,'#3a2a1e');R(x-1,y-22,6,1,'#3a2a1e');R(x+3,y-21,1,1,'#3a2a1e');R(x+2,y-20,3,4,'#2a1a10');R(x+2,y-19,3,2,`rgb(255,${200+Math.round(30*Math.sin(t*6+x))},110)`)},
    candle(x,y,t){R(x,y-3,1,3,'#efe4c8');ctx.save();ctx.globalCompositeOperation='lighter';R(x,y-5-(Math.sin(t*9+x)>0.6?1:0),1,2,'#ffb040');ctx.restore()},
    shelf(x,y){blob(x,y,9);R(x-8,y-22,16,22,'#5a3a20');R(x-7,y-21,14,20,'#2a1810');[-14,-7].forEach(o=>R(x-7,y+o,14,1,'#5a3a20'));
      const C=['#c0303a','#4fa4e0','#6cc552','#e8c24a','#b07cff','#efe4c8'];[[-21,6],[-14,6],[-7,6]].forEach(([o,h],j)=>{let cx=x-7;for(let i=0;cx<x+6;i++){const w=1+((i*7+j*3)%2),hh=h-((i*5+j)%3);R(cx,y+o+(h-hh),w,hh,C[(i*3+j*2)%C.length]);cx+=w+((i+j)%3===0?1:0)}})},
    desk(x,y,t){blob(x,y,11);R(x-10,y-8,20,3,'#8a5a32');R(x-10,y-8,20,1,'#b07a48');R(x-10,y-5,20,3,'#6a4426');R(x-9,y-2,2,2,'#4a2e18');R(x+7,y-2,2,2,'#4a2e18');
      R(x-4,y-11,8,3,'#efe4c8');R(x,y-11,1,3,'#b8a888');R(x-3,y-10,2,1,'#9a8a6a');R(x+1,y-10,2,1,'#9a8a6a');R(x+6,y-14,1,4,'#f1e7d6');R(x+5,y-10,3,2,'#2a2233');D.candle(x-8,y-8,t)},
    scrolls(x,y){[[0,0],[4,-1],[2,-3]].forEach(([a,b])=>{R(x+a-3,y+b-2,6,2,'#efe4c8');R(x+a,y+b-2,1,2,'#c0303a')})},
    stall(x,y,t){blob(x,y,17,.3);R(x-16,y-10,32,10,'#7a4e2a');R(x-16,y-10,32,1,'#5a3a20');R(x-17,y-12,34,2,'#a06a3a');R(x-16,y-32,2,22,'#5a3a20');R(x+14,y-32,2,22,'#5a3a20');
      for(let i=0;i<9;i++){const c=i%2?'#e2484a':'#f1e7d6';R(x-18+i*4,y-36,4,6,c);R(x-17+i*4,y-30,2,1,c)}R(x-18,y-37,36,1,'#8a2a2a');
      ['flask_big_red','flask_big_blue','flask_big_green','flask_big_yellow'].forEach((n,i)=>spr(ctx,n,x-16+i*8,y-26));spr(ctx,fr('coin',t,8),x+10,y-16);
      R(x+8,y-29,1,4,'#3a2a1e');R(x+7,y-25,3,3,`rgb(255,${210+Math.round(25*Math.sin(t*5))},120)`)},
    rugGoods(x,y,t){R(x-10,y-5,20,8,'#6a2a3a');R(x-9,y-4,18,6,'#8a3a4a');R(x-10,y-5,20,1,'#c8a040');R(x-10,y+2,20,1,'#c8a040');spr(ctx,'flask_small_red',x-9,y-13);spr(ctx,'flask_small_blue',x-2,y-13);spr(ctx,'weapon_katana',x+3,y-18)},
    bench2(x,y){D.bench(x,y)},
    workbench(x,y){blob(x,y,12);R(x-12,y-9,24,3,'#a06a3a');R(x-12,y-9,24,1,'#c8905a');R(x-11,y-6,2,6,'#5a3a20');R(x+9,y-6,2,6,'#5a3a20');R(x-11,y-3,22,1,'#5a3a20');
      R(x-8,y-12,7,2,'#b8c0c8');R(x-8,y-12,7,1,'#e0e8f0');R(x-1,y-12,3,2,'#6a4426');R(x+4,y-14,1,5,'#6a4426');R(x+2,y-15,5,2,'#8a8a96');R(x+5,y-11,4,2,'#d0a878')},
    logs(x,y){blob(x,y,10);[[-8,-5],[-2,-5],[4,-5],[-5,-10],[1,-10]].forEach(([a,b])=>{R(x+a,y+b,6,5,'#5a3a20');R(x+a+1,y+b+1,4,3,'#d0a878');R(x+a+2,y+b+2,2,1,'#a06a3a')})},
    planks(x,y){blob(x,y,12);for(let i=0;i<4;i++)R(x-12+(i%2),y-3-i*3,24,3,i%2?'#a06a3a':'#c8905a');R(x-12,y-12,24,1,'#e0b07a')},
    frame(x,y){blob(x,y,12,.2);R(x-12,y-30,2,30,'#7a4e2a');R(x+10,y-30,2,30,'#7a4e2a');R(x-12,y-30,24,2,'#a06a3a');R(x-12,y-16,24,2,'#a06a3a');
      for(let i=0;i<10;i++)R(x-10+i*2,y-28+i*1.2,2,2,'#8a5a32')},
    barrow(x,y){blob(x,y,8);R(x-6,y-8,10,5,'#6a6a76');R(x-6,y-8,10,1,'#9a9aa6');R(x+4,y-6,5,1,'#5a3a20');R(x-5,y-3,3,3,'#2a2233');R(x-1,y-10,4,2,'#d0a878')},
    rack(x,y){blob(x,y,11);R(x-12,y-22,2,22,'#5a3a20');R(x+10,y-22,2,22,'#5a3a20');R(x-12,y-22,24,2,'#7a4e2a');R(x-12,y-5,24,2,'#7a4e2a');
      [['weapon_spear',-7],['weapon_axe',0],['weapon_knight_sword',7]].forEach(([n,o])=>{const[w,h]=sz(n);spr(ctx,n,x+o-w/2,y-4-Math.min(h,26))})},
    dummy(x,y,t){blob(x,y,6);const sw=Math.round(Math.sin(t*1.7+x)*0.6);R(x-1,y-20,2,20,'#5a3a20');R(x-7+sw,y-15,14,2,'#5a3a20');R(x-4+sw,y-17,8,10,'#d8b060');R(x-4+sw,y-12,8,1,'#b8903a');R(x-4+sw,y-9,8,1,'#b8903a');
      R(x-3+sw,y-23,6,6,'#e8c878');R(x-2+sw,y-21,1,1,'#5a3a20');R(x+1+sw,y-21,1,1,'#5a3a20');R(x-1+sw,y-14,2,2,'#e2484a')},
    target(x,y){blob(x,y,7);R(x-5,y-6,1,6,'#5a3a20');R(x+4,y-6,1,6,'#5a3a20');[[8,'#f1e7d6'],[6,'#e2484a'],[4,'#f1e7d6'],[2,'#e2484a'],[1,'#ffd84a']].forEach(([r,c])=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y-13,r,0,TAU);ctx.fill()})},
    hay(x,y){blob(x,y,8);R(x-7,y-7,14,7,'#d8b060');R(x-6,y-8,12,1,'#e8c878');R(x-7,y-4,14,1,'#b8903a');R(x-7,y-2,14,1,'#b8903a')},
    grave(x,y,k){blob(x,y,5);R(x-4,y-11,8,11,'#8a8a96');R(x-3,y-12,6,1,'#8a8a96');R(x-4,y-11,1,11,'#6a6a76');R(x-1,y-9,2,6,'#5a5a66');R(x-3,y-7,6,2,'#5a5a66');R(x-4,y-1,8,1,'#4a4a56')},
    flowers(x,y){[[0,0,'#e2484a'],[3,-1,'#ffd84a'],[-3,1,'#f1e7d6'],[1,2,'#b07cff'],[-2,-2,'#e2484a']].forEach(([a,b,c])=>{R(x+a,y+b,1,1,'#3a7a2a');R(x+a,y+b-1,1,1,c)})},
    crystal(x,y,t){const by=y-14+Math.sin(t*2+x)*2;blob(x,y,4,.2);ctx.save();ctx.globalCompositeOperation='lighter';[[0,1],[-1,3],[-2,5],[-2,5],[-1,3],[0,1]].forEach(([o,w],i)=>R(x+o,by+i,w,1,i<3?'#bfe8ff':'#5aa8ff'));ctx.restore()},
    rune(x,y,t){blob(x,y,5);R(x-3,y-12,6,12,'#6a6a76');R(x-3,y-12,6,1,'#8a8a96');ctx.save();ctx.globalCompositeOperation='lighter';const a=0.5+0.5*Math.sin(t*2+x);ctx.fillStyle=`rgba(127,208,255,${a})`;[[0,-10],[-1,-8],[1,-7],[0,-5],[-1,-3]].forEach(([u,v])=>ctx.fillRect(x+u,y+v,1,1));ctx.restore()},
    pillar(x,y){blob(x,y,8);spr(ctx,'column_base',x-8,y-16);R(x-6,y-20,12,4,'#5a5060');R(x-4,y-22,5,2,'#5a5060');R(x+6,y-3,3,2,'#6a6070');R(x-10,y-2,2,2,'#6a6070')},
    skull(x,y){spr(ctx,'skull',x-8,y-13)},
    bones(x,y){ter(ctx,'bones',x-8,y-12)},
    sign(x,y){ter(ctx,'sign',x-8,y-14)},
    pole(x,y,t,c){blob(x,y,4);R(x,y-34,1,34,'#5a3a20');R(x-1,y-35,3,1,'#c8a040');spr(ctx,'wall_banner_'+c,x+1,y-33)},
    pot(x,y,t){blob(x,y,6);R(x-6,y-14,1,14,'#3a2a1e');R(x+5,y-14,1,14,'#3a2a1e');R(x-6,y-14,12,1,'#3a2a1e');R(x-4,y-8,8,5,'#2a2430');R(x-5,y-8,10,1,'#4a4450');
      ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const k=(t*0.6+i/3)%1;ctx.fillStyle=`rgba(255,255,255,${0.35*(1-k)})`;ctx.fillRect(Math.round(x-1+Math.sin(t*2+i)*2),Math.round(y-10-k*12),2,2)}ctx.restore()},
    crates(x,y){blob(x,y,9);ter(ctx,'crate',x-12,y-15);ter(ctx,'crate',x-3,y-15);ter(ctx,'crate',x-8,y-25)},
    barrel(x,y){blob(x,y,6);ter(ctx,'barrel',x-8,y-14)},
    crate(x,y){blob(x,y,6);ter(ctx,'crate',x-8,y-14)},
    mailbox(x,y){blob(x,y,4);R(x,y-10,1,10,'#5a3a20');R(x-3,y-15,7,5,'#c0303a');R(x-3,y-15,7,1,'#e2484a');R(x+3,y-14,1,3,'#ffd84a')},
    fenceH(x,y){ter(ctx,'fence_h',x-8,y-14)},
    fenceV(x,y){ter(ctx,'fence_v',x-8,y-14)},
    // 小屋：牆、門、窗（晚上亮燈）、花箱、斜屋頂、煙囪
    house(x,y,t,st){const wood=st.wall==='wood',wl=wood?'#9a6436':'#8e8278',wd=wood?'#6e4424':'#6a6058',rf=st.roof,rd=st.roofD;blob(x,y+1,24,.3);
      R(x-20,y-21,40,21,wl);for(let i=0;i<40;i+=wood?4:8)R(x-20+i,y-21,1,21,wd);if(!wood)for(let j=3;j<21;j+=5)R(x-20,y-21+j,40,1,wd);
      R(x-21,y-3,42,3,'#4a4250');R(x-5,y-14,10,14,'#3a2414');R(x-4,y-13,8,13,'#6a4424');R(x-4,y-13,8,1,'#8a5a32');R(x+2,y-7,1,1,'#ffd84a');
      const wc=NIGHT>0.25?`rgb(255,${200+Math.round(20*Math.sin(t*2+x))},110)`:'#9fd0e8';
      [x-16,x+8].forEach(wx=>{R(wx-1,y-17,10,9,'#3a2a1e');R(wx,y-16,8,7,wc);R(wx+3,y-16,1,7,'#3a2a1e');R(wx,y-13,8,1,'#3a2a1e');if(NIGHT<=0.25)R(wx+1,y-15,2,1,'#e8f6ff');
        R(wx-1,y-8,10,2,'#7a4e2a');[[0,'#e2484a'],[2,'#ffd84a'],[4,'#f1e7d6'],[6,'#e2484a']].forEach(([o,c])=>{R(wx+o,y-10,1,2,'#3a7a2a');R(wx+o,y-11,2,1,c)})});
      R(x+9,y-47,6,14,'#6a5a5a');R(x+8,y-48,8,2,'#4a3e3e');
      for(let i=0;i<20;i++){const w=52-i*2.6,c=(Math.floor(i/3)%2)?rf:rd;R(x-w/2,y-22-i,w,1,c);R(x-w/2,y-22-i,1,1,'#2a1a1a');R(x+w/2-1,y-22-i,1,1,'#2a1a1a')}
      R(x-27,y-22,54,2,'#2a1a1a');R(x-1,y-43,2,2,rd)},
    well(x,y,t){blob(x,y,11);R(x-10,y-9,20,9,'#8a8a96');for(let i=0;i<20;i+=5)R(x-10+i,y-9,1,9,'#6a6a76');R(x-10,y-9,20,1,'#b0b0bc');R(x-8,y-12,16,3,'#24406a');R(x-6,y-12,4,1,'#4a78b0');
      R(x-10,y-26,2,17,'#5a3a20');R(x+8,y-26,2,17,'#5a3a20');for(let i=0;i<6;i++)R(x-13+i,y-27-i,26-i*2,1,i%2?'#a03a2a':'#c04a32');R(x-1,y-24,1,7,'#b8a888');R(x-3,y-18,6,4,'#7a4e2a')},
    garden(x,y,t){for(let r=0;r<4;r++){R(x-22,y-14+r*5,44,3,'#6a4426');R(x-22,y-14+r*5,44,1,'#8a5a32');for(let i=0;i<10;i++){const sx=x-20+i*4+(r%2),sy=y-15+r*5;
        if((i+r)%5===2){R(sx,sy-1,3,3,'#e8822a');R(sx+1,sy-2,1,1,'#3a7a2a')}else{const h=1+((i*7+r*3)%3);R(sx+1,sy-h,1,h,'#4fa046');R(sx,sy-h,1,1,'#62b84f');R(sx+2,sy-h+1,1,1,'#62b84f')}}}},
    laundry(x,y,t,w){R(x-1,y-20,2,20,'#5a3a20');R(x+w-1,y-20,2,20,'#5a3a20');blob(x,y,3);blob(x+w,y,3);
      const C=['#e2484a','#f1e7d6','#4fa4e0','#ffd84a','#b07cff'];for(let i=0;i<=w;i+=2){const sag=Math.sin(i/w*Math.PI)*4;R(x+i,y-19+sag,2,1,'#d8cfc0')}
      for(let k=0;k<4;k++){const cx=x+6+k*(w-12)/3,sag=Math.sin((cx-x)/w*Math.PI)*4,sw=Math.round(Math.sin(t*2.2+k)*1.2);ctx.fillStyle=C[k%C.length];
        ctx.beginPath();ctx.moveTo(cx-3,y-18+sag);ctx.lineTo(cx+3,y-18+sag);ctx.lineTo(cx+3+sw,y-10+sag);ctx.lineTo(cx-3+sw,y-10+sag);ctx.fill();R(cx-1,y-19+sag,2,1,'#5a3a20')}},
    dock(x,y,t,len){R(x,y-7,len,8,'#7a4e2a');for(let i=0;i<len;i+=4)R(x+i,y-7,1,8,'#5a3a20');R(x,y-7,len,1,'#a06a3a');R(x,y+1,len,1,'rgba(0,0,0,.3)');[0,len-3].forEach(o=>{R(x+o,y-9,3,12,'#4a2e18')});
      R(x+len-8,y-12,1,5,'#3a2a1e');R(x+len-11,y-13,4,1,'#3a2a1e')},
    boat(x,y,t){const b=Math.round(Math.sin(t*1.8)*1),yy=y+b;ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x-13,yy+2,26,1);
      R(x-11,yy-4,22,5,'#7a4e2a');R(x-12,yy-5,24,2,'#a06a3a');R(x-9,yy+1,18,1,'#4a2e18');R(x-8,yy-4,1,4,'#5a3a20');R(x+6,yy-4,1,4,'#5a3a20');R(x-2,yy-8,1,5,'#c8a878');R(x-6,yy-7,9,1,'#c8a878')},
    flowerbed(x,y,t){R(x-9,y-5,18,6,'#5a3a24');R(x-9,y-5,18,1,'#7a4e2a');const C=['#e2484a','#ffd84a','#b07cff','#f1e7d6','#ff8ac0'];for(let i=0;i<8;i++){const fx=x-8+i*2+(i%2),fy=y-4+(i%3);R(fx,fy-2,1,3,'#3a7a2a');R(fx,fy-3,2,2,C[i%C.length])}},
    lampPost(x,y,t){blob(x,y,4);R(x,y-24,2,24,'#2a2a34');R(x-2,y-26,6,2,'#2a2a34');R(x-1,y-31,4,5,'#1a1a22');R(x,y-30,2,3,NIGHT>0.2?'#ffe0a0':'#c8c0a8')},
    signboard(x,y,t,txt){blob(x,y,8);R(x-1,y-22,2,22,'#5a3a20');R(x-10,y-30,20,9,'#7a4e2a');R(x-10,y-30,20,1,'#a06a3a');R(x-9,y-29,18,7,'#8a5a32');R(x-6,y-27,12,1,'#3a2414');R(x-4,y-25,8,1,'#3a2414')},
  };
  function buildDecor(){
    const L=(dx,dy,r,rgb,a)=>[dx,dy,r,rgb,a];
    // 篝火廣場：圍坐的原木、煮湯的鍋、四角的燈柱
    [[14.6,12.7],[17.4,12.7],[14.9,14.3]].forEach(([a,b])=>add(X(a),Y(b),5,D.log));
    add(X(17.6),Y(14.3),5,D.pot);
    add(X(12.7),Y(11.2),3,D.post,L(X(12.7)+3,Y(11.2)-18,40,[255,190,110],0.8));add(X(19.6),Y(15.6),3,D.post,L(X(19.6)+3,Y(15.6)-18,40,[255,190,110],0.8));
    // 任務告示板：公會旗、燈柱、長椅、信箱、成堆的委託書
    add(X(14.3),Y(7.4),3,(x,y,t)=>D.pole(x,y,t,'yellow'));
    add(X(10.3),Y(8.2),3,D.post,L(X(10.3)+3,Y(8.2)-18,42,[255,190,110],0.8));
    add(X(10.7),Y(9.8),[9,2],D.bench);add(X(9.6),Y(7.6),4,D.mailbox);under.push((t)=>D.scrolls(X(13.5),Y(8.6)));add(X(13.8),Y(9.4),7,D.crates);
    // 修練祭壇：書架、浮空水晶、符文石、蠟燭圈
    add(X(23.7),Y(5),8,D.shelf);add(X(20.1),Y(5.3),4,D.rune);add(X(24.4),Y(6.9),4,D.rune);
    add(X(19.4),Y(7.2),3,D.crystal,L(X(19.4),Y(7.2)-14,30,[120,200,255],0.7));add(X(25),Y(4.6),3,D.crystal,L(X(25),Y(4.6)-14,30,[120,200,255],0.7));
    for(let i=0;i<6;i++){const a=i/6*TAU+0.3,cx=X(21)-4+Math.cos(a)*17,cy=Y(6)-4+Math.sin(a)*8;under.push(t=>D.candle(cx,cy,t));decoLights.push(L(cx,cy-4,14,[255,180,90],0.5))}
    // 地牢入口：斷柱、骷髏、骨頭、警告牌、懸崖上的紅旗
    add(X(4.2),Y(4.4),7,D.pillar);add(X(10.1),Y(4.5),7,D.pillar);add(X(5.4),Y(5.2),3,D.skull);add(X(9.3),Y(5.4),3,D.bones);add(X(11.3),Y(5.6),4,D.sign);
    under.push(t=>{spr(ctx,'wall_banner_red',4*T,2*T);spr(ctx,'wall_banner_red',10*T,2*T)});
    // 旅行商人：條紋攤位、地毯上的商品、燈柱、木桶
    add(X(36.3),Y(11.4),[16,3],D.stall,L(X(36.3)+9,Y(11.4)-24,40,[255,200,120],0.8));
    under.push(t=>D.rugGoods(X(34),Y(13.4),t));add(X(33.4),Y(12),3,D.post,L(X(33.4)+3,Y(12)-18,42,[255,190,110],0.8));
    add(X(38),Y(12.8),6,D.barrel);add(X(38.3),Y(11.6),6,D.crate);
    [[33,10],[34,10],[38,10]].forEach(([a,b])=>add(X(a),Y(b)-4,[8,1.5],D.fenceH));
    // 營地工頭：工作台、木材堆、原木、施工中的木架、推車
    add(X(9.7),Y(12.5),[12,2.5],D.workbench);add(X(5.9),Y(12.3),8,D.logs);add(X(6.1),Y(14.4),8,D.planks);add(X(4.4),Y(12.9),8,D.frame);add(X(8.3),Y(14.5),6,D.barrow);
    // 冒險日誌：書桌、書架、捲軸、燈柱
    add(X(12.4),Y(19.1),[10,2.5],D.desk,L(X(12.4)-8,Y(19.1)-12,26,[255,190,110],0.7));add(X(13.8),Y(18.2),8,D.shelf);under.push(t=>D.scrolls(X(10.2),Y(20)));
    add(X(10.2),Y(18.3),3,D.post,L(X(10.2)+3,Y(18.3)-18,40,[255,190,110],0.8));
    under.push(t=>{R(X(10.6)-12,Y(19.4)-4,30,8,'#4a2a5a');R(X(10.6)-11,Y(19.4)-3,28,6,'#6a3a7a');R(X(10.6)-12,Y(19.4)-4,30,1,'#c8a040')});
    // 英靈碑：墓碑、花、蠟燭
    [[20.6,18.5],[23.4,18.5],[20.3,20.3],[23.7,20.3]].forEach(([a,b])=>{add(X(a),Y(b),5,D.grave);under.push(()=>D.flowers(X(a)+5,Y(b)+1))});
    [[-9,3],[9,3],[-5,6],[5,6]].forEach(([a,b])=>{const cx=X(22)+a,cy=Y(19)+b;under.push(t=>D.candle(cx,cy,t));decoLights.push(L(cx,cy-4,14,[255,180,90],0.55))});
    // 新兵訓練場：柵欄圍起的沙地、稻草人、兵器架、標靶、乾草堆、軍旗
    [2,3,4,8,9].forEach(x=>add(X(x),Y(16)-4,[8,1.5],D.fenceH));for(let x=2;x<=9;x++)add(X(x),Y(22)-4,[8,1.5],D.fenceH);
    for(let y=17;y<=21;y++){add(X(2)-6,Y(y)-4,[1.5,8],D.fenceV);add(X(9)+6,Y(y)-4,[1.5,8],D.fenceV)}
    [[4,18.4],[6.6,18.1],[7.9,19.8]].forEach(([a,b])=>add(X(a),Y(b),5,D.dummy));
    add(X(3.6),Y(21.2),[12,2.5],D.rack);add(X(6),Y(21.2),7,D.hay);add(X(8),Y(21.3),6,D.target);
    add(X(7.6),Y(15.3),3,(x,y,t)=>D.pole(x,y,t,'red'));
    [[4.55,16.5],[7.45,16.5],[2.6,19.6],[8.4,17.2]].forEach(([a,b])=>add(X(a),Y(b),3,D.post,L(X(a)+3,Y(b)-18,48,[255,180,100],0.85)));
    // 東岸農舍：紅屋頂木屋、菜園、稻草人
    const H1={x:X(36.3),y:Y(7.2),wall:'wood',roof:'#b04a32',roofD:'#8a3424'},H2={x:X(36),y:Y(20.4),wall:'stone',roof:'#3a6aa8',roofD:'#2a4e80'},H3={x:X(18),y:Y(23.2),wall:'wood',roof:'#6a8a3a',roofD:'#4e6a2a'};
    HOUSES.push(H1,H2,H3);
    HOUSES.forEach(h=>{add(h.x,h.y,[21,3],(x,y,t)=>D.house(x,y,t,h));[h.x-12,h.x+12].forEach(wx=>decoLights.push(L(wx,h.y-12,30,[255,190,110],0.85)))});
    under.push(t=>D.garden(X(34),Y(9.4),t));add(X(32.9),Y(8.4),5,D.dummy);
    // 南岸石屋：曬衣繩、花圃；河邊碼頭與小船
    add(X(33.5),Y(22.9),[1.5,1.5],(x,y,t)=>D.laundry(x,y,t,48));under.push(t=>D.flowerbed(X(34.2),Y(21.4),t));under.push(t=>D.flowerbed(X(37.8),Y(21.4),t));
    under.push(t=>D.dock(X(30)+4,Y(21)-2,t,24));under.push(t=>D.boat(X(31.4),Y(22.6),t));
    // 南邊小酒館：招牌、木桶、長椅、路燈
    add(X(21.2),Y(23.3),4,(x,y,t)=>D.signboard(x,y,t));add(X(15),Y(23.1),6,D.barrel);add(X(14.4),Y(22.4),6,D.crate);add(X(20.6),Y(21.7),[9,2],D.bench);
    under.push(t=>D.flowerbed(X(16.3),Y(23.5),t));
    // 水井、路燈、花圃
    add(X(25.6),Y(20.2),[9,3],D.well);
    [[24.4,14.8],[27.6,17.4],[13.4,17.8],[33.4,14.6]].forEach(([a,b])=>add(X(a),Y(b),3,D.lampPost,L(X(a)+1,Y(b)-28,46,[255,214,150],0.9)));
    under.push(t=>D.flowerbed(X(20.3),Y(12.2),t));under.push(t=>D.flowerbed(X(11.6),Y(15.6),t));
  }
  const HOUSES=[];
  // 懸崖上的藤蔓與青苔（預先畫進地面）
  function drawIvy(x){let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let i=0;i<46;i++){const cx=Math.floor(r()*MW*T);if(Math.abs(cx-7*T)<40||cx>WF.x0*T-12&&cx<(WF.x1+1)*T+12||Math.abs(cx-5*T-8)<8||Math.abs(cx-9*T-8)<8)continue;
      const len=8+Math.floor(r()*30),c=r()<0.5?'#3f7a2e':'#4f9a3a';let px=cx;for(let k=0;k<len;k++){px+=r()<0.25?(r()<0.5?-1:1):0;x.fillStyle=c;x.fillRect(px,T+8+k,1,1);if(r()<0.18){x.fillStyle='#62b84f';x.fillRect(px+(r()<0.5?-1:1),T+8+k,1,1)}}}
    for(let i=0;i<120;i++){const cx=Math.floor(r()*MW*T);if(cx>WF.x0*T-6&&cx<(WF.x1+1)*T+6)continue;x.fillStyle=r()<0.5?'rgba(80,140,60,.55)':'rgba(60,110,50,.5)';x.fillRect(cx,T*4-2-Math.floor(r()*3),2+Math.floor(r()*4),1)}}

  /* ---------- 預先繪製地面 ---------- */
  const ground=document.createElement('canvas');ground.width=MW*T;ground.height=MH*T;
  const waterTiles=[],grassCells=[];let waterClip=null,reflProps=[];
  function buildGround(){
    const x=ground.getContext('2d');x.imageSmoothingEnabled=false;
    for(let y=0;y<MH;y++)for(let xx=0;xx<MW;xx++){const v=at(xx,y),px=xx*T,py=y*T;
      const base=v==='g2'?'grass_b':v==='lit'?'grass_lit':v==='flowers'?'grass_flowers':v==='tall'?'grass_b':'grass';
      if(v==='top'){ter(x,'grass_c',px,py);if((xx*7+y*3)%5===0)ter(x,'bush',px,py)}
      else if(v==='cliff'){ter(x,y===2?'wall_top':'wall_brick',px,py);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px,py,T,T)}
      else if(v==='plaza'){ter(x,(xx+y)%3?'flagstone':'flagstone_b',px,py)}
      else if(v==='cobble'||v==='dirt'||v==='sand'){ter(x,'grass',px,py);x.globalAlpha=0.92;ter(x,v,px,py);x.globalAlpha=1}
      else if(v==='flag'){ter(x,(xx*3+y)%4?'flagstone':'flagstone_b',px,py)}
      else if(v==='p'){ter(x,'grass',px,py);const m=['n','e','s','w'].filter((d,i)=>{const[a,b]=[[0,-1],[1,0],[0,1],[-1,0]][i];const n=at(xx+a,y+b);return n==='p'||n==='plaza'||n==='bridge'||n==='dungeon'}).join('');ter(x,'path_'+(m||'x'),px,py)}
      else if(v==='w'||v==='fall'||v==='bridge'){waterTiles.push({x:px,y:py,v,m:waterMask(xx,y)})}
      else ter(x,base,px,py);
      if(v==='tall'){const C=['#2f6e2e','#3f8a3a','#4fa046','#62b84f','#4fa046'];let sd=xx*131+y*71;const r2=()=>(sd=(sd*16807+7)%2147483647)/2147483647;
        grassCells.push({x:px,y:py,bend:0,vel:0,ph:r2()*6,bl:[...Array(13)].map(()=>({x:px+Math.floor(r2()*16),y:py+6+Math.floor(r2()*10),h:5+Math.floor(r2()*5),c:C[Math.floor(r2()*C.length)]}))})}
    }
    // 草地細節：深淺色塊、小石子、小花，讓大片草地不單調
    {let sd=91;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;const gg=v=>v==='g'||v==='g2'||v==='lit'||v==='flowers'||v==='tall';
      for(let i=0;i<70;i++){const cx=r()*MW*T,cy=4*T+r()*(MH-4)*T;if(!gg(at(Math.floor(cx/T),Math.floor(cy/T))))continue;const rr=10+r()*22,dk=r()<0.6;
        for(let k=0;k<rr*rr*0.5;k++){const a=r()*TAU,d=Math.sqrt(r())*rr,px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d*0.7;if(!gg(at(Math.floor(px/T),Math.floor(py/T))))continue;x.fillStyle=dk?'rgba(20,70,30,.16)':'rgba(255,250,170,.08)';x.fillRect(Math.round(px),Math.round(py),2,1)}}
      for(let i=0;i<260;i++){const px=Math.floor(r()*MW*T),py=Math.floor(4*T+r()*(MH-4)*T);if(!gg(at(Math.floor(px/T),Math.floor(py/T))))continue;const k=r();
        if(k<0.45){x.fillStyle='#8a8a7a';x.fillRect(px,py,1+(k<0.15?1:0),1);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px,py+1,1,1)}
        else if(k<0.8){x.fillStyle=['#f1e7d6','#ffd84a','#e2484a','#b07cff'][Math.floor(r()*4)];x.fillRect(px,py,1,1);x.fillStyle='#3a7a2a';x.fillRect(px,py+1,1,1)}
        else{x.fillStyle='#2f6e2e';x.fillRect(px,py,1,2);x.fillRect(px+2,py+1,1,1)}}}
    drawIvy(x);
    // 水面裁切範圍（倒影只畫在水上）
    waterClip=new Path2D();waterTiles.forEach(w=>{if(w.v==='w')waterClip.rect(w.x,w.y,T,T)});
    const wet=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);for(let dy=0;dy<=3;dy++)for(let dx=-1;dx<=1;dx++)if(at(tx+dx,ty+dy)==='w')return true;return false};
    reflProps=props.filter(p=>!p.draw&&wet(p.x,p.y));
    // 環境遮蔽：懸崖腳下的陰影
    const ao=x.createLinearGradient(0,4*T,0,4*T+24);ao.addColorStop(0,'rgba(12,10,34,.5)');ao.addColorStop(1,'rgba(12,10,34,0)');x.fillStyle=ao;x.fillRect(0,4*T,MW*T,24);
  }
  function waterMask(xx,y){const w=v=>v==='w'||v==='fall'||v==='bridge';return['n','e','s','w'].filter((d,i)=>{const[a,b]=[[0,-1],[1,0],[0,1],[-1,0]][i];const n=at(xx+a,y+b);return w(n)||n==='X'||n==='top'&&y<=4}).join('')}

  /* ---------- 輸入：WASD、點擊地面移動、點 NPC 互動、手把 ---------- */
  const active=()=>started&&!document.body.classList.contains('infight')&&$('sheetBg').classList.contains('hidden')&&!document.querySelector('.modal-bg');
  addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(k==='escape'&&!$('sheetBg').classList.contains('hidden')&&!document.querySelector('.modal-bg')){closeSheet();return}
    if(!active())return;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
    keys[k]=true;if((k==='e'||k==='f'||k==='enter'||k===' ')&&!e.repeat)interact();
  });
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
  addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
  const toWorld=(cx,cy)=>{const r=cv.getBoundingClientRect();return{x:(cx-r.left)/r.width*W+cam.x,y:(cy-r.top)/r.height*H+cam.y}};
  let dlg=null;const inDlg=(cx_,cy_)=>{if(!dlg||!near)return false;const r=cv.getBoundingClientRect(),x=(cx_-r.left)/r.width*W,y=(cy_-r.top)/r.height*H;return x>=dlg.x&&x<=dlg.x+dlg.w&&y>=dlg.y&&y<=dlg.y+dlg.h};
  const stationAt=w=>ST.find(s=>Math.hypot(w.x-s.x,w.y-(s.y-10))<20)||PM.list.find(m=>!m.dying&&Math.hypot(w.x-m.x,w.y-(m.y-9))<12*m.sc);
  cv.addEventListener('mousedown',e=>{if(!active())return;if(inDlg(e.clientX,e.clientY)){interact();return}const w=toWorld(e.clientX,e.clientY),s=stationAt(w);
    if(s){if(Math.hypot(P.x-s.x,P.y-s.y)<34){near=s;interact()}else goTo(s.x,s.y+12,s)}else goTo(w.x,w.y)});
  cv.addEventListener('mousemove',e=>{const w=toWorld(e.clientX,e.clientY);cv.style.cursor=stationAt(w)?'pointer':'default'});
  cv.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];touch.on=true;touch.id=t.identifier;touch.ox=touch.mx=t.clientX;touch.oy=touch.my=t.clientY},{passive:false});
  cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===touch.id){touch.mx=t.clientX;touch.my=t.clientY}},{passive:false});
  cv.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(t.identifier===touch.id){touch.on=false;if(Math.hypot(touch.mx-touch.ox,touch.my-touch.oy)<10){if(inDlg(t.clientX,t.clientY)){interact();return}const w=toWorld(t.clientX,t.clientY),s=stationAt(w);if(s)goTo(s.x,s.y+12,s);else goTo(w.x,w.y)}}});
  let padA=false;
  function interact(){if(!near)return;P.tx=null;P.auto=null;if(near.pm)return pmModal(near);if(near.id==='quests')state.flags.board=true;if(near.id==='train')return trainModal();openSheet(near.id)}
  function trainModal(){const done=!!state.dungeon.cleared.tut;
    modal(`<h2>⚔ 新兵訓練場</h2><p>教官格雷：「${done?'又來複習啦？隨時歡迎。':'菜鳥！進地牢之前，先在這裡把基本功練好！'}」<br><br>
      10 個課題：移動、攻擊、連擊、蓄力重擊、翻滾、格擋、完美彈反、閃避紅光、戰技與補血、實戰。<br>每完成一個課題，下一間的門才會打開。<b>不消耗挑戰券</b>${done?'。':`；首次完成 +${TRAIN.reward.exp} EXP・+${TRAIN.reward.gold} G・🎫 挑戰券 +1，並解鎖 1-1。`}</p>`,
      [{t:done?'再練一次':'開始訓練',fn:()=>{startDungeon('tut')}},{t:'等一下',cls:'ghost'}])}

  /* ---------- 碰撞 ----------
   * 地形（懸崖、水）用格子；樹、擺設、NPC 用貼地的橢圓「腳印」，撞到時把角色沿表面推開，
   * 所以會順著邊緣滑過去，不會卡在轉角。點擊移動改用 A* 尋路，會繞過障礙物。 */
  const CORN=[[-1,-1],[1,-1],[-1,1],[1,1]];
  const tileHit=(x,y)=>CORN.some(([a,b])=>blocked(Math.floor((x+a*P.hw)/T),Math.floor((y+b*P.hh)/T)));
  let OBS=[];
  function obstacles(){const o=[];
    for(const p of props)o.push([p.x,p.y-1,p.rx||Math.max(3,p.r-1.5),p.ry||Math.max(2,p.r*0.4)]);
    for(const s of ST)if(s.npc)o.push([s.x,s.y,3.5,2]);
    o.push([tx_(16),ty_(13)-2,6,2.5],[tx_(22),ty_(19)-1,6,2.5],[tx_(21)-4,ty_(6)-5,6,2.5]);
    if(state&&state.camp)for(const id in FAC)if(state.camp[id])o.push([FAC[id].x,FAC[id].y-4,9,3.5]);
    return o}
  function inObs(x,y){for(const[ox,oy,rx,ry]of OBS){const dx=(x-ox)/(rx+P.hw),dy=(y-oy)/(ry+P.hh);if(dx*dx+dy*dy<1)return true}return false}
  function pushOut(){for(let it=0;it<3;it++){let moved=false;
    for(const[ox,oy,rx,ry]of OBS){const ex=rx+P.hw,ey=ry+P.hh,dx=(P.x-ox)/ex,dy=(P.y-oy)/ey,d=Math.hypot(dx,dy);if(d>=1)continue;
      const nx=d<1e-3?P.x:ox+dx/d*ex*1.002,ny=d<1e-3?oy+ey:oy+dy/d*ey*1.002;if(!tileHit(nx,ny)){P.x=nx;P.y=ny;moved=true}}
    if(!moved)break}}
  function move(mx,my){
    if(!tileHit(P.x+mx,P.y))P.x+=mx;else if(mx){for(const k of[2,-2,4,-4,6,-6])if(!tileHit(P.x+mx,P.y+k)){P.y+=Math.sign(k)*Math.min(Math.abs(mx),1);break}}
    if(!tileHit(P.x,P.y+my))P.y+=my;else if(my){for(const k of[2,-2,4,-4,6,-6])if(!tileHit(P.x+k,P.y+my)){P.x+=Math.sign(k)*Math.min(Math.abs(my),1);break}}
    pushOut()}
  // A* 尋路（8px 格、八方向）
  const GS=8,GW=MW*2,GH=MH*2;
  const freeAt=(x,y)=>!tileHit(x,y)&&!inObs(x,y);
  function los(ax,ay,bx,by){const n=Math.ceil(Math.hypot(bx-ax,by-ay)/3);for(let i=1;i<=n;i++){const k=i/n;if(!freeAt(ax+(bx-ax)*k,ay+(by-ay)*k))return false}return true}
  function findPath(tx,ty){OBS=obstacles();
    const ok=new Uint8Array(GW*GH);for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)ok[y*GW+x]=freeAt(x*GS+4,y*GS+4)?1:0;
    const sx=Math.max(0,Math.min(GW-1,Math.floor(P.x/GS))),sy=Math.max(0,Math.min(GH-1,Math.floor(P.y/GS)));let gx=Math.floor(tx/GS),gy=Math.floor(ty/GS);
    if(!(gx>=0&&gy>=0&&gx<GW&&gy<GH&&ok[gy*GW+gx])){let best=null,bd=1e9;
      for(let r=1;r<10&&!best;r++)for(let y=gy-r;y<=gy+r;y++)for(let x=gx-r;x<=gx+r;x++){if(x<0||y<0||x>=GW||y>=GH||!ok[y*GW+x])continue;const d=Math.hypot(x-gx,y-gy);if(d<bd){bd=d;best=[x,y]}}
      if(!best)return null;[gx,gy]=best}
    const N=GW*GH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),shut=new Uint8Array(N),heap=[];
    const push=(f,i)=>{heap.push([f,i]);let c=heap.length-1;while(c>0){const p=(c-1)>>1;if(heap[p][0]<=heap[c][0])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p}};
    const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){const l=c*2+1,r=l+1;let m=c;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m}}return top};
    const s0=sy*GW+sx,goal=gy*GW+gx;g[s0]=0;push(0,s0);let found=false,iter=0;
    while(heap.length&&iter++<6000){const[,i]=pop();if(shut[i])continue;shut[i]=1;if(i===goal){found=true;break}const x=i%GW,y=(i/GW)|0;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const j=ny*GW+nx;if(!ok[j]||shut[j])continue;
        if(dx&&dy&&(!ok[y*GW+nx]||!ok[ny*GW+x]))continue;const ng=g[i]+(dx&&dy?1.414:1);if(ng<g[j]){g[j]=ng;from[j]=i;push(ng+Math.hypot(nx-gx,ny-gy),j)}}}
    if(!found)return null;
    let pts=[];for(let i=goal;i!==-1&&i!==s0;i=from[i])pts.push({x:(i%GW)*GS+4,y:((i/GW)|0)*GS+4});pts.reverse();
    if(pts.length&&Math.hypot(pts[pts.length-1].x-tx,pts[pts.length-1].y-ty)<6&&freeAt(tx,ty))pts[pts.length-1]={x:tx,y:ty};
    // 拉直路徑：看得到的點就直接走過去
    const out=[];let cx=P.x,cy=P.y,k=0;while(k<pts.length){let far=k;for(let j=pts.length-1;j>k;j--)if(los(cx,cy,pts[j].x,pts[j].y)){far=j;break}out.push(pts[far]);cx=pts[far].x;cy=pts[far].y;k=far+1}
    return out}
  function goTo(x,y,auto){P.auto=auto||null;P.tx=x;P.ty=y;P.path=findPath(x,y);P.stuck=0;if(!P.path||!P.path.length){P.path=null;if(auto&&Math.hypot(P.x-auto.x,P.y-auto.y)<44){near=auto;interact()}else P.tx=null}else{const e=P.path[P.path.length-1];P.tx=e.x;P.ty=e.y}}

  /* ---------- 時間（現實時鐘） ---------- */
  function daylight(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;
    const DAY=[255,250,242],DUSK=[255,166,116],DAWN=[238,194,206],NIGHT=[56,64,122],mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
    let amb,name,night;
    if(h>=7&&h<17){amb=DAY;name='白天';night=0}
    else if(h>=17&&h<19){const k=(h-17)/2;amb=k<0.5?mix(DAY,DUSK,k*2):mix(DUSK,NIGHT,(k-0.5)*2);name='黃昏';night=k*0.72}
    else if(h>=5&&h<7){const k=(h-5)/2;amb=k<0.5?mix(NIGHT,DAWN,k*2):mix(DAWN,DAY,(k-0.5)*2);name='清晨';night=(1-k)*0.72}
    else{amb=NIGHT;name='夜晚';night=0.72}
    // 太陽：早上影子朝西、傍晚朝東，越接近日出日落影子越長越淡
    let sun=null;if(h>=6&&h<18.5){const k=(h-12.25)/6.25;sun={vx:k*1.3,vy:0.42+Math.abs(k)*0.6,a:0.5*(1-Math.abs(k)*0.35)}}
    return{amb,name,night,sun,warm:(h>=15.5&&h<19)||(h>=5&&h<8.5)}}

  /* ---------- 更新 ---------- */
  function update(dt){
    OBS=obstacles();
    P.t+=dt;lineT+=dt;const DL=daylight();
    let mx=0,my=0;
    const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g):null;
    if(active()){
      mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
      if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(Math.hypot(ax,ay)>0.25){mx=ax;my=ay}const a=gp.buttons[0]&&gp.buttons[0].pressed;if(a&&!padA)interact();padA=a}
      if(touch.on){const dx=touch.mx-touch.ox,dy=touch.my-touch.oy,l=Math.hypot(dx,dy);if(l>10){mx=dx/l;my=dy/l;P.tx=null;P.path=null}}
      if(mx||my){P.tx=null;P.auto=null;P.path=null}
      else if(P.path){const n=P.path[0],dx=n.x-P.x,dy=n.y-P.y,l=Math.hypot(dx,dy);
        if(l<2.5){P.path.shift();if(!P.path.length){P.path=null;P.tx=null;if(P.auto){const a=P.auto;P.auto=null;if(Math.hypot(P.x-a.x,P.y-a.y)<44){near=a;interact()}}}}else{mx=dx/l;my=dy/l}}
    }
    const l=Math.hypot(mx,my);P.moving=l>0.1;
    if(P.moving){if(l>1){mx/=l;my/=l}if(mx)P.face=mx<0?-1:1;const bx=P.x,by=P.y;move(mx*84*dt,my*84*dt);if(P.path){if(Math.hypot(P.x-bx,P.y-by)<0.3){P.stuck+=dt;if(P.stuck>0.35){P.stuck=0;if(P.tx!=null&&!P.retried){P.retried=true;goTo(P.tx,P.ty,P.auto)}else{P.path=null;P.tx=null;P.retried=false}}}else{P.stuck=0}}
      hintA=Math.max(0,hintA-dt*0.12);P.stepT-=dt;if(P.stepT<=0){P.stepT=0.32;const g=at(Math.floor(P.x/T),Math.floor(P.y/T));AUDIO.play(g==='plaza'||g==='bridge'?'step':'grass',g==='bridge'?0.35:0.25)}}
    near=null;let bd=26;for(const s of ST){const d=Math.hypot(P.x-s.x,P.y-s.y-6);if(d<bd){bd=d;near=s}}
    for(const m of PM.list){if(m.dying||m.born<1)continue;const d=Math.hypot(P.x-m.x,P.y-m.y-4);if(d<bd){bd=d;near=m}}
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
    // 高草：被角色撥開（彈簧回彈），走過時飄出草屑
    for(const c of grassCells){const dx=c.x+8-P.x,dy=c.y+10-P.y;if(Math.abs(dx)>40||Math.abs(dy)>40){if(c.bend||c.vel){c.vel+=(-c.bend)*50*dt-c.vel*7*dt;c.bend+=c.vel*dt;if(Math.abs(c.bend)<0.01&&Math.abs(c.vel)<0.01)c.bend=c.vel=0}continue}
      const d=Math.hypot(dx,dy*1.3),tg=d<15?(dx>=0?1:-1)*(1-d/15)*1.7:0;c.vel+=(tg-c.bend)*70*dt-c.vel*8*dt;c.bend+=c.vel*dt;
      if(P.moving&&d<11&&Math.random()<0.12)leaves.push({x:c.x+4+Math.random()*8,y:c.y+6+Math.random()*6,vx:(dx>=0?1:-1)*rnd(8,22),vy:-rnd(10,24),life:rnd(0.4,0.8),c:pick(['#62b84f','#8fd06a','#4fa046'])})}
    updateLife(dt,P.t);pmUpdate(dt);
    leaves.forEach(l=>{l.x+=l.vx*dt;l.y+=l.vy*dt;l.vy+=40*dt;l.vx*=0.95;l.life-=dt});leaves=leaves.filter(l=>l.life>0);
    // 鏡頭：與幀率無關的指數平滑
    const ck=1-Math.exp(-dt*7);cam.x+=(Math.max(0,Math.min(MW*T-W,P.x-W/2))-cam.x)*ck;cam.y+=(Math.max(0,Math.min(MH*T-H,P.y-H/2-8))-cam.y)*ck;
    // 環境音：瀑布／河流音量跟距離走；白天有鳥叫；營火劈啪
    const dW=Math.hypot(P.x-(WF.x0+1.5)*T,P.y-4*T);let dR=999;for(const w of waterTiles){const d=Math.hypot(P.x-w.x-8,P.y-w.y-8);if(d<dR)dR=d}
    AUDIO.ambient('river',0.5*Math.max(0.15*Math.max(0,1-dR/240),0.9*Math.max(0,1-dW/260)));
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
  // 倒影：逐行上下翻轉，並依高度加上水波左右擺動
  function reflect(img,sx,sy,w,h,fx,fy,flip,t,a=0.32){ctx.save();ctx.globalAlpha=a;ctx.translate(Math.round(fx),0);if(flip)ctx.scale(-1,1);
    for(let j=0;j<h;j++){const dx=Math.round(Math.sin(t*2.4+(fy+j)*0.38)*(0.6+j*0.04));ctx.drawImage(img,sx,sy+h-1-j,w,1,-w/2+dx,Math.round(fy)+j+1,w,1)}ctx.restore()}
  const nearWater=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);for(let dy=0;dy<=3;dy++)for(let dx=-1;dx<=1;dx++)if(at(tx+dx,ty+dy)==='w')return true;return false};
  function drawReflections(t,heroN){if(!waterClip||GFX.low)return;ctx.save();ctx.clip(waterClip);
    // 瀑布倒映在水潭裡：往下延伸、往上流動的亮紋
    const x0=WF.x0*T,x1=(WF.x1+1)*T,y0=(WF.y1+1)*T;const g=ctx.createLinearGradient(0,y0,0,y0+44);g.addColorStop(0,'rgba(210,238,255,.5)');g.addColorStop(1,'rgba(200,232,255,0)');ctx.fillStyle=g;ctx.fillRect(x0-2,y0,x1-x0+4,44);
    for(let i=0;i<14;i++){const sx=x0+((i*7.3)%(x1-x0)),len=6+(i%4)*4,sy=y0+44-((t*60+i*29)%(44+len));ctx.fillStyle=`rgba(255,255,255,${0.4*(1-(sy-y0)/44)})`;ctx.fillRect(Math.round(sx+Math.sin(t*3+i)),Math.round(sy),1,len)}
    for(const p of reflProps){const d=TERJ[p.n];if(d)reflect(TER,0,d[0]*16,16,16,p.x,p.y+1,false,t,0.26)}
    for(const s of ST)if(s.npc&&nearWater(s.x,s.y)){const n=fr(s.npc+'_idle',t+s.x*0.01,5),f=ATLAS.f[n];if(f)reflect(IMG,f[0],f[1],f[2],f[3],s.x,s.y,(s.face||1)<0,t)}
    if(nearWater(P.x,P.y)){const f=ATLAS.f[heroN];if(f)reflect(IMG,f[0],f[1],f[2],f[3],P.x,P.y,P.face<0,t,0.36)}
    ctx.restore()}
  // 草叢：每叢 13 根草逐像素畫太耗效能，改成依彎曲程度預先畫好，全部放在同一張圖集裡，每叢每幀只貼一次
  const GA={c:document.createElement('canvas'),n:0};GA.c.width=2040;GA.c.height=2040;GA.x=GA.c.getContext('2d');
  function grassFrame(c,k){const q=Math.max(-24,Math.min(24,Math.round(k*20)));c.fr=c.fr||{};let g=c.fr[q];if(g)return g;
    if(GA.n>=51*85){GA.x.clearRect(0,0,2040,2040);GA.n=0;grassCells.forEach(c=>c.fr=null);c.fr={}}
    const sx=(GA.n%51)*40,sy=Math.floor(GA.n/51)*24,kk=q/20;GA.n++;
    for(const b of c.bl)for(let i=0;i<b.h;i++){const f=i/b.h,ox=Math.round(kk*f*f*b.h*0.9);GA.x.fillStyle=i<2?'#24521f':i===b.h-1?'#9ad870':b.c;GA.x.fillRect(sx+b.x-c.x+12+ox,sy+b.y-c.y+6-i,1,1)}
    return c.fr[q]=[sx,sy]}
  function drawGrass(c,t){const w=Math.sin(t*1.6+c.x*0.045+c.ph)*0.25,[sx,sy]=grassFrame(c,c.bend+w);ctx.drawImage(GA.c,sx,sy,40,24,c.x-12,c.y-6,40,24)}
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
    const S=view.S,wS=Math.min(S,GFX.worldS);PXS=S;
    // cxT：精確到螢幕像素的鏡頭；cx：對齊場景畫布格線的鏡頭，兩者差 (bx,by) 在貼圖時補回，捲動才會絲滑
    const cxT=snap(P.x)-snap(P.x-cam.x),cyT=snap(P.y)-snap(P.y-cam.y),cx=Math.floor(cxT*wS)/wS,cy=Math.floor(cyT*wS)/wS,bx=cx-cxT,by=cy-cyT;
    const ww=(W+1)*wS,wh=(H+1)*wS;if(wcv.width!==ww||wcv.height!==wh){wcv.width=ww;wcv.height=wh}
    ctx=wctx;ctx.setTransform(wS,0,0,wS,0,0);ctx.imageSmoothingEnabled=false;PXS=wS;W++;H++;
    const t=P.t,icx=Math.floor(cx),icy=Math.floor(cy),fox=icx-cx,foy=icy-cy,DL=daylight();
    ctx.fillStyle='#1d3a1a';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate(-cx,-cy);
    ctx.drawImage(ground,0,0);drawWater(t);
    drawReflections(t,fr((state?state.char.hero:'knight_m')+(P.moving?'_run':'_idle'),t,P.moving?10:6));
    // 地牢入口：懸崖上的洞窟與火把
    spr(ctx,'doors_leaf_closed',6*T,2*T);
    // 新手腳印
    const guide=state&&!state.flags.board?{x:tx_(12)+4,y:ty_(8)+6}:state&&!state.dungeon.cleared.tut&&!state.dungeon.cleared.d1?{x:tx_(4)+4,y:ty_(15)+6}:null;
    if(guide){const a={x:tx_(16),y:ty_(13)},b=guide;ctx.save();
      for(let i=1;i<9;i++){const k=i/9,px=a.x+(b.x-a.x)*k+(i%2?3:-3),py=a.y+(b.y-a.y)*k,al=0.35+0.55*Math.max(0,Math.sin(t*4-i*0.7));ctx.fillStyle=`rgba(255,230,120,${al})`;ctx.fillRect(px-2,py-3,4,6);ctx.fillRect(px-1,py+4,2,2)}ctx.restore()}
    NIGHT=DL.night;under.forEach(f=>f(t));drawLifeWater(t);
    if(state)CAMP.forEach(f=>drawFacility(f.id,state.camp[f.id]||0,t));
    // 投影：白天跟著太陽，夜晚由篝火往外投
    const SX=x=>x-icx,SY=y=>y-icy,heroN=fr((state?state.char.hero:'knight_m')+(P.moving?'_run':'_idle'),t,P.moving?10:6);
    // 會動的（NPC、主角）每幀投影；不會動的樹、石頭、柱子只在太陽角度改變時重畫一次到整張地圖大小的圖層
    const casters=[];ST.forEach(s=>{if(s.npc)casters.push([fr(s.npc+'_idle',t+s.x*0.01,5),false,s.x,s.y+1,(s.face||1)<0,0])});
    casters.push([heroN,false,P.x,P.y+1,P.face<0,0]);
    LT.shadowsBegin();let shA=0;if(!GFX.low){
    const vis=(x,y)=>x>cx-60&&x<cx+W+60&&y>cy-40&&y<cy+H+80,day=DL.sun&&DL.night<0.35,F={x:tx_(16),y:ty_(13)};
    const dir=(x,y)=>{if(day)return[DL.sun.vx,DL.sun.vy,1];const dx=x-F.x,dy=y-F.y,d=Math.hypot(dx,dy);if(d<6||d>140)return null;const len=0.35+d/140*0.9;return[dx/d*len,dy/d*len*0.8,1-d/140]};
    shA=day?DL.sun.a*(1-DL.night/0.35):0.55*Math.min(1,DL.night/0.5);
    if(staticCasters.n!==props.length){staticCasters=[];props.forEach(p=>{if(!p.draw)staticCasters.push([p.n,true,p.x,p.y+1,false,0])});
      [[tx_(21)-4,ty_(6)-4],[tx_(22),ty_(19)]].forEach(([x,y])=>{staticCasters.push(['column_base',false,x,y,false,0],['column_mid',false,x,y,false,16],['column_top',false,x,y,false,32])});
      staticCasters.n=props.length;staticSh.c.width=MW*T;staticSh.c.height=MH*T;staticSh.key=null}
    const key=day?Math.round(DL.sun.vx*40)+','+Math.round(DL.sun.vy*40):'night';
    if(staticSh.key!==key){const c=staticSh.c,x=staticSh.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;let ok=true;
      for(const[n,tr,px,py,fl,z]of staticCasters){const d=dir(px,py);if(d&&LT.cast(n,tr,px+d[0]*z,py+d[1]*z,fl,1,d[0],d[1],d[2],x)===false)ok=false}
      staticSh.key=ok?key:null}
    LT.shadowsStatic(staticSh.c,icx,icy);
    for(const[n,tr,x,y,fl,z]of casters){if(!vis(x,y))continue;const d=dir(x,y);if(d)LT.cast(n,tr,SX(x+d[0]*z),SY(y+d[1]*z),fl,1,d[0],d[1],d[2])}
    ctx.save();ctx.setTransform(wS,0,0,wS,0,0);LT.shadowsEnd(ctx,[22,16,48],shA,fox,foy);ctx.restore()}
    const list=[];
    props.forEach(p=>list.push({y:p.y,d:()=>{if(p.draw){p.draw(p.x,p.y,t);return}if(p.big){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(p.x,p.y,7,3,0,0,TAU);ctx.fill();const sw=Math.sin(t*1.5+p.x*0.05)*0.6;ter(ctx,p.n,p.x-8+sw,p.y-15)}else ter(ctx,p.n,p.x-8,p.y-14);if(p.book)spr(ctx,'flask_small_red',p.x-2,p.y-24)}}));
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
    if(!GFX.low)for(const c of grassCells)if(c.x>cx-20&&c.x<cx+W+20&&c.y>cy-20&&c.y<cy+H+20)list.push({y:c.y+14,d:()=>drawGrass(c,t)});
    lifeList(list,t);pmList(list,t);
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());pmDrawFx();drawLifeAir(t);
    leaves.forEach(l=>{ctx.fillStyle=l.c;ctx.globalAlpha=Math.min(1,l.life*2);ctx.fillRect(Math.round(l.x),Math.round(l.y),1,1)});ctx.globalAlpha=1;
    // 水花、火星
    ctx.save();ctx.globalCompositeOperation='lighter';
    spray.forEach(e=>{ctx.fillStyle=`rgba(220,240,255,${Math.min(0.8,e.life)})`;ctx.fillRect(Math.round(e.x),Math.round(e.y),1,1)});
    embers.forEach(e=>{ctx.fillStyle=`rgba(255,${150+Math.floor(e.life*80)},60,${Math.min(1,e.life)})`;ctx.fillRect(Math.round(e.x),Math.round(e.y),1,1)});
    ctx.restore();
    const mist=ctx.createRadialGradient((WF.x0+1.5)*T,4.3*T,2,(WF.x0+1.5)*T,4.3*T,40);mist.addColorStop(0,'rgba(255,255,255,.28)');mist.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=mist;ctx.fillRect((WF.x0-2)*T,2*T,7*T,5*T);
    if(P.path&&P.path.length>1){ctx.fillStyle='rgba(255,230,120,.35)';let px=P.x,py=P.y;for(const n of P.path){const d=Math.hypot(n.x-px,n.y-py);for(let k=6;k<d;k+=6){ctx.fillRect(Math.round(px+(n.x-px)*k/d),Math.round(py+(n.y-py)*k/d),1,1)}px=n.x;py=n.y}}
    if(P.tx!=null){ctx.strokeStyle='rgba(255,230,120,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(P.tx,P.ty,5,2.5,0,0,TAU);ctx.stroke()}
    ctx.restore();
    // 雲影（白天緩緩飄過地面）
    if(!GFX.low&&DL.sun&&DL.night<0.3){for(let i=0;i<4;i++){const span=MW*T+300,x=((i*260+t*7)%span)-150-cx,y=((i*173)%(MH*T))+Math.sin(t*0.05+i)*24-cy;
      ctx.save();ctx.translate(x,y);ctx.scale(1.6,0.8);const g=ctx.createRadialGradient(0,0,0,0,0,70);g.addColorStop(0,'rgba(20,28,64,.15)');g.addColorStop(1,'rgba(20,28,64,0)');ctx.fillStyle=g;ctx.fillRect(-70,-70,140,140);ctx.restore()}}
    // 光照圖：環境色 × 各光源
    const fl=Math.sin(t*7)*0.06+Math.sin(t*13.3)*0.04;
    LT.begin(DL.amb);
    LT.add(SX(tx_(16)),SY(ty_(13)-8),112,[255,166,86],0.88+fl,0.13);
    [5,9].forEach(x=>LT.add(SX(x*T+8),SY(3*T+4),52,[255,148,68],0.8+fl,0.16));
    LT.add(SX(tx_(21)-4),SY(ty_(6)-60),48,[110,190,255],0.7+0.1*Math.sin(t*3),0.2);
    LT.add(SX(tx_(22)),SY(ty_(19)-52),36,[255,214,120],0.6,0.16);
    LT.add(SX((WF.x0+1.5)*T),SY(4.5*T),64,[120,170,255],0.25*DL.night/0.72,0);
    LT.add(SX(P.x),SY(P.y-10),44,[190,200,255],0.25*DL.night/0.72,0);
    if(state&&state.camp&&state.camp.forge)LT.add(SX(FAC.forge.x),SY(FAC.forge.y-8),40,[255,110,60],0.7+fl,0.14);
    flies.forEach(f=>LT.add(SX(f.x),SY(f.y),12,[190,255,120],0.55*Math.min(1,f.life),0.5));
    decoLights.forEach(([x,y,r,c,a])=>LT.add(SX(x),SY(y),r,c,a*(0.4+0.6*Math.min(1,DL.night/0.5))+fl*0.5,0.12));
    LT.apply(ctx,fox,foy);
    // 夜晚：螢火蟲本體
    if(DL.night>0.02){ctx.save();ctx.globalCompositeOperation='lighter';flies.forEach(f=>{const a=0.5+0.5*Math.sin(f.ph*4);ctx.fillStyle=`rgba(220,255,140,${a*Math.min(1,f.life)})`;ctx.fillRect(Math.round(f.x-cx),Math.round(f.y-cy),1,1)});ctx.restore()}
    // 白天：斜射的光束與飄浮的花粉
    if(!GFX.low&&DL.sun&&DL.night<0.4){ctx.save();ctx.globalCompositeOperation='lighter';const col=DL.warm?'255,178,108':'255,244,206',dir=DL.sun.vx>=0?1:-1;
      for(let i=0;i<5;i++){const x0=((i*173+t*3)%(W+300))-150,w=12+(i%3)*10,a=(DL.warm?0.075:0.045)*(0.65+0.35*Math.sin(t*0.5+i*2));
        const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;
        ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x0+w,0);ctx.lineTo(x0+w+dir*H*0.55,H);ctx.lineTo(x0+dir*H*0.55,H);ctx.closePath();ctx.fill()}
      for(let i=0;i<26;i++){const x=((i*97+t*(4+i%5)-cx*0.4)%W+W)%W,y=((i*53+t*(2+i%3)+Math.sin(t*0.9+i)*8-cy*0.4)%H+H)%H;ctx.fillStyle=`rgba(255,240,180,${0.25+0.25*Math.sin(t*2+i)})`;ctx.fillRect(Math.round(x),Math.round(y),1,1)}
      ctx.restore()}
    // 暗角
    {const g=ctx.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,Math.hypot(W,H)*0.6);g.addColorStop(0,'rgba(8,6,20,0)');g.addColorStop(1,`rgba(8,6,20,${0.32+0.2*DL.night})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    W--;H--;ctx=mctx;PXS=S;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(wcv,0,0,ww,wh,Math.round(bx*S),Math.round(by*S),(W+1)*S,(H+1)*S);
    ctx.setTransform(S,0,0,S,0,0);
    drawHUD(t,DL);
    // 互動提示（最上層）
    ctx.save();ctx.translate(-cxT,-cyT);
    if(state&&!state.dungeon.cleared.tut&&near?.id!=='train'){const s=ST.find(s=>s.id==='train'),b=Math.round(Math.sin(t*5)*2);ctx.fillStyle='#0a080d';ctx.fillRect(s.x-2,s.y-36+b,5,9);ctx.fillStyle='#ffd84a';ctx.fillRect(s.x-1,s.y-35+b,3,5);ctx.fillRect(s.x-1,s.y-29+b,3,2)}
    // 靠近時：頭上浮出按鍵圖示；其他站點只顯示描邊名牌
    if(near){const s=near,yy=s.pm?Math.round(s.y-sz(fr(s.npc+'_idle',0,5))[1]*s.sc-10):s.y-(s.npc?30:s.id==='dungeon'?28:s.id==='ach'?60:s.id==='quests'?34:20)+Math.round(Math.sin(t*5)*1.5),key=TOUCH?'👆':'E';
      ctx.fillStyle='#0a080d';ctx.fillRect(s.x-7,yy-13,15,14);ctx.fillStyle='#f1e7d6';ctx.fillRect(s.x-6,yy-12,13,11);ctx.fillStyle='#b8a888';ctx.fillRect(s.x-6,yy-3,13,2);
      ptext(ctx,key,s.x+1,yy-3,{c:'#2a2233',ol:null,shadow:false,align:'center'})}
    pmLabels(t);
    ST.forEach(s=>{if(s===near)return;const d=Math.hypot(P.x-s.x,P.y-s.y);if(d<150){ctx.globalAlpha=Math.min(1,(150-d)/40);ptext(ctx,s.name,s.x,s.y+14,{align:'center',c:'#fff6e0'});ctx.globalAlpha=1}});
    ctx.restore();
    if(near&&active())drawDialog(near,t);else dlg=null;
  }
  // 對話框：底部中央、頭像＋名牌＋打字機效果
  function drawDialog(s,t){const line=s.lines[lineIdx],n=Math.min(line.length,Math.floor(lineT*26)),done=n>=line.length;
    if(done&&lineT>line.length/26+3.2&&s.lines.length>1){lineIdx=(lineIdx+1)%s.lines.length;lineT=0}
    const narrow=W<440,bw=narrow?W-12:Math.min(330,W-162),bh=46,bx=narrow?6:Math.round(Math.max(152,W/2-bw/2)),by=narrow?H-bh-54:H-bh-6;dlg={x:bx,y:by,w:bw,h:bh};const k=Math.min(1,lineT*6),oy=Math.round((1-k)*8);
    ctx.globalAlpha=k;const y=by+oy;
    ctx.fillStyle='rgba(12,10,18,.92)';ctx.fillRect(bx,y,bw,bh);ctx.strokeStyle='#4a3f58';ctx.lineWidth=1;ctx.strokeRect(bx+.5,y+.5,bw-1,bh-1);ctx.fillStyle='#c8a040';ctx.fillRect(bx+2,y+2,bw-4,1);
    [[bx,y],[bx+bw-3,y],[bx,y+bh-3],[bx+bw-3,y+bh-3]].forEach(([a,b])=>{ctx.fillStyle='#f2c14e';ctx.fillRect(a,b,3,3)});
    ctx.fillStyle='#1a1622';ctx.fillRect(bx+5,y+5,36,36);ctx.strokeStyle='#5a4e6e';ctx.strokeRect(bx+5.5,y+5.5,35,35);
    if(s.npc){const nn=fr(s.npc+'_idle',t,5),[w,h]=sz(nn);ctx.save();ctx.beginPath();ctx.rect(bx+6,y+6,34,34);ctx.clip();spr(ctx,nn,bx+23-w,y+40-h*2+(h*2>34?6:0),false,2);ctx.restore()}
    else{const ic={settings:'weapon_knight_sword',dungeon:'doors_leaf_closed',ach:'weapon_golden_sword'}[s.id];if(ic){const[w,h]=sz(ic);const sc=Math.min(2,30/Math.max(w,h));ctx.save();ctx.beginPath();ctx.rect(bx+6,y+6,34,34);ctx.clip();spr(ctx,ic,bx+23-w*sc/2,y+23-h*sc/2,false,sc);ctx.restore()}}
    ptext(ctx,s.name,bx+48,y+15,{grad:['#ffe9a0','#f2c14e']});
    ptext(ctx,line.slice(0,n),bx+48,y+31,{c:'#f1e7d6',ol:null});
    if(done&&Math.floor(t*2.5)%2===0){ctx.fillStyle='#f2c14e';ctx.fillRect(bx+48+Math.ceil(ctx.measureText(line).width)+3,y+25,4,2);ctx.fillRect(bx+49+Math.ceil(ctx.measureText(line).width)+3,y+27,2,2)}
    const hint=TOUCH?'👆 點這裡打開':'E／點擊 打開';ptext(ctx,hint,bx+bw-7,TOUCH?y+15:y+bh-6,{align:'right',c:`rgba(242,193,78,${0.65+0.35*Math.sin(t*4)})`,ol:null,shadow:false});
    ctx.globalAlpha=1}
  function drawHUD(t,DL){
    if(!state)return;const c=state.char,y0=H-44;
    WORLD_UI.frame(ctx,6,y0,140,38);
    spr(ctx,fr(c.hero+'_idle',t,6),10,y0+3);
    ptext(ctx,Array.from(c.name).length>6?Array.from(c.name).slice(0,6).join('')+'…':c.name,30,y0+12,{ol:null});ptext(ctx,'Lv.'+c.level,140,y0+12,{align:'right',grad:['#ffe9a0','#f2c14e'],ol:null});
    const bar=(y,k,col)=>{ctx.fillStyle='#0a080d';ctx.fillRect(30,y,108,4);ctx.fillStyle=col;const amount=Math.round(108*Math.max(0,Math.min(1,k)));ctx.fillRect(30,y,amount,4);ctx.fillStyle='#ffffff55';ctx.fillRect(30,y,amount,1)};
    bar(y0+16,c.hp/c.maxHp,'#e2484a');bar(y0+22,c.exp/needExp(c.level),'#4fa4e0');
    spr(ctx,fr('coin',t,8),31,y0+27);ptext(ctx,c.gold+'',42,y0+34,{c:'#ffd84a',ol:null});ptext(ctx,'券 '+state.tickets,138,y0+34,{align:'right',ol:null});
    const d=new Date(),cy_=Math.round(62*W/(cssW||W))+12;ptext(ctx,`${DL.name} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,W-8,cy_,{align:'right',c:DL.night>0.3?'#bfd0ff':'#fff6e0'});
    let hy=cy_+14;{const d=state.day;if(d&&d.date===today()&&d.picks.length){const ps=d.picks.map(id=>state.quests.find(q=>q.id===id)).filter(Boolean),k=ps.filter(isDoneToday).length;
      ptext(ctx,`今日主線 ${k}/${ps.length}`+(k===ps.length?' ★':''),W-8,hy,{align:'right',grad:k===ps.length?['#fff3b0','#f2c14e']:null,c:'#ffe9a0'});hy+=14}}
    {const n=PM.list.filter(m=>!m.dying).length;if(n){ptext(ctx,`拖延怪 ${n} 隻出沒`,W-8,hy,{align:'right',c:`rgba(255,176,160,${0.75+0.25*Math.sin(t*3)})`,ol:'#2a0a14'});hy+=14}}
    if(state.settings.fps){ctx.textAlign='left';ctx.fillStyle='rgba(10,8,13,.6)';ctx.fillRect(4,4,58,14);ctx.fillStyle=FPS.v>=50?'#6cc552':FPS.v>=30?'#ffd84a':'#e2484a';ctx.fillText(FPS.v+' FPS',8,15)}
    ctx.textAlign='left';
    if(focusRun){const left=Math.max(0,focusRun.end-Date.now()),s=Math.ceil(left/1000);ctx.fillStyle='rgba(10,8,13,.72)';ctx.fillRect(6,y0-20,112,16);ctx.fillStyle='#7fd0ff';ctx.fillText(`修練中 ${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,10,y0-8)}
    if(hintA>0.02&&!near){ctx.globalAlpha=hintA;ctx.textAlign='right';ctx.fillStyle='rgba(10,8,13,.72)';ctx.fillRect(W-232,H-22,226,16);ctx.fillStyle='#d8cfe0';ctx.fillText(TOUCH?'點地面移動・點人物對話':'WASD／點擊地面移動・E 或點人物互動',W-10,H-10);ctx.globalAlpha=1}
    const gtxt=!state.flags.board?'▶ 跟著發光腳印，去任務告示板看看':!state.dungeon.cleared.tut&&!state.dungeon.cleared.d1?'▶ 到西南邊的訓練場找教官，完成新兵訓練':null;
    if(gtxt){ctx.font='11px Cubic11';const gw=Math.ceil(ctx.measureText(gtxt).width)+24,gx=Math.round(W/2-gw/2),gy=gx<Math.ceil(119*W/(cssW||W))?hy-8:6;
      ctx.fillStyle='#5a2a1a';ctx.fillRect(gx-6,gy+3,8,14);ctx.fillRect(gx+gw-2,gy+3,8,14);ctx.fillStyle='#0a080d';ctx.fillRect(gx-6,gy+9,3,3);ctx.fillRect(gx+gw+3,gy+9,3,3);
      ctx.fillStyle='#8a3a24';ctx.fillRect(gx,gy,gw,17);ctx.fillStyle='#b04a2a';ctx.fillRect(gx,gy,gw,2);ctx.fillStyle='#5a2a1a';ctx.fillRect(gx,gy+15,gw,2);
      ptext(ctx,gtxt,W/2,gy+13,{align:'center',grad:['#fff3c0','#f2c14e'],shadow:false,ol:'#3a160c'})}
  }
  let last=performance.now();
  function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;FPS.tick(now);
    if(!document.body.classList.contains('infight')){update(dt);draw()}
    requestAnimationFrame(loop)}
  function start(){if(started)return;started=true;buildTerrain();placeProps();buildGround();initLife();
    AUDIO.music('hub');requestAnimationFrame(loop);
    addEventListener('pointerdown',()=>{const h=$('startHint');if(h)h.remove()},{once:true});addEventListener('keydown',()=>{const h=$('startHint');if(h)h.remove()},{once:true});
  }
  return{start,P,get near(){return near},ST};
})();
