'use strict';
// 騎士與橘貓：45 秒一輪的首頁小劇場（90 秒共用時鐘的一半）。
// 每一格都是完整原畫，不再裁切拼貼；COMP_ATLAS 內的 ox/oy 已把騎士的板凳角對齊到同一點，
// 所以換格時人物不會跳位置。座標系是 836×470 的風景格，actors 畫布為兩倍像素。
const eveningArt=new Image();
eveningArt.src='assets/companions.webp';
function eveningWind(p,lag=0){
  return .58*Math.sin(17*p-lag*3.2)+.34*Math.sin(29*p-lag*5.1)+.16*Math.sin(53*p-lag*7.4)
}

// 舞台配置（836×470 空間）
const STAGE={
  k:.66,            // 原畫 256px 一格 → 169 單位，騎士約佔畫面 24% 高
  x:492,            // 格子原點 x：騎士身體中心約落在 x≈607
  ground:371,       // 板凳腳 / 貓腳所在的草地線
  cat:.42           // 單貓原畫相對雙人畫格的比例
};

// 劇本：[開始秒數, 騎士/雙人畫格, 單貓畫格(可省略), 每秒格數]
// 畫格寫法 'strip.cell'，陣列依序播放，最後一格停住。
const PAGE=[0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,3,4,5,5,0];      // 讀書：多數時間停在 0，偶爾翻頁
const SCRIPT=[
  {t:0,    k:PAGE.map(i=>'0.'+i), kf:4, c:['1.0'], zz:true},                  // 騎士讀書，貓睡在腳邊
  {t:5,    k:PAGE.map(i=>'0.'+i), kf:4, c:['1.0'], zz:true},
  {t:9,    k:['0.0'], c:['1.1','1.2','1.3','1.4','1.4','1.5'], cf:3.4},         // 貓醒來、打哈欠
  {t:10.8, k:['0.0','0.1'], kf:1, c:['1.6','1.7','1.8','1.9','1.10','1.11'], cf:3.2}, // 伸懶腰
  {t:12.7, k:['0.6','0.7','0.8','0.8'], kf:4, c:['1.18','1.19','1.20','1.21'], cf:3.4}, // 貓坐下；騎士闔上書
  {t:13.9, k:['0.12'], c:['1.21','1.21','1.22','1.21'], cf:2, book:1},       // 書放到一旁，雙手放膝上
  {t:15.2, k:['2.0','2.1','2.2','2.3','2.4','2.5','2.4','2.3','2.4','2.5'], kf:2.6}, // 摸頭
  {t:19.0, k:['4.3','4.4','4.5','4.6','4.7','4.8','4.9','4.10','4.11'], kf:2.4},     // 伸手、爬上腿
  {t:22.8, k:['4.12','4.13','4.14','4.15','4.16','4.17'], kf:2.2},                 // 窩在懷裡
  {t:25.5, k:['4.18','4.19','4.20','4.21','4.22','4.23'], kf:2},                   // 蜷起來
  {t:28.5, k:['5.19','5.20','5.21','5.22','5.23','5.22','5.21','5.20','5.19'], kf:2.6}, // 騎士輕拍
  {t:32,   k:['3.0','3.1','3.2','3.3','3.4','3.5','3.6','3.7','3.8','3.9','3.10','3.11'], kf:3.2}, // 跳下腿、伸展
  {t:35.75,k:['3.12','3.13','3.14','3.15','3.16','3.17'], kf:3},                     // 走回原位
  {t:37.75,k:['3.18','3.19','3.20','3.21','3.22','3.23'], kf:2},                     // 坐下、捲成一團
  {t:41.4, k:['0.12'], c:['1.0'], zz:true, book:1},                                  // 貓又睡著
  {t:42.2, k:['0.8','0.7','0.6','0.0'], kf:4, c:['1.0'], zz:true, book:2},           // 騎士拿回書
  {t:43.2, k:['0.0'], c:['1.0'], zz:true}
];

// 點擊貓咪時，愛心從這裡冒出（雙人畫格中的貓頭位置，畫格座標）
function catHead(key){
  const s=+key.split('.')[0],i=+key.split('.')[1];
  if(s===2)return [70,140];
  if(s===4)return i<9?[60+i*7,120-i*4]:[118,112];
  if(s===5)return [112,150];
  if(s===3)return i<12?[118-i*4,120+i*5]:i<18?[86-(i-12)*4,165]:[62,190];
  return [64,190]
}

