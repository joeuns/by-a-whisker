// 효과음과 음악 재생. 곡 자체는 bgm.js에 있어요.
// state()는 지금 게임 상태를 알려줘요: {mode: 화면, slow: 슬로우모션인지, open: 설정 화면이 열렸는지}
function gameAudio(state){
  let ac,stale=false,seen=null; // stale: 폰 화면을 껐다 켜서 소리 장치를 믿을 수 없는 상태
  // 설정에서 고른 크기 0~100. 100이 원래 크기이고, 귀에 고르게 느껴지도록 작은 쪽을 더 줄여요
  const vol={bgm:100,sfx:100},loud=k=>(vol[k]/100)**1.5;
  for(const k in vol)try{const v=localStorage.getItem('paperthin-'+k);if(v!==null&&v>=0&&v<=100)vol[k]=+v}catch{}
  function setVolume(k,v){vol[k]=v;music.state='';try{localStorage.setItem('paperthin-'+k,v)}catch{}} // state를 비우면 다음 프레임에 크기를 다시 맞춰요
  function open(){
    const c=music.ac=new (window.AudioContext||webkitAudioContext)();
    c.onstatechange=()=>{if(c===ac&&c.state==='interrupted')stale=true}; // 아이폰: 화면 잠금, 전화
    return c;
  }
  // 아이폰은 화면을 껐다 켜면 '켜짐'인데 소리가 안 나기도 해요. 그래서 소리 장치를 새로 만들고 음악은 듣던 곳부터 이어요
  function reopen(){
    const old=ac;stale=false;seen=null;
    if(music.src)music.keep=(music.from+old.currentTime-music.began)%music.src.buffer.duration;
    music.src=music.vol=music.cut=music.fade=null;music.state='';ac=null;
    try{old.close()?.catch?.(()=>{})}catch{}
    audio();
  }
  function touched(){ // 소리는 손을 댄 순간에만 새로 켤 수 있어요
    if(!ac)return audio();
    const now=performance.now(),stuck=ac.state==='running'&&seen&&seen.ac===ac&&now-seen.now>400&&ac.currentTime===seen.t; // 소리 시계가 멈춤
    if(stale||stuck)return reopen();
    seen={ac,now,t:ac.currentTime};if(!music.src||ac.state!=='running')audio();
  }
  function audio(){try{ac??=open();ac.resume()?.catch?.(()=>{});if(!music.src)playMusic()}catch{}}
  // 배경음악: 곡은 bgm.js. 상황마다 [크기, 고음 자르기(Hz), 빠르기]를 바꿔요
  const BGM_VOL=.34,MIX={menu:[.75,6000,1],play:[1,15000,1],slow:[.85,650,.55],pause:[.35,380,1],dead:[.6,420,.4],over:[.45,800,1]};
  const FIGHT=['pop','meow'];let round=-1; // 플레이 곡: 한 판마다 번갈아 나와요
  const music={bufs:{},song:'',src:null,state:''},home=()=>['start','dress'].includes(state().mode),songNow=()=>home()?'sneak':FIGHT[round%FIGHT.length];
  try{if(localStorage.getItem('paperthin-mute')==='1'){setVolume('bgm',0);setVolume('sfx',0)}localStorage.removeItem('paperthin-mute')}catch{} // 예전 소리 끄기 버튼으로 꺼둔 사람은 계속 꺼진 채로
  function nextSong(){audio();round++;music.song=''} // 새 판: 다음 곡을 처음부터
  (async()=>{for(const k of ['sneak',...FIGHT]){music.bufs[k]=await renderBgm(BGM_SONGS[k]);if(ac&&!music.src)playMusic()}})().catch(e=>console.warn('BGM을 만들지 못했어요',e));
  function playMusic(){
    const k=songNow(),b=music.bufs[k];if(!ac||!b)return;
    if(!music.vol){music.vol=ac.createGain();music.vol.gain.value=0;music.cut=ac.createBiquadFilter();music.cut.type='lowpass';music.cut.frequency.value=1500;music.cut.connect(music.vol).connect(ac.destination)}
    const n=ac.currentTime;if(music.src){music.fade.gain.setTargetAtTime(0,n,.05);music.src.stop(n+.3)} // 앞 곡은 빠르게 사라지기
    const s=music.src=ac.createBufferSource();music.fade=ac.createGain();s.buffer=b;s.loop=true;s.connect(music.fade).connect(music.cut);
    music.from=k===music.song&&music.keep||0;music.keep=0;music.began=n;s.start(0,music.from);music.state='';music.song=k;
  }
  for(const n of ['pointerup','click','keydown'])addEventListener(n,touched,true); // 처음 누르는 순간 음악 시작
  function mixMusic(){
    if(music.src&&music.song!==songNow()&&music.bufs[songNow()])playMusic();
    const {mode,slow,open}=state(),st=home()||open?'menu':mode==='play'&&slow?'slow':mode;
    if(!music.src||st===music.state)return;music.state=st;
    const [v,f,k]=MIX[st]||MIX.over,n=ac.currentTime,q=st==='slow'?.05:.12;
    for(const [p,x,c] of [[music.vol.gain,v*BGM_VOL*loud('bgm'),q],[music.cut.frequency,Math.min(f,ac.sampleRate/2),q],[music.src.playbackRate,k,st==='dead'?.3:q]]){p.cancelScheduledValues(n);p.setTargetAtTime(x,n,c)}
  }
  function tone(f,d,v=.12,type='triangle',to=f){
    if(!ac||!vol.sfx)return;v*=loud('sfx');
    const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;
    o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);
    a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);
    o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d);
  }
  const SC=[0,2,4,7,9],note=k=>{k=Math.min(k,19);return 330*2**((SC[k%5]+12*Math.floor(k/5))/12)};
  function sleep(on){ // 화면을 벗어나면 소리도 멈춤
    if(!ac)return;if(on&&navigator.maxTouchPoints)stale=true;
    try{(on?ac.suspend():ac.resume())?.catch?.(()=>{})}catch{}
  }
  return{audio,tone,note,mixMusic,nextSong,sleep,music,volume:k=>vol[k],setVolume};
}
