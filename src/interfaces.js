// Location-specific pixel illustrations. Only draw on opening, never in the game loop.
const WORLD_UI=(()=>{
  const themes={
    quests:['page','book_close','translateY(-32px) rotate(-2deg)','inset(0 0 90% 0)'],
    focus:['bell','pickup','scale(.88)','circle(8% at 50% 50%)'],
    dungeon:['door_open','door_close','scale(1.045)','inset(0 49%)'],
    camp:['chop','latch','translateY(45px)','inset(95% 0 0)'],
    shop:['coins','coin','translateY(-24px)','inset(0 0 86%)'],
    stats:['book_open','book_close','perspective(1100px) rotateY(-45deg)','inset(0 90% 0 0)'],
    settings:['creak','latch','translateX(60px)','inset(0 0 0 80%)'],
    pause:['latch','confirm','scale(.94)'],hero:['book_open','confirm','translateY(30px)'],
    victory:['bell','coin','scale(.86)'],loss:['plate','latch','translateY(-28px)'],
    train:['plate','confirm','translateX(-40px)'],notice:['page','latch','scale(.94)']
  };
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clips=new WeakMap();
  function effect(el,key,show,done){
    const [entry,exit,start,mask]=themes[key]||themes.notice;
    const old=clips.get(el),fraction=old?.effect.getComputedTiming().progress;
    if(old){old.onfinish=null;old.cancel()}
    AUDIO.play(show?entry:exit,key==='focus' ? .23 : .43,show?1:.86);
    if(reduced()||!el.animate){done?.();return}
    const duration=show?320:185;
    const from={opacity:0,transform:start},to={opacity:1,transform:'none'};
    if(mask){from.clipPath=mask;to.clipPath=key==='focus'?'circle(85% at 50% 50%)':'inset(-14px)'}
    const a=el.animate([from,to],{duration,direction:show?'normal':'reverse',easing:show?'cubic-bezier(.18,.77,.25,1)':'ease-in'});
    if(!show&&fraction!=null)a.currentTime=(1-fraction)*duration;
    clips.set(el,a);a.onfinish=()=>{clips.delete(el);done?.()}
  }
  function paint(canvas,key){
    const c=canvas.getContext('2d');
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)};
    const ink='#151221',gold='#ffd47c',pale='#fff1bc';
    const sky=(a,b)=>{const g=c.createLinearGradient(0,0,0,44);g.addColorStop(0,a);g.addColorStop(1,b);box(0,0,320,44,g)};
    const glow=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');box(x-r,y-r,2*r,2*r,g)};
    const disc=(x,y,r,col)=>{for(let i=-r;i<=r;i++){let d=Math.floor(Math.sqrt(r*r-i*i));box(x-d,y+i,2*d+1,1,col)}};
    const spark=(x,y,col)=>{box(x-1,y,3,1,col);box(x,y-1,1,3,col)};
    const flame=(x,y)=>{
      glow(x,y,16,'#ff922899');box(x-3,y,6,5,'#de4436');box(x-2,y-3,4,7,'#ff9336');
      box(x,y-6,1,4,gold);box(x-1,y,2,5,pale);box(x+3,y-9,1,2,gold)
    };
    const forest=(day)=>{
      sky(day?'#316b85':'#151127',day?'#ffd693':'#905069');
      disc(177,16,9,day?'#ffde8a':'#ffeabd');
      if(!day)disc(181,13,8,'#39203c');
      for(let k=0;k<2;k++)for(let x=0;x<320;x+=2){
        const y=25+k*8+Math.floor(5*Math.sin(.08*x+k)+2*Math.sin(.22*x));
        const col=day?['#36716a','#193e40'][k]:['#443254','#16182c'][k];
        box(x,y,2,25,col);
        if(x%8===0)for(let j=0;j<11;j++)box(x-Math.floor(j/3),y-10+j,2*Math.floor(j/3)+1,1,col)
      }
    };
    const wood=(x,y,w,h)=>{box(x-1,y-1,w+2,h+2,'#2b1821');box(x,y,w,h,'#84432c');box(x,y,w,1,'#cc8452');box(x,y+h-1,w,1,'#492331')};
    if(key==='quests'){
      sky('#3c2328','#7b422b');
      for(let y=0;y<48;y+=8){wood(0,y,320,7);for(let i=0;i<26;i++)box((i*53+y*32)%320,y+2+i%4,3+i%9,1,i%2?'#713628':'#9d5330')}
      for(let i=0;i<5;i++){
        const x=105+24*i,y=6+(i*7)%10;
        box(x+2,y+2,19,24,ink);box(x,y,19,24,i%2?'#cd9c60':'#ebc886');box(x,y,19,2,pale);
        box(x+8,y-1,3,3,'#ad382c');for(let j=0;j<4;j++)box(x+3,y+6+j*3,13-j%2*4,1,'#915637');
        disc(x+13,y+19,3,'#962f2d');box(x+12,y+18,2,1,'#ff8457')
      }
    }else if(key==='shop'){
      sky('#231a35','#815054');
      for(let i=0;i<32;i++){
        const x=i*10,col=i%2?'#fcdd9a':'#b53b4a';
        box(x,0,10,10,col);box(x+1,10,8,2,col);box(x+2,12,6,1,col);box(x,7,10,2,'#53203950')
      }
      wood(105,37,110,6);
      for(let i=0;i<7;i++){
        let x=118+i*14,y=27+i%2*3;
        box(x-2,y-6,4,5,'#b38d6d');box(x-3,y-4,6,5,'#e5e3bf');disc(x,y+2,5,ink);
        disc(x,y+2,4,['#ce4959','#56c3ae','#9383eb','#ffb841'][i%4]);box(x-2,y,2,2,'#fffada')
      }
    }else if(key==='dungeon'){
      sky('#140f1d','#92302b');
      for(let j=0;j<6;j++)for(let x=-8;x<320;x+=16){box(x+j%2*8,j*8,15,7,'#362637');box(x+j%2*8,j*8,15,1,'#503248')}
      disc(160,25,22,'#69404a');box(138,24,45,21,'#69404a');disc(160,25,17,ink);box(143,25,35,20,ink);
      glow(160,36,19,'#fb431cda');for(let i=-3;i<=3;i++)box(159+i*5,10+Math.abs(i)*3,2,35,ink);
      for(let x of [129,191]){box(x-1,26,3,12,ink);flame(x,22)}
      for(let i=0;i<4;i++)box(144-i*3,37+i*2,32+6*i,2,i%2?'#441f2b':'#ce6946')
    }else if(key==='focus'){
      sky('#161635','#7764ac');disc(160,18,14,'#f6dcb0');glow(160,18,20,'#ffd9ae80');
      for(let i=0;i<36;i++)spark(94+i*53%138,3+(i*11%27),'#e8caff');
      for(let i=0;i<12;i++)box(0,31+i,320,1,i%3?'#454779':'#54558c');
      for(let i=0;i<7;i++)box(149+i,31+i*2,22-i*2,1,'#ffd8b2');
      for(const x of [115,205]){box(x-2,23,4,12,ink);box(x-4,17,8,8,gold);box(x-6,15,12,2,ink);box(x-3,13,6,2,ink);glow(x,21,12,'#ffbe4680')}
      for(let i=0;i<5;i++){const x=146+7*i;for(let j=0;j<9;j++)box(x-Math.floor(j/3)+(i-2)*(8-j)*.6,20+Math.abs(i)*3+j,1+2*Math.floor(j/3),1,i%2?'#eb90c5':'#fff0fa')}
    }else if(key==='camp'){
      forest(true);
      for(let x of [132,146,160])wood(x,17,4,26);
      for(let j=0;j<12;j++)box(146-2*j,7+j,4*j+4,2,j<3?'#ffbd69':'#b85332');
      wood(125,19,46,4);wood(125,36,46,4);
      for(let j=0;j<3;j++){wood(174+j*3,39-j*4,19,3);disc(192+j*3,40-j*4,2,'#eabe77')}
    }else if(key==='settings'){
      forest(false);
      for(let i=0;i<13;i++){const y=24+i;box(155-i,y,2*i+1,1,'#963644');box(156-i,y,2*i,1,'#e87448');box(155,y,1,1,'#ffd89b')}
      wood(168,37,16,3);flame(176,31);flame(174,26);
      for(let i=0;i<10;i++)box(166+i*13%19,i*7%28,1,1,gold)
    }else{
      sky('#342337','#664135');
      for(let k=0;k<2;k++){let y=k*22;
        for(let i=0;i<60;i++){let h=10+i*7%10,x=6*i;box(x,y+20-h,5,h,['#734054','#2e5364','#a45637','#337068'][i%4]);box(x,y+22-h,5,1,gold)}
        wood(0,y+20,320,2)}
      for(let i=-1;i<=1;i+=2)for(let j=0;j<21;j++){
        let x=160+j*i,y=13+Math.floor(4*Math.cos(j*.2));box(x,y,1,21,'#ab6836');box(x,y,1,18,j%20?'#f6d492':'#be915c');
        if(j>3&&j<17)for(let n=0;n<4;n++)box(x,y+4+n*3,1,1,'#a77d54')
      }
      box(157,16,2,22,'#be3a38')
    }
    for(const side of [0,1]){
      let gradient=c.createLinearGradient(side?320:0,0,side?190:130,0);
      gradient.addColorStop(0,'#0b0c1af5');gradient.addColorStop(.55,'#101020bd');gradient.addColorStop(1,'transparent');
      box(side?190:0,0,130,44,gradient)
    }
  }

  const paths={
    full:'M2 2h5v2H4v3H2zm7 0h5v5h-2V4H9zM2 9h2v3h3v2H2zm10 0h2v5H9v-2h3z',
    exit:'M5 2h2v5H2V5h3zm4 0h2v3h3v2H9zM2 9h5v5H5v-3H2zm7 0h5v2h-3v3H9z',
    speaker:'M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1z',
    sound:'M9 6h2v4H9zm2-3h2v2h-2zm2 2h2v6h-2zm-2 6h2v2h-2z',
    mute:'M9 5h2v1h1v1h1V6h1V5h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1H9v-2h1V9h1V8h-1V7H9z',
    pause:'M3 2h4v12H3zm6 0h4v12H9z',
    light:'M1 13h2v-2h2V9H4V8H3V6h2v1h1v1h1V6h2V4h2V2h4v4h-2v2h-2v2H9v1h1v1h1v2H9v-1H8v-1H7v-1H6v2H4v2H1z',
    roll:'M1 4h3v2h2v2h2v1H6v2H4v2H1v-2h2V9h2V8H3V6H1zm7 0h3v2h2v2h2v1h-2v2h-2v2H8v-2h2V9h2V8h-2V6H8z',
    block:'M2 2h12v8h-2v2h-2v2H6v-2H4v-2H2zm2 2v5h2v2h2V4z',
    heavy:'M8 1h5L9 7h5l-10 9 3-7H2z',art:'M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2z',
    drink:'M5 1h6v2h-1v3h2v2h2v6h-2v1H4v-1H2V8h2V6h2V3H5zm2 3v3H5v2h6V7H9V4z',
    lock:'M2 2h4v2H4v2H2zm8 0h4v4h-2V4h-2zM2 10h2v2h2v2H2zm10 0h2v4h-4v-2h2zM6 6h4v4H6z'
  };
  function icon(k){
    return '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="'+(k==='sound'||k==='mute'?paths.speaker:'')+paths[k]+'"/></svg>'
  }
  function button(b,k,title,active){
    b.innerHTML=icon(k);b.title=title;b.setAttribute('aria-label',title);b.setAttribute('aria-pressed',String(active))
  }
  function sync(){
    const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
    for(const id of ['fsBtn','lqFull'])if($(id))button($(id),full?'exit':'full',full?'離開全螢幕':'全螢幕',full);
    button($('muteBtn'),AUDIO.set.mute?'mute':'sound',AUDIO.set.mute?'開啟音效與音樂':'靜音',AUDIO.set.mute);
    if($('lqAudio')){
      const on=$('lqAudio').classList.contains('active');
      button($('lqAudio'),on?'sound':'mute',on?'關閉音樂':'開啟音樂',on)
    }
  }
  function tabs(container,names,groups){
    const nav=document.createElement('div');nav.className='shelf';
    container.prepend(nav);
    function select(i){
      Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      groups.forEach((nodes,j)=>nodes.forEach(n=>n.hidden=i!==j));
      $('sheetBody').scrollTop=0
    }
    names.forEach((text,i)=>{
      const b=document.createElement('button');b.textContent=text;
      b.onclick=()=>{select(i);AUDIO.play('page',.32)};nav.append(b)
    });
    select(0)
  }
  function init(){
    sync();
    for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,sync);
    const rows=Array.from($('v-settings').querySelectorAll('.row'));
    tabs($('v-settings'),['英雄','設定','存檔','製作名單'],[rows.slice(0,2),rows.slice(2,4),rows.slice(4,6),rows.slice(6)]);
    tabs($('v-shop'),['刀劍','護符','道具'],[0,1,2].map(i=>[$('stock'+i)]));
    const help=$('lqHelp');
    const art=document.createElement('canvas');art.width=320;art.height=44;art.className='story-art';paint(art,'stats');help.prepend(art);
    function dismiss(e){
      e.preventDefault();if(help.dataset.leaving)return;
      help.dataset.leaving='1';effect(help,'stats',false,()=>{delete help.dataset.leaving;help.close()})
    }
    help.addEventListener('cancel',dismiss);help.querySelector('form').onsubmit=dismiss;
    $('sheetBg').addEventListener('click',e=>{
      if(e.target.closest('.opt,.filters button,.hopt'))AUDIO.play('latch',.25)
    })
  }
  function modal(bg){
    const head=bg.querySelector('h2'),s=head?.textContent||'';
    const key=bg.querySelector('#newHeroes')?'hero':/訓練場/.test(s)?'train':/完成|LEVEL|寶箱|討伐/.test(s)?'victory':/倒下|撤退|放棄|中斷/.test(s)?'loss':'notice';
    bg.dataset.mood=key;
    if(head){
      head.textContent=s.replace(/^[^一-龥A-Z]+/u,'');
      const canvas=document.createElement('canvas');canvas.width=320;canvas.height=44;canvas.className='story-art';
      head.before(canvas);paint(canvas,({hero:'camp',train:'dungeon',victory:'focus',loss:'settings'})[key]||'stats')
    }
    effect(bg.firstElementChild,key,true)
  }
  function present(v){
    const bg=$('sheetBg');bg.dataset.place=v;
    if(v==='ach')return;
    paint($('placeArt'),v);
    effect(bg.firstElementChild,v,true);
    $('sheetClose').focus({preventScroll:true})
  }
  function fight(bg){
    bg.querySelector('[data-q]').innerHTML=icon('pause')+'暫停';
    bg.querySelectorAll('[data-t] i').forEach(i=>i.innerHTML=icon(i.parentNode.dataset.t));
    const c=document.createElement('canvas');c.className='story-art';c.width=320;c.height=44;paint(c,'dungeon');
    bg.querySelector('.pause h2').before(c)
  }
  function frame(c,x,y,w,h,tint='#bb9564'){
    c.save();c.fillStyle='#0c0c19dd';c.fillRect(x,y,w,h);
    c.strokeStyle=tint;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);
    c.fillStyle='#ffdb91';
    for(const dx of [x,x+w-2])for(const dy of [y,y+h-2])c.fillRect(dx,dy,2,2);
    c.restore()
  }
  return {init,sync,modal,present,effect,fight,frame}
})();
