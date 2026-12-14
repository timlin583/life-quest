'use strict';
// All ambient tracks share a 90-second clock. Coordinates use the 836 x 470 art grid.
function makeLoader(){
  const el=$('loader'),go=$('ldGo'),label=go.querySelector('span'),help=$('lqHelp');
  const scene=$('vista'),canvas=$('dusk'),ctx=canvas.getContext('2d');
  const audio=$('lqAudio'),full=$('lqFull');
  const actors=$('actors').getContext('2d'),target=$('petCat');
  actors.scale(2,2);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=motion.matches,time=0,last=0,frame,pet=-2,music=null,skipTimer;
  const session=new AbortController(),options={signal:session.signal};
  const setButton=(b,on,title)=>{
    b.classList.toggle('active',on);b.title=title;b.setAttribute('aria-label',title)
  };
  if(state)applySettings();
  if(state)$('saveLabel').textContent=state.char.name+' · Lv.'+state.char.level+'　已存檔';
  $('hubWrap').inert=true;
  $('lqGuide').onclick=()=>help.showModal();
  full.hidden=!canFS();full.onclick=toggleFS;
  audio.onclick=()=>{
    music=!music;AUDIO.unlock();AUDIO.set.mute=!music;AUDIO.apply();
    if(music)AUDIO.music('hub');
    setButton(audio,music,music?'關閉音樂':'開啟音樂');
  };
  $('petCat').onclick=()=>{
    pet=time;if(music)AUDIO.play('pickup',.45);
    if(stopped)setTimeout(()=>{if(stopped){pet=-2;draw()}},950);
    draw()
  };
  function fit(){
    const w=el.clientWidth,h=el.clientHeight,portrait=w/h<=1.2;
    const width=portrait?Math.max(w,h*1.06):Math.max(w,h*1.57);
    const height=portrait?Math.max(.61*h,w*.532):Math.max(h,w*.47);
    scene.style.cssText='width:'+width+'px;height:'+height+'px;left:'+((w-width)*(portrait ? .87 : .64))+'px;top:'+((portrait?0:(h-height)*.52))+'px';
  }
  fit();addEventListener('resize',fit,options);
  const tau=2*Math.PI,sin=Math.sin;
  function rect(x,y,w,h,c,a=1){
    ctx.globalAlpha=Math.max(0,Math.min(1,a));ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function glow(x,y,r,a){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffb63a');g.addColorStop(1,'#ff7b0000');
    rect(x-r,y-r,r*2,r*2,g,a)
  }
  function draw(){
    ctx.clearRect(0,0,836,470);
    const t=(Math.floor(time*48+1e-6)%4320)/4320,angle=t*tau,wind=eveningWind(angle);
    const flicker=.52+.21*sin(angle*131)+.13*sin(angle*189)+.09*sin(angle*79);
    ctx.globalCompositeOperation='lighter';
    glow(742,361,44,.13+.38*flicker);
    glow(737,377,26,.06+.15*flicker);
    for(let k=0;k<8;k++){
      const dx=k*.24*wind+.45*sin(angle*89-k*.33);
      rect(740+dx,365-k,k>5?1:3,1,'#fff3a0',.54);
    }
    rect(734,356,1,8,'#ffd786',flicker*.63);
    rect(750,358,1,6,'#fff0a7',flicker*.4);
    glow(527,181,93,.12+.05*sin(angle*11));
    for(const [x,y] of [[571,27],[602,40],[587,81],[715,11],[692,29],[648,38],[755,25],[563,62]]){
      const a=Math.pow(.5+.5*sin(angle*(17+x%13)+x),4);
      rect(x-3,y,7,1,'#fff5bf',a);rect(x,y-4,1,9,'#fff5bf',a);glow(x,y,9,a*.6)
    }
    for(const [start,x,y,d] of [[6,702,3,122],[31,625,18,74],[74,792,5,83]]){
      const u=(t*90-start)/1.22;
      if(u<0||u>1.3)continue;
      for(let i=0;i<27;i++){
        const p=u-i*.007;
        if(p>0&&p<1)rect(x-p*d,y+p*48,2,1,'#ffebd1',sin(p*Math.PI)*(1-i/27))
      }
    }
    // Reflected bands break apart as ripples travel down the valley.
    for(let i=0;i<102;i++){
      const v=(t*8+i*.61803)%1,y=253+v*68;
      const x=526+sin(i*47)*(9+v*13)+4*sin(angle*22+i+v*20);
      rect(x,y,2+(i%10),1,'#fff2b1',(.24+.25*sin(angle*38+i*12))*sin(v*Math.PI))
    }
    for(const [x,y,h,dx] of [[641,218,25,-5],[669,224,16,-5],[701,177,15,-7],[757,181,15,2]]){
      for(let i=0;i<18;i++){
        const u=(t*(94+h)+i*.381)%1,p=u*u;
        rect(x+p*dx+i%3,y+h*p,1,1+Math.round(3*p),'#c4e8ff',.29*sin(u*Math.PI))
      }
      for(let i=0;i<9;i++){
        const p=(t*46+i*.537)%1;
        rect(x+dx+p*(sin(i)*7+wind*2),y+h-p*5,2,1,'#cde4ff',.24*sin(p*Math.PI))
      }
      glow(x+dx,y+h,8,.085+.025*wind)
    }
    for(let i=0;i<56;i++){
      const x=416+393*sin(i*124.4)+11*sin(angle*8+i),y=330+103*sin(i*71.4)+15*sin(angle*11+i*5);
      const a=Math.pow(.5+.5*sin(angle*(16+i%11)+i*91),2);
      glow(x,y,7,a*.46);rect(x,y,i%3?1:2,i%3?1:2,'#ffcf58',a)
    }
    ctx.globalCompositeOperation='source-over';
    // Small branches pivot from the canopy. Each leaf has its own stem.
    for(const [x,y] of [[290,46],[334,45],[365,63],[426,47],[461,58],[489,36],[527,20],[318,127],[278,175],[296,247],[350,294],[115,49]]){
      const dx=wind*2+sin(angle*22+x);
      for(let j=0;j<9;j++){
        const v=j/9;
        rect(x+v*(6+dx),y+j,2,2,'#0c1837',1);
        if(j%2===0){
          const left=j%4?-1:1;
          for(let k=0;k<7;k++)rect(x+v*(6+dx)+left*(k+2)+dx*k*.24,y+j+k*.68,3,k>1&&k<5?5:3,k<4?'#112245':'#142c54',1)
        }
      }
    }
    for(let i=0;i<92;i++){
      const x=461+(i*57)%369;
      const y=x<526?378-(x-461)*.22:395+21*sin(i*11);
      for(let j=0;j<5+i%4;j++)rect(x+(wind*.38+sin(i*8)*.35)*j,y-j,1,1,i%4?'#717834':'#ffc151',.8)
    }
    for(let i=0;i<6;i++){
      const p=(t*3+i*.02+.08)%1,x=370+p*300,y=159-69*p+sin(angle*(6+i%3)+i)*4+Math.abs(3-i)*5;
      const wing=Math.round(sin(angle*(139+i*3)+i)*2*Math.min(1,1+sin(angle*13+i)));
      for(let j=-4;j<=4;j++)rect(x+j,y+wing*Math.abs(j)/4-(Math.abs(j)===2?1:0),1,1,'#282344',Math.min(1,p*9,(1-p)*8)*.9)
    }
    for(let i=0;i<12;i++){
      const p=(t*(6+i%3)+i*.237)%1,x=40+310*(i*.67%1)+102*p+24*sin(p*16+i)+4*wind,y=35+p*446;
      for(let j=-2;j<3;j++)rect(x+j,y+j*sin(p*32)+Math.abs(j)*.4,2,2,i%2?'#eb9044':'#f8bd49',sin(p*Math.PI)*.8)
    }

    ctx.globalAlpha=1;
    actors.clearRect(495,160,280,235);
    const pos=drawCompanions(actors,Math.floor(time*48+1e-6)%4320/48,time-pet);
    if(pos){
      target.style.left=(100*pos[0]/836)+'%';
      target.style.top=(100*pos[1]/470)+'%';
    }
  }
  function loop(now){
    if(now>last){
      const previous=Math.floor(time*48+1e-6);
      if(last)time+=Math.min(.1,(now-last)/1000);
      last=now;
      if(previous!==Math.floor(time*48+1e-6))draw()
    }
    frame=requestAnimationFrame(loop)
  }
  function setMotion(value){
    stopped=value;cancelAnimationFrame(frame);last=0;
    draw();if(!stopped)frame=requestAnimationFrame(loop)
  }
  eveningArt.addEventListener('load',draw,options);
  setMotion(stopped);
  motion.addEventListener('change',()=>setMotion(motion.matches),options);
  let got=0,ready=false;
  const total=Object.keys(SIZES).filter(p=>/^assets\/(sfx\/|amb\/|music\/hub.mp3|atlas.png|terrain.png|cubic11.woff2)/.test(p)).reduce((sum,p)=>sum+SIZES[p],0)||1;
  return {
    add(n){got+=n;if(!ready)label.textContent='載入中 '+Math.min(99,Math.floor(got*100/total))+'%'},
    skip(){return new Promise(resolve=>{skipTimer=setTimeout(()=>{$('ldSkip').hidden=false;$('ldSkip').onclick=resolve},8000)})},
    done(){ready=true;clearTimeout(skipTimer);$('ldSkip').hidden=true},
    ready(){
      label.textContent=state?'繼續冒險':'開始冒險';go.disabled=false;
      return new Promise(resolve=>{
        go.onclick=resolve;
        addEventListener('keydown',e=>{
          if(!help.open&&!e.repeat&&document.activeElement===document.body&&['Enter',' '].includes(e.key)){e.preventDefault();resolve()}
        },options)
      })
    },
    finish(){
      session.abort();cancelAnimationFrame(frame);el.inert=true;$('hubWrap').inert=false;
      if(music===false)$('muteBtn').textContent='🔇';
      AUDIO.play('confirm',.5);el.classList.add('out');setTimeout(()=>el.remove(),470)
    }
  }
}
