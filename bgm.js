// 결투 BGM: 음원 파일 없이 코드로 연주하는 8비트 곡. 170bpm, 32마디(약 45초), 처음과 끝이 이어져요.
// 음계는 요나누키 단음계(라 시 도 미 파), 후렴은 반음 위 화음(A#)으로 사극 느낌을 냈어요.
// 악보 읽는 법: 한 줄이 한 마디, 한 칸이 8분음표. '-' 앞 음 늘이기, '.' 쉼표
const BGM_BPM=170,BGM_BARS=32,BGM_LEN=BGM_BARS*240/BGM_BPM;
const BGM_SONG=[
  {drum:'run',koto:'x.xx.x.xx.xx.x.x',bars:[ // 가: 결투 시작
    ['Am','E5 - E5 F5 E5 C5 B4 C5'],['Am','A4 - - B4 C5 - B4 .'],['F','A4 - C5 - E5 - F5 E5'],['G','B4 - - - . B4 C5 D5'],
    ['Am','E5 - E5 F5 E5 C5 B4 C5'],['Am','A5 - - E5 F5 - E5 .'],['F','C5 - E5 C5 A4 - C5 -'],['E','B4 - - - E5 . E5 .']]},
  {drum:'run',koto:'x.xx.x.xx.xx.x.x',duo:1,bars:[ // 가': 화음을 얹어서 한 번 더
    ['Am','E5 - E5 F5 E5 C5 B4 C5'],['Am','A4 - - B4 C5 - B4 .'],['F','A4 - C5 - E5 - F5 E5'],['G','B4 - - - . B4 C5 D5'],
    ['Am','E5 - E5 F5 E5 C5 B4 C5'],['Am','A5 - - E5 F5 - E5 .'],['F','F5 - E5 C5 A4 - C5 -'],['Am','A4 - - - A4 . . .']]},
  {drum:'hop',koto:'..x...x...x...x.',chop:1,bars:[ // 나: 통통 튀는 귀여운 부분
    ['F','C5 . C5 . A4 C5 F5 -'],['G','B4 . B4 . G4 B4 D5 -'],['Em','G5 - E5 - B4 - E5 G5'],['Am','A5 - - - E5 . . .'],
    ['F','F5 . F5 E5 C5 - A4 C5'],['G','D5 . D5 C5 B4 - G4 B4'],['Am','C5 - B4 - A4 - B4 C5'],['E','E5 - - - B5 - G#5 -']]},
  {drum:'duel',koto:'xxxxxxxxxxxxxxxx',duo:1,bars:[ // 다: 후렴, 칼 부딪히는 절정
    ['Am','A5 - - F5 E5 - C5 -'],['A#','D5 - - F5 D5 - A#4 -'],['Am','E5 - - F5 E5 C5 B4 C5'],['E','E5 - - - . E5 F5 G#5'],
    ['F','A5 - A5 - C6 - A5 -'],['G','B5 - B5 - D6 - B5 -'],['F','C6 - B5 A5 F5 - A5 -'],['E','E5 . E5 . B4 E5 G#5 B5']]}];
const BGM_CHORD={Am:[45,'A C E'],F:[41,'F A C'],G:[43,'G B D'],Em:[40,'E G B'],E:[40,'E G# B'],'A#':[46,'A# D F']}; // 베이스 음, 구성음