function drawCompanions(c,t,petAge){
  if(!eveningArt.naturalWidth||typeof COMP_ATLAS==='undefined')return;
  t=t%45;
  const {k,x:X,ground}=STAGE,Y=ground-236*k;
  let seg=SCRIPT[0];for(const s of SCRIPT)if(s.t<=t)seg=s;
  const next=SCRIPT[SCRIPT.indexOf(seg)+1],end=next?next.t:45;
  const pick=(list,fps)=>list[Math.min(list.length-1,Math.floor((t-seg.t)*(fps||1)+1e-6))];
  const clamp=v=>Math.max(0,Math.min(1,v));
  const sprite=(key,ox,oy,s)=>{
    const a=COMP_ATLAS[key];if(!a)return;
    c.drawImage(eveningArt,a[0],a[1],a[2],a[3],ox+a[4]*s,oy+a[5]*s,a[2]*s,a[3]*s)
  };
  const shadow=(x,y,rx,ry,amount)=>{
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(16,10,35,'+amount+')');g.addColorStop(1,'rgba(16,10,35,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  };
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';

  // ── 道具：背包、馬克杯（冒熱氣）放在騎士右側，燈籠前方
  const phi=t*Math.PI/22.5,w=eveningWind(phi);
  shadow(X+188*k,ground-1,24,4,.7);
  const pk=COMP_ATLAS.pack,mg=COMP_ATLAS.mug,ps=36/188;
  c.drawImage(eveningArt,pk[0],pk[1],pk[2],pk[3],X+168*k,ground-pk[3]*ps+3,pk[2]*ps,pk[3]*ps);
  c.drawImage(eveningArt,mg[0],mg[1],mg[2],mg[3],X+214*k,ground-mg[3]*.09+2,mg[2]*.09,mg[3]*.09);
  for(let j=0;j<14;j++){
    const u=(j/14+t/3)%1;
    c.fillStyle='rgba(255,228,181,'+(.3*Math.sin(Math.PI*u))+')';
    c.fillRect(X+214*k+8+w*3*u+1.2*Math.sin(phi*22-u*5),ground-16-17*u,1.3,1.3)
  }

  // ── 角色
  const key=pick(seg.k,seg.kf);
  shadow(X+172*k,ground,30,4.5,.72);
  let head,hit;
  if(seg.c){
    // 單貓：縮放後放在雙人畫格中貓的位置（騎士左側腳邊）
    const cs=k*STAGE.cat,ck=pick(seg.c,seg.cf),cx=X-10*k,cy=Y+(236-224*STAGE.cat)*k;
    const sleeping=ck==='1.0';
    shadow(X+66*k,ground,22,3.5,.6);
    if(sleeping){
      // 呼吸：只做極小的垂直伸縮，原畫不變形
      const b=1+.018*Math.sin(t*2.4);
      c.save();c.translate(0,ground);c.scale(1,b);c.translate(0,-ground);sprite(ck,cx,cy,cs);c.restore()
    }else sprite(ck,cx,cy,cs);
    sprite(key,X,Y,k);
    head=[X+52*k,ground-(sleeping?26:58)];hit=[X+50*k,ground-2];
    if(seg.zz){
      for(let n=0;n<3;n++){
        const u=((t*.45+n/3)%1),zx=X+(34+u*22)*k+Math.sin(u*6+n)*2,zy=ground-30-u*30,s=(2+u*2)|0;
        c.globalAlpha=Math.sin(Math.PI*u)*.85;c.fillStyle='#fff2cf';
        c.fillRect(zx,zy,3*s,s);c.fillRect(zx+2*s,zy+s,s,s);c.fillRect(zx+s,zy+2*s,s,s);c.fillRect(zx,zy+3*s,3*s,s)
      }
      c.globalAlpha=1
    }
  }else{
    sprite(key,X,Y,k);
    const h=catHead(key);head=[X+h[0]*k,Y+h[1]*k];hit=[head[0],head[1]+30]
  }

  // ── 書：放在背包前；book 1=已放下、2=正被拿回（淡出）
  if(seg.book){
    const b=COMP_ATLAS.book,fade=seg.book===1?clamp((t-seg.t)/.35):1-clamp((t-seg.t)/.3);
    const drop=seg.book===1?(1-clamp((t-seg.t)/.25))*-5:0;
    c.globalAlpha=fade;
    shadow(X+206*k,ground+2,13,2,.55);
    c.drawImage(eveningArt,b[0],b[1],b[2],b[3],X+186*k,ground-b[3]*.5+3+drop,b[2]*.5,b[3]*.5);
    c.globalAlpha=1
  }

  // ── 點貓：像素愛心往上飄
  if(petAge>=0&&petAge<1.4){
    for(let n=0;n<2;n++){
      const a=petAge-n*.25;if(a<0)continue;
      c.save();c.translate(head[0]+(n?9:-6)+Math.sin(a*6)*2,head[1]-14-16*a);
      c.globalAlpha=1-Math.max(0,(a-.8)/.6);
      c.fillStyle='#5e2331';c.fill(new Path2D('M-6 -1 V-5 H-2 V-3 H2 V-5 H6 V-1 L0 5Z'));
      c.fillStyle='#ff8064';c.fill(new Path2D('M-5 -1 V-4 H-2 V-2 H2 V-4 H5 V-1 L0 4Z'));c.restore()
    }
  }
  c.restore();
  return hit
}
