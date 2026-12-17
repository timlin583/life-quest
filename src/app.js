'use strict';
const $=id=>document.getElementById(id);
/* ================= 素材 ================= */
const ATLAS=/*__ATLAS__*/;
const IMG=new Image();
const imgReady=new Promise(r=>{IMG.onload=()=>r(true);IMG.onerror=()=>r(false)});
IMG.src='assets/atlas.png';
/* 畫面像素對齊：畫布是邏輯像素×S 倍，位置對齊到 1/S 而不是整數邏輯像素，移動時每格只差 1 個實體像素，比較順 */
let PXS=1;const snap=v=>Math.round(v*PXS)/PXS;
function spr(ctx,n,x,y,flip,s=1){
  const f=ATLAS.f[n];if(!f)return;const[sx,sy,w,h]=f;
  if(flip){ctx.save();ctx.translate(snap(x)+w*s,snap(y));ctx.scale(-1,1);ctx.drawImage(IMG,sx,sy,w,h,0,0,w*s,h*s);ctx.restore()}
  else ctx.drawImage(IMG,sx,sy,w,h,snap(x),snap(y),w*s,h*s);
}
function sprRot(ctx,n,x,y,ang,ox,oy,flipY){ // 以 (ox,oy) 為圖內支點旋轉
  const f=ATLAS.f[n];if(!f)return;const[sx,sy,w,h]=f;
  ctx.save();ctx.translate(snap(x),snap(y));ctx.rotate(ang);if(flipY)ctx.scale(1,-1);
  ctx.drawImage(IMG,sx,sy,w,h,-ox,-oy,w,h);ctx.restore();
}
const TER=new Image();const terReady=new Promise(r=>{TER.onload=()=>r(true);TER.onerror=()=>r(false)});TER.src='assets/terrain.png';
const TERJ={"grass":[0,1],"grass_b":[1,1],"grass_c":[2,1],"grass_lit":[3,1],"grass_flowers":[4,1],"grass_tall":[5,1],"dirt":[6,1],"path_fill":[7,1],"sand":[8,1],"snow":[9,1],"water":[10,4],"lava":[11,4],"flagstone":[12,1],"flagstone_b":[13,1],"cobble":[14,1],"plank_h":[15,1],"plank_v":[16,1],"wall_brick":[17,1],"wall_top":[18,1],"path_x":[19,1],"path_n":[20,1],"path_e":[21,1],"path_ne":[22,1],"path_s":[23,1],"path_ns":[24,1],"path_es":[25,1],"path_nes":[26,1],"path_w":[27,1],"path_nw":[28,1],"path_ew":[29,1],"path_new":[30,1],"path_sw":[31,1],"path_nsw":[32,1],"path_esw":[33,1],"path_nesw":[34,1],"shore_x":[35,2],"shore_n":[36,2],"shore_e":[37,2],"shore_ne":[38,2],"shore_s":[39,2],"shore_ns":[40,2],"shore_es":[41,2],"shore_nes":[42,2],"shore_w":[43,2],"shore_nw":[44,2],"shore_ew":[45,2],"shore_new":[46,2],"shore_sw":[47,2],"shore_nsw":[48,2],"shore_esw":[49,2],"shore_nesw":[50,2],"road_x":[51,1],"road_n":[52,1],"road_e":[53,1],"road_ne":[54,1],"road_s":[55,1],"road_ns":[56,1],"road_es":[57,1],"road_nes":[58,1],"road_w":[59,1],"road_nw":[60,1],"road_ew":[61,1],"road_new":[62,1],"road_sw":[63,1],"road_nsw":[64,1],"road_esw":[65,1],"road_nesw":[66,1],"tree":[67,1],"tree_autumn":[68,1],"pine":[69,1],"bush":[70,1],"rock":[71,1],"boulder":[72,1],"stump":[73,1],"fence_h":[74,1],"fence_v":[75,1],"sign":[76,1],"crate":[77,1],"barrel":[78,1],"mushroom":[79,1],"flower_bed":[80,1],"bones":[81,1],"slot":[82,1],"slot_hover":[83,1],"portal":[84,4],"keep":[85,1],"spawn_cave":[86,1]}
;
function ter(ctx,n,x,y,f=0){const d=TERJ[n];if(!d)return;ctx.drawImage(TER,(f%d[1])*16,d[0]*16,16,16,snap(x),snap(y),16,16)}
/* 滿版像素畫布：依視窗比例決定邏輯解析度，再用整數倍放大的後備緩衝保持銳利 */
/* 畫質：統一低畫質（關掉陰影、倒影、草叢、雲影光束，畫布最多 2 倍） */
const SIZES=/*__SIZES__*/;
// budget：高畫質畫布最多約 230 萬像素（≈2048×1152）。高解析螢幕不再算到 3000×1900，交給瀏覽器放大
// worldS：場景畫布的倍率（2 = 每個遊戲像素 2×2），最後再放大到螢幕
const GFX={low:true,budget:2.36e6,worldS:2,views:new Set(),bad:0,warm:0,
  // 統一使用低畫質（不再提供高畫質選項）
  refresh(){const low=true;
    if(low!==this.low){this.low=low;this.views.forEach(v=>v.fit())}document.body.classList.toggle('gfx-low',low)},
  settle(ms=3000){this.warm=performance.now()+ms;this.bad=0},
  watch(v,now){if(this.low||!state||(state.settings.gfx||'auto')!=='auto'||now<this.warm||document.visibilityState!=='visible')return;
    if(v<40)this.bad++;else this.bad=Math.max(0,this.bad-1);
    if(this.bad>=8){state.settings.gfxAuto='low';save();this.refresh();toast('🎨 偵測到畫面不順，已自動切換為低畫質（篝火→設定可調整）')}}};
function pixelView(cv,o){const v={W:0,H:0,S:1};
  const fit=()=>{const vw=innerWidth||960,vh=innerHeight||540,ar=vw/vh;let H=o.h,W=Math.round(H*ar);
    if(W<o.minW){W=o.minW;H=Math.round(W/ar)}if(W>o.maxW){W=o.maxW;H=Math.round(W/ar)}if(H>o.maxH){H=o.maxH;W=Math.round(H*ar)}
    const S=Math.max(1,Math.min(GFX.low?2:Math.max(2,Math.floor(Math.sqrt(GFX.budget/(W*H)))),Math.ceil(vw*(devicePixelRatio||1)/W)));
    if(cv.width!==W*S||cv.height!==H*S){cv.width=W*S;cv.height=H*S}v.W=W;v.H=H;v.S=S;o.onResize&&o.onResize(W,H)};
  fit();addEventListener('resize',fit);v.fit=fit;GFX.views.add(v);GFX.settle();v.dispose=()=>{removeEventListener('resize',fit);GFX.views.delete(v)};return v}
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
/* ================= 光影系統 =================
 * 光照圖：先鋪環境色，再疊加各光源（有序抖動＋色階的像素光圈），最後用 multiply 蓋在畫面上；
 * 光源本身另外用 lighter 疊一層泛光（bloom）。
 * 投影：把精靈的黑色剪影依光源方向斜切壓扁，畫在影子層，再整層上色、半透明合成。 */
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const _ltex={};
function lightTex(rgb,r){const k=rgb.join()+'|'+r;if(_ltex[k])return _ltex[k];
  const D=r*2,c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d'),id=x.createImageData(D,D),BANDS=6;
  for(let j=0;j<D;j++)for(let i=0;i<D;i++){const d=Math.hypot(i+0.5-r,j+0.5-r)/r;if(d>=1)continue;
    let v=Math.pow(1-d,1.5);v=Math.min(1,Math.floor(v*BANDS+BAYER[(j&3)*4+(i&3)]/16)/BANDS);
    const q=(j*D+i)*4;id.data[q]=rgb[0];id.data[q+1]=rgb[1];id.data[q+2]=rgb[2];id.data[q+3]=Math.round(v*255)}
  x.putImageData(id,0,0);return _ltex[k]=c}
let _silI=null,_silT=null;
function _sil(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);return c}
function silOf(ter){if(ter){if(!_silT&&TER.complete&&TER.width)_silT=_sil(TER);return _silT}if(!_silI&&IMG.complete&&IMG.width)_silI=_sil(IMG);return _silI}
function makeLight(){
  const lm=document.createElement('canvas'),lx=lm.getContext('2d'),sh=document.createElement('canvas'),sx=sh.getContext('2d'),tc=document.createElement('canvas'),tcx=tc.getContext('2d');
  let W=1,H=1,glow=[];
  return{
    resize(w,h){W=w;H=h;lm.width=sh.width=w;lm.height=sh.height=h},
    begin(rgb){glow=[];lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.globalAlpha=1;lx.fillStyle=`rgb(${rgb.map(Math.round)})`;lx.fillRect(0,0,W,H);lx.globalCompositeOperation='lighter'},
    add(x,y,r,rgb,a=1,bloom=0.12){r=Math.max(6,Math.round(r/4)*4);if(x+r<0||y+r<0||x-r>W||y-r>H||a<=0.01)return;const t=lightTex(rgb,r);
      lx.globalAlpha=Math.min(1,a);lx.drawImage(t,Math.round(x)-r,Math.round(y)-r);if(bloom>0)glow.push([t,Math.round(x)-r,Math.round(y)-r,Math.min(1,a*bloom)])},
    // 會被遮擋的光：在暫存畫布上畫光圈，再把每個遮擋物「往光源反方向投出去」的區域挖掉
    addOcc(x,y,r,rgb,a=1,bloom=0.12,occ=[]){r=Math.max(6,Math.round(r/4)*4);if(x+r<0||y+r<0||x-r>W||y-r>H||a<=0.01)return;const t=lightTex(rgb,r),D=r*2;
      if(tc.width<D||tc.height<D){tc.width=tc.height=Math.max(D,tc.width,tc.height)}const ox=Math.round(x)-r,oy=Math.round(y)-r,lx0=x-ox,ly0=y-oy,FAR=D*3;
      tcx.setTransform(1,0,0,1,0,0);tcx.globalCompositeOperation='copy';tcx.globalAlpha=1;tcx.drawImage(t,0,0);tcx.globalCompositeOperation='destination-out';tcx.fillStyle='#000';tcx.strokeStyle='#000';tcx.lineWidth=1;
      for(const o of occ){const x0=o[0]-ox,y0=o[1]-oy,x1=o[2]-ox,y1=o[3]-oy;if(x1<0||y1<0||x0>D||y0>D)continue;if(lx0>=x0&&lx0<=x1&&ly0>=y0&&ly0<=y1)continue;
        const c=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];tcx.beginPath();
        for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4],pl=Math.hypot(p[0]-lx0,p[1]-ly0)||1,ql=Math.hypot(q[0]-lx0,q[1]-ly0)||1;
          tcx.moveTo(p[0],p[1]);tcx.lineTo(q[0],q[1]);tcx.lineTo(q[0]+(q[0]-lx0)/ql*FAR,q[1]+(q[1]-ly0)/ql*FAR);tcx.lineTo(p[0]+(p[0]-lx0)/pl*FAR,p[1]+(p[1]-ly0)/pl*FAR);tcx.closePath()}
        tcx.fill();tcx.stroke()}
      lx.globalAlpha=Math.min(1,a);lx.drawImage(tc,0,0,D,D,ox,oy,D,D);if(bloom>0)glow.push([t,ox,oy,Math.min(1,a*bloom)])},
    apply(ctx,ox=0,oy=0){ctx.save();ctx.translate(ox,oy);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='multiply';ctx.drawImage(lm,0,0,W,H);
      ctx.globalCompositeOperation='lighter';for(const[t,x,y,a]of glow){ctx.globalAlpha=a;ctx.drawImage(t,x,y)}ctx.restore()},
    shadowsBegin(){sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='source-over';sx.globalAlpha=1;sx.clearRect(0,0,W,H);sx.imageSmoothingEnabled=false},
    // n：精靈名；ter：是否為地形圖集；(fx,fy)：腳底的螢幕座標；(vx,vy)：每 1px 高度投影往哪裡延伸
    cast(n,ter,fx,fy,flip,sc,vx,vy,a,to=sx){const img=silOf(ter);if(!img||a<=0.01)return false;let s0,s1,w,h;
      if(ter){const d=TERJ[n];if(!d)return;s0=0;s1=d[0]*16;w=h=16}else{const f=ATLAS.f[n];if(!f)return;[s0,s1,w,h]=f}
      if(Math.abs(vy)<0.12)vy=vy<0?-0.12:0.12;
      to.setTransform(1,0,-vx,-vy,Math.round(fx),Math.round(fy));if(flip)to.scale(-1,1);to.globalAlpha=Math.min(1,a);to.drawImage(img,s0,s1,w,h,-w*sc/2,-h*sc,w*sc,h*sc);return true},
    // 把預先畫好的靜態投影（世界座標）貼進這一幀的陰影層
    shadowsStatic(img,x,y){sx.setTransform(1,0,0,1,0,0);sx.globalAlpha=1;sx.drawImage(img,-x,-y)},
    shadowsEnd(ctx,rgb,alpha,ox=0,oy=0){sx.setTransform(1,0,0,1,0,0);sx.globalAlpha=1;sx.globalCompositeOperation='source-in';sx.fillStyle=`rgb(${rgb})`;sx.fillRect(0,0,W,H);
      ctx.save();ctx.translate(ox,oy);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alpha;ctx.drawImage(sh,0,0,W,H);ctx.restore()}
  }}
