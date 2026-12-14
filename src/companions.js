'use strict';
// Dusk, 90 s. Artwork is indexed by its cell in evening.png. The actor layer
// uses two device pixels per landscape unit to preserve the sunset highlights.
const eveningArt = new Image();
eveningArt.src='assets/evening.png';
// Common period is 90s. Lag is a fraction of the way down the fabric.
function eveningWind(p,lag=0){
  return .58*Math.sin(17*p-lag*3.2)+.34*Math.sin(29*p-lag*5.1)+.16*Math.sin(53*p-lag*7.4)
}

// Original full-pose drawings. Keys use the two source sheets in reading order.
const embraceKeys=[[0,0],[10,1],[17,2],[21,3],[24,25],[26,24],[29,26],[30,27],[31,28],[33,5],[34,6],[36,30],[38,7],[40,8],[42,9],[43,33],[44,34],[47,11],[50,12],[54,36],[59,37],[61,13],[64,38],[67,14],[70,15],[73,39],[75,16],[77,40],[79,39],[80,41],[82,42],[86,43],[89,44],[91,45],[94,47],[98,46],[101,45],[104,47]];
function pose(c,n,petAge){
 // Play short caresses between holds instead of repeating the entire ascent.
 const stroke=[146,238,340].find(start=>n>=start && n<start+19);
 const tick=n<105?n:stroke===undefined?105:86+n-stroke;
 const pet=n>105&&petAge>=0&&petAge<1.4;
 const id=pet?47:embraceKeys.findLast(a=>a[0]<=tick)[1],clamp=x=>Math.max(0,Math.min(1,x)),ease=(a,b)=>{let t=clamp((n-a)/(b-a));return t*t*(3-2*t)},bump=(a,b)=>Math.sin(Math.PI*ease(a,b));
 const draw=i=>cel(c,i>=24?5:4,i%24);
 const clip=(d,fn)=>{c.save();c.clip(new Path2D(d));fn();c.restore()};
 const shape=(d,f,s,w=2)=>{const p=new Path2D(d);c.fillStyle=f;c.fill(p);if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}};
 const move=(x,y,angle,fn)=>{c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);fn();c.restore()};
 const dark='#251429',sink=4.6*bump(42,51)+2.5*bump(78,85)+.8*bump(89,96)+.8*bump(100,109),breath=Math.sin(n*.17);
 // Reserve a margin beyond the source cells for the moving plume.
 c.save();c.translate(16,18);
 // Boots, legs and stool stay locked to the same foot line.
 const slide=ease(37,50),knee=123-31*slide;
 clip('M141 198 L164 181 L210 178 L211 238 H133 V222 L140 216Z',()=>draw(3));
 c.save();c.translate(-24*slide,-2*bump(38,49));
 clip('M108 199 H138 L133 221 L132 234 H98 V213 L108 211Z',()=>draw(3));
 c.restore();
 if(slide>0){
  c.save();c.globalAlpha=Math.min(1,slide*5);
  shape('M'+(knee-9)+' 195 L145 187 L143 201 Q'+(knee-2)+' 210 '+(knee-9)+' 205 Z','#423751',dark);
  shape('M'+(knee-6)+' 199 L134 195 L131 204 L'+knee+' 210Z','#706184');
  c.save();c.translate(knee+1,202);
  shape('M-10 2 Q-11 -10 2 -11 Q13 -9 11 3 L7 9 L-7 10Z','#57537a',dark);
  shape('M-9 1 L-5 -6 L3 -9 L6 -7 Q-2 -6 -4 3Z','#b8b8db');
  shape('M-9 3 L-4 4 L7 6 L9 4 L7 7 L-5 6 L-9 5Z','#f5b25f');
  c.restore();c.restore()
 }
 // A common fabric silhouette behind the shoulder.
 move(182,151,.082*Math.sin(n*.155)+.09*bump(39,49),()=>clip('M182 144 L212 120 H254 V175 H182Z',()=>draw(3)));
 const held=n>=44;
 // Keep the tail behind the kitten during the pivot and the nuzzle.
 if((n>=12&&n<24)||(n>=47&&n<50)||(n>=64&&n<80)){
  const u=ease(66,74),v=ease(77,80);
  const a=[73+50*u-44*v,190],b=[18+101*u-79*v,199],d=[33+124*u-119*v,141+u*7],e=[53+81*u-80*v,153-5*Math.cos(n*.6)];
  if(n<24){const lift=ease(13,24);a.splice(0,2,35,218);b.splice(0,2,11,233-19*lift);d.splice(0,2,15,213-28*lift);e.splice(0,2,34,215-32*lift)}
  for(let k=0;k<2;k++)for(let j=0;j<38;j++){
   let z=j/37,r=1-z;const axis=i=>a[i]*r**3+3*b[i]*r*r*z+3*d[i]*r*z*z+e[i]*z**3;
   c.fillStyle=k===0?dark:j>31?'#ffe6a6':j%11<3?'#993921':'#e68432';
   c.beginPath();c.arc(axis(0),axis(1),10-2*k-z*1.5,0,Math.PI*2);c.fill();if(k){c.fillStyle=j>31?"#fff2bc":j%11<3?"#c86628":"#ffb746";c.beginPath();c.arc(axis(0)-2,axis(1)-3,3.2,0,Math.PI*2);c.fill()}
  }
 }
 // Helmet registration follows the throat, with a smaller delayed nod when petted.
 let angle=.232*(1-ease(7,19))+.055*bump(33,43)-.054*bump(43,50)-.065*bump(50,61)+.06*bump(65,79)-.045*bump(87,99)+.021*Math.sin(n*.113);
 c.save();c.translate(2*bump(40,52),breath+sink*.76);
 move(143,143,angle,()=>clip('M77 3 H253 V99 L197 105 L196 124 L160 134 L130 156 H79Z',()=>draw(3)));
 c.restore();
 // Keep both gauntlets in front of the cat where the artist has drawn them.
 const bob=sink*.72+(held?breath*.84:0);
 c.save();c.translate(0,bob);
 if(held){
   // Far forearm is visible beneath the hips. Never use the generated extra shins.
   shape('M65 193 Q63 204 79 205 L116 206 L129 196 L121 188Z','#372236',dark);
   shape('M68 196 Q71 202 87 201 L102 202 L105 195Z','#666486',dark);
   shape('M70 198 Q76 202 89 200 L92 197Z','#efbb76');
 }
 const lower=held?'L207 200 L167 200 L139 196 L126 201 L115 206 L105 205 L97 201 L86 201 L77 204 L61 202 L48 196 L0 195':'L207 200 L160 200 L144 200 L131 202 L103 202 L98 238 H0';
 const top= n<21?'M0 103 H88 L103 144 L128 154 L155 135 L188 129 L191 177':n<38?'M0 115 H87 L103 138 L129 153 L157 135 L188 130 L191 177':'M0 103 H92 L109 126 L131 148 L158 135 L188 129 L191 177';
 if(held){
   shape('M67 192 Q57 193 61 200 L67 204 Q78 205 91 202 L90 193Z','#514b6c',dark);
   shape('M63 197 Q64 203 73 202 L71 196Z','#f5bf77');
 }
 clip(top+' L207 196 '+lower+' Z',()=>draw(id));
 c.restore();
 c.restore()
}

