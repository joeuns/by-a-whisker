// 결투 BGM: 음원 파일 없이 코드로 연주하는 8비트 곡. 170bpm, 32마디(약 45초), 처음과 끝이 이어져요.
// 여러 곡 중 BGM_PICK 곡을 써요. bgm.html에서 들어볼 수 있어요.
// 악보 읽는 법: 한 줄이 한 마디, 한 칸이 8분음표. '-' 앞 음 늘이기, '.' 쉼표
const BGM_BPM=170,BGM_BARS=32,BGM_LEN=BGM_BARS*240/BGM_BPM;
const BGM_PICK='duel'; // 게임에서 쓰는 곡
const BGM_SONGS={
  fest:{name:'고양이 마쓰리',info:'밝은 장조, 통통 튀는 박자, 방울 소리. 여름 축제 느낌',swing:.6,gate:.62,toy:1,oom:1,sections:[
    {drum:'fest',koto:'..x...x...x...x.',chop:1,bars:[
      ['C','G5 . E5 G5 A5 G5 E5 .'],['Am','D5 . E5 D5 C5 . A4 .'],['F','A4 . C5 . F5 . A5 .'],['G','G5 . . D5 E5 D5 . .'],
      ['C','G5 . E5 G5 A5 G5 E5 .'],['Am','A5 . C6 . A5 G5 E5 .'],['Dm','D5 . E5 D5 A4 . D5 .'],['G','D5 . D5 . G5 . . .']]},
    {drum:'fest',koto:'x.x.x.x.x.x.x.x.',duo:1,bars:[
      ['C','G5 . E5 G5 A5 G5 E5 .'],['Am','D5 . E5 D5 C5 . A4 .'],['F','A4 . C5 . F5 . A5 .'],['G','G5 . . D5 E5 D5 . .'],
      ['C','G5 . E5 G5 A5 G5 E5 .'],['Am','A5 . C6 . A5 G5 E5 .'],['G','D5 . E5 D5 B4 . D5 .'],['C','C5 . C5 . C6 . . .']]},
    {drum:'clap',koto:'..x...x...x...x.',chop:1,meow:[0,0,0,6,0,0,0,0],bars:[
      ['F','A5 . A5 . F5 . A5 .'],['G','B5 . A5 G5 D5 . G5 .'],['Em','G5 . E5 G5 . E5 B4 .'],['Am','C5 . E5 . A5 . . .'],
      ['F','A5 . A5 . C6 . A5 .'],['G','G5 . A5 G5 D5 . B4 .'],['Am','C5 D5 E5 . A5 . E5 .'],['G','G5 . D5 . G5 . B5 .']]},
    {drum:'fest',koto:'x.xxx.xxx.xxx.xx',duo:1,bars:[
      ['C','C6 . G5 . E5 . G5 .'],['G','D6 . B5 . G5 . B5 .'],['Am','C6 . A5 . E5 . A5 .'],['Em','G5 . E5 . B4 . . .'],
      ['F','A5 . A5 G5 F5 . A5 .'],['C','G5 . G5 E5 C5 . E5 .'],['Dm','F5 . F5 E5 D5 . F5 A5'],['G','G5 . G5 . G5 . B5 .']]}]},
  sneak:{name:'살금살금 냥',info:'까치발로 살금살금 걷다가 신나게 뛰어나가요. 야옹 소리가 대답해요',swing:.56,gate:.5,toy:1,oom:1,sections:[
    {drum:'tip',koto:'..x...x...x...x.',chop:1,meow:[0,6,0,6,0,0,0,6],bars:[
      ['Am','A4 . C5 . E5 . C5 .'],['Am','D#5 E5 . . A4 . . .'],['Dm','D5 . F5 . A5 . F5 .'],['E','E5 G#5 . . B4 . . .'],
      ['Am','A4 . C5 . E5 . A5 .'],['F','G#5 A5 . . F5 . C5 .'],['Dm','D5 . F5 E5 D5 . A4 .'],['E','E5 . E5 . E5 . . .']]},
    {drum:'clap',koto:'..x...x...x...x.',chop:1,duo:1,meow:[0,6,0,6,0,0,0,0],bars:[
      ['Am','A4 . C5 . E5 . C5 .'],['Am','D#5 E5 . . A4 . . .'],['Dm','D5 . F5 . A5 . F5 .'],['E','E5 G#5 . . B4 . . .'],
      ['Am','A4 . C5 . E5 . A5 .'],['F','G#5 A5 . . F5 . C5 .'],['E','B4 . D5 C5 B4 . G#4 .'],['Am','A4 . A5 . A4 . . .']]},
    {drum:'clap',koto:'x.x.x.x.x.x.x.x.',meow:[0,6,0,6,0,0,0,6],bars:[
      ['C','E5 . G5 . C6 . G5 .'],['G','D5 . G5 . B5 . . .'],['Am','C5 . E5 . A5 . E5 .'],['Em','B4 . E5 . G5 . . .'],
      ['F','A5 . G5 F5 A5 . C6 .'],['C','G5 . E5 . C5 . E5 .'],['Dm','D5 . E5 F5 A5 . F5 .'],['G','G5 . B5 . D6 . . .']]},
    {drum:'fest',koto:'x.xxx.xxx.xxx.xx',duo:1,meow:[0,0,0,6,0,6,0,0],bars:[
      ['C','C6 C6 . G5 E5 . G5 .'],['G','B5 B5 . G5 D5 . G5 .'],['Am','A5 A5 . E5 C5 . E5 .'],['Em','G5 . G5 . E5 . . .'],
      ['F','F5 . A5 . C6 . A5 .'],['C','E5 . G5 . C6 . . .'],['Dm','A5 . F5 . D5 . F5 .'],['E','E5 . G#5 . B5 . E5 .']]}]},
  pop:{name:'냥닌자 출동',info:'밝고 시원하게 달리는 애니 오프닝 느낌. 셋 중 제일 신나요',swing:.5,gate:.72,toy:1,sections:[
    {drum:'pop',koto:'x.xx.x.xx.xx.x.x',bars:[
      ['F','C5 . A5 . A5 G5 A5 .'],['G','B5 . G5 . D5 . G5 .'],['Em','G5 . E5 . B4 D5 E5 .'],['Am','C5 D5 E5 . A5 . . .'],
      ['F','C5 . A5 . A5 B5 C6 .'],['G','B5 . A5 G5 D5 . G5 .'],['C','E5 - G5 . C6 - G5 .'],['C','E5 . C5 . E5 . G5 .']]},
    {drum:'pop',koto:'x.xx.x.xx.xx.x.x',duo:1,bars:[
      ['F','C5 . A5 . A5 G5 A5 .'],['G','B5 . G5 . D5 . G5 .'],['Em','G5 . E5 . B4 D5 E5 .'],['Am','C5 D5 E5 . A5 . . .'],
      ['F','C5 . A5 . A5 B5 C6 .'],['G','B5 . A5 G5 D5 . G5 .'],['G','G5 . A5 B5 D6 . B5 .'],['C','C6 . C6 . C6 . . .']]},
    {drum:'clap',koto:'..x...x...x...x.',chop:1,meow:[0,0,0,6,0,0,0,6],bars:[
      ['Am','A4 . A4 C5 E5 . C5 .'],['Em','B4 . B4 E5 G5 . E5 .'],['F','A4 . C5 F5 A5 . F5 .'],['C','G5 . E5 . C5 . . .'],
      ['Dm','D5 . D5 F5 A5 . F5 .'],['Em','E5 . E5 G5 B5 . G5 .'],['F','F5 . A5 . C6 . A5 .'],['G','B5 . B5 . D6 . . .']]},
    {drum:'pop',koto:'xxxxxxxxxxxxxxxx',duo:1,bars:[
      ['C','E6 . D6 C6 G5 . C6 .'],['G','D6 . C6 B5 G5 . B5 .'],['Am','C6 . B5 A5 E5 . A5 .'],['Em','B5 . A5 G5 E5 . . .'],
      ['F','A5 . G5 F5 C5 . F5 .'],['C','G5 . F5 E5 C5 . E5 .'],['Dm','F5 . A5 . D6 . A5 .'],['G','B5 . G5 . B5 . D6 .']]}]},
  duel:{name:'결투 (지금 곡)',info:'진지한 단조, 큰북과 딱따기',sections:[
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
    ['F','A5 - A5 - C6 - A5 -'],['G','B5 - B5 - D6 - B5 -'],['F','C6 - B5 A5 F5 - A5 -'],['E','E5 . E5 . B4 E5 G#5 B5']]}]}};