/* 畫面更新率：requestAnimationFrame 跟著螢幕刷新率跑（60／120／144Hz），每 0.5 秒統計一次 */
const FPS={v:0,n:0,t0:0,tick(now){this.n++;if(!this.t0)this.t0=now;if(now-this.t0>=500){this.v=Math.round(this.n*1000/(now-this.t0));this.n=0;this.t0=now;GFX.watch(this.v,now)}}};
/* 像素文字：8 方向 1px 描邊＋下方投影，可選漸層填色與字距 */
// 快取：同樣的字、樣式、縮放只畫一次（每次 10 次 fillText），之後每幀貼一張圖
const PTC=new Map();
function ptext(ctx,s,x,y,o={}){
  const m=ctx.getTransform(),sc=m.a;s=String(s);
  if(m.b||m.c||sc<=0||sc!==m.d||!s)return ptextRaw(ctx,s,x,y,o);
  const size=o.size||11,key=s+'\u0001'+sc+'|'+size+'|'+(o.c||'')+'|'+(o.ol===null?'-':o.ol||'')+'|'+(o.shadow===false?0:1)+'|'+(o.grad?o.grad.join():'')+'|'+(o.sp??'');
  let e=PTC.get(key);
  if(!e){if(PTC.size>360)PTC.clear();
    const c=document.createElement('canvas'),cx=c.getContext('2d');cx.font=`${size}px Cubic11`;if(o.sp!=null)cx.letterSpacing=o.sp+'px';
    const tw=Math.ceil(cx.measureText(s).width),pad=size>=22?5:4,cw=tw+pad*2,ch=Math.ceil(size*1.5)+pad*2;
    c.width=Math.ceil(cw*sc);c.height=Math.ceil(ch*sc);cx.setTransform(sc,0,0,sc,0,0);
    ptextRaw(cx,s,pad,pad+size,Object.assign({},o,{align:'left'}));e={c,tw,pad,size,cw,ch};PTC.set(key,e)}
  x=Math.round(x);y=Math.round(y);const al=o.align||'left',lx=al==='center'?x-Math.round(e.tw/2):al==='right'?x-e.tw:x;
  const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;
  ctx.drawImage(e.c,lx-e.pad,y-e.size-e.pad,e.c.width/sc,e.c.height/sc);ctx.imageSmoothingEnabled=sm}
function ptextRaw(ctx,s,x,y,o={}){const size=o.size||11;ctx.font=`${size}px Cubic11`;ctx.textAlign=o.align||'left';ctx.textBaseline='alphabetic';
  if(o.sp!=null)ctx.letterSpacing=o.sp+'px';x=Math.round(x);y=Math.round(y);const w=size>=22?2:1;
  if(o.shadow!==false){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillText(s,x,y+w+1)}
  if(o.ol!==null){ctx.fillStyle=o.ol||'#0a080d';for(const[a,b]of[[-w,0],[w,0],[0,-w],[0,w],[-w,-w],[w,-w],[-w,w],[w,w]])ctx.fillText(s,x+a,y+b)}
  if(o.grad){const g=ctx.createLinearGradient(0,y-size*0.85,0,y);g.addColorStop(0,o.grad[0]);g.addColorStop(1,o.grad[1]);ctx.fillStyle=g}else ctx.fillStyle=o.c||'#f1e7d6';
  ctx.fillText(s,x,y);if(o.sp!=null)ctx.letterSpacing='0px'}
