'use strict';
// All ambient tracks share a 24-second clock. Coordinates use the 836 x 470 art grid.
function makeLoader(){
  const el=$('loader'),go=$('ldGo'),label=go.querySelector('span'),help=$('lqHelp');
  const scene=$('vista'),canvas=$('dusk'),ctx=canvas.getContext('2d');
  const audio=$('lqAudio'),pause=$('lqPause'),full=$('lqFull');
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
    const t=time/24%1,angle=t*tau;
    ctx.globalCompositeOperation='lighter';
    glow(742,361,43,.32+.085*sin(angle*29)+.06*sin(angle*43));
    glow(527,181,93,.12+.05*sin(angle*3));
    for(const [x,y] of [[571,27],[602,40],[587,81],[715,11],[692,29],[648,38],[755,25],[563,62]]){
      const a=Math.pow(.5+.5*sin(angle*8+x),4);
      rect(x-3,y,7,1,'#fff5bf',a);rect(x,y-4,1,9,'#fff5bf',a);glow(x,y,9,a*.6)
    }
    // A shooting star accelerates out of the upper sky.
    const m=(t*2)%1;
    if(m<.09)for(let i=0;i<27;i++){
      const p=m/.09-i*.007;
      if(p>0)rect(702-p*119,3+p*55,2,1,'#ffebd1',sin(p*Math.PI)*(1-i/27))
    }
    for(let i=0;i<65;i++){
      const y=254+i*1.05,x=525+sin(i*47)*(9+i*.22)+5*sin(angle*6+i);
      rect(x,y,2+(i%9),1,'#fff2b1',.24+.26*sin(angle*12+i*12))
    }
    for(const [x,y,h,dx] of [[641,218,25,-5],[669,224,16,-5],[701,177,15,-7],[757,181,15,2]]){
      for(let i=0;i<9;i++){
        const p=(t*30+i*.381)%1;
        rect(x+p*dx+i%3,y+h*p,1,3,'#cfebff',.32*sin(p*Math.PI))
      }
    }
    for(let i=0;i<56;i++){
      const x=416+393*sin(i*124.4)+11*sin(angle*2+i),y=330+103*sin(i*71.4)+15*sin(angle*3+i*5);
      const a=Math.pow(.5+.5*sin(angle*(4+i%4)+i*91),2);
      glow(x,y,7,a*.46);rect(x,y,i%3?1:2,i%3?1:2,'#ffcf58',a)
    }
    ctx.globalCompositeOperation='source-over';
    // Flock gliding above the valley, with stepped wing poses.
    for(let i=0;i<6;i++){
      const p=(t+i*.016+.12)%1,x=363+p*319,y=158-61*p+sin(angle*2+i)*4+Math.abs(3-i)*5;
      const wing=Math.round(sin(angle*45+i)*2);
      for(let j=-4;j<=4;j++)rect(x+j,y+wing*Math.abs(j)/4-(Math.abs(j)===2?1:0),1,1,'#282344',Math.min(1,p*9,(1-p)*8)*.9)
    }
    for(let i=0;i<12;i++){
      const p=(t*2+i*.237)%1,x=40+310*(i*.67%1)+102*p+24*sin(p*16+i),y=35+p*446;
      const a=sin(p*Math.PI)*.8;
      for(let j=-2;j<3;j++)rect(x+j,y+j*sin(p*32)+Math.abs(j)*.4,2,2,i%2?'#eb9044':'#f8bd49',a)
    }
    ctx.globalAlpha=1;
    const d=time-pet;
    if(d>=0&&d<1.25){
      const y=296-25*d,x=599+2*sin(d*5);
      const alpha=Math.min(1,4*(1.25-d));
      const heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
      heart.forEach((row,j)=>[...row].forEach((v,i)=>{
        if(v==='1')rect(x+i*2,y+j*2,2,2,j===1&&i===1?'#fff1cf':'#ff6481',alpha)
      }));
      ctx.globalAlpha=1
    }
  }
  function loop(now){
    if(now>last){if(last)time+=Math.min(.1,(now-last)/1000);last=now;draw()}
    frame=requestAnimationFrame(loop)
  }
  function setMotion(value){
    stopped=value;cancelAnimationFrame(frame);last=0;
    setButton(pause,stopped,stopped?'播放動畫':'暫停動畫');
    draw();if(!stopped)frame=requestAnimationFrame(loop)
  }
  pause.onclick=()=>setMotion(!stopped);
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
