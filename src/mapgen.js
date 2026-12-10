'use strict';
/* ================= 地圖生成 ================= */
function genDungeon(L){
  const GW=4,GH=3,CW=22,CH=18,cols=GW*CW,rows=GH*CH;
  let path=null;
  for(let k=0;k<800&&!path;k++){
    const p=[[Math.floor(Math.random()*GW),Math.floor(Math.random()*GH)]],used=new Set([p[0].join()]);
    while(p.length<L.rooms){const[x,y]=p[p.length-1];
      const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<GW&&b<GH&&!used.has(a+','+b));
      if(!nb.length)break;const n=pick(nb);p.push(n);used.add(n.join())}
    if(p.length===L.rooms)path=p;
  }
  const map=new Uint8Array(cols*rows);
  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<cols&&y<rows)map[y*cols+x]=v};
  const get=(x,y)=>(x<0||y<0||x>=cols||y>=rows)?0:map[y*cols+x];
  const n=path.length,chestIdx=Math.max(1,Math.floor(n/2));
  const rooms=path.map(([gx,gy],i)=>{
    const type=i===0?'start':i===n-1?'boss':i===chestIdx?'chest':'fight';
    const[w,h]=type==='boss'?[17,13]:type==='fight'?[13+2*Math.floor(Math.random()*2),9+2*Math.floor(Math.random()*2)]:[9,7];
    const cx=gx*CW+(CW>>1),cy=gy*CH+(CH>>1);
    const r={i,type,gx,gy,cx,cy,x0:cx-(w>>1),y0:cy-(h>>1),x1:cx+(w>>1),y1:cy+(h>>1),doors:[],links:[],cleared:type!=='fight'&&type!=='boss',seen:i===0};
    for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)set(x,y,1);
    return r});
  for(let i=0;i<n-1;i++){const a=rooms[i],b=rooms[i+1];a.links.push(b.i);b.links.push(a.i);
    if(a.gy===b.gy){const[l,r]=a.cx<b.cx?[a,b]:[b,a];
      for(let x=l.x1+1;x<r.x0;x++)for(let y=a.cy-1;y<=a.cy+1;y++)set(x,y,1);
      for(let y=a.cy-1;y<=a.cy+1;y++){l.doors.push({x:l.x1+1,y});r.doors.push({x:r.x0-1,y})}}
    else{const[t,bm]=a.cy<b.cy?[a,b]:[b,a];
      for(let y=t.y1+1;y<bm.y0;y++)for(let x=a.cx-1;x<=a.cx+1;x++)set(x,y,1);
      for(let x=a.cx-1;x<=a.cx+1;x++){t.doors.push({x,y:t.y1+1});bm.doors.push({x,y:bm.y0-1})}}
  }
  // 柱子（掩體）
  rooms.forEach(r=>{
    if(r.type==='fight'&&Math.random()<0.75){const ox=r.x1-r.x0>=14?4:3;[[r.x0+ox,r.y0+2],[r.x1-ox,r.y0+2],[r.x0+ox,r.y1-2],[r.x1-ox,r.y1-2]].forEach(([x,y])=>set(x,y,3))}
    if(r.type==='boss')[[r.x0+4,r.y0+3],[r.x1-4,r.y0+3],[r.x0+4,r.y1-3],[r.x1-4,r.y1-3]].forEach(([x,y])=>set(x,y,3));
  });
  // 牆
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){if(get(x,y))continue;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const v=get(x+dx,y+dy);if(v===1||v===3){set(x,y,2);dy=dx=2}}}
  return{cols,rows,map,rooms,get};
}
/* 訓練場：一字排開的房間，每間一個課題，做完才開門 */
function genTraining(n){
  const CW=17,cols=n*CW+2,rows=15,map=new Uint8Array(cols*rows);
  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<cols&&y<rows)map[y*cols+x]=v};
  const get=(x,y)=>(x<0||y<0||x>=cols||y>=rows)?0:map[y*cols+x];
  const rooms=[];
  for(let i=0;i<n;i++){const cx=1+i*CW+8,cy=7,w=13,h=9,type=i===n-1?'fight':'train';
    const r={i,type,stage:i,gx:i,gy:0,cx,cy,x0:cx-6,y0:cy-4,x1:cx+6,y1:cy+4,doors:[],links:[],cleared:false,seen:i===0};
    for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)set(x,y,1);rooms.push(r)}
  for(let i=0;i<n-1;i++){const l=rooms[i],r=rooms[i+1];l.links.push(r.i);r.links.push(l.i);
    for(let x=l.x1+1;x<r.x0;x++)for(let y=l.cy-1;y<=l.cy+1;y++)set(x,y,1);
    for(let y=l.cy-1;y<=l.cy+1;y++){l.doors.push({x:l.x1+1,y});r.doors.push({x:r.x0-1,y})}}
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){if(get(x,y))continue;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(get(x+dx,y+dy)===1){set(x,y,2);dy=dx=2}}}
  return{cols,rows,map,rooms,get};
}
function prerenderMap(G,L){
  const{cols,rows,get,rooms}=G,c=document.createElement('canvas');c.width=cols*16;c.height=rows*16;const x=c.getContext('2d');
  const fountains=[],torches=[],isFloor=v=>v===1||v===3;
  const faceDecor={};
  rooms.forEach(r=>{ // 每個房間上牆的裝飾
    for(let tx=r.x0;tx<=r.x1;tx++){if(get(tx,r.y0-1)!==2)continue;const k=tx+','+(r.y0-1);const rel=tx-r.x0;
      if(r.type==='start'&&tx===r.cx)faceDecor[k]='fountain';
      else if(r.type==='boss'&&(tx===r.cx-3||tx===r.cx+3))faceDecor[k]='fountain_red';
      else if((rel===1||r.x1-tx===1)&&r.type!=='start')faceDecor[k]=L.banner;
      else if((tx-r.x0)%4===2)faceDecor[k]='torch';
      else if(Math.random()<0.1)faceDecor[k]=pick(['wall_hole_1','wall_hole_2','wall_grate_1','wall_goo_mid']);
    }});
  for(let ty=0;ty<rows;ty++)for(let tx=0;tx<cols;tx++){
    const v=get(tx,ty),px=tx*16,py=ty*16;
    if(isFloor(v)){const r=Math.random();spr(x,r<0.86?'floor_1':r<0.93?'floor_2':r<0.97?'floor_3':'floor_'+pick([4,6,7]),px,py);
      if(v===1&&Math.random()<0.015)spr(x,'skull',px,py)}
    else if(v===2){
      const below=get(tx,ty+1),left=get(tx-1,ty),right=get(tx+1,ty);
      if(isFloor(below)){
        const d=faceDecor[tx+','+ty];
        if(d==='fountain'||d==='fountain_red'){spr(x,'wall_mid',px,py);fountains.push({x:px,y:py,c:d==='fountain'?L.fountain:'red'})}
        else if(d==='torch'){spr(x,'wall_mid',px,py);torches.push({x:px,y:py})}
        else if(d==='wall_goo_mid'){spr(x,'wall_goo_mid',px,py);spr(x,'wall_goo_basin',px,py+16)}
        else spr(x,d||'wall_mid',px,py);
      }
      else if(isFloor(right))spr(x,'wall_side_mid_left',px,py);
      else if(isFloor(left))spr(x,'wall_side_mid_right',px,py);
      else spr(x,'wall_top_mid',px,py);
    }
  }
  // 牆頂（蓋在正面牆的上方一格）
  for(let ty=1;ty<rows;ty++)for(let tx=0;tx<cols;tx++){
    if(get(tx,ty)===2&&isFloor(get(tx,ty+1))&&!isFloor(get(tx,ty-1)))spr(x,'wall_top_mid',tx*16,(ty-1)*16);
  }
  // 柱子
  for(let ty=0;ty<rows;ty++)for(let tx=0;tx<cols;tx++)if(get(tx,ty)===3){spr(x,'column_base',tx*16,ty*16);spr(x,'column_mid',tx*16,(ty-1)*16);spr(x,'column_top',tx*16,(ty-2)*16)}
  // 寶箱房地毯
  rooms.filter(r=>r.type==='chest').forEach(r=>{spr(x,'mini_carpet_red',r.cx*16,r.cy*16+4)});
  fountains.forEach(f=>spr(x,'wall_fountain_top',f.x,f.y-16));
  // 房間擺設：木桶、木箱、骨頭、苔蘚（純裝飾）
  rooms.forEach(r=>{if(r.type==='start'||r.type==='boss')return;const n=2+Math.floor(Math.random()*4);
    for(let i=0;i<n;i++){const side=Math.floor(Math.random()*4),tx=side<2?r.x0+(side?r.x1-r.x0:0):r.x0+1+Math.floor(Math.random()*(r.x1-r.x0-1)),ty=side>=2?(side===2?r.y0:r.y1):r.y0+1+Math.floor(Math.random()*(r.y1-r.y0-1));
      if(get(tx,ty)!==1||Math.abs(tx-r.cx)<2||Math.abs(ty-r.cy)<2)continue;x.globalAlpha=0.85;ter(x,pick(['barrel','crate','bones','barrel','rock']),tx*16,ty*16-2);x.globalAlpha=1}});
  if(L.id==='d2')for(let i=0;i<60;i++){const tx=Math.floor(Math.random()*cols),ty=Math.floor(Math.random()*rows);if(get(tx,ty)===1){x.fillStyle='rgba(60,120,50,.35)';x.fillRect(tx*16+Math.random()*10,ty*16+Math.random()*10,4+Math.random()*6,2+Math.random()*3)}}
  if(L.id==='d3')for(let i=0;i<40;i++){const tx=Math.floor(Math.random()*cols),ty=Math.floor(Math.random()*rows);if(get(tx,ty)===1){x.fillStyle='rgba(255,90,30,.45)';const ox=tx*16+Math.random()*12,oy=ty*16+Math.random()*12;x.fillRect(ox,oy,5,1);x.fillRect(ox+4,oy+1,1,3)}}
  /* ---------- 細節與主題擺設 ---------- */
  const candles=[],braziers=[],lava=[];const P_=(px,py,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(px),Math.round(py),w,h)};
  const floorAt=(tx,ty)=>get(tx,ty)===1;
  // 蜘蛛網（房間上方兩角）
  const web=(ox,oy,dir)=>{for(let a=0;a<=4;a++){const an=a/4*Math.PI/2;for(let r=0;r<13;r++)P_(ox+dir*Math.cos(an)*r,oy+Math.sin(an)*r,1,1,'rgba(225,225,235,.42)')}
    [4,8,12].forEach(r=>{for(let k=0;k<=r*1.6;k++){const an=k/(r*1.6)*Math.PI/2;P_(ox+dir*Math.cos(an)*r*(0.92+0.08*Math.sin(k*3)),oy+Math.sin(an)*r,1,1,'rgba(225,225,235,.3)')}})};
  rooms.forEach(r=>{if(Math.random()<0.8)web(r.x0*16,r.y0*16,1);if(Math.random()<0.8)web(r.x1*16+15,r.y0*16,-1)});
  // 牆上的鎖鏈
  rooms.forEach(r=>{for(let tx=r.x0;tx<=r.x1;tx++){if(get(tx,r.y0-1)!==2||Math.random()>0.12)continue;const px=tx*16+8,py=(r.y0-1)*16+1,len=8+Math.floor(Math.random()*6);
    for(let k=0;k<len;k+=2)P_(px,py+k,1,2,k%4?'#5a5a66':'#9a9aa6');P_(px-2,py+len,5,1,'#9a9aa6');P_(px-2,py+len,1,3,'#9a9aa6');P_(px+2,py+len,1,3,'#9a9aa6');P_(px-2,py+len+3,5,1,'#6a6a76')}});
  // 地板裂縫、碎石、污漬
  for(let ty=0;ty<rows;ty++)for(let tx=0;tx<cols;tx++){if(!floorAt(tx,ty))continue;const r=Math.random(),px=tx*16,py=ty*16;
    if(r<0.05){let cx=px+2+Math.random()*12,cy=py+2+Math.random()*12,a=Math.random()*Math.PI*2;for(let k=0;k<9;k++){a+=(Math.random()-0.5)*1.2;cx+=Math.cos(a);cy+=Math.sin(a)*0.7;P_(cx,cy,1,1,'rgba(8,5,12,.55)')}}
    else if(r<0.09){for(let k=0;k<4;k++)P_(px+Math.random()*14,py+Math.random()*14,1+Math.floor(Math.random()*2),1,'#6a6070');}
    else if(r<0.11){x.fillStyle='rgba(20,14,24,.25)';x.beginPath();x.ellipse(px+8,py+8,4+Math.random()*4,2+Math.random()*2,0,0,Math.PI*2);x.fill()}}
  const nearWall=(r,n)=>{const out=[];for(let i=0;i<n*6&&out.length<n;i++){const s=Math.floor(Math.random()*3),tx=s===0?r.x0+1+Math.floor(Math.random()*(r.x1-r.x0-1)):s===1?r.x0:r.x1,ty=s===0?r.y0:r.y0+1+Math.floor(Math.random()*(r.y1-r.y0-1));
    if(floorAt(tx,ty)&&Math.abs(tx-r.cx)>1&&!out.some(o=>o[0]===tx&&o[1]===ty))out.push([tx,ty])}return out};
  const paper=(px,py)=>{const w=6,h=7,ang=(Math.random()-0.5)*0.8;x.save();x.translate(px,py);x.rotate(ang);x.fillStyle='#e8e2d2';x.fillRect(-w/2,-h/2,w,h);x.fillStyle='#a8a090';for(let i=0;i<3;i++)x.fillRect(-w/2+1,-h/2+1+i*2,w-2,1);x.fillStyle='#c0303a';x.fillRect(w/2-2,-h/2+1,1,2);x.restore()};
  const books=(px,py)=>{['#c0303a','#4fa4e0','#6cc552','#e8c24a'].slice(0,2+Math.floor(Math.random()*3)).forEach((c,i)=>{P_(px-4+(i%2),py-i*2,9,2,c);P_(px-4+(i%2),py-i*2,9,1,'rgba(255,255,255,.25)')})};
  const coffin=(px,py)=>{P_(px-5,py-10,10,22,'#4a2e18');P_(px-4,py-9,8,20,'#6a4426');P_(px-4,py-9,8,1,'#8a5a32');P_(px,py-6,1,8,'#c8a040');P_(px-2,py-4,5,1,'#c8a040');P_(px-5,py+12,10,1,'rgba(0,0,0,.4)')};
  const tomb=(px,py)=>{P_(px-4,py-10,8,11,'#7a7a86');P_(px-3,py-11,6,1,'#7a7a86');P_(px-4,py-10,1,11,'#5a5a66');P_(px-1,py-8,2,6,'#4a4a56');P_(px-3,py-6,6,2,'#4a4a56');P_(px-5,py+1,10,1,'rgba(0,0,0,.4)')};
  const can=(px,py)=>{const c=['#6cc552','#4fa4e0','#e2484a'][Math.floor(Math.random()*3)];P_(px,py,3,4,c);P_(px,py,3,1,'#d0d0d8')};
  rooms.forEach(r=>{if(r.type==='boss'){
      // Boss 房：紅地毯＋兩側火盆
      for(let y=r.cy*16;y<=(r.y1+1)*16;y++){P_(r.cx*16-6,y,28,1,'#7a1a2a');P_(r.cx*16-6,y,1,1,'#c8a040');P_(r.cx*16+21,y,1,1,'#c8a040')}
      const clear=(tx,ty)=>{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=2;dy++)if(get(tx+dx,ty+dy)===3)return false;return floorAt(tx,ty)};
      [[r.cx-2,r.cy+1],[r.cx+2,r.cy+1],[r.cx-2,r.y1],[r.cx+2,r.y1],[r.x0+1,r.y0+1],[r.x1-1,r.y0+1]].forEach(([tx,ty])=>{if(clear(tx,ty))braziers.push({x:tx*16+8,y:ty*16+12})});return}
    if(r.type==='start'){[[r.x0+1,r.y0+1],[r.x1-1,r.y0+1]].forEach(([tx,ty])=>candles.push({x:tx*16+8,y:ty*16+10,n:3}));return}
    if(L.id==='d1'){nearWall(r,4+Math.floor(Math.random()*4)).forEach(([tx,ty])=>paper(tx*16+4+Math.random()*8,ty*16+4+Math.random()*8));nearWall(r,2).forEach(([tx,ty])=>books(tx*16+8,ty*16+12));
      nearWall(r,1).forEach(([tx,ty])=>candles.push({x:tx*16+8,y:ty*16+12,n:2+Math.floor(Math.random()*2)}))}
    else if(L.id==='d2'){nearWall(r,1+Math.floor(Math.random()*2)).forEach(([tx,ty])=>coffin(tx*16+8,ty*16+4));nearWall(r,2+Math.floor(Math.random()*2)).forEach(([tx,ty])=>tomb(tx*16+8,ty*16+14));
      nearWall(r,3).forEach(([tx,ty])=>can(tx*16+4+Math.random()*8,ty*16+6+Math.random()*6));nearWall(r,2).forEach(([tx,ty])=>candles.push({x:tx*16+8,y:ty*16+12,n:2+Math.floor(Math.random()*2)}))}
    else if(L.id==='d3'){for(let k=0;k<2+Math.floor(Math.random()*3);k++){let px=(r.x0+1+Math.random()*(r.x1-r.x0-1))*16,py=(r.y0+1+Math.random()*(r.y1-r.y0-1))*16,a=Math.random()*Math.PI*2;const pts=[];
        for(let s=0;s<26;s++){a+=(Math.random()-0.5)*0.9;px+=Math.cos(a);py+=Math.sin(a)*0.6;if(!floorAt(Math.floor(px/16),Math.floor(py/16)))break;P_(px,py,2,1,'#2a0a06');P_(px,py,1,1,'#ff7a2a');if(s%5===0)pts.push({x:px,y:py})}lava.push(...pts)}
      [[r.x0+1,r.y0+1],[r.x1-1,r.y0+1]].forEach(([tx,ty])=>{if(floorAt(tx,ty)&&Math.random()<0.8)braziers.push({x:tx*16+8,y:ty*16+12})});nearWall(r,4).forEach(([tx,ty])=>paper(tx*16+8,ty*16+8))}});
  return{canvas:c,fountains,torches,candles,braziers,lava};
}