function lighten(h,k=0.55){const[r,g,b]=hex2rgb(h);return`rgb(${Math.round(r+(255-r)*k)},${Math.round(g+(255-g)*k)},${Math.round(b+(255-b)*k)})`}
/* 觸控裝置：一碰到螢幕就切換成觸控介面（筆電觸控螢幕也適用） */
let TOUCH=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches;
const setTouch=v=>{TOUCH=v;document.body&&document.body.classList.toggle('touch',v)};
addEventListener('touchstart',()=>{if(!TOUCH)setTouch(true)},{passive:true});
addEventListener('mousemove',e=>{if(TOUCH&&!e.sourceCapabilities?.firesTouchEvents&&matchMedia('(hover:hover)').matches)setTouch(false)});
const vib=ms=>{try{if(TOUCH&&state&&state.settings.vib!==false&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
const canFS=()=>!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
function toggleFS(){const d=document,el=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}
  const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}
const fr=(a,t,fps=8)=>{const l=ATLAS.a[a];return l?l[Math.floor(t*fps)%l.length]:null};
const sz=n=>{const f=ATLAS.f[n];return f?[f[2],f[3]]:[16,16]};
const sprHTML=(n,s=2,style='')=>`<canvas class="spr" data-spr="${n}" data-sc="${s}" style="${style}"></canvas>`;
function hydrate(root=document){
  root.querySelectorAll('canvas[data-spr]:not([data-ok])').forEach(c=>{
    const n=c.dataset.spr,s=+c.dataset.sc||2,[w,h]=sz(n);c.width=w;c.height=h;c.style.width=w*s+'px';c.style.height=h*s+'px';
    spr(c.getContext('2d'),n,0,0);c.dataset.ok=1});
}

/* ================= 遊戲設定 ================= */
const DIFF={easy:{label:'簡單',exp:10,gold:5,attr:1,pen:5},normal:{label:'普通',exp:25,gold:12,attr:2,pen:10},hard:{label:'困難',exp:50,gold:25,attr:3,pen:15}};
const TYPES={
  study:{label:'學業',attr:'int',icon:'📘',color:'#4fa4e0',flask:'flask_big_blue'},
  sport:{label:'運動',attr:'str',icon:'💪',color:'#e2484a',flask:'flask_big_red'},
  life:{label:'生活',attr:'wil',icon:'🏠',color:'#6cc552',flask:'flask_big_green'},
  social:{label:'社交',attr:'cha',icon:'💬',color:'#f2c14e',flask:'flask_big_yellow'},
};
const ATTRS={int:{n:'智力',f:'flask_big_blue',fx:'戰技'},str:{n:'體力',f:'flask_big_red',fx:'攻擊'},wil:{n:'毅力',f:'flask_big_green',fx:'耐力'},cha:{n:'魅力',f:'flask_big_yellow',fx:'爆擊與處決'}};
const HEROES=[
  {id:'knight_m',name:'騎士',lv:1,perk:'耐力 +15'},{id:'knight_f',name:'女騎士',lv:1,perk:'耐力 +15'},
  {id:'elf_m',name:'精靈遊俠',lv:3,perk:'爆擊 +5%'},{id:'elf_f',name:'精靈射手',lv:3,perk:'爆擊 +5%'},
  {id:'wizard_m',name:'大法師',lv:5,perk:'戰技冷卻 -15%'},{id:'wizard_f',name:'女巫',lv:5,perk:'戰技冷卻 -15%'},
  {id:'lizard_m',name:'蜥蜴戰士',lv:8,perk:'移動速度 +10%'},{id:'lizard_f',name:'蜥蜴獵手',lv:8,perk:'移動速度 +10%'},
];
const sw=(m,st,po,s_,a_,r_)=>({m,st,po,s:s_,a:a_,r:r_});
const WEAPONS={
  longsword:{name:'騎士長劍',spr:'weapon_knight_sword',desc:'平衡好用的 3 段連擊',reach:26,arc:1.5,lunge:60,
    combo:[sw(1.0,12,10,.10,.08,.22),sw(1.1,12,10,.10,.08,.22),sw(1.5,16,20,.14,.09,.32)],heavy:{m:2.2,mx:3.2,st:28,po:45,a:.12,r:.35}},
  katana:{name:'武士刀',spr:'weapon_katana',desc:'4 段快攻；完美彈反判定 +0.04 秒',price:220,reach:28,arc:1.3,lunge:70,parry:0.04,
    combo:[sw(.8,10,7,.07,.07,.17),sw(.8,10,7,.07,.07,.17),sw(.9,10,8,.08,.07,.18),sw(1.25,14,16,.11,.08,.28)],heavy:{m:2.0,mx:2.8,st:24,po:30,a:.1,r:.3}},
  hammer:{name:'巨錘',spr:'weapon_big_hammer',desc:'2 段重擊；揮擊全程霸體、削韌極高',price:300,reach:30,arc:1.9,lunge:40,hyper:true,
    combo:[sw(1.8,22,40,.22,.10,.38),sw(2.2,26,50,.26,.10,.45)],heavy:{m:3.0,mx:4.2,st:36,po:80,a:.14,r:.5}},
  goldsword:{name:'黃金劍',spr:'weapon_golden_sword',desc:'爆擊 +10%；處決時回復 10% HP',price:380,reach:26,arc:1.5,lunge:60,crit:0.1,ripHeal:0.1,
    combo:[sw(1.1,12,10,.10,.08,.22),sw(1.2,12,10,.10,.08,.22),sw(1.6,16,20,.14,.09,.32)],heavy:{m:2.3,mx:3.3,st:28,po:45,a:.12,r:.35}},
};
const RELICS={
  charm:{name:'騎士護符',spr:'flask_small_blue',desc:'元素瓶 +1 瓶',price:150},
  boots:{name:'疾風之靴',spr:'flask_big_green',desc:'翻滾耐力 -30%、移速 +8%',price:120},
  clover:{name:'幸運四葉草',spr:'flask_big_yellow',desc:'爆擊 +6%、地牢金幣 +20%',price:200},
};
const CAMP=[
  {id:'library',name:'圖書館',desc:'學業任務 EXP +10%／級',banner:'wall_banner_blue',item:'flask_big_blue'},
  {id:'gym',name:'訓練場',desc:'運動任務 EXP +10%／級',banner:'wall_banner_red',item:'weapon_big_hammer'},
  {id:'forge',name:'鍛造屋',desc:'地牢攻擊力 +8%／級',banner:'wall_banner_yellow',item:'weapon_axe'},
  {id:'market',name:'市集',desc:'地牢金幣 +15%／級',banner:'wall_banner_green',item:'coin_anim_f0'},
  {id:'shrine',name:'許願池',desc:'完成任務掉寶箱機率 +5%／級',fountain:true},
];
const CAMP_COST=[150,350,700];
const DAILY_PEN=5;
const needExp=lv=>50+(lv-1)*30;
const maxHpOf=lv=>100+(lv-1)*10;
const perkOf=h=>(h||'knight_m').split('_')[0];
function combatStats(c){
  const a=c.attrs,r=c.relics||{},p=perkOf(c.hero),camp=(state&&state.camp)||{},w=WEAPONS[c.weapon]||WEAPONS.longsword;
  return{
    hp:c.maxHp,
    atk:Math.round((8+a.str*1.5)*(1+0.08*(camp.forge||0))),
    art:Math.round(14+a.int*2),
    artCd:+(Math.max(3,8-a.int*0.05)*(p==='wizard'?0.85:1)).toFixed(1),
    stamina:Math.round(100+a.wil*2+(p==='knight'?15:0)),
    stRegen:45*(1+a.wil*0.01),
    crit:Math.min(0.6,0.05+a.cha*0.01+(r.clover?0.06:0)+(p==='elf'?0.05:0)+(w.crit||0)),
    ripMul:+(3*(1+a.cha*0.02)).toFixed(2),
    speed:72*(p==='lizard'?1.1:1)*(r.boots?1.08:1),
    rollCost:r.boots?14:20,flasks:3+(r.charm?1:0),
    goldMul:(r.clover?1.2:1)*(1+0.15*(camp.market||0)),
  };
}
const power=S=>Math.round(S.hp*0.6+S.atk*6+S.art*2+S.stamina+S.crit*300);

/* ================= 日期 / 工具 ================= */
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return ymd(d)};
const dayDiff=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ================= 存檔 ================= */
const KEY='lifequest.v1';
let state=null;
function migrate(s){
  if(s.tickets==null)s.tickets=1;
  const c=s.char;
  if(!c.hero)c.hero='knight_m';
  if(!c.weapons){c.weapons=['longsword'];if(c.owned&&c.owned.sword)c.weapons.push('goldsword')}
  c.weapons=[...new Set(c.weapons.map(w=>WEAPONS[w]?w:'longsword'))];if(!c.weapons.includes('longsword'))c.weapons.unshift('longsword');
  if(!c.weapon||!c.weapons.includes(c.weapon))c.weapon=c.weapons[0];
  if(!c.relics){c.relics={};if(c.owned){if(c.owned.hat)c.relics.charm=true;if(c.owned.cape)c.relics.boots=true}}
  if(!s.dungeon){s.dungeon={cleared:{},best:{}};const m={slime:'d1',bat:'d2',demon:'d3'};if(s.boss)for(const k in s.boss.cleared)if(m[k])s.dungeon.cleared[m[k]]=true}
  if(!s.camp)s.camp={};
  if(!s.ach)s.ach={};
  if(!s.stats)s.stats={quests:(s.logs||[]).filter(l=>l.kind==='done').length,kills:0,bosses:Object.keys(s.dungeon.cleared).length,chests:0,focus:0,focusMin:0};
  s.settings=Object.assign({music:45,sfx:80,assist:false,slow:true,flash:true,shake:100,fps:false,vib:true,gfx:'low',parry:'easy',parryCue:true},s.settings||{});
  s.flags=s.flags||{};s.stats.parries=s.stats.parries||0;s.stats.ripostes=s.stats.ripostes||0;s.stats.runs=s.stats.runs||0;
  s.v=3;return s;
}
function load(){try{const s=localStorage.getItem(KEY);if(s)state=migrate(JSON.parse(s))}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function newState(name,hero){
  const t=today();
  return migrate({v:2,lastCheck:t,tickets:1,
    char:{name,hero,level:1,exp:0,hp:100,maxHp:100,gold:0,attrs:{int:0,str:0,cha:0,wil:0},weapons:['longsword'],weapon:'longsword',relics:{}},
    quests:[
      {id:uid(),title:'讀書 1 小時',type:'study',diff:'normal',daily:true,due:'',done:false,doneDate:'',created:t},
      {id:uid(),title:'去健身房重訓',type:'sport',diff:'normal',daily:true,due:'',done:false,doneDate:'',created:t},
      {id:uid(),title:'期末專案：完成地牢關卡',type:'study',diff:'hard',daily:false,due:addDays(t,7),done:false,doneDate:'',created:t},
    ],logs:[{ts:Date.now(),date:t,kind:'start',text:'冒險開始！'}]});
}
function log(kind,text,extra={}){state.logs.unshift({ts:Date.now(),date:today(),kind,text,...extra});if(state.logs.length>500)state.logs.length=500}
function commit(){checkAch();save();render()}

/* ================= 規則 ================= */
function gainExp(n){
  const c=state.char;let up=0;c.exp+=n;
  while(c.exp>=needExp(c.level)){c.exp-=needExp(c.level);c.level++;up++;c.maxHp=maxHpOf(c.level);c.hp=c.maxHp;log('levelup',`升到 Lv.${c.level}！`)}
  return up;
}
function runChecks(){
  if(!state)return;
  const t=today(),c=state.char,msgs=[];
  state.quests.forEach(q=>{
    if(!q.daily&&!q.done&&q.due&&q.due<t&&!q.penalized){q.penalized=true;const p=DIFF[q.diff].pen;c.hp-=p;log('penalty',`「${q.title}」逾期，HP -${p}`,{type:q.type});msgs.push(`「${q.title}」逾期 HP -${p}`)}
  });
  if(state.lastCheck&&state.lastCheck<t){
    const prev=state.lastCheck;
    state.quests.filter(q=>q.daily&&q.created<=prev&&q.doneDate!==prev).forEach(q=>{c.hp-=DAILY_PEN;log('penalty',`每日任務「${q.title}」沒完成，HP -${DAILY_PEN}`);msgs.push(`每日「${q.title}」沒完成 HP -${DAILY_PEN}`)});
  }
  state.lastCheck=t;
  if(c.hp<=0){
    const lost=Math.floor(c.gold/2);c.gold-=lost;c.hp=c.maxHp;log('faint',`倒下了…失去 ${lost} 金幣`);commit();
    modal(`<h2>💀 倒下了</h2><p>拖延太多任務，你體力不支倒下了…<br>失去 <b>${lost}</b> 金幣，HP 已恢復。<br>重新振作，繼續冒險吧！</p>`,[{t:'再接再厲'}]);
  }else{commit();msgs.slice(0,3).forEach(m=>toast('💔 '+m))}
}
function questExpMul(type){const k=state.camp;return 1+0.1*(type==='study'?(k.library||0):type==='sport'?(k.gym||0):0)}
function completeQuest(id,el){
  const q=state.quests.find(x=>x.id===id);if(!q)return;
  const t=today();if(q.daily?q.doneDate===t:q.done)return;
  const snap=JSON.stringify(state);
  const d=DIFF[q.diff],ty=TYPES[q.type],c=state.char;
  q.doneDate=t;if(!q.daily)q.done=true;
  const pk=isPick(q),exp=pickBonus(q,Math.round(d.exp*questExpMul(q.type))),gold=d.gold+(pk?5:0);
  const up=gainExp(exp);c.gold+=gold;c.attrs[ty.attr]+=d.attr;state.tickets++;state.stats.quests++;
  log('done',`完成「${q.title}」 +${exp} EXP +${gold} G`,{type:q.type,exp});checkAllPicks();
  commit();AUDIO.play('coin',0.7);
  floatText(el,`+${exp} EXP  +${gold}G`);
  toast(`✅ 完成「${esc(q.title)}」！${pk?'今日主線 EXP ×1.5！':''}${ATTRS[ty.attr].n} +${d.attr}　挑戰券 +1`,{label:'復原',fn:()=>{state=JSON.parse(snap);save();render();toast('已復原')}});
  if(up)celebrate();
  else if(Math.random()<0.15+0.05*(state.camp.shrine||0))setTimeout(openChest,650);
}

/* ================= 一天的節奏：晨間選「今日主線」、晚間回顧 =================
 * 早上（18 點前）第一次打開：從進行中的任務挑最多 3 件當今日主線，完成時 EXP ×1.5、+5 G，三件全完成再給挑戰券與金幣。
 * 晚上 20 點後：提示寫回顧（心情＋一句話），寫進冒險日誌；每天第一次寫 +10 EXP、毅力 +1。 */
const MOODS=[['great','很棒','#6cc552'],['good','不錯','#9ad870'],['ok','普通','#f2c14e'],['tired','有點累','#e8922a'],['bad','很糟','#e2484a']];

/* ================= 每週戰報 =================
 * 每週第一次打開（週一起算）時，跳出上週的戰報卡：完成數、專注分鐘、地牢出擊、拖延次數（含與前一週比較）、
 * 每天完成數、類型分布、心情、屬性成長與軍師評語；可以下載成圖片。有活動的那週另送挑戰券 ×1。 */
// 下載檔案：在 Claude artifact 裡走平台的下載權限（使用者確認後存檔），在 GitHub Pages 等一般網頁用 <a download>
const DLP=window.claude&&typeof window.claude.use==='function'?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
async function saveFile(name,blob){const dl=await DLP;
  if(dl){try{await dl.save({filename:name,data:blob});toast('已存下圖片')}catch(e){if(e&&e.code!=='declined')toast('這裡無法下載，請改用瀏覽器開啟或直接截圖')}return}
  const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const weekStart=s=>{const d=new Date(s+'T00:00:00'),k=(d.getDay()+6)%7;return addDays(s,-k)};
function weekData(start){const end=addDays(start,6),days=[...Array(7)].map((_,i)=>addDays(start,i)),L=state.logs.filter(l=>l.date>=start&&l.date<=end);
  const focusMin=L.filter(l=>l.kind==='focus').reduce((a,l)=>a+(l.min||(+((l.text.match(/專注修練 (\d+) 分鐘/)||[])[1])||0)),0);
  const done=L.filter(l=>l.kind==='done'),late=L.filter(l=>l.kind==='penalty'||l.kind==='resched');
  const byType=Object.fromEntries(Object.keys(TYPES).map(k=>[k,done.filter(l=>l.type===k).length]));
  const moods=days.map(d=>{const r=L.find(l=>l.kind==='review'&&l.date===d);return r?r.mood:null});
  return{start,end,days,done:done.length,perDay:days.map(d=>done.filter(l=>l.date===d).length),focusMin,runs:L.filter(l=>l.kind==='dungeon').length,late:late.length,
    lateType:Object.keys(TYPES).map(k=>[k,late.filter(l=>l.type===k).length]).sort((a,b)=>b[1]-a[1])[0],byType,moods,levels:L.filter(l=>l.kind==='levelup').length,reviews:L.filter(l=>l.kind==='review').length,any:L.length>0,
    exp:done.reduce((a,l)=>a+(l.exp||0),0)}}
function weekAdvice(w,p){const out=[];
  if(p&&w.done>p.done)out.push(`比前一週多完成 ${w.done-p.done} 件，穩穩變強中。`);else if(p&&w.done<p.done)out.push(`完成數比前一週少了 ${p.done-w.done} 件，下週先從小任務找回節奏。`);
  else if(w.done)out.push(`這週完成了 ${w.done} 件任務，做得好。`);else out.push('這週告示板很安靜，下週先接一個最小的任務吧。');
  if(w.late>=3)out.push(`拖延了 ${w.late} 次${w.lateType&&w.lateType[1]?`，大多是「${TYPES[w.lateType[0]].label}」`:''}——試試把大任務「拆解」成小步驟。`);
  else if(!w.focusMin)out.push('這週沒有專注修練，下週挑一天修練 25 分鐘吧。');
  else if(w.focusMin>=120)out.push(`專注了 ${w.focusMin} 分鐘，心流大師的路上。`);
  const tired=w.moods.filter(m=>m==='tired'||m==='bad').length;if(tired>=3)out.push('有好幾天覺得累，記得也把「休息」當成任務。');
  return out.slice(0,2)}
function drawWeekCard(cv,w,p,partial){const S=3,Wd=300,Hd=426;cv.width=Wd*S;cv.height=Hd*S;const c=cv.getContext('2d');c.setTransform(S,0,0,S,0,0);c.imageSmoothingEnabled=false;
  c.fillStyle='#17131f';c.fillRect(0,0,Wd,Hd);for(let i=0;i<60;i++){c.fillStyle=`rgba(255,240,200,${0.04+Math.random()*0.06})`;c.fillRect(Math.floor(Math.random()*Wd),Math.floor(Math.random()*120),1,1)}
  WORLD_UI.frame(c,4,4,Wd-8,Hd-8,'#c8a040');
  ptext(c,partial?'本週戰報（至今）':'上週戰報',16,30,{size:22,grad:['#fff3b0','#f2c14e']});
  ptext(c,`${w.start.slice(5).replace('-','/')} – ${w.end.slice(5).replace('-','/')}`,Wd-16,28,{align:'right',c:'#a79bb5',ol:null});
  const ch=state.char,hn=fr(ch.hero+'_idle',0,5),[hw,hh]=sz(hn);c.fillStyle='#231d2e';c.fillRect(16,42,40,40);spr(c,hn,36-hw,82-hh*2,false,2);
  ptext(c,ch.name,64,56,{c:'#f1e7d6'});ptext(c,`Lv.${ch.level}${w.levels?`（本週 +${w.levels}）`:''}`,64,72,{grad:['#ffe9a0','#f2c14e'],ol:null});
  ptext(c,`獲得 ${w.exp} EXP・回顧 ${w.reviews} 篇`,64,86,{c:'#a79bb5',ol:null,shadow:false});
  const box=(x,y,label,v,pv,good)=>{c.fillStyle='#231d2e';c.fillRect(x,y,62,56);c.fillStyle='#3a3046';c.fillRect(x,y,62,1);
    ptext(c,String(v),x+31,y+23,{size:22,align:'center',c:'#ffd56b'});ptext(c,label,x+31,y+50,{align:'center',c:'#a79bb5',ol:null,shadow:false});
    if(pv!=null){const up=v>pv,ok=v===pv?null:good?up:!up;ptext(c,v===pv?'持平':(up?'▲ ':'▼ ')+Math.abs(v-pv),x+31,y+37,{align:'center',c:ok==null?'#6d6278':ok?'#6cc552':'#e2484a',ol:null,shadow:false})}};
  box(16,98,'完成任務',w.done,p&&p.done,true);box(84,98,'專注分鐘',w.focusMin,p&&p.focusMin,true);box(152,98,'地牢出擊',w.runs,p&&p.runs,true);box(220,98,'拖延次數',w.late,p&&p.late,false);
  ptext(c,'每天完成',16,172,{c:'#ffcf94',ol:null});const mx=Math.max(3,...w.perDay),dn=['一','二','三','四','五','六','日'];
  w.perDay.forEach((n,i)=>{const x=20+i*38,h=Math.round(n/mx*44);c.fillStyle='#231d2e';c.fillRect(x,180,26,44);c.fillStyle=n?'#4fa4e0':'#2a2333';c.fillRect(x,224-h,26,h);c.fillStyle='rgba(255,255,255,.25)';if(h)c.fillRect(x,224-h,26,1);
    ptext(c,dn[i],x+13,238,{align:'center',c:'#a79bb5',ol:null,shadow:false});if(n)ptext(c,String(n),x+13,222-h,{align:'center',c:'#f1e7d6',ol:null})});
  ptext(c,'任務類型',16,262,{c:'#ffcf94',ol:null});const tm=Math.max(1,...Object.values(w.byType));
  Object.keys(TYPES).forEach((k,i)=>{const y=268+i*14;ptext(c,TYPES[k].label,16,y+8,{c:'#d8cfe0',ol:null,shadow:false});c.fillStyle='#231d2e';c.fillRect(48,y+1,90,7);c.fillStyle=TYPES[k].color;c.fillRect(48,y+1,Math.round(90*w.byType[k]/tm),7);ptext(c,String(w.byType[k]),144,y+8,{c:'#d8cfe0',ol:null,shadow:false})});
  ptext(c,'心情',168,262,{c:'#ffcf94',ol:null});const mc=Object.fromEntries(MOODS.map(m=>[m[0],m[2]]));
  w.moods.forEach((m,i)=>{c.fillStyle=m?mc[m]:'#2a2333';c.fillRect(168+i*17,270,13,13);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(168+i*17,281,13,2)});
  const sn=state.snaps||{},a0=sn[w.start],a1=partial?state.char.attrs:sn[addDays(w.start,7)];
  ptext(c,'屬性成長',168,300,{c:'#ffcf94',ol:null});
  if(a0&&a1){Object.keys(ATTRS).forEach((k,i)=>{const d=(a1[k]||0)-(a0[k]||0);ptext(c,`${ATTRS[k].n} +${d}`,168+(i%2)*60,314+Math.floor(i/2)*13,{c:d?'#9ad870':'#6d6278',ol:null,shadow:false})})}
  else ptext(c,'下週開始比較',168,314,{c:'#6d6278',ol:null,shadow:false});
  c.fillStyle='#231d2e';c.fillRect(16,336,Wd-32,66);ptext(c,'軍師評語',24,350,{c:'#ffcf94',ol:null});
  let y=365;c.font='11px Cubic11';for(const line of weekAdvice(w,p)){let cur='';for(const ch_ of Array.from(line)){if(c.measureText(cur+ch_).width>Wd-52){ptext(c,cur,24,y,{c:'#f1e7d6',ol:null,shadow:false});y+=13;cur=ch_}else cur+=ch_}if(cur){ptext(c,cur,24,y,{c:'#f1e7d6',ol:null,shadow:false});y+=13}}
  ptext(c,'LIFE QUEST・像素生活養成器',Wd/2,Hd-11,{align:'center',c:'#6d6278',ol:null,shadow:false})}
function weeklyModal(start,partial,reward){const w=weekData(start),p=weekData(addDays(start,-7));
  const el=modal(`<div class="weekwrap"><canvas class="weekcard pix"></canvas></div>${reward?'<p class="muted" style="text-align:center">新的一週開始了！收下戰報獎勵：挑戰券 ×1</p>':''}`,
    [{t:'下載圖片',cls:'ghost',fn:()=>{el.querySelector('canvas').toBlob(b=>b&&saveFile(`lifequest-週報-${start}.png`,b),'image/png');return false}},
     {t:reward?'收下，下週繼續！':'關閉',fn:()=>{if(reward){state.tickets++;log('week',`收到 ${start.slice(5)} 週的戰報：挑戰券 +1`);commit();AUDIO.play('coins',0.6)}setTimeout(dayRitual,500)}}]);
  el.firstElementChild.classList.add('weekmodal');drawWeekCard(el.querySelector('canvas'),w,p,partial);AUDIO.play('page',0.6)}
function weeklyCheck(){const ws=weekStart(today());state.snaps=state.snaps||{};if(!state.snaps[ws])state.snaps[ws]={...state.char.attrs};
  if(!state.weekSeen){state.weekSeen=ws;save();return false}
  if(state.weekSeen===ws)return false;state.weekSeen=ws;save();const last=addDays(ws,-7);
  if(!weekData(last).any)return false;weeklyModal(last,false,true);return true}
function dayState(){const t=today();if(!state.day||state.day.date!==t)state.day={date:t,picks:[],asked:false,reviewed:false,nagged:false,allDone:false};return state.day}
const isDoneToday=q=>q.daily?q.doneDate===today():q.done&&q.doneDate===today();
const isPick=q=>{const d=state.day;return!!(d&&d.date===today()&&d.picks.includes(q.id))};
function dayRitual(){if(!state||document.querySelector('.modal-bg')||!$('sheetBg').classList.contains('hidden'))return;const d=dayState(),h=new Date().getHours();
  if(weeklyCheck())return;
  const open=state.quests.filter(q=>q.daily?q.doneDate!==today():!q.done);
  if(!d.asked&&h<18&&open.length&&state.flags.board){d.asked=true;save();return morningModal()}
  if(h>=20&&!d.reviewed&&!d.nagged){d.nagged=true;save();toast('☾ 夜深了，到篝火旁寫下今天的回顧吧',{label:'寫回顧',fn:eveningModal})}}
function morningModal(){const d=dayState(),t=today();
  const open=state.quests.filter(q=>q.daily?q.doneDate!==t:!q.done).sort((a,b)=>(a.daily-b.daily)||((a.due||'9999')<(b.due||'9999')?-1:1));
  if(!open.length)return toast('目前沒有進行中的任務，先去告示板接一個吧');
  const sel=new Set(d.picks.filter(id=>open.some(q=>q.id===id)));
  const el=modal(`<h2>☀ 清晨的告示板</h2><p>今天最重要的是哪幾件？挑 <b>最多 3 件</b>當今日主線。<br><span class="muted">今日主線完成時 EXP ×1.5、+5 G；三件全部完成再送挑戰券 ×1、+20 G。</span></p>
    <div class="pickq">${open.map(q=>`<button type="button" data-id="${q.id}" class="${sel.has(q.id)?'on':''}" style="--qc:${TYPES[q.type].color}"><b>${esc(q.title)}</b><small>${q.daily?'每日':TYPES[q.type].label}・${DIFF[q.diff].label}${q.due?'・'+(q.due<t?'已逾期':'截止 '+q.due.slice(5)):''}</small></button>`).join('')}</div>
    <p class="muted pickn">已選 <b>${sel.size}</b> / 3</p>`,
    [{t:'今天隨意',cls:'ghost',fn:()=>{d.asked=true;save()}},{t:'就這三件！',fn:()=>{d.picks=[...sel];d.asked=true;d.allDone=false;if(d.picks.length)log('plan',`今日主線：${d.picks.map(id=>'「'+state.quests.find(q=>q.id===id).title+'」').join('、')}`);commit();if(d.picks.length){AUDIO.play('confirm',0.6);toast(`☀ 今日主線 ${d.picks.length} 件，出發！`)}}}]);
  el.querySelectorAll('.pickq button').forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(sel.has(id))sel.delete(id);else{if(sel.size>=3){AUDIO.play('block',0.4,1.4);return}sel.add(id)}
    b.classList.toggle('on',sel.has(id));el.querySelector('.pickn b').textContent=sel.size;AUDIO.play('page',0.3,1.4)})}
function eveningModal(){const d=dayState(),t=today(),done=state.logs.filter(l=>l.date===t&&l.kind==='done'),fm=state.logs.filter(l=>l.date===t&&l.kind==='focus').reduce((a,l)=>a+(l.min||0),0),exp=done.reduce((a,l)=>a+(l.exp||0),0);
  const picks=d.picks.map(id=>state.quests.find(q=>q.id===id)).filter(Boolean),pd=picks.filter(isDoneToday).length;let mood=null;
  const el=modal(`<h2>☾ 篝火旁的夜談</h2>
    <div class="dayrec"><div><b>${done.length}</b><span>完成任務</span></div><div><b>${fm}</b><span>專注分鐘</span></div><div><b>${exp}</b><span>獲得 EXP</span></div><div><b>${picks.length?pd+'/'+picks.length:'—'}</b><span>今日主線</span></div></div>
    <p>今天過得怎麼樣？</p><div class="moods">${MOODS.map(([k,n,c])=>`<button type="button" data-m="${k}" style="--mc:${c}"><i></i>${n}</button>`).join('')}</div>
    <input id="revText" maxlength="60" placeholder="寫一句話：今天最想記住的一件事……" autocomplete="off">
    <p class="muted">${d.reviewed?'今天已經寫過了，這次會再記一筆。':'第一次寫回顧：+10 EXP、毅力 +1'}</p>`,
    [{t:'下次再說',cls:'ghost'},{t:'寫進日誌',fn:()=>{if(!mood){toast('先選一個今天的心情');return false}
      const txt=($('revText').value||'').trim(),first=!d.reviewed;d.reviewed=true;log('review',txt||'（沒有寫字）',{mood});
      if(first){gainExp(10);state.char.attrs.wil+=1}commit();AUDIO.play('page',0.6);toast(first?'☾ 回顧已寫進冒險日誌　+10 EXP・毅力 +1':'☾ 回顧已寫進冒險日誌')}}]);
  el.querySelectorAll('.moods button').forEach(b=>b.onclick=()=>{mood=b.dataset.m;el.querySelectorAll('.moods button').forEach(x=>x.classList.toggle('on',x===b));AUDIO.play('page',0.3,1.3)});
  setTimeout(()=>{const i=$('revText');if(i&&!TOUCH)i.focus()},300)}
function pickBonus(q,exp){if(!isPick(q))return exp;return Math.round(exp*1.5)}
function checkAllPicks(){const d=state.day;if(!d||d.date!==today()||!d.picks.length||d.allDone)return;
  const ps=d.picks.map(id=>state.quests.find(q=>q.id===id)).filter(Boolean);if(ps.length&&ps.every(isDoneToday)){d.allDone=true;state.tickets++;state.char.gold+=20;log('plan','今日主線全數達成！挑戰券 +1、+20 G');
    setTimeout(()=>{toast('☀ 今日主線全數達成！挑戰券 +1・+20 G');AUDIO.play('levelup',0.6)},900)}}
function deleteQuest(id){
  const q=state.quests.find(x=>x.id===id);
  modal(`<h2>放棄任務？</h2><p>確定要刪除「${esc(q.title)}」嗎？</p>`,[{t:'取消',cls:'ghost'},{t:'刪除',cls:'red',fn:()=>{state.quests=state.quests.filter(x=>x.id!==id);commit()}}]);
}
/* 隨機寶箱 */
function openChest(){
  const r=Math.random(),c=state.char;let txt;
  if(r<0.6){const g=Math.round(rnd(25,70));c.gold+=g;txt=`💰 ${g} 金幣`}
  else if(r<0.85){state.tickets++;txt='🎫 挑戰券 ×1'}
  else{const a=pick(Object.keys(ATTRS));c.attrs[a]+=2;txt=`🧪 ${ATTRS[a].n} +2`}
  state.stats.chests++;log('chest',`開啟寶箱：${txt}`);commit();AUDIO.play('chest',0.8);AUDIO.play('pickup',0.6);
  const m=modal(`<h2>🎁 發現寶箱！</h2><canvas class="pix" width="16" height="16" style="width:96px;height:96px"></canvas><p>完成任務時意外掘出一個寶箱…<br>獲得 <b>${txt}</b></p>`,[{t:'收下'}]);
  const cv=m.querySelector('canvas'),x=cv.getContext('2d'),frames=ATLAS.a.chest_full_open;let i=0;
  const draw=()=>{x.clearRect(0,0,16,16);spr(x,frames[Math.min(i,frames.length-1)],0,0);if(i++<frames.length)setTimeout(draw,180)};setTimeout(draw,200);
}
/* 商店 */
function buy(kind,id){
  const c=state.char;
  if(kind==='potion'){if(c.gold<40)return toast('💸 金幣不足');if(c.hp>=c.maxHp)return toast('HP 已經是滿的');c.gold-=40;c.hp=Math.min(c.maxHp,c.hp+30);log('buy','喝下回復藥水，HP +30');commit();return toast('🧪 HP +30')}
  const it=kind==='weapon'?WEAPONS[id]:RELICS[id];
  if(c.gold<it.price)return toast('💸 金幣不足，多完成幾個任務吧！');
  c.gold-=it.price;
  if(kind==='weapon'){c.weapons.push(id);c.weapon=id}else c.relics[id]=true;
  log('buy',`購買「${it.name}」`);commit();AUDIO.play('coins',0.7);AUDIO.play(kind==='weapon'?'unsheathe':'confirm',0.7);toast(`🛒 獲得 ${it.name}！`);
}
function upgradeCamp(id){
  const lv=state.camp[id]||0;if(lv>=3)return;const cost=CAMP_COST[lv];
  if(state.char.gold<cost)return toast('💸 金幣不足');
  state.char.gold-=cost;state.camp[id]=lv+1;const f=CAMP.find(x=>x.id===id);
  log('camp',`${f.name} 升到 Lv.${lv+1}`);commit();AUDIO.play('chop',0.7);AUDIO.play('confirm',0.6);toast(`🏕 ${f.name} 升到 Lv.${lv+1}！`);
}

/* ================= 成就 ================= */
const streak=()=>{const days=new Set(state.logs.filter(l=>l.kind==='done').map(l=>l.date));let d=today();if(!days.has(d))d=addDays(d,-1);let n=0;while(days.has(d)){n++;d=addDays(d,-1)}return n};
const ACH=[
  {id:'q1',name:'初出茅廬',desc:'完成第 1 個任務',spr:'flask_small_blue',test:s=>s.stats.quests>=1},
  {id:'q10',name:'勤奮冒險者',desc:'累積完成 10 個任務',spr:'flask_big_blue',test:s=>s.stats.quests>=10},
  {id:'q50',name:'任務大師',desc:'累積完成 50 個任務',spr:'weapon_lavish_sword',test:s=>s.stats.quests>=50},
  {id:'s3',name:'三日不輟',desc:'連續 3 天完成任務',spr:'flask_big_green',test:()=>streak()>=3},
  {id:'s7',name:'一週戰士',desc:'連續 7 天完成任務',spr:'weapon_knight_sword',test:()=>streak()>=7},
  {id:'lv5',name:'見習英雄',desc:'角色達到 Lv.5',spr:'heart_full',test:s=>s.char.level>=5},
  {id:'lv10',name:'資深英雄',desc:'角色達到 Lv.10',spr:'weapon_red_gem_sword',test:s=>s.char.level>=10},
  {id:'f1',name:'專注初體驗',desc:'完成 1 次專注修練',spr:'mana',test:s=>s.stats.focus>=1},
  {id:'f10',name:'心流大師',desc:'完成 10 次專注修練',spr:'weapon_green_magic_staff',test:s=>s.stats.focus>=10},
  {id:'b1',name:'討伐者',desc:'打倒第一隻 Boss',spr:'skull',test:s=>s.stats.bosses>=1},
  {id:'b3',name:'地牢征服者',desc:'通關全部 3 座地牢',spr:'weapon_golden_sword',test:s=>['d1','d2','d3'].every(k=>s.dungeon.cleared[k])},
  {id:'p30',name:'彈反大師',desc:'累計完美彈反 30 次',spr:'weapon_katana',test:s=>(s.stats.parries||0)>=30},
  {id:'k100',name:'百人斬',desc:'地牢累積擊倒 100 隻怪物',spr:'weapon_axe',test:s=>s.stats.kills>=100},
  {id:'g500',name:'小富翁',desc:'同時持有 500 金幣',spr:'coin_anim_f0',test:s=>s.char.gold>=500},
  {id:'c5',name:'寶箱獵人',desc:'開啟 5 個任務寶箱',spr:'chest_full_open_anim_f1',test:s=>s.stats.chests>=5},
  {id:'camp',name:'營地建設者',desc:'所有營地設施至少 Lv.1',spr:'column_top',test:s=>CAMP.every(f=>(s.camp[f.id]||0)>=1)},
];
function checkAch(){
  if(!state)return;const got=[];
  ACH.forEach(a=>{if(!state.ach[a.id]&&a.test(state)){state.ach[a.id]=today();state.char.gold+=30;got.push(a)}});
  got.forEach((a,i)=>setTimeout(()=>toast(`🏆 解鎖成就「${a.name}」　+30 G`),i*400));
}

/* ================= 畫面 ================= */
let filter='active',uiT=0;
function render(){if(!state)return;renderHero();renderQuests();renderFocusInfo();renderDungeon();renderCamp();renderShop();renderAch();renderStats();renderSettings();
  $('balance').innerHTML=sheetOpen==='shop'||sheetOpen==='camp'?sprHTML('coin_anim_f0',2)+' '+state.char.gold:sheetOpen==='dungeon'?'挑戰券 × '+state.tickets:'';
  hydrate()}
function renderChips(){
  $('chips').innerHTML=`<span class="chip">${sprHTML('coin_anim_f0',2)} ${state.char.gold}</span><span class="chip">🎫 ${state.tickets}</span><span class="chip">📅 ${new Date().toLocaleDateString('zh-TW',{month:'long',day:'numeric',weekday:'short'})}</span>`;
}
function renderHero(){
  const c=state.char,S=combatStats(c),h=HEROES.find(x=>x.id===c.hero);
  $('hName').textContent=c.name;$('hLv').textContent='Lv.'+c.level;$('hClass').textContent=`${h.name}・${h.perk}`;
  $('hpTxt').textContent=`${Math.max(c.hp,0)}/${c.maxHp}`;$('hpBar').style.width=Math.max(0,c.hp/c.maxHp*100)+'%';
  const need=needExp(c.level);$('expTxt').textContent=`${c.exp}/${need}`;$('expBar').style.width=(c.exp/need*100)+'%';
  $('hAttrs').innerHTML=Object.entries(ATTRS).map(([k,v])=>`<div class="attr" title="影響地牢${v.fx}">${sprHTML(v.f,1.5)} ${v.n}<b>${c.attrs[k]}</b></div>`).join('');
  $('hPower').innerHTML=`戰鬥力 <b>${power(S)}</b>　・　武器：${WEAPONS[c.weapon].name}　・　元素瓶 ${S.flasks}`;
}
function dueTag(q){
  if(!q.due)return'';const n=dayDiff(today(),q.due);
  if(q.done)return`<span class="tag">截止 ${q.due.slice(5)}</span>`;
  if(n<0)return`<span class="tag late">已逾期 ${-n} 天・拖延怪出沒</span>`;
  if(n===0)return`<span class="tag soon">今天截止</span>`;
  if(n<=2)return`<span class="tag soon">剩 ${n} 天</span>`;
  return`<span class="tag">剩 ${n} 天（${q.due.slice(5)}）</span>`;
}
/* 子步驟：主線任務可以拆成小步驟，第一次勾選每步 +3 EXP（取消再勾不重複給） */
const openSteps=new Set();
function stepsHTML(q,done){const st=q.steps||[],n=st.filter(s=>s.d).length,open=openSteps.has(q.id);if(q.daily||(!open&&!st.length))return'';
  let h=st.length?`<div class="sbar"><i style="width:${st.length?n/st.length*100:0}%"></i></div>`:'';
  if(open)h+=`<div class="slist">${st.map((s,i)=>`<div class="srow"><button type="button" class="st ${s.d?'on':''}" data-step="${q.id}:${i}" ${done?'disabled':''}><span class="box"></span><span>${esc(s.t)}</span></button>${done?'':`<button type="button" class="sx" data-sdel="${q.id}:${i}" title="刪除步驟">✕</button>`}</div>`).join('')}
    ${done?'':`<form class="sadd" data-sadd="${q.id}"><input maxlength="30" placeholder="${st.length?'再加一個步驟…':'把任務拆成小步驟，例如：先列大綱'}" autocomplete="off"><button class="btn sm" type="submit">＋ 步驟</button></form>`}</div>`;
  return`<div class="steps">${h}</div>`}
function stepToggle(id,i){const q=state.quests.find(x=>x.id===id);if(!q||!q.steps||!q.steps[i])return;const s=q.steps[i];s.d=!s.d;
  if(s.d){AUDIO.play('page',0.4,1.3);if(!s.paid){s.paid=true;const up=gainExp(3);toast(`✓ 完成步驟「${esc(s.t)}」 +3 EXP`);if(up)celebrate()}
    if(q.steps.every(x=>x.d)&&!q.done)setTimeout(()=>toast(`所有步驟都完成了！要把「${esc(q.title)}」也完成嗎？`,{label:'完成任務',fn:()=>completeQuest(q.id,null)}),400)}
  commit()}
function stepAdd(id,t){const q=state.quests.find(x=>x.id===id);t=(t||'').trim();if(!q||!t)return;(q.steps=q.steps||[]).push({t,d:false});commit();
  const f=document.querySelector(`form[data-sadd="${id}"] input`);if(f)f.focus()}
function stepDel(id,i){const q=state.quests.find(x=>x.id===id);if(!q||!q.steps)return;q.steps.splice(i,1);commit()}
function questHTML(q){
  const t=today(),ty=TYPES[q.type],d=DIFF[q.diff],done=q.daily?q.doneDate===t:q.done;
  return`<div class="quest ${done?'done':''}" style="--qc:${ty.color}">
    <div class="ic">${sprHTML(ty.flask,2)}</div>
    <div class="body"><div class="t">${esc(q.title)}</div>
      <div class="tags">${q.steps&&q.steps.length?`<span class="tag stp">步驟 ${q.steps.filter(s=>s.d).length}/${q.steps.length}</span>`:''}${isPick(q)?'<span class="tag star">★ 今日主線</span>':''}${q.daily?'<span class="tag daily">每日</span>':''}<span class="tag">${ty.label}</span><span class="tag">${d.label}</span>${dueTag(q)}<span class="tag rw">+${Math.round(d.exp*questExpMul(q.type))} EXP · +${d.gold} G · 挑戰券 ×1</span></div>${stepsHTML(q,done)}</div>
    <div class="qbtns">${done?(q.daily?'<span class="tag ok">今日完成</span>':''):`<button class="btn sm green" data-done="${q.id}">完成</button>`}
      ${q.daily?'':`<button class="btn sm ghost${openSteps.has(q.id)?' on':''}" data-steps="${q.id}" title="拆解成小步驟">拆解</button>`}<button class="btn sm ghost" data-del="${q.id}" title="刪除">✕</button></div></div>`;
}
function renderQuests(){
  const t=today();let html='';
  if(filter==='active'){
    const dailies=state.quests.filter(q=>q.daily).sort((a,b)=>((a.doneDate===t)-(b.doneDate===t))||(isPick(b)-isPick(a)));
    const mains=state.quests.filter(q=>!q.daily&&!q.done).sort((a,b)=>(isPick(b)-isPick(a))||((a.due||'9999')<(b.due||'9999')?-1:1));
    const left=dailies.filter(q=>q.doneDate!==t).length;
    html+=`<div class="sec">每日任務 ${dailies.length-left}/${dailies.length}</div>`+(dailies.length?dailies.map(questHTML).join(''):'<div class="empty">還沒有每日任務</div>');
    html+=`<div class="sec">主線任務</div>`+(mains.length?mains.map(questHTML).join(''):'<div class="empty">目前沒有主線任務，接一個吧！</div>');
  }else{
    const done=state.quests.filter(q=>!q.daily&&q.done).sort((a,b)=>a.doneDate<b.doneDate?1:-1);
    html=done.length?done.map(questHTML).join(''):'<div class="empty">還沒有完成的主線任務</div>';
  }
  $('questList').innerHTML=html;
}
function renderDungeon(){
  const S=combatStats(state.char),a=state.char.attrs,D=state.dungeon;
  
  $('cStats').innerHTML=[
    ['生命',S.hp,`等級 Lv.${state.char.level}`],['攻擊',S.atk,`體力 ${a.str}`],['戰技',S.art,`智力 ${a.int}・冷卻 ${S.artCd}s`],
    ['耐力',S.stamina,`毅力 ${a.wil}`],['爆擊',Math.round(S.crit*100)+'%',`魅力 ${a.cha}・處決 ×${S.ripMul}`],
  ].map(([l,v,s])=>`<div class="cstat"><span>${l}</span><b>${v}</b><span>${s}</span></div>`).join('');
  const tutDone=!!D.cleared.tut;
  $('levelList').innerHTML=''+LEVELS.map((L,i)=>{
    const locked=i===0?!tutDone&&!D.cleared[L.id]:!D.cleared[LEVELS[i-1].id],cleared=D.cleared[L.id];
    const rw=cleared?{exp:L.reward.exp>>1,gold:L.reward.gold>>1}:L.reward;
    return`<div class="level ${locked?'locked':''}" style="--lt:${L.ui}">
      <div class="boss">${sprHTML(ATLAS.a[L.boss.sprite+'_idle'][0],2.5)}</div>
      <div class="body"><div class="n">${L.name} ${cleared?'<span class="tag ok">已通關</span>':''}</div>
        <div class="d">${locked?`${i===0?'先到營地西南邊的訓練場，找教官完成新兵訓練':`先通關「${LEVELS[i-1].name}」才能進入`}`:L.desc}</div>
        ${locked?'':`<div class="tags"><span class="tag">房間 ${L.rooms}</span><span class="tag">Boss：${L.boss.name}</span><span class="tag rw">${cleared?'重複挑戰 ':''}+${rw.exp} EXP · +${rw.gold} G</span>${D.best[L.id]?`<span class="tag">最佳 ${D.best[L.id]}s</span>`:''}</div>
        <div class="mobs">${L.pool.map(m=>sprHTML(ATLAS.a[m+'_idle'][0],1.5)).join('')}</div>`}
      </div>${locked?'':`<button class="btn big" data-go="${L.id}" ${state.tickets<1?'disabled':''}>出發<br><small style="font-size:13px">挑戰券 ×1</small></button>`}</div>`;
  }).join('');
}
function renderCamp(){
  const k=state.camp;
  $('works').innerHTML=CAMP.map(f=>'<div><span>'+f.name+'</span><b>'+[1,2,3].map(i=>'<i class="'+((k[f.id]||0)>=i?'built':'')+'"></i>').join('')+'</b><small>Lv.'+(k[f.id]||0)+'</small></div>').join('');
  $('campList').innerHTML=CAMP.map(f=>{const lv=k[f.id]||0;
    return`<div class="card ${lv?'owned':''}"><div class="n">${f.name}</div><div class="stars">${'★'.repeat(lv)}${'☆'.repeat(3-lv)}</div><div class="d">${f.desc}</div>
      ${lv>=3?'<span class="tag ok">已滿級</span>':`<button class="btn sm" data-camp="${f.id}" ${state.char.gold<CAMP_COST[lv]?'disabled':''}>${lv?'升級':'建造'}　${sprHTML('coin_anim_f0',1.5)} ${CAMP_COST[lv]}</button>`}</div>`}).join('');
}
function renderShop(){
  const c=state.char;
  const card=(spr,name,desc,price,btn,owned)=>`<div class="card ${owned?'owned':''}"><div class="slot">${sprHTML(spr,sz(spr)[1]>20?2:3)}</div><div class="n">${name}</div><div class="d">${desc}</div>${owned?'<span class="tag ok">已擁有</span>':`<div class="p">${sprHTML('coin_anim_f0',1.5)} ${price}</div>`}${btn}</div>`;
  let h='<div class="subh">出發前選擇主武器，進入地牢後可用滾輪或數字鍵 1–4 切換。</div><div class="grid">';
  for(const[id,w]of Object.entries(WEAPONS)){const own=c.weapons.includes(id);
    h+=card(w.spr,w.name,w.desc,w.price||0,own?`<button class="btn sm ${c.weapon===id?'':'ghost'}" data-equip="${id}">${c.weapon===id?'使用中':'設為主武器'}</button>`:`<button class="btn sm" data-buy="weapon:${id}" ${c.gold<w.price?'disabled':''}>購買</button>`,own)}
  $('stock0').innerHTML=h+'</div>';
  h='<div class="subh">持有護符即可獲得加成</div><div class="grid">';
  for(const[id,r]of Object.entries(RELICS)){const own=c.relics[id];h+=card(r.spr,r.name,r.desc,r.price,own?'':`<button class="btn sm" data-buy="relic:${id}" ${c.gold<r.price?'disabled':''}>購買</button>`,own)}
  $('stock1').innerHTML=h+'</div>';
  h='<div class="subh">購買後立即使用</div><div class="grid">'+card('flask_big_red','回復藥水','立刻恢復 30 HP',40,`<button class="btn sm" data-buy="potion:p" ${c.gold<40?'disabled':''}>購買並使用</button>`)+'</div>';
  $('stock2').innerHTML=h;
}
// The monument is drawn once per visit, on the same pixel grid as the camp.
function drawMonument(){
  const c=$('monument').getContext('2d'),w=360,h=48;
  const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),a,b)};
  const sky=c.createLinearGradient(0,0,0,h);
  ['#10182f','#29516a','#538e95'].forEach((v,i)=>sky.addColorStop(i/2,v));
  box(0,0,w,h,sky);
  for(let i=0;i<80;i++)box(i*67%w,i*i*11%29,1,1,i%3?'#86b8c2':'#ffe9ab');
  for(let layer=0;layer<3;layer++){
    const tone=['#25425b','#162e45','#0e1b30'][layer];
    for(let x=0;x<w;x+=2){
      const y=25+7*layer+4*Math.sin(x*.07+layer)+3*Math.sin(x*.17);
      box(x,y,2,32,tone);
      if(x%8===0){
        const size=4+((x*23+layer*17)%13);
        for(let j=0;j<size;j++){
          const r=Math.floor((j+(j%4))/4);
          box(x-r,y-size+j,2*r+1,2,tone)
        }
      }
    }
  }
  const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)};
  const stone=(x,y,a,b)=>{
    box(x-1,y-1,a+2,b+2,'#0c1628');box(x,y,a,b,'#354358');
    box(x,y,a,1,'#92afae');box(x,y+1,2,b-1,'#607684');box(x+a-2,y+1,2,b-1,'#212a42')
  };
  glow(180,21,24,'#88ffeeb0');
  for(let j=0;j<3;j++)stone(160+j*4,44-j*4,40-j*8,4);
  stone(171,13,18,22);stone(170,10,20,4);stone(173,7,14,3);stone(177,5,6,2);
  box(174,15,12,18,'#162339');box(175,16,10,16,'#213d50');
  glow(180,22,12,'#10fbd977');
  for(let j=-5;j<6;j++){
    const d=Math.floor((5-Math.abs(j))*.8);
    box(179-d,22+j,2*d+2,1,'#6cf5dd');box(180,22+j,d+1,1,'#2db7af');
    if(d>1)box(179,22+j,2,1,'#dcfff2')
  }
  box(179,29,2,2,'#70d4d1');
  for(const x of [152,208]){
    stone(x-3,34,6,11);stone(x-5,32,10,3);
    glow(x,29,13,'#ff9539a6');box(x-3,28,6,4,'#ed7137');box(x-2,25,4,6,'#ffac47');
    box(x-1,23,1,4,'#ffe279');box(x-1,28,2,4,'#fff3a5');
    box(x+2,21,1,2,'#ffa463');box(x-3,18,1,1,'#fff195')
  }
  for(let i=0;i<36;i++){
    const x=110+(i*47%140);
    if(Math.abs(x-180)>21)box(x,43+i%5,2,2,i%3?'#397268':'#79ae7f')
  }
}

