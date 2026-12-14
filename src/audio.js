'use strict';
/* ================= 音訊引擎（全部使用真實錄音素材） =================
 * 音樂：fetch → Blob URL → <audio>（避開網頁安全政策對外部媒體的限制）→ Web Audio（音量／低通／壓低）
 * 音效：CC0 錄音取樣，解碼成 buffer，播放時隨機音高 ±8%
 * 環境音：河流／瀑布／營火／地牢，循環播放，音量依距離調整
 */
const AUDIO=(()=>{
  const MUSIC={hub:'assets/music/hub.mp3',dungeon:'assets/music/dungeon.mp3',boss:'assets/music/boss.mp3',boss2:'assets/music/boss2.mp3',victory:'assets/music/victory.mp3'};
  const AMB={river:'assets/amb/river.mp3',fire:'assets/amb/fire.mp3',dungeon:'assets/amb/dungeon.mp3',birds:'assets/amb/birds.mp3'};
  const SFX={
    swing:['swing1','swing2'],whoosh:['whoosh'],hit:['thit1','thit2','hit1','hit2'],heavy:['heavy1','heavy2'],
    clash:['clash1','clash2','clash3','clash4','clash5','clash6'],block:['block1','block2'],metal:['metal1','metal2'],
    roll:['roll1','roll2'],jump:['jump'],step:['stone1','stone2','bstep1','bstep2'],grass:['grass1','grass2'],
    roar:['demon'],growl:['growl1','roar1'],bossdie:['beastdie'],explode:['explode','explode2'],
    bottle:['bottle'],swallow:['swallow'],heal:['heal'],door_close:['stonedoor'],door_open:['unlock','door_open'],latch:['latch'],
    portal:['portal'],chest:['chest'],coin:['coin'],coins:['coins'],hurt:['hurt'],die:['die'],levelup:['levelup'],
    confirm:['confirm'],pickup:['pickup'],page:['page1','page2'],book_open:['book_open'],book_close:['book_close'],
    unsheathe:['unsheathe'],plate:['plate'],bell:['bell'],chop:['chop'],creak:['creak'],
  };
  let ctx=null,master,musicBus,sfxBus,ambBus,filter,duck,unlocked=false,cur=null,curName=null,want=null;
  const buf={},blobs={},amb={};const set={music:0.45,sfx:0.8,mute:false};
  function init(){
    if(ctx)return;
    try{ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    master=ctx.createGain();master.connect(ctx.destination);
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=20000;filter.Q.value=0.7;
    duck=ctx.createGain();musicBus=ctx.createGain();musicBus.connect(filter);filter.connect(duck);duck.connect(master);
    sfxBus=ctx.createGain();sfxBus.connect(master);ambBus=ctx.createGain();ambBus.connect(master);
    apply();
  }
  // 逐塊讀取，邊下載邊回報位元組數給載入畫面
  async function grab(url,onBytes){const r=await fetch(url);if(!r.ok)throw new Error(url);
    if(!r.body||!r.body.getReader){const b=await r.arrayBuffer();onBytes(b.byteLength);return b}
    const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;onBytes(value.length)}
    const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out.buffer}
  const setMusic=(k,ab)=>{blobs[k]=URL.createObjectURL(new Blob([ab],{type:'audio/mpeg'}));if(want===k&&!cur&&unlocked){curName=null;music(k)}};
  // 必要素材（音效、環境音、營地音樂）載完才回傳；其他配樂在背景繼續下載
  async function preload(onBytes=()=>{}){init();if(!ctx)return;
    const names=new Set();for(const k in SFX)SFX[k].forEach(n=>names.add(n));
    const dec=ab=>new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)});
    const jobs=[...names].map(n=>grab(`assets/sfx/${n}.mp3`,onBytes).then(dec).then(b=>{buf[n]=b}).catch(()=>{}));
    for(const k in AMB)jobs.push(grab(AMB[k],onBytes).then(dec).then(b=>startAmb(k,b)).catch(()=>{}));
    jobs.push(grab(MUSIC.hub,onBytes).then(ab=>setMusic('hub',ab)).catch(()=>{}));
    await Promise.all(jobs);
    for(const k in MUSIC)if(k!=='hub')grab(MUSIC[k],()=>{}).then(ab=>setMusic(k,ab)).catch(()=>{})}
  // 背景配樂降低約 6 dB，保留玩家存檔中的滑桿位置。
  const musicGain=0.5;
  function apply(){if(!ctx)return;musicBus.gain.value=set.mute?0:set.music*musicGain;sfxBus.gain.value=set.mute?0:set.sfx;ambBus.gain.value=set.mute?0:set.sfx*0.9}
  function unlock(){init();if(!ctx)return;if(ctx.state!=='running')ctx.resume();if(!unlocked){unlocked=true;if(want){curName=null;music(want)}}}
  ['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,unlock,{passive:true}));
  /* ---- 環境音 ---- */
  function startAmb(k,b){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(ambBus);s.start();amb[k]={g,v:0}}
  function ambient(k,v,time=0.4){const a=amb[k];if(!a||!ctx)return;v=Math.max(0,Math.min(1,v));if(Math.abs(a.v-v)<0.01)return;a.v=v;const t=ctx.currentTime;a.g.gain.cancelScheduledValues(t);a.g.gain.setValueAtTime(a.g.gain.value,t);a.g.gain.linearRampToValueAtTime(v,t+time)}
  /* ---- 音樂 ---- */
  function track(name){
    const a=new Audio();a.src=blobs[name];a.loop=name!=='victory';a.preload='auto';
    try{a.preservesPitch=false;a.mozPreservesPitch=false;a.webkitPreservesPitch=false}catch(e){}
    const src=ctx.createMediaElementSource(a),g=ctx.createGain();g.gain.value=0;src.connect(g);g.connect(musicBus);
    return{a,g,name};
  }
  function music(name,fade=1.2){
    want=name;if(!ctx||!unlocked||curName===name)return;
    const t=ctx.currentTime;
    if(cur){const old=cur;old.g.gain.cancelScheduledValues(t);old.g.gain.setValueAtTime(old.g.gain.value,t);old.g.gain.linearRampToValueAtTime(0,t+fade);setTimeout(()=>{try{old.a.pause()}catch(e){}},fade*1000+100)}
    curName=name;cur=null;if(!name)return;
    if(!blobs[name])return; // 還在下載，下載完成後會自動接上
    const n=track(name);cur=n;n.a.play().catch(()=>{});n.g.gain.setValueAtTime(0,t);n.g.gain.linearRampToValueAtTime(1,t+fade);
  }
  function slowmo(on){
    if(!ctx)return;const t=ctx.currentTime;filter.frequency.cancelScheduledValues(t);filter.frequency.setValueAtTime(filter.frequency.value,t);
    filter.frequency.exponentialRampToValueAtTime(on?700:20000,t+(on?0.06:0.25));
    if(cur)try{cur.a.playbackRate=on?0.82:1}catch(e){}
  }
  function muffle(on){if(!ctx)return;const t=ctx.currentTime;filter.frequency.cancelScheduledValues(t);filter.frequency.setValueAtTime(filter.frequency.value,t);filter.frequency.exponentialRampToValueAtTime(on?1200:20000,t+0.3)}
  function ducking(amount=0.35,time=0.6){if(!ctx)return;const t=ctx.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(amount,t);duck.gain.linearRampToValueAtTime(1,t+time)}
  function stopMusic(f=0.8){music(null,f)}
  /* ---- 音效 ---- */
  function play(k,vol=1,rate=1){
    if(!ctx||!unlocked)return;const l=SFX[k];if(!l)return;const b=buf[l[Math.floor(Math.random()*l.length)]];if(!b)return;
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=rate*(0.92+Math.random()*0.16);g.gain.value=vol;s.connect(g);g.connect(sfxBus);s.start();
  }
  // A short stone scrape and three rising or descending bell notes, routed through the SFX slider.
  let resonance;
  function monument(opening){
    if(!ctx||!unlocked||set.mute||!set.sfx)return;
    const now=ctx.currentTime;
    if(resonance)resonance.gain.setTargetAtTime(0,now,.009);
    const bus=resonance=ctx.createGain();bus.connect(sfxBus);
    const duration=opening?.32:.22;
    const noise=ctx.createBuffer(1,Math.floor(duration*ctx.sampleRate),ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const stone=ctx.createBufferSource(),low=ctx.createBiquadFilter(),env=ctx.createGain();
    stone.buffer=noise;low.type='lowpass';low.frequency.setValueAtTime(opening?130:530,now);
    low.frequency.exponentialRampToValueAtTime(opening?580:90,now+duration);
    env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(.62,now+.035);
    env.gain.linearRampToValueAtTime(0,now+duration);
    stone.connect(low).connect(env).connect(bus);stone.start(now);
    (opening?[392,587.33,784]:[523.25,392,196]).forEach((hz,i)=>{
      const t=now+(opening?.08:.01)+i*(opening?.085:.065),end=t+(opening?.46:.24);
      const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.value=hz;
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.105,t+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,end);
      osc.connect(gain).connect(bus);osc.start(t);osc.stop(end);
      if(i===2)osc.onended=()=>{bus.disconnect();if(resonance===bus)resonance=null}
    })
  }

  return{monument,preload,music,stopMusic,slowmo,muffle,ducking,play,ambient,set,apply,unlock,get on(){return unlocked&&!!ctx}};
})();