// Coordinate system matches the 836 × 470 landscape, at two canvas pixels per unit.
// Each strip contains six columns of full poses. Time is shared with the sky and water.
function cel(c,strip,i){
  const dx=strip===3&&i>=13&&i<=17?[0,-4,-8,-14,-21][i-13]:0;
  c.drawImage(eveningArt,1536*(strip%2)+256*(i%6)+dx,1024*Math.floor(strip/2)+256*Math.floor(i/6),256,256,dx,0,256,256)
}
function drawCompanions(c,t,petAge){
  if(!eveningArt.naturalWidth)return;
  t=t%90;
  const phi=t*Math.PI/45,w=eveningWind(phi),pulse=Math.sin(phi*25),g=368;
  const ease=(a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
  const pick=(start,rate,frames)=>frames[Math.min(frames.length-1,Math.max(0,Math.floor((t-start)*rate+1e-7)))];
  const position=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()};
  const clip=(d,fn)=>{c.save();c.clip(new Path2D(d));fn();c.restore()};
  const tilt=(x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.translate(-x,-y);fn();c.restore()};
  const shadow=(x,y,rx,ry,amount)=>{
    c.save();c.translate(x,y);c.scale(rx,ry);
    const gradient=c.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,'rgba(16,10,35,'+amount+')');gradient.addColorStop(1,'rgba(16,10,35,0)');
    c.fillStyle=gradient;c.fillRect(-1,-1,2,2);c.restore()
  };
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  shadow(706,365,25,5,.76);shadow(696,374,14,4,.8);
  c.drawImage(eveningArt,2,3074,188,177,690,331,36,34);
  c.drawImage(eveningArt,194,3074,188,170,687,358,17,16);
  for(let k=0;k<2;k++)for(let j=0;j<20;j++){
    const u=(j/20+t/3+k*.5)%1;
    c.fillStyle='rgba(255,228,181,'+(.32*Math.sin(Math.PI*u))+')';
    c.fillRect(693+4*k+w*4*u+1.4*Math.sin(phi*44-u*5+k),359-19*u,1.4,1.4)
  }
  const base=570,scale=.55;
  let cx=545,cy=369;
  shadow(649,g,48,7,.82);
  function reader(i){
    // Register the near boot to the same x, including changes in stance.
    const adjust=[0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,-1,-2,0,-7,-7,-7,-7,-7,-7][i];
    position(585+adjust*scale,g-240*scale,scale,()=>{
      const body=()=>cel(c,0,i);
      if(i>=13){
        // Hold the stool behind the figure, independently of the rising hips.
        const heights=[0,.005,.022,.065,.098,.127,.132,.134,.134,.134,.132];
        const lift=heights[i-13],root=118;
        c.save();c.translate(-adjust,0);
        clip('M146 206 H183 V241 H146Z',()=>cel(c,0,12));
        c.restore();
        c.translate(root,240);c.scale(1+lift*.55,1+lift);c.translate(-root,-240);
        const boot=[151,154,154,157,147,150,151,153,150,150,150][i-13];
        const high=i>=17;
        c.clip(new Path2D('M0 0 H256 V'+(high?203:206)+' H'+boot+' V250 H0Z'))
      }
      if(i<=6||i===12||i===18||i===23){
        const standing=i>17;
        const scarfX=standing?150:174;
        const line=standing?111:139;
        const point=standing?115:126;
        const edge='M0 0 H256 V'+(line-10)+' H'+(scarfX+5)+' L'+(point+16)+' '+line+' L'+(point-18)+' '+(line+14)+' H0Z';
        // The head pivots above the gorget. Keep the hands on the journal.
        clip('M0 '+(line+11)+' H'+(point-17)+' L'+(point+16)+' '+(line-2)+' L'+scarfX+' '+(line-10)+' V'+(line+42)+' H256 V256 H0Z',body);
        tilt(scarfX,line+15,w*.095,()=>clip('M'+(scarfX-1)+' '+(line-7)+' H256 V'+(line+44)+' H'+(scarfX-1)+'Z',body));
        const look=(standing?-.08*ease(29,32):0)+.019*pulse+.012*Math.sin(phi*41);
        tilt(point,line,look,()=>clip(edge,body))
      }else if(i===21){tilt(118,239,.012*pulse,body)}else body()
    })
  }
  function kitty(i,x,flip=false){
    cx=x;cy=369;
    const foot=i<=6?230:i<11?231:i===11?230:227;
    shadow(x,cy,25,4,.75);
    const scaleCat=i<3?.247:i<7?.242:i<20?.234:.24+.022*(ease(38,40)-ease(81,82));
    position(x,cy,scaleCat,()=>{
      if(flip)c.scale(-1,1);
      c.translate(-128,-foot);
      // Slight inhalation at rest. The bottom row remains fixed.
      if(i<3||i>=19){c.translate(128,foot);c.scale(1,1+.018*Math.sin(phi*33));c.translate(-128,-foot)}
      cel(c,1,i)
    })
  }
  function book(){
    const down=ease(17.5,17.74)-ease(86.1,86.34);
    const x=622-3*down,y=368+15*down;
    shadow(x,y,25,3,.68);
    c.drawImage(eveningArt,1060,256+218,66,23,x-19.25,y-12.1,38.5,12.65)
  }
  function onGround(){
    let i=0;
    for(const ts of [3.2,9.65,14.35,88.32])if(t>=ts&&t<ts+1.03)i=pick(ts,10,[1,1,2,2,3,3,4,4,5,5,0]);
    if(t>=15.7&&t<18.6)i=pick(15.7,5,[6,6,7,7,7,8,8,9,9,10,10,11,11,12]);
    if(t>=18.6&&t<38.25){
      i=pick(18.6,5,[12,13,14,14,15,16,17,18]);
      if(t>=21.8)i=pick(21.8,5,[19,20,20,21,21,21,21,21,21,21,21,21,21,21,21,22,22,23,23,23,18]);
      if(t>=36.8)i=pick(36.8,5,[17,16,15,14,14,13,12])
    }else if(t>=38.25&&t<85.54)i=12;
    else if(t>=85.54&&t<87.95)i=pick(85.54,5,[11,11,10,10,9,8,8,7,7,6,6,0]);
    if(i===11)i=12;
    if(i===10){
      // Keep the fingers on the book until release; the cover is a separate foreground cel.
      position(585,g-240*.55,.55,()=>{
        clip('M73 214 H185 V247 H73Z',()=>cel(c,0,12));
        clip('M0 0 H256 V217 H0Z',()=>cel(c,0,10))
      });
    }else if(t>=81.5&&t<85.94){
      position(base+1.65,g-239*.55,.55,()=>{
        clip('M81 0 H256 V256 H81Z',()=>cel(c,3,19))
      })
    }else reader(i);
    let cat=0,x=546,left=false;
    if(t>=18.9&&t<28.4){
      cat=pick(18.9,4,[1,1,1,2,2,2,3,3,3,4,4,4,4,4,4,5,5,5,6,6,6,7,7,8,8,9,9,9,9,9,9,10,10,10,7,7,11]);
    }else if(t>=28.4&&t<40){
      x+=55*Math.min(1,(t-28.4)/1.8);
      cat=t<30.2?12+Math.floor((t-28.4)*10)%6:pick(30.2,4,[18,19,20,21]);
      if(t>33.6&&t<34.22||t>37.3&&t<37.8)cat=22
    }else if(t>=81.5&&t<86){
      x=589-43*Math.min(1,(t-81.5)/1.4);
      left=t<83.26;cat=t<82.9?12+Math.floor((t-81.5)*8.57)%6:pick(82.9,4,[19,20,20,20,3,3,2,2,1,1,0])
    }
    if(petAge>=0&&petAge<1.3&&(cat===0||cat===1||cat===21))cat=cat===21?23:2;
    if(t>=83.26&&t<83.57){
      cx=x;shadow(x,cy,23,4,.73);
      position(x-22,cy-239*.53,.53,()=>clip("M0 0 H78 V256 H0Z",()=>cel(c,3,19)))
    }else kitty(cat,x,left)
  }
  function together(strip,i){
    const offset=strip===2?[-6,-1,1,5,7,7][i]:3;
    const ground=strip===2?238:239;
    position(base+offset*.55,g-ground*.55,.55,()=>{
      const d=()=>cel(c,strip,i);
      if(strip===2&&i<6){
        clip('M0 0 H256 V118 H189 V178 H256 V256 H0Z',d);
        tilt(189,151,.085*w,()=>clip('M188 118 H256 V180 H188Z',d))
      }else d()
    })
  }
  if(t<40||t>=81.5)onGround();
  else{
    if(t<51){
      cx=599;shadow(cx,369,25,4,.7);
      let i=0;
      if(t>=40.57&&t<49.4)i=pick(40.57,6,[1,2,3,4,4,5,5,5,4,4,4,5,5,4,3,2,1,0,0,0,0,0,0,1,2,3,4,5,5,5,5,4,4,3,4,4,5,5,5,4,3,3,4,5,5,5,4,3,2,1,0]);
      together(2,i)
    }else if(t<77.8){
      const n=(t-51)*16;
      // Slow the breathing and break up repeated strokes during the nap.
      cx=598+24*ease(53.32,53.95);cy=369-19*ease(53.32,53.95);
      shadow(598,369,25,4,.7*(1-ease(53.4,53.85)));
      position(base-16*scale,g-252*scale,scale,()=>pose(c,n,petAge));
    }else{
      const i=pick(77.8,6,[0,0,1,1,1,2,2,2,3,3,4,5,6,7,7,7,13,14,15,16,17,17]);
      cx=620-31*ease(78.6,81.4);cy=349+20*ease(79,80);
      shadow(592,369,23,4,.65*ease(79.3,80));
      together(3,i)
    }
  }
  if(t>=17.5&&t<86.34)book();
  if(petAge>=0&&petAge<1.4){
    c.save();c.translate(cx,cy-48-12*petAge);
    c.globalAlpha=1-Math.max(0,(petAge-.86)/.54);
    c.fillStyle='#5e2331';c.fill(new Path2D('M-6 -1 V-5 H-2 V-3 H2 V-5 H6 V-1 L0 5Z'));
    c.fillStyle='#ff8064';c.fill(new Path2D('M-5 -1 V-4 H-2 V-2 H2 V-4 H5 V-1 L0 4Z'));c.restore()
  }
  c.restore();return [cx,cy]
}