function renderAch(){
  if(sheetOpen!=='ach')return;
  const n=ACH.filter(a=>state.ach[a.id]).length,s=state.stats;
  const goals={
    q1:[s.quests,1],q10:[s.quests,10],q50:[s.quests,50],s3:[streak(),3],s7:[streak(),7],
    lv5:[state.char.level,5],lv10:[state.char.level,10],f1:[s.focus,1],f10:[s.focus,10],
    b1:[s.bosses,1],b3:[['d1','d2','d3'].filter(k=>state.dungeon.cleared[k]).length,3],
    p30:[s.parries,30],k100:[s.kills,100],g500:[state.char.gold,500],c5:[s.chests,5],
    camp:[CAMP.filter(f=>state.camp[f.id]>=1).length,CAMP.length]
  };
  $('achCount').textContent=n+' / '+ACH.length;
  $('runes').innerHTML=ACH.map((a,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('');
  $('achList').innerHTML=ACH.map((a,i)=>{
    const got=state.ach[a.id],[value,max]=goals[a.id],count=Math.min(value||0,max);
    const scale=sz(a.spr)[1]>18?1.5:sz(a.spr)[0]<=10?3:2;
    return `<li class="seal${got?' earned':''}" style="--i:${i}">
      <div class="relic">${sprHTML(a.spr,scale)}</div>
      <div class="inscription"><strong>${a.name}</strong><div>${a.desc}</div></div>
      <div class="seal-state">${got?`<span>已解鎖</span><time>${got}</time>`:
        `<span class="seal-lock" aria-label="未解鎖"></span><i><b style="width:${100*count/max}%"></b></i><span>${count} / ${max}</span>`}</div>
    </li>`
  }).join('')
}

let monumentMotion=null,returnFocus=null;
function moveMonument(opening){
  const bg=$('sheetBg'),panel=bg.querySelector('.sheet');
  const frames=[
    {opacity:0,transform:'translateY(40px)',clipPath:'inset(46% -12px)'},
    {opacity:1,transform:'translateY(9px)',clipPath:'inset(12% -12px)',offset:.46},
    {opacity:1,transform:'translateY(-3px)',clipPath:'inset(-12px)',offset:.83},
    {opacity:1,transform:'translateY(0)',clipPath:'inset(-12px)'}
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=reduced?0:opening?390:245;
  const progress=monumentMotion?.effect.getComputedTiming().progress;
  monumentMotion?.cancel();
  monumentMotion=panel.animate(frames,{duration,direction:opening?'normal':'reverse',easing:opening?'ease-out':'ease-in'});
  if(!opening&&progress!=null)monumentMotion.currentTime=(1-progress)*duration;
  bg.animate([{backgroundColor:'transparent'},{backgroundColor:'rgba(5,8,19,.72)'}],{duration,direction:opening?'normal':'reverse'});
  AUDIO.monument(opening);
  if(!opening)monumentMotion.onfinish=()=>{
    if(!bg.classList.contains('sinking'))return;
    bg.classList.add('hidden');bg.classList.remove('memorial','sinking');sheetOpen=null;
    returnFocus?.focus({preventScroll:true});returnFocus=null
  }
}

function renderStats(){
  const dl=state.logs.filter(l=>l.kind==='done'),st=state.stats;
  $('kpis').innerHTML=`<div class="kpi"><b>${st.quests}</b><span>完成任務</span></div><div class="kpi"><b>${streak()}</b><span>連續天數</span></div><div class="kpi"><b>${st.focusMin}</b><span>專注分鐘</span></div><div class="kpi"><b>${st.kills}</b><span>地牢擊倒數</span></div>`;
  const t=today(),days=[...Array(7)].map((_,i)=>addDays(t,i-6)),counts=days.map(d=>dl.filter(l=>l.date===d).length),max=Math.max(4,...counts);
  const W=420,bw=36,gap=(W-40-bw*7)/6;
  let svg=`<svg viewBox="0 0 ${W} 150" width="100%" style="max-width:560px;display:block;font-family:Cubic11">`;
  days.forEach((d,i)=>{const x=20+i*(bw+gap),h=counts[i]/max*100,y=115-h;
    svg+=`<rect x="${x}" y="${y}" width="${bw}" height="${h}" fill="${d===t?'#f2c14e':'#4fa4e0'}"/><rect x="${x}" y="${y}" width="${bw}" height="4" fill="rgba(255,255,255,.3)"/>`+
      `<text x="${x+bw/2}" y="${y-6}" fill="#f1e7d6" font-size="13" text-anchor="middle">${counts[i]}</text><text x="${x+bw/2}" y="136" fill="#a79bb5" font-size="12" text-anchor="middle">${d.slice(5).replace('-','/')}</text>`});
  $('weekChart').innerHTML=svg+`<line x1="10" y1="115" x2="${W-10}" y2="115" stroke="#0a080d" stroke-width="3"/></svg>`;
  const tc=Object.keys(TYPES).map(k=>[k,dl.filter(l=>l.type===k).length]),tm=Math.max(1,...tc.map(x=>x[1]));
  $('typeChart').innerHTML=tc.map(([k,n])=>`<div class="hbar"><span>${TYPES[k].label}</span><div class="track"><i style="width:${n/tm*100}%;background:${TYPES[k].color}"></i></div><span>${n}</span></div>`).join('');
  {const d=state.day&&state.day.date===t?state.day:null,ps=d?d.picks.map(id=>state.quests.find(q=>q.id===id)).filter(Boolean):[];
    $('ritualBox').innerHTML=`<button class="btn sm ghost" data-r="w">本週戰報</button><button class="btn sm" data-r="m">☀ 今日主線 ${ps.length?ps.filter(isDoneToday).length+'/'+ps.length:'（未選）'}</button><button class="btn sm ghost" data-r="e">☾ ${d&&d.reviewed?'再寫一筆回顧':'寫今晚的回顧'}</button>`;
    $('ritualBox').querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.r==='m'?morningModal():b.dataset.r==='w'?weeklyModal(weekStart(t),true,false):eveningModal())}
  {const rv=state.logs.filter(l=>l.kind==='review'),days=[...Array(14)].map((_,i)=>addDays(t,i-13));
    const md=Object.fromEntries(MOODS.map(m=>[m[0],m]));
    $('moodBox').innerHTML=`<div class="moodrow">${days.map(dd=>{const r=rv.find(l=>l.date===dd),m=r&&md[r.mood];return`<i title="${dd}${m?' '+m[1]:''}" style="${m?'background:'+m[2]:''}"></i>`}).join('')}</div>
      <div class="moodlegend">${MOODS.map(m=>`<span><i style="background:${m[2]}"></i>${m[1]}</span>`).join('')}</div>`+
      (rv.length?`<div class="log">${rv.slice(0,6).map(l=>{const m=md[l.mood];return`<div><time>${l.date.slice(5)}</time><span><b style="color:${m?m[2]:'inherit'}">${m?m[1]:''}</b>　${esc(l.text)}</span></div>`}).join('')}</div>`:'<div class="empty">晚上到篝火旁寫第一篇回顧吧</div>')}
  const icon={done:'◆',levelup:'★',focus:'✦',start:'▶',boss:'★',plan:'☀',review:'☾',resched:'↻',pm:'✦',week:'▣'};
  $('logList').innerHTML=state.logs.slice(0,50).map(l=>{const d=new Date(l.ts);return`<div><time>${l.date.slice(5)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</time><span>${icon[l.kind]||'•'} ${esc(l.text)}</span></div>`}).join('');
}
function renderSettings(){
  const c=state.char,st=state.settings;if(document.activeElement!==$('renameInput'))$('renameInput').value=c.name;
  $('volMusic').value=st.music;$('volSfx').value=st.sfx;$('optShake').value=st.shake;$('optAssist').checked=st.assist;$('optSlow').checked=st.slow;$('optFlash').checked=st.flash;$('optFps').checked=!!st.fps;$('optParry').value=st.parry||'easy';$('optParryCue').checked=st.parryCue!==false;GFX.refresh();$('optVib').checked=st.vib!==false;
  $('heroOpts').innerHTML=HEROES.map(h=>`<button class="hopt ${c.hero===h.id?'on':''}" data-hero="${h.id}" ${c.level<h.lv?'disabled':''}>${sprHTML(h.id+'_idle_anim_f1',2)}<span>${h.name}</span><small>${c.level<h.lv?'Lv.'+h.lv:h.perk}</small></button>`).join('');
}

/* ---------- 角色場景（側欄 / 專注 / 營地 / logo） ---------- */
function drawRoomBg(x,W,Hh,banners){
  for(let i=0;i<W/16;i++){spr(x,'wall_top_mid',i*16,0);spr(x,banners&&banners[i]?banners[i]:'wall_mid',i*16,16)}
  for(let j=2;j<Hh/16;j++)for(let i=0;i<W/16;i++)spr(x,(i*7+j*3)%9===0?'floor_3':(i+j)%5===0?'floor_2':'floor_1',i*16,j*16);
}
function vignette(x,W,H,a=.7){const g=x.createRadialGradient(W/2,H*0.6,H*0.15,W/2,H*0.6,W*0.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(5,3,10,${a})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
function drawHeroAt(x,hero,weapon,cx,fy,t,anim='idle',face=false){
  const n=fr(hero+'_'+anim,t,anim==='run'?10:6),[w,h]=sz(n);
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(cx,fy,6,2,0,0,7);x.fill();
  if(weapon){const W=WEAPONS[weapon];sprRot(x,W.spr,cx+(face?-5:5),fy-9,face?-0.5:0.5,sz(W.spr)[0]/2,sz(W.spr)[1]-2)}
  spr(x,n,cx-w/2,fy-h+1,face);
}
function drawHeroScene(t){
  const cv=$('heroScene');if(!sheetOpen||!cv||!state||!$('v-stats').classList.contains('on'))return;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  drawRoomBg(x,96,72,{0:'wall_banner_red',5:'wall_banner_red'});
  spr(x,'wall_fountain_top',40,0);spr(x,fr('wall_fountain_mid_blue',t,6),40,16);spr(x,fr('wall_fountain_basin_blue',t,6),40,32);
  spr(x,'column_top',8,24);spr(x,'column_mid',8,40);spr(x,'column_base',8,56);spr(x,'column_top',72,24);spr(x,'column_mid',72,40);spr(x,'column_base',72,56);
  drawHeroAt(x,state.char.hero,state.char.weapon,48,66,t);
  vignette(x,96,72,.6);
}
let focusRun=null;
function drawFocusScene(t){
  const cv=$('focusScene');if(!sheetOpen||!cv||!state||!$('v-focus').classList.contains('on'))return;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  drawRoomBg(x,96,72,{1:'wall_banner_blue',4:'wall_banner_blue'});
  spr(x,'mini_carpet_blue',40,48);
  const on=!!focusRun;
  if(on){ // 魔法陣光
    const g=x.createRadialGradient(48,58,2,48,58,30);g.addColorStop(0,'rgba(120,190,255,.55)');g.addColorStop(1,'rgba(120,190,255,0)');x.fillStyle=g;x.fillRect(0,0,96,72);
    for(let i=0;i<6;i++){const a=t*1.5+i*Math.PI/3,px=48+Math.cos(a)*14,py=56+Math.sin(a)*5-((t*20+i*9)%24);x.fillStyle=i%2?'#bfe3ff':'#7fd0ff';x.fillRect(Math.round(px),Math.round(py),1,1)}
  }
  drawHeroAt(x,state.char.hero,null,48,62,t,'idle');
  vignette(x,96,72,on?.75:.6);
}
function drawCampScene(t){
  const cv=$('campScene');if(!sheetOpen||!cv||!state||!$('v-camp').classList.contains('on'))return;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  x.fillStyle='#000';x.fillRect(0,0,176,80);
  for(let j=2;j<5;j++)for(let i=0;i<11;i++)spr(x,(i*5+j*3)%7===0?'floor_2':'floor_1',i*16,j*16);
  for(let i=0;i<11;i++){spr(x,'wall_top_mid',i*16,0);spr(x,'wall_mid',i*16,16)}
  CAMP.forEach((f,k)=>{const lv=state.camp[f.id]||0,px=8+k*34;
    if(!lv){x.globalAlpha=.35}
    if(f.fountain){spr(x,'wall_fountain_top',px+8,0);spr(x,fr('wall_fountain_mid_blue',t,6),px+8,16);spr(x,fr('wall_fountain_basin_blue',t,6),px+8,32)}
    else{spr(x,f.banner,px+8,16);const[w,h]=sz(f.item);spr(x,f.item==='coin_anim_f0'?fr('coin',t,8):f.item,px+16-w/2,52-h)}
    x.globalAlpha=1;
    x.font='11px Cubic11';x.textAlign='center';x.fillStyle=lv?'#f2c14e':'#6d6278';x.fillText(lv?'Lv'+lv:'空地',px+16,75);
  });
  drawHeroAt(x,state.char.hero,null,88+Math.sin(t*0.6)*60,64,t,'run',Math.cos(t*0.6)<0);
  vignette(x,176,80,.5);
}
function uiLoop(){uiT+=0.1;drawHeroScene(uiT);drawFocusScene(uiT);drawCampScene(uiT)}

/* ---------- 專注 ---------- */
let fMin=25,fType='study';
function renderFocusInfo(){
  if(focusRun)return;
  $('fTimer').textContent=String(fMin).padStart(2,'0')+':00';
  const st=state.stats,a=ATTRS[TYPES[fType].attr];
  $('fInfo').innerHTML=`完成可獲得 <b style="color:var(--gold)">+${Math.round(fMin*1.2)} EXP・+${Math.round(fMin*0.6)} G・${a.n} +${Math.ceil(fMin/15)}・挑戰券 +1</b><br>修練中切到別的分頁或 App 超過 15 秒就會失敗喔！<br>已累積專注 ${st.focus} 次・${st.focusMin} 分鐘`;
}
function startFocus(){
  focusRun={end:Date.now()+fMin*60000,min:fMin,type:fType,hiddenAt:0,iv:0};
  $('fSetup').style.display='none';$('fRunning').style.display='';
  $('fInfo').innerHTML=`🔥 ${TYPES[fType].label}修練中…保持專注，不要離開這個頁面！`;
  focusRun.iv=setInterval(tickFocus,250);tickFocus();
}
function tickFocus(){
  if(!focusRun)return;const left=Math.max(0,focusRun.end-Date.now()),tot=focusRun.min*60000;
  const s=Math.ceil(left/1000);$('fTimer').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  $('fBar').style.width=((1-left/tot)*100)+'%';
  document.title=focusRun?`🍅 ${$('fTimer').textContent} 專注中`:document.title;
  if(left<=0)endFocus(true);
}
function endFocus(ok,reason){
  if(!focusRun)return;const f=focusRun;clearInterval(f.iv);focusRun=null;document.title='Life Quest 像素生活養成器';
  $('fSetup').style.display='';$('fRunning').style.display='none';
  if(ok){
    const c=state.char,exp=Math.round(f.min*1.2),g=Math.round(f.min*0.6),at=TYPES[f.type].attr,ap=Math.ceil(f.min/15);
    const up=gainExp(exp);c.gold+=g;c.attrs[at]+=ap;state.tickets++;state.stats.focus++;state.stats.focusMin+=f.min;
    log('focus',`專注修練 ${f.min} 分鐘（${TYPES[f.type].label}）+${exp} EXP`,{min:f.min,type:f.type});commit();
    modal(`<h2>🍅 修練完成！</h2><p>你專注了 <b>${f.min}</b> 分鐘，太強了！<br>+${exp} EXP・+${g} G・${ATTRS[at].n} +${ap}・挑戰券 +1</p>`,[{t:'繼續加油',fn:()=>{if(up)celebrate()}}]);
  }else{
    log('focus',`專注修練中斷（${reason||'放棄'}）`);commit();
    modal(`<h2>修練中斷</h2><p>${reason||'你放棄了這次修練。'}<br>沒關係，休息一下再挑戰！</p>`,[{t:'好'}]);
  }
}
document.addEventListener('visibilitychange',()=>{
  if(!focusRun)return;
  if(document.hidden)focusRun.hiddenAt=Date.now();
  else if(focusRun.hiddenAt&&Date.now()-focusRun.hiddenAt>15000)endFocus(false,'你離開頁面超過 15 秒，修練被打斷了。');
  else focusRun.hiddenAt=0;
});

/* ---------- 特效 / 視窗 ---------- */
function toast(html,action){
  const box=$('toasts');
  if(action)box.querySelectorAll('.toast.act').forEach(t=>t.remove());
  while(box.children.length>=3)box.firstElementChild.remove();
  html=html.replace(/^[\p{Extended_Pictographic}\uFE0F]+\s*/u,'◆ ');
  const el=document.createElement('div');el.className='toast'+(action?' act':'');el.innerHTML=`<span>${html}</span>`;
  if(action){const b=document.createElement('button');b.className='btn sm ghost';b.textContent=action.label;b.onclick=()=>{action.fn();el.remove()};el.appendChild(b)}
  box.appendChild(el);setTimeout(()=>el.remove(),action?6000:3200);
}
function floatText(el,txt){
  const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2};
  const f=document.createElement('div');f.className='float';f.textContent=txt;f.style.left=(r.left-30)+'px';f.style.top=(r.top-10)+'px';
  document.body.appendChild(f);setTimeout(()=>f.remove(),1200);
}
function celebrate(){
  AUDIO.play('levelup',0.8);
  for(let i=0;i<30;i++){const sp=document.createElement('div');sp.className='spark';sp.style.left=(innerWidth/2)+'px';sp.style.top=(innerHeight/2)+'px';
    const a=Math.random()*Math.PI*2,d=80+Math.random()*140;sp.style.setProperty('--dx',Math.cos(a)*d+'px');sp.style.setProperty('--dy',Math.sin(a)*d+'px');
    sp.style.background=['#f2c14e','#4fa4e0','#6cc552','#fff'][i%4];document.body.appendChild(sp);setTimeout(()=>sp.remove(),900)}
  const lv=state.char.level,unl=HEROES.filter(h=>h.lv===lv);
  setTimeout(()=>modal(`<h2>⭐ LEVEL UP!</h2><p>升到 <b>Lv.${lv}</b>！HP 全滿、上限提升。${unl.length?`<br>🔓 解鎖新職業：${unl.map(h=>h.name).join('、')}（到篝火切換）`:''}</p>`,[{t:'太好了！'}]),450);
}
function modal(html,buttons){
  const bg=document.createElement('div');bg.className='modal-bg';
  bg.innerHTML=`<div class="panel modal">${html}<div class="mbtns"></div></div>`;
  const box=bg.querySelector('.mbtns');
  buttons.forEach(b=>{const el=document.createElement('button');el.className='btn '+(b.cls||'');el.textContent=b.t;el.onclick=()=>{if(bg.inert||b.fn&&b.fn()===false)return;bg.inert=true;WORLD_UI.effect(bg.firstElementChild,bg.dataset.mood,false,()=>bg.remove())};box.appendChild(el)});
  document.body.appendChild(bg);hydrate(bg);WORLD_UI.modal(bg);return bg;
}
function createCharacter(){
  let hero='knight_m';
  const bg=modal(`<h2>建立英雄</h2><p>選擇你的英雄，開始把生活變成冒險！<br><small>其他職業會在升級後解鎖</small></p>
    <div class="heroes" id="newHeroes" style="margin-bottom:14px">${HEROES.map(h=>`<button class="hopt ${h.id===hero?'on':''}" data-h="${h.id}" ${h.lv>1?'disabled':''}>${sprHTML(h.id+'_idle_anim_f1',2)}<span>${h.name}</span><small>${h.lv>1?'Lv.'+h.lv:h.perk}</small></button>`).join('')}</div>
    <input id="nm" placeholder="角色名稱" maxlength="12" style="width:100%;margin-bottom:12px;text-align:center">`,
    [{t:'開始冒險 ▶',fn:()=>{const n=bg.querySelector('#nm').value.trim();if(!n){bg.querySelector('#nm').focus();return false}
      state=newState(n,hero);applySettings();commit();toast('▶ 冒險開始！跟著發光腳印走到任務告示板')}}]);
  bg.querySelector('#newHeroes').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;hero=b.dataset.h;bg.querySelectorAll('#newHeroes .hopt').forEach(x=>x.classList.toggle('on',x===b))};
  setTimeout(()=>bg.querySelector('#nm').focus(),50);
}

/* ---------- 事件 ---------- */
const SHEETS={quests:{t:'任務告示板',n:'knight_f'},focus:{t:'修練祭壇・專注修練',n:'wizard_m'},dungeon:{t:'地牢之門',n:null},camp:{t:'營地工頭・設施建造',n:'lizard_m'},
  shop:{t:'旅行商人',n:'elf_f'},ach:{t:'英靈碑・成就',n:null},stats:{t:'冒險日誌',n:'wizard_f'},settings:{t:'篝火・休息',n:null}};
let sheetOpen=null;
function openSheet(v){
  const bg=$('sheetBg');
  if(sheetOpen===v&&!bg.classList.contains('sinking'))return;
  monumentMotion?.cancel();bg.classList.remove('sinking');
  bg.classList.toggle('memorial',v==='ach');
  sheetOpen=v;document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  $('sheetTitle').textContent=({focus:'專注祭壇',camp:'設施建造',settings:'篝火休息'})[v]||SHEETS[v].t;$('sheetNpc').innerHTML=SHEETS[v].n?sprHTML(SHEETS[v].n+'_idle_anim_f1',2):'';
  $('sheetBg').classList.remove('hidden');render();$('sheetBody').scrollTop=0;AUDIO.muffle(true);
  if(document.activeElement!==$('sheetClose'))returnFocus=document.activeElement;
  WORLD_UI.present(v);
  if(v==='ach'){
    $('sheetTitle').innerHTML='英靈碑<span>・成就</span>';
    drawMonument();moveMonument(true);
    $('sheetClose').focus({preventScroll:true})
  }
}
function closeSheet(){
  if(!sheetOpen||$('sheetBg').classList.contains('sinking'))return;
  if(sheetOpen==='ach'){
    $('sheetBg').classList.add('sinking');AUDIO.muffle(false);moveMonument(false);return
  }
  const bg=$('sheetBg'),key=sheetOpen;
  bg.classList.add('sinking');AUDIO.muffle(false);
  WORLD_UI.effect(bg.firstElementChild,key,false,()=>{
    if(sheetOpen!==key||!bg.classList.contains('sinking'))return;
    bg.classList.add('hidden');bg.classList.remove('sinking');sheetOpen=null;
    returnFocus?.focus({preventScroll:true});returnFocus=null
  })
}
function applySettings(){const st=state.settings;AUDIO.set.music=st.music/100;AUDIO.set.sfx=st.sfx/100;AUDIO.apply()}
function bindUI(){
  WORLD_UI.init();
  $('sheetClose').onclick=closeSheet;
  $('sheetBg').addEventListener('mousedown',e=>{if(e.target===$('sheetBg'))closeSheet()});
  setTouch(TOUCH);if(canFS())$('fsBtn').hidden=false;$('fsBtn').onclick=toggleFS;
  $('muteBtn').onclick=()=>{AUDIO.set.mute=!AUDIO.set.mute;AUDIO.apply();WORLD_UI.sync();if(!AUDIO.set.mute)AUDIO.play('confirm',.3)};
  const bindSet=(id,key,ev='input',get=el=>+el.value)=>{$(id).addEventListener(ev,()=>{state.settings[key]=get($(id));applySettings();save()})};
  bindSet('volMusic','music');bindSet('volSfx','sfx');bindSet('optShake','shake');
  bindSet('optAssist','assist','change',el=>el.checked);bindSet('optSlow','slow','change',el=>el.checked);bindSet('optFlash','flash','change',el=>el.checked);bindSet('optFps','fps','change',el=>el.checked);bindSet('optParry','parry','change',el=>el.value);bindSet('optParryCue','parryCue','change',el=>el.checked);bindSet('optVib','vib','change',el=>el.checked);
  document.querySelector('.filters').onclick=e=>{const f=e.target.dataset.f;if(!f)return;filter=f;
    document.querySelectorAll('.filters button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));renderQuests();hydrate()};
  $('dailyChk').onchange=()=>{$('dueWrap').style.display=$('dailyChk').checked?'none':''};
  $('addForm').onsubmit=e=>{e.preventDefault();if(!state)return;const F=$('addForm'),f=new FormData(F),title=f.get('title').trim();if(!title)return;
    const daily=!!f.get('daily');
    state.quests.push({id:uid(),title,type:f.get('type'),diff:f.get('diff'),daily,due:daily?'':(f.get('due')||''),done:false,doneDate:'',created:today()});
    F.reset();F.diff.value='normal';$('dueWrap').style.display='';filter='active';
    document.querySelectorAll('.filters button').forEach(b=>b.classList.toggle('on',b.dataset.f==='active'));commit();toast('📜 接下新任務！')};
  $('questList').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.done)completeQuest(b.dataset.done,b);if(b.dataset.del)deleteQuest(b.dataset.del);
    if(b.dataset.steps){const id=b.dataset.steps;if(openSteps.has(id))openSteps.delete(id);else openSteps.add(id);renderQuests();hydrate();const f=document.querySelector(`form[data-sadd="${id}"] input`);if(f&&openSteps.has(id)&&!TOUCH)f.focus()}
    if(b.dataset.step){const[id,i]=b.dataset.step.split(':');stepToggle(id,+i)}if(b.dataset.sdel){const[id,i]=b.dataset.sdel.split(':');stepDel(id,+i)}};
  $('questList').addEventListener('submit',e=>{const f=e.target.closest('form[data-sadd]');if(!f)return;e.preventDefault();stepAdd(f.dataset.sadd,f.querySelector('input').value)});
  $('levelList').onclick=e=>{const b=e.target.closest('button[data-go]');if(b){if(b.dataset.go!=='tut'&&state.tickets<1)return toast('🎫 挑戰券不足');closeSheet();startDungeon(b.dataset.go)}};
  $('campList').onclick=e=>{const b=e.target.closest('button[data-camp]');if(b)upgradeCamp(b.dataset.camp)};
  $('shopList').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.buy){const[k,id]=b.dataset.buy.split(':');buy(k,id)}
    if(b.dataset.equip){state.char.weapon=b.dataset.equip;commit()}};
  $('heroOpts').onclick=e=>{const b=e.target.closest('button[data-hero]');if(!b||b.disabled)return;state.char.hero=b.dataset.hero;commit();toast('🎭 職業已切換')};
  $('fMins').onclick=e=>{const b=e.target.closest('.opt');if(!b||focusRun)return;fMin=+b.dataset.m;$('fMins').querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b));renderFocusInfo()};
  $('fType').onclick=e=>{const b=e.target.closest('.opt');if(!b||focusRun)return;fType=b.dataset.t;$('fType').querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b));renderFocusInfo()};
  $('fStart').onclick=startFocus;
  $('fStop').onclick=()=>modal('<h2>放棄修練？</h2><p>現在放棄就拿不到獎勵喔。</p>',[{t:'繼續修練',cls:'ghost'},{t:'放棄',cls:'red',fn:()=>endFocus(false)}]);
  $('renameBtn').onclick=()=>{const n=$('renameInput').value.trim();if(!n)return;state.char.name=n;commit();toast('名稱已更新')};
  $('exportBtn').onclick=()=>{$('exportBox').value=JSON.stringify(state)};
  $('copyBtn').onclick=async()=>{if(!$('exportBox').value)$('exportBox').value=JSON.stringify(state);
    try{await navigator.clipboard.writeText($('exportBox').value);toast('📋 已複製存檔')}catch(e){$('exportBox').select();toast('請手動複製文字框內容')}};
  $('importBtn').onclick=()=>{try{const s=JSON.parse($('importBox').value);if(!s.char||!Array.isArray(s.quests))throw 0;state=migrate(s);commit();$('importBox').value='';toast('📥 匯入成功')}catch(e){toast('❌ 存檔格式不正確')}};
  $('resetBtn').onclick=()=>modal('<h2>重新開始</h2><p>這會刪除角色和所有紀錄，無法復原。<br>建議先匯出存檔。</p>',[{t:'取消',cls:'ghost'},{t:'確定刪除',cls:'red',fn:()=>{try{localStorage.removeItem(KEY)}catch(e){}state=null;setTimeout(createCharacter,50)}}]);
}