// 곡 설정: swing 뒷박 밀기(.5 = 정박), gate 음 길이(작을수록 통통), toy 방울 소리 얹기, oom 쿵짝 베이스 / meow: 마디마다 야옹이 나올 칸
const BGM_CHORD={C:[48,'C E G'],Dm:[38,'D F A'],Am:[45,'A C E'],F:[41,'F A C'],G:[43,'G B D'],Em:[40,'E G B'],E:[40,'E G# B'],'A#':[46,'A# D F']}; // 베이스 음, 구성음

// 파형을 직접 계산해서 스테레오 버퍼를 만들어요. 끝을 넘친 소리는 처음에 이어 붙여서(고리 모양) 이음새가 없어요
async function renderBgm(song=BGM_SONGS[BGM_PICK]){
  const {swing=.5,gate=.86,toy,oom}=song,at8=x=>{const k=Math.floor(x/2),q=x-2*k;return 2*k+(q<1?q*2*swing:2*swing+(q-1)*(2-2*swing))}; // 칸 번호 → 실제 박자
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
  const bell=(m,t,v,pan=0)=>{const f=hz(m)*TAU;add(t,.32,pan,.3,(i,s)=>(Math.sin(f*s)+.35*Math.sin(f*4*s)*Math.exp(-s*30))*v*Math.min(1,s/.002)*Math.exp(-s*13)*Math.min(1,(.32-s)/.02))}; // 장난감 실로폰
  const meow=(m,t,v)=>{let p=0,y=0,z=0;const f=hz(m),d=.3;add(t,d,-.25,.2,(i,s)=>{ // 야옹: 음이 올라갔다 내려오고 입이 벌어졌다 닫혀요
    const k=s/d,q=f*2**((k<.3?-4+k/.3*7:3-(k-.3)/.7*8)/12)/RATE;p+=q;if(p>=1)p--;const x=(p<.3?1:-1)+blep(p,q)-blep((p-.3+1)%1,q)+.4,a=1-Math.exp(-TAU*(500+2600*Math.sin(Math.PI*Math.min(1,k*1.15)))/RATE);
    y+=(x-y)*a;z+=(y-z)*a;return z*v*Math.min(1,s/.02)*Math.min(1,(d-s)/.09)})};
  const thump=(f0,f1,t,d,v)=>{let p=0;add(t,d,0,0,(i,s)=>{p+=f0*(f1/f0)**Math.min(1,s/d/.6)/RATE;return Math.sin(p*TAU)*v*Math.exp(-s*6/d)*Math.min(1,(d-s)/.01)})};
  const hiss=(lo,hi,t,d,v,pan=0)=>{let a=0,b=0,o=Math.round(t*7919)%32768;const ka=1-Math.exp(-TAU*hi/RATE),kb=1-Math.exp(-TAU*lo/RATE);add(t,d,pan,0,i=>{a+=(NOISE[(i+o)%32768]-a)*ka;b+=(a-b)*kb;return(a-b)*v*Math.exp(-i/RATE*6/d)})}; // lo~hi Hz만 남긴 잡음
  const kick=t=>thump(180,52,t,.14,.42),snare=(t,v=1)=>{hiss(900,7000,t,.13,.3*v);thump(240,160,t,.07,.16*v)},hat=(t,v=1)=>hiss(7000,15000,t,.04,.16*v,.2);
  const taiko=(t,v=1)=>{thump(165,78,t,.3,.36*v);hiss(150,1500,t,.05,.3*v)};                                          // 큰북
  const clack=(t,v=1)=>{for(const m of [94,101])voice(0,m,t,0,.17*v,{pan:-.3,wet:.15,pluck:.08})};                   // 딱따기
  // 16칸 = 한 마디. k 킥, s 스네어, t 큰북, h 하이햇
  const BEAT={run:{k:'x...x...x...x...',s:'....x.......x...',t:'x..x......x.....',h:'..x...x...x...x.'},hop:{k:'x.....x...x.....',s:'....x.......x...',t:'................',h:'x.xxx.x.x.xxx.x.'},duel:{k:'x...x...x...x...',s:'....x.......x..x',t:'x..x..x...x..x..',h:'x.x.x.x.x.x.x.x.'},
    // c 손뼉, w 나무토막
    fest:{k:'x.......x.......',t:'x.....x...x.....',c:'....x.......x...',w:'x.x...x.x.x...x.',h:'..x...x...x...x.'},clap:{k:'x.......x.......',c:'....x.......x.x.',w:'..x...x...x...x.',h:'x.x.x.x.x.x.x.x.'},
    tip:{k:'x...............',w:'x...x...x...x...',h:'..x...x...x...x.'},pop:{k:'x...x...x...x...',s:'....x.......x...',c:'....x.......x...',w:'x..x..x...x.x...',h:'..x...x...x...x.'}};
  const clap=t=>{for(const q of [0,.011,.024])hiss(900,4200,t+q,q?.09:.02,.2,.15)},wood=(t,i)=>voice(0,i%8?86:91,t,0,.13,{pan:.3,pluck:.045}),POP={k:'x.......x...x...',c:'....x.......x.x.',w:'x.x.xx..x.x.xxxx',h:'..x...x.........'};
  const FILL={k:'x.......x.......',s:'........x.xxxxxx',t:'x..x..x.........',h:'................'},UP=[0,2,4,3,1,3,5,3];
  for(let bar=0;bar<BGM_BARS;bar++){
    const si=bar>>3,bi=bar%8,sec=song.sections[si],[name,line]=sec.bars[bi],t0=bar*S8*8,[root,names]=BGM_CHORD[name],tones=names.split(' '),steps=line.split(' '),last=bi===7;
    const inChord=m=>tones.includes(KEY[m%12]);
    for(let i=0;i<8;i++){
      const T=t0+at8(i)*S8;
      if(oom){if(i%4===0||i===6)voice(0,root+(i===4?-5:i===6?-1+(inChord(root+11)?0:1):0),T,S8*.75,.3)}     // 베이스: 쿵짝
      else if(!(last&&i>5))voice(0,root+(i%2?12:sec.chop&&i%4===2?7:0),T,S8*.8,.27);                         // 베이스: 옥타브로 뛰기
      if(steps[i]==='-'||steps[i]==='.')continue;let n=1;while(steps[i+n]==='-')n++;                    // 가락
      const m=midi(steps[i]),t=T,d=n>1?n*S8*.94:S8*gate;if(toy)bell(m+12,t,.1,.15);voice(toy?.5:.25,m,t,d,toy?.17:.21,{pan:.05,wet:.24,vib:n>2,bend:n>2?1:0});
      if(sec.duo){let h=m-3;while(!inChord(h))h--;voice(.5,h,t,d,.075,{pan:-.35,wet:.1})}               // 아래 화음
    }
    const pool=[];for(let m=57;pool.length<6;m++)if(inChord(m))pool.push(m);
    for(let i=0;i<16;i++){
      const t=t0+at8(i/2)*S8,b=last?toy?POP:FILL:BEAT[sec.drum];
      if(sec.koto[i]==='x'){if(sec.chop)for(const m of pool.slice(1,4))voice(.125,m,t,0,.085,{pan:.4,wet:.2,pluck:.11});else voice(.125,pool[UP[i%8]]+(si===3?0:12),t,0,.12,{pan:.4,wet:.2,pluck:.18})} // 가야금처럼 뜯는 소리
      if(b.c?.[i]==='x')clap(t);if(b.w?.[i]==='x')wood(t,i);
      if(b.k[i]==='x')kick(t);if(b.s?.[i]==='x')snare(t,last?.5+i*.03:i===15?.45:1);if(b.t?.[i]==='x')taiko(t,(i%4?.8:1)*(toy?.6:1));if(b.h?.[i]==='x')hat(t,i%4===2?1.3:.8);
    }
    if(sec.meow?.[bi])meow(inChord(76)?76:inChord(74)?74:72,t0+at8(sec.meow[bi])*S8,.3);
    if(!bi){clack(t0);hiss(4500,15000,t0,.55,.2)}                                                        // 부분이 바뀔 때 딱! 하고 심벌
    if(last&&!toy){clack(t0+S8*4,.8);clack(t0+S8*6);clack(t0+S8*7)}
    if(bar%2)await new Promise(r=>setTimeout(r));                                                        // 화면이 멈추지 않게 쉬어가기
  }
  // 메아리: 고리를 두 바퀴 돌려서 끝의 메아리가 처음에도 들리게
  const D=Math.round(S8*1.5*RATE),E=new Float32Array(N);for(let i=0;i<N*2;i++){const j=i%N,k=(j-D+N)%N;E[j]=SEND[k]+E[k]*.3}
  let peak=0;for(let i=0;i<N;i++){L[i]+=E[i]*.8;R[i]+=E[i];peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))}
  const out=new AudioBuffer({length:N,numberOfChannels:2,sampleRate:RATE}),T=.9/Math.tanh(1.6);
  [L,R].forEach((d,c)=>{for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]/peak*1.6)*T;out.copyToChannel(d,c)}); // 부드럽게 눌러서 고르게
  return out;
}