// 파형을 직접 계산해서 스테레오 버퍼를 만들어요. 끝을 넘친 소리는 처음에 이어 붙여서(고리 모양) 이음새가 없어요
async function renderBgm(){
  const RATE=32000,N=Math.round(BGM_LEN*RATE),L=new Float32Array(N),R=new Float32Array(N),SEND=new Float32Array(N),TAU=Math.PI*2;
  const KEY=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],midi=n=>KEY.indexOf(n.slice(0,-1))+12*(+n.slice(-1)+1),hz=m=>440*2**((m-69)/12);
  const S8=30/BGM_BPM,S16=S8/2;
  const NOISE=new Float32Array(32768);{let r=1;for(let i=0;i<NOISE.length;i++){for(let k=0;k<5;k++)r=r>>1^(r&1?0xb400:0);NOISE[i]=(r&1)*2-1}} // 옛날 게임기식 잡음
  // f(i, 초)가 돌려준 값을 t초부터 더해요. pan: -1 왼쪽 ~ 1 오른쪽, wet: 메아리로 보내는 양
  const add=(t,d,pan,wet,f)=>{const a=Math.round(t*RATE),n=Math.floor(d*RATE),l=Math.min(1,1-pan),r=Math.min(1,1+pan);for(let i=0,j=a%N;i<n;i++){const x=f(i,i/RATE);L[j]+=x*l;R[j]+=x*r;if(wet)SEND[j]+=x*wet;if(++j===N)j=0}};
  const blep=(p,q)=>p<q?(p/=q,p+p-p*p-1):p>1-q?(p=(p-1)/q,p*p+p+p+1):0; // 사각파의 거친 모서리만 다듬기
  // ---- 악기: w = 사각파 폭(0이면 삼각파) ----
  function voice(w,m,t,d,v,{pan=0,wet=0,pluck,bend=0,vib}={}){
    const f=hz(m),len=pluck||d;let p=0;
    add(t,len,pan,wet,(i,s)=>{
      let g=f;if(bend&&s<.045)g*=2**(-bend/12*(1-s/.045));if(vib&&s>.2)g*=1+.008*Math.sin((s-.2)*TAU*6.2); // 끌어올리는 꾸밈음, 떨기
      const q=g/RATE;p+=q;if(p>=1)p--;
      const x=w?(p<w?1:-1)+blep(p,q)-blep((p-w+1)%1,q)-(2*w-1):4*Math.abs(p-.5)-1;
      return x*v*Math.min(1,s/.004)*(pluck?Math.exp(-s*5/pluck)*Math.min(1,(len-s)/.01):(s<.09?1-.32*s/.09:.68)*Math.min(1,(len-s)/.025));
    });
  }
  const thump=(f0,f1,t,d,v)=>{let p=0;add(t,d,0,0,(i,s)=>{p+=f0*(f1/f0)**Math.min(1,s/d/.6)/RATE;return Math.sin(p*TAU)*v*Math.exp(-s*6/d)*Math.min(1,(d-s)/.01)})};
  const hiss=(lo,hi,t,d,v,pan=0)=>{let a=0,b=0,o=Math.round(t*7919)%32768;const ka=1-Math.exp(-TAU*hi/RATE),kb=1-Math.exp(-TAU*lo/RATE);add(t,d,pan,0,i=>{a+=(NOISE[(i+o)%32768]-a)*ka;b+=(a-b)*kb;return(a-b)*v*Math.exp(-i/RATE*6/d)})}; // lo~hi Hz만 남긴 잡음
  const kick=t=>thump(180,52,t,.14,.42),snare=(t,v=1)=>{hiss(900,7000,t,.13,.3*v);thump(240,160,t,.07,.16*v)},hat=(t,v=1)=>hiss(7000,15000,t,.04,.16*v,.2);
  const taiko=(t,v=1)=>{thump(165,78,t,.3,.36*v);hiss(150,1500,t,.05,.3*v)};                                          // 큰북
  const clack=(t,v=1)=>{for(const m of [94,101])voice(0,m,t,0,.17*v,{pan:-.3,wet:.15,pluck:.08})};                   // 딱따기
  // 16칸 = 한 마디. k 킥, s 스네어, t 큰북, h 하이햇
  const BEAT={run:{k:'x...x...x...x...',s:'....x.......x...',t:'x..x......x.....',h:'..x...x...x...x.'},hop:{k:'x.....x...x.....',s:'....x.......x...',t:'................',h:'x.xxx.x.x.xxx.x.'},duel:{k:'x...x...x...x...',s:'....x.......x..x',t:'x..x..x...x..x..',h:'x.x.x.x.x.x.x.x.'}};
  const FILL={k:'x.......x.......',s:'........x.xxxxxx',t:'x..x..x.........',h:'................'},UP=[0,2,4,3,1,3,5,3];
  for(let bar=0;bar<BGM_BARS;bar++){
    const si=bar>>3,bi=bar%8,sec=BGM_SONG[si],[name,line]=sec.bars[bi],t0=bar*S8*8,[root,names]=BGM_CHORD[name],tones=names.split(' '),steps=line.split(' '),last=bi===7;
    const inChord=m=>tones.includes(KEY[m%12]);
    for(let i=0;i<8;i++){
      if(!(last&&i>5))voice(0,root+(i%2?12:sec.chop&&i%4===2?7:0),t0+i*S8,S8*.8,.27); // 베이스: 옥타브로 뛰기
      if(steps[i]==='-'||steps[i]==='.')continue;let n=1;while(steps[i+n]==='-')n++;                    // 가락
      const m=midi(steps[i]),t=t0+i*S8,d=n*S8*(n>1?.94:.86);voice(.25,m,t,d,.21,{pan:.05,wet:.24,vib:n>2,bend:n>2?1:0});
      if(sec.duo){let h=m-3;while(!inChord(h))h--;voice(.5,h,t,d,.075,{pan:-.35,wet:.1})}               // 아래 화음
    }
    const pool=[];for(let m=57;pool.length<6;m++)if(inChord(m))pool.push(m);
    for(let i=0;i<16;i++){
      const t=t0+i*S16,b=last?FILL:BEAT[sec.drum];
      if(sec.koto[i]==='x'){if(sec.chop)for(const m of pool.slice(1,4))voice(.125,m,t,0,.085,{pan:.4,wet:.2,pluck:.11});else voice(.125,pool[UP[i%8]]+(si===3?0:12),t,0,.12,{pan:.4,wet:.2,pluck:.18})} // 가야금처럼 뜯는 소리
      if(b.k[i]==='x')kick(t);if(b.s[i]==='x')snare(t,last?.5+i*.03:i===15?.45:1);if(b.t[i]==='x')taiko(t,i%4?.8:1);if(b.h[i]==='x')hat(t,i%4===2?1.3:.8);
    }
    if(!bi){clack(t0);hiss(4500,15000,t0,.55,.2)}                                                        // 부분이 바뀔 때 딱! 하고 심벌
    if(last){clack(t0+S8*4,.8);clack(t0+S8*6);clack(t0+S8*7)}
    if(bar%2)await new Promise(r=>setTimeout(r));                                                        // 화면이 멈추지 않게 쉬어가기
  }
  // 메아리: 고리를 두 바퀴 돌려서 끝의 메아리가 처음에도 들리게
  const D=Math.round(S8*1.5*RATE),E=new Float32Array(N);for(let i=0;i<N*2;i++){const j=i%N,k=(j-D+N)%N;E[j]=SEND[k]+E[k]*.3}
  let peak=0;for(let i=0;i<N;i++){L[i]+=E[i]*.8;R[i]+=E[i];peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))}
  const out=new AudioBuffer({length:N,numberOfChannels:2,sampleRate:RATE}),T=.9/Math.tanh(1.6);
  [L,R].forEach((d,c)=>{for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]/peak*1.6)*T;out.copyToChannel(d,c)}); // 부드럽게 눌러서 고르게
  return out;
}