/* ---------- 啟動 ---------- */
/* ---------- 載入畫面：先把圖、字型、音效、營地音樂載完，其他配樂進遊戲後在背景繼續載 ---------- */
(async function boot(){
  bindUI();
  load();
  const L=makeLoader();
  const imgs=Promise.all([imgReady.then(()=>L.add(SIZES['assets/atlas.png']||0)),terReady.then(()=>L.add(SIZES['assets/terrain.png']||0)),
    document.fonts.load('16px Cubic11').catch(()=>{}).then(()=>L.add(SIZES['assets/cubic11.woff2']||0))]);
  const audio=AUDIO.preload(L.add);
  await Promise.race([Promise.all([imgs,audio]),L.skip()]);await imgs;L.done();await L.ready();AUDIO.unlock();L.finish();
  // 背景地磚
  const bgc=document.createElement('canvas');bgc.width=32;bgc.height=32;const bx=bgc.getContext('2d');
  spr(bx,'floor_1',0,0);spr(bx,'floor_2',16,0);spr(bx,'floor_1',0,16);spr(bx,'floor_3',16,16);
  document.body.style.setProperty('--floor',`url(${bgc.toDataURL()})`);
  if(state){applySettings();runChecks();setTimeout(dayRitual,2500)}else createCharacter();
  HUB.start();
  setInterval(uiLoop,100);
  setInterval(()=>{if(state&&state.lastCheck!==today())runChecks();if(state)dayRitual()},60000);
})();
