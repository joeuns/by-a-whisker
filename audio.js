// 효과음과 음악 재생. 곡 자체는 bgm.js에 있어요.
// state()는 지금 게임 상태를 알려줘요: {mode: 화면, slow: 슬로우모션인지, open: 설정 화면이 열렸는지}
function gameAudio(state){
  let ac,muted=false;
  // 설정에서 고른 크기 0~100. 100이 원래 크기이고, 귀에 고르게 느껴지도록 작은 쪽을 더 줄여요
  const vol={bgm:100,sfx:100},loud=k=>(vol[k]/100)**1.5;
  for(const k in vol)try{const v=localStorage.getItem('paperthin-'+k);if(v!==null&&v>=0&&v<=100)vol[k]=+v}catch{}
  function setVolume(k,v){vol[k]=v;music.state='';try{localStorage.setItem('paperthin-'+k,v)}catch{}} // state를 비우면 다음 프레임에 크기를 다시 맞춰요
  try{muted=localStorage.getItem('paperthin-mute')==='1'}catch{}
  function audio(){try{ac??=music.ac=new (window.AudioContext||webkitAudioContext)();ac.resume()?.catch?.(()=>{});if(!music.src)playMusic()}catch{}}
  // 배경음악: 곡은 bgm.js. 상황마다 [크기, 고음 자르기(Hz), 빠르기]를 바꿔요
  const BGM_VOL=.34,MIX={mute:[0,2000,1],menu:[.75,6000,1],play:[1,15000,1],slow:[.85,650,.55],pause:[.35,380,1],dead:[.6,420,.4],over:[.45,800,1]};
  const FIGHT=['pop','meow'];let round=-1; // 플레이 곡: 한 판마다 번갈아 나와요
  const music={bufs:{},song:'',src:null,state:''},home=()=>['start','dress'].includes(state().mode),songNow=()=>home()?'sneak':FIGHT[round%FIGHT.length];
  function nextSong(){audio();round++;music.song=''} // 새 판: 다음 곡을 처음부터
  (async()=>{for(const k of ['sneak',...FIGHT]){music.bufs[k]=await renderBgm(BGM_SONGS[k]);if(ac&&!music.src)playMusic()}})().catch(e=>console.warn('BGM을 만들지 못했어요',e));
  function playMusic(){
    const k=songNow(),b=music.bufs[k];if(!ac||!b)return;
    if(!music.vol){music.vol=ac.createGain();music.vol.gain.value=0;music.cut=ac.createBiquadFilter();music.cut.type='lowpass';music.cut.frequency.value=1500;music.cut.connect(music.vol).connect(ac.destination)}
    const n=ac.currentTime;if(music.src){music.fade.gain.setTargetAtTime(0,n,.05);music.src.stop(n+.3)} // 앞 곡은 빠르게 사라지기
    const s=music.src=ac.createBufferSource();music.fade=ac.createGain();s.buffer=b;s.loop=true;s.connect(music.fade).connect(music.cut);s.start();music.state='';music.song=k;
  }
  for(const n of ['pointerup','click','keydown'])addEventListener(n,()=>{if(!music.src||ac?.state!=='running')audio()}); // 처음 누르는 순간 음악 시작
  function mixMusic(){
    if(music.src&&music.song!==songNow()&&music.bufs[songNow()])playMusic();
    const {mode,slow,open}=state(),st=muted?'mute':home()||open?'menu':mode==='play'&&slow?'slow':mode;
    if(!music.src||st===music.state)return;music.state=st;
    const [v,f,k]=MIX[st]||MIX.over,n=ac.currentTime,q=st==='slow'?.05:.12;
    for(const [p,x,c] of [[music.vol.gain,v*BGM_VOL*loud('bgm'),q],[music.cut.frequency,Math.min(f,ac.sampleRate/2),q],[music.src.playbackRate,k,st==='dead'?.3:q]]){p.cancelScheduledValues(n);p.setTargetAtTime(x,n,c)}
  }
  function tone(f,d,v=.12,type='triangle',to=f){
    if(!ac||muted||!vol.sfx)return;v*=loud('sfx');
    const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;
    o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);
    a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);
    o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d);
  }
  const SC=[0,2,4,7,9],note=k=>{k=Math.min(k,19);return 330*2**((SC[k%5]+12*Math.floor(k/5))/12)};
  function toggleMute(){muted=!muted;audio();tone(660,.12);try{localStorage.setItem('paperthin-mute',muted?1:0)}catch{}}
  function sleep(on){on?ac?.suspend():ac?.resume()} // 화면을 벗어나면 소리도 멈춤
  return{audio,tone,note,mixMusic,nextSong,toggleMute,sleep,isMuted:()=>muted,music,volume:k=>vol[k],setVolume};
}
