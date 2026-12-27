// 배경음악: 음원 파일 없이 코드로 연주하는 8비트 + 일본 악기 곡. 40마디(약 50초)이고 처음과 끝이 이어져요.
// bgm.html에서 들어볼 수 있어요.
// 악보 읽는 법: ['화음','가락'] 한 묶음이 한 마디, 한 칸이 8분음표. '-' 앞 음 늘이기, '.' 쉼표
// 곡 설정: bpm 빠르기, swing 뒷박 밀기(.5 = 정박), gate 음 길이(작을수록 통통), scale 고토가 훑고 올라가는 음계
// 부분 설정: drum 장단, lead 가락 악기(sham 샤미센, flute 피리, meow 야옹), pad 현악 화음 크기, brass 금관, duo 아래 화음, up 피리로 한 옥타브 위 겹치기, oom 쿵짝 베이스, gallop 말발굽 베이스, trem 샤미센 연타, key 조 올리기(반음 수, 마지막 마디는 원래 조로), build 뒤 네 마디에서 북이 점점 몰아치기, meow 마디마다 야옹이 나올 칸, choir 야옹이 가락 따라 부르기
// fx: 한 글자가 8분음표. M 야옹, p 높은 퐁, P 낮은 퐁 (쓰면 자동으로 들어가는 퐁은 빠져요)
const BGM_BARS=40,bgmLen=song=>BGM_BARS*240/song.bpm; // 한 바퀴 길이(초)
const BGM_SONGS={
  sneak:{name:'살금살금 냥',info:'첫 화면 곡. 까치발로 살금살금 걷다가, 큰북이 울리면 떼로 뛰어나가요',bpm:170,swing:.56,gate:.55,scale:'E F A B C',sections:[
    {drum:'tip',lead:'sham',oom:1,koto:'..x...x...x...x.',meow:[0,6,0,6,0,0,0,6],bars:[
      ['Am','A4 . B4 C5 E5 . C5 .'],['Am','F5 E5 . . A4 . . .'],['Dm','D5 . F5 . A5 . F5 .'],['E','F5 E5 . . B4 . . .'],
      ['Am','A4 . B4 C5 E5 . A5 .'],['F','C6 B5 . A5 F5 . C5 .'],['Dm','D5 . F5 E5 D5 . A4 .'],['E','E5 . F5 . E5 . . .']]},
    {drum:'march',lead:'sham',oom:1,duo:1,pad:.6,koto:'..x...x...x...x.',meow:[0,6,0,6,0,0,0,0],bars:[
      ['Am','A4 . B4 C5 E5 . C5 .'],['Am','F5 E5 . . A4 . . .'],['Dm','D5 . F5 . A5 . F5 .'],['E','F5 E5 . . B4 . . .'],
      ['Am','A4 . B4 C5 E5 . A5 .'],['F','C6 B5 . A5 F5 . C5 .'],['E','B4 . D5 C5 B4 . G#4 .'],['Am','A4 . A5 . A4 . . .']]},
    {drum:'fest',lead:'sham',oom:1,duo:1,pad:.7,koto:'x.x.x.x.x.x.x.x.',meow:[0,0,0,6,0,0,0,6],bars:[
      ['C','E5 . G5 . C6 . G5 .'],['G','D5 . G5 . A5 G5 . .'],['Am','C5 . E5 . A5 . E5 .'],['Em','G5 . E5 . B4 . . .'],
      ['F','A5 . G5 A5 C6 . A5 .'],['C','G5 . E5 D5 C5 . E5 .'],['Dm','D5 . F5 . A5 . D6 .'],['E','B5 . G#5 . E5 . . .']]},
    {drum:'grand',lead:'flute',pad:1.25,koto:'x...x...x...x...',meow:[0,0,0,0,0,0,0,6],bars:[
      ['Am','A5 - - - - - E5 -'],['F','F5 - E5 - C5 - - -'],['Dm','D5 - - - F5 - A5 -'],['E','B5 - - C6 B5 - - -'],
      ['Am','C6 - - - - - B5 A5'],['F','A5 - F5 - E5 - C5 -'],['A#','A#4 - D5 - F5 - A#5 -'],['E','B5 - - - G#5 - . .']]},
    {drum:'duel',lead:'sham',duo:1,up:1,pad:1,brass:1,koto:'x.xxx.xxx.xxx.xx',bars:[
      ['Am','A5 . A5 B5 C6 . A5 .'],['G','B5 . G5 . D5 . G5 .'],['F','A5 . F5 E5 C5 . F5 .'],['E','E5 . F5 . G#5 . B5 .'],
      ['Am','C6 . C6 B5 A5 . E5 .'],['F','F5 . A5 . C6 . A5 .'],['Dm','D6 . C6 A5 F5 . A5 .'],['E','B5 . G#5 . E5 . B4 .']]}]},
  pop:{name:'냥닌자 출동',info:'플레이 곡 1. 큰북과 샤미센으로 달리다가, 숨을 고르고, 조를 올려서 터뜨려요',bpm:186,swing:.5,gate:.7,scale:'C D E G A',sections:[
    {drum:'run',lead:'sham',gallop:1,pad:.6,koto:'x.xx.x.xx.xx.x.x',bars:[
      ['F','C5 . A5 . A5 G5 A5 .'],['G','G5 . D5 . D5 E5 G5 .'],['Em','G5 . E5 . B4 D5 E5 .'],['Am','C5 D5 E5 . A5 . . .'],
      ['F','C5 . A5 . A5 G5 C6 .'],['G','D6 . C6 A5 G5 . D5 .'],['C','E5 - G5 . C6 - G5 .'],['C','E5 . D5 . C5 . . .']]},
    {drum:'dash',lead:'sham',gallop:1,trem:1,duo:1,pad:.8,brass:1,koto:'x.xx.x.xx.xx.x.x',bars:[
      ['F','C5 . A5 . A5 G5 A5 .'],['G','G5 . D5 . D5 E5 G5 .'],['Em','G5 . E5 . B4 D5 E5 .'],['Am','C5 D5 E5 . A5 . . .'],
      ['F','C5 . A5 . A5 G5 C6 .'],['G','D6 . C6 A5 G5 . D5 .'],['G','G5 . A5 G5 D6 . B5 .'],['C','C6 . C6 . C6 . . .']]},
    {drum:'fest',lead:'sham',oom:1,trem:1,pad:.5,koto:'..x...x...x...x.',meow:[0,0,0,6,0,0,0,6],bars:[
      ['Am','A4 . A4 C5 E5 . C5 .'],['Em','B4 . B4 D5 E5 . G5 .'],['F','A4 . C5 D5 A5 . C5 .'],['C','G5 . E5 D5 C5 . . .'],
      ['Dm','D5 . D5 E5 A5 . D5 .'],['Em','E5 . E5 G5 B5 . G5 .'],['F','A5 . G5 A5 C6 . A5 .'],['G','D6 . B5 . G5 . . .']]},
    {drum:'grand',lead:'flute',build:1,pad:1.25,koto:'x...x...x...x...',meow:[0,0,0,0,0,0,0,6],bars:[
      ['F','A5 - - - C6 - A5 -'],['G','G5 - - - D5 - G5 -'],['Em','E5 - - - G5 - B5 -'],['Am','A5 - - - - - E5 -'],
      ['F','C6 - - - A5 - C6 -'],['G','D6 - - - B5 - G5 -'],['A#','D6 - - - A#5 - D6 -'],['A','C#6 - - - E6 - . .']]},
    {drum:'duel',lead:'sham',gallop:1,trem:1,key:2,duo:1,up:1,pad:1,brass:1,koto:'xxxxxxxxxxxxxxxx',meow:[0,6,0,6,0,6,0,0],bars:[
      ['C','E6 . D6 C6 G5 . C6 .'],['G','D6 . C6 A5 G5 . D5 .'],['Am','C6 . A5 G5 E5 . A5 .'],['Em','G5 . E5 D5 B4 . E5 .'],
      ['F','A5 . G5 A5 C6 . F5 .'],['C','G5 . E5 D5 C5 . G5 .'],['Dm','A5 . D6 C6 A5 . F5 .'],['G','G5 . B5 . D6 . B5 .']]}]},
  meow:{name:'야옹 퐁퐁',info:'플레이 곡 2. 냥닌자 출동과 번갈아 나와요. 야옹과 퐁퐁이 주고받다가 고양이들이 직접 노래해요',bpm:180,swing:.54,gate:.6,scale:'C D E G A',sections:[
    {drum:'fest',lead:'sham',oom:1,trem:1,pad:.4,koto:'..x...x...x...x.',
      fx:['.......p','.......p','.......p','.....M.p','.......p','.......p','.......p','.....p.P'],bars:[
      ['Am','A4 . A4 C5 E5 . C5 .'],['Em','B4 . B4 D5 E5 . G5 .'],['F','A4 . C5 D5 A5 . C5 .'],['C','G5 . E5 D5 C5 . . .'],
      ['Dm','D5 . D5 E5 A5 . D5 .'],['Em','E5 . E5 G5 B5 . G5 .'],['F','A5 . G5 A5 C6 . A5 .'],['G','D6 . B5 . G5 . . .']]},
    {drum:'march',lead:'sham',oom:1,duo:1,pad:.6,koto:'..x...x...x...x.',
      fx:['.....M..','.....p.P','.....M..','.....p.P','.....M..','.....p.P','.p.p.p.p','.....M.P'],bars:[
      ['Am','A4 . C5 D5 E5 . . .'],['Em','B4 . D5 E5 G5 . . .'],['F','A4 . C5 D5 A5 . . .'],['C','G5 . E5 . C5 . . .'],
      ['Dm','D5 . E5 . A5 . . .'],['Em','E5 . G5 . B5 . . .'],['F','C6 . A5 . C6 . A5 .'],['G','G5 . G5 . G5 . . .']]},
    {drum:'tip',lead:'meow',build:1,oom:1,pad:.9,koto:'x.x.x.x.x.x.x.x.',
      fx:['..p...P.','..p...P.','..p..pP.','..p..pP.','..p...P.','..p...P.','..p..pP.','.p.p.p.P'],bars:[
      ['Am','A4 - C5 - E5 - C5 -'],['Em','B4 - D5 - E5 - G5 -'],['F','A5 - - - C5 - - -'],['C','G5 - E5 - C5 - - -'],
      ['Dm','D5 - F5 - A5 - D5 -'],['Em','E5 - G5 - B5 - G5 -'],['F','A5 - C6 - A5 - - -'],['G','B5 - D6 - G5 - - -']]},
    {drum:'dash',lead:'sham',gallop:1,trem:1,duo:1,pad:.8,brass:1,koto:'x.xx.x.xx.xx.x.x',
      fx:['.......p','.......P','.......p','.....M.P','.......p','.......P','.......p','.....p.P'],bars:[
      ['Am','A4 . A4 C5 E5 . C5 .'],['Em','B4 . B4 D5 E5 . G5 .'],['F','A4 . C5 D5 A5 . C5 .'],['C','G5 . E5 D5 C5 . . .'],
      ['Dm','D5 . D5 E5 A5 . D5 .'],['Em','E5 . E5 G5 B5 . G5 .'],['F','A5 . G5 A5 C6 . A5 .'],['G','D6 . B5 . G5 . . .']]},
    {drum:'duel',lead:'sham',gallop:1,trem:1,key:2,duo:1,up:1,choir:1,pad:1,brass:1,koto:'xxxxxxxxxxxxxxxx',
      fx:['.p.....p','.p.....P','.p.....p','.....M.P','.p.....p','.p.....P','.p.....p','.....M.P'],bars:[
      ['Am','A4 . A4 C5 E5 . C5 .'],['Em','B4 . B4 D5 E5 . G5 .'],['F','A4 . C5 D5 A5 . C5 .'],['C','G5 . E5 D5 C5 . . .'],
      ['Dm','D5 . D5 E5 A5 . D5 .'],['Em','E5 . E5 G5 B5 . G5 .'],['F','A5 . G5 A5 C6 . A5 .'],['G','D6 . B5 . G5 . . .']]}]}};
const BGM_CHORD={C:[48,'C E G'],Dm:[38,'D F A'],Em:[40,'E G B'],E:[40,'E G# B'],F:[41,'F A C'],G:[43,'G B D'],A:[45,'A C# E'],Am:[45,'A C E'],'A#':[46,'A# D F']}; // 베이스 음, 구성음
// 장단: 16칸 = 한 마디. o 아주 큰북, t 큰북, m 작은북, k 킥, s 스네어, c 손뼉, w 나무토막, b 꽹과리, h 하이햇
const BGM_BEAT={
  tip:{k:'x...............',w:'x...x...x...x...',h:'..x...x...x...x.'},
  march:{o:'x...............',t:'x.....x.x.......',k:'x.......x.......',m:'....x.......x.xx',c:'....x.......x...',b:'x..x..x.x..x..x.'},
  fest:{o:'x...............',t:'x.....x...x.....',k:'x.......x.......',c:'....x.......x.x.',w:'..x...x...x...x.',b:'x.xxx.xxx.xxx.xx'},
  run:{o:'x...............',t:'x..x......x..x..',k:'x...x...x...x...',s:'....x.......x...',m:'..x..xx...x..xx.',b:'x...x...x...x.x.',h:'..x...x...x...x.'},
  dash:{o:'x.......x.......',t:'x..x..x...x..x..',k:'x...x...x...x...',s:'....x..x.x..x...',m:'x.xxx.xxx.xxx.xx',c:'....x.......x...',b:'x.x.x.x.x.x.x.xx',h:'..x...x...x...x.'},
  build:{o:'x.......x.......',t:'x...x...x...x...',m:'x.x.x.x.x.x.x.x.',s:'x...x...x.x.x.x.',c:'....x.......x...'},
  grand:{o:'x.......x..x....',t:'......xx......xx',m:'....x.......x...',b:'x...............'},
  duel:{o:'x.......x.......',t:'x..x..x...x..x..',k:'x...x...x...x...',s:'....x.......x..x',m:'x.xxx.xxx.xxx.xx',c:'....x.......x...',b:'x.x.x.xxx.x.x.xx',h:'x.x.x.x.x.x.x.x.'},
  fill:{o:'x.......x.......',t:'x..x..x.xxxxxxxx',m:'........xxxxxxxx',k:'x.......x...x...',c:'....x...........'}};

// 파형을 직접 계산해서 스테레오 버퍼를 만들어요. 끝을 넘친 소리는 처음에 이어 붙여서(고리 모양) 이음새가 없어요
async function renderBgm(song){
  const RATE=32000,BGM_LEN=bgmLen(song),N=Math.round(BGM_LEN*RATE),L=new Float32Array(N),R=new Float32Array(N),SEND=new Float32Array(N),TAU=Math.PI*2,{swing,gate}=song;
  const KEY=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],midi=n=>KEY.indexOf(n.slice(0,-1))+12*(+n.slice(-1)+1),hz=m=>440*2**((m-69)/12);
  const S8=30/song.bpm,at8=x=>{const k=Math.floor(x/2),q=x-2*k;return 2*k+(q<1?q*2*swing:2*swing+(q-1)*(2-2*swing))}; // 칸 번호 → 실제 박자
  const rest=()=>new Promise(r=>setTimeout(r)); // 화면이 멈추지 않게 쉬어가기
  const NOISE=new Float32Array(32768);{let r=1;for(let i=0;i<NOISE.length;i++){for(let k=0;k<5;k++)r=r>>1^(r&1?0xb400:0);NOISE[i]=(r&1)*2-1}} // 옛날 게임기식 잡음
  // f(i, 초)가 돌려준 값을 t초부터 더해요. pan: -1 왼쪽 ~ 1 오른쪽, wet: 울림으로 보내는 양
  const add=(t,d,pan,wet,f)=>{const a=Math.round((t+BGM_LEN)*RATE),n=Math.floor(d*RATE),l=Math.min(1,1-pan),r=Math.min(1,1+pan);for(let i=0,j=a%N;i<n;i++){const x=f(i,i/RATE);L[j]+=x*l;R[j]+=x*r;if(wet)SEND[j]+=x*wet;if(++j===N)j=0}};
  const blep=(p,q)=>p<q?(p/=q,p+p-p*p-1):p>1-q?(p=(p-1)/q,p*p+p+p+1):0; // 파형의 거친 모서리만 다듬기
  // ---- 가락 악기 ----
  function voice(w,m,t,d,v,{pan=0,wet=0,pluck}={}){ // 8비트 소리. w = 사각파 폭(0이면 삼각파)
    const q=hz(m)/RATE,len=pluck||d;let p=0;
    add(t,len,pan,wet,(i,s)=>{p+=q;if(p>=1)p--;const x=w?(p<w?1:-1)+blep(p,q)-blep((p-w+1)%1,q)-(2*w-1):4*Math.abs(p-.5)-1;
      return x*v*Math.min(1,s/.004)*(pluck?Math.exp(-s*5/pluck)*Math.min(1,(len-s)/.01):(s<.09?1-.32*s/.09:.68)*Math.min(1,(len-s)/.025))});
  }
  function string(m,t,d,v,{pan=0,wet=.2,hold=.995,soft=.5,bachi=0}={}){ // 튕긴 줄: 짧은 잡음이 줄 길이만큼 맴돌며 음이 돼요
    const P=RATE/hz(m)-.5,n=Math.floor(P),fr=P-n,z=n+2,b=new Float32Array(z),o=Math.round(t*7919)%32768;let y=0,k=0;
    for(let i=0;i<z;i++){y+=(NOISE[(i*3+o)%32768]-y)*soft;b[i]=y/soft**.5}
    let last=0;add(t,d,pan,wet,(i,s)=>{const x0=b[(k-n+z)%z],x1=b[(k-n-1+z)%z],x=x0+(x1-x0)*fr,out=hold*(x+last)*.5;last=x;b[k]=out;if(++k===z)k=0;
      return(out+(bachi&&s<.012?NOISE[(i+o)%32768]*bachi*(1-s/.012):0))*v*Math.min(1,(d-s)/.03)});
  }
  const sham=(m,t,d,v)=>{string(m,t,Math.max(d,.16)+.06,v*1.5,{pan:.08,wet:.22,hold:.985,soft:.8,bachi:.35});string(m-12,t,.14,v*.45,{hold:.96,soft:.6})};   // 샤미센
  function flute(m,t,d,v,pan=0){ // 대나무 피리: 위에서 살짝 꺾여 들어오고, 길어지면 떨려요
    const f=hz(m);let p=0,a=0,b=0;const o=Math.round(t*4243)%32768;
    add(t,d,pan,.55,(i,s)=>{const g=f*(s<.05?2**(2/12*(1-s/.05)):1)*(1+(s>.18?.009*Math.min(1,(s-.18)*5)*Math.sin(s*TAU*5.6):0));p+=g/RATE;const e=Math.min(1,s/.035)*Math.min(1,(d-s)/.05);
      a+=(NOISE[(i+o)%32768]-a)*.5;b+=(a-b)*.25;return(Math.sin(p*TAU)+.28*Math.sin(p*2*TAU)+.1*Math.sin(p*3*TAU)+(a-b)*(.1+.5*Math.exp(-s*30)))*v*e});
  }
  const bell=(m,t,v,pan=0)=>{const f=hz(m)*TAU;add(t,.32,pan,.3,(i,s)=>(Math.sin(f*s)+.35*Math.sin(f*4*s)*Math.exp(-s*30))*v*Math.min(1,s/.002)*Math.exp(-s*13)*Math.min(1,(.32-s)/.02))}; // 장난감 실로폰
  const meow=(m,t,v)=>{let p=0,y=0,z=0;const f=hz(m),d=.3;add(t,d,-.25,.25,(i,s)=>{ // 야옹: 음이 올라갔다 내려오고 입이 벌어졌다 닫혀요
    const k=s/d,q=f*2**((k<.3?-4+k/.3*7:3-(k-.3)/.7*8)/12)/RATE;p+=q;if(p>=1)p--;const x=(p<.3?1:-1)+blep(p,q)-blep((p-.3+1)%1,q)+.4,a=1-Math.exp(-TAU*(500+2600*Math.sin(Math.PI*Math.min(1,k*1.15)))/RATE);
    y+=(x-y)*a;z+=(y-z)*a;return z*v*Math.min(1,s/.02)*Math.min(1,(d-s)/.09)})};
  const sing=(m,t,d,v,pan=0)=>{let p=0,y=0,z=0;const f=hz(m);d=Math.max(d,.15);add(t,d,pan,.35,(i,s)=>{ // 노래하는 야옹: 음을 끌어올려 붙잡고 끝에서 살짝 떨어뜨려요
    const k=s/d,q=f*2**((s<.06?-3*(1-s/.06):k>.75?-(k-.75)*8:.12*Math.sin(s*TAU*6))/12)/RATE;p+=q;if(p>=1)p--;const x=(p<.3?1:-1)+blep(p,q)-blep((p-.3+1)%1,q)+.4,a=1-Math.exp(-TAU*(700+2700*Math.sin(Math.PI*Math.min(1,k*1.1+.08)))/RATE);
    y+=(x-y)*a;z+=(y-z)*a;return z*v*Math.min(1,s/.018)*Math.min(1,(d-s)/.05)})};
  // ---- 화음 악기 ----
  function saws(m,t,d,v,{pan=0,wet=.4,cut=1300,rise=.07,open=0}={}){ // 톱니파 두 줄을 살짝 어긋나게 겹친 현악, 금관
    const q1=hz(m)*1.004/RATE,q2=hz(m)*.996/RATE;let p1=.3,p2=.7,a=0,b=0;
    add(t,d,pan,wet,(i,s)=>{p1+=q1;if(p1>=1)p1--;p2+=q2;if(p2>=1)p2--;const x=2*p1-1-blep(p1,q1)+2*p2-1-blep(p2,q2),k=1-Math.exp(-TAU*(cut+open*Math.exp(-s*9))/RATE);a+=(x-a)*k;b+=(a-b)*k;return b*v*Math.min(1,s/rise)*Math.min(1,(d-s)/.06)});
  }
  // ---- 북과 쇠 ----
  const thump=(f0,f1,t,d,v,pan=0,wet=0)=>{let p=0;add(t,d,pan,wet,(i,s)=>{p+=f0*(f1/f0)**Math.min(1,s/d/.6)/RATE;return Math.sin(p*TAU)*v*Math.min(1,s/.0015)*Math.exp(-s*6/d)*Math.min(1,(d-s)/.01)})};
  const hiss=(lo,hi,t,d,v,pan=0,wet=0)=>{let a=0,b=0;const o=Math.round(t*7919)%32768,ka=1-Math.exp(-TAU*hi/RATE),kb=1-Math.exp(-TAU*lo/RATE);add(t,d,pan,wet,i=>{a+=(NOISE[(i+o)%32768]-a)*ka;b+=(a-b)*kb;return(a-b)*v*Math.exp(-i/RATE*6/d)})}; // lo~hi Hz만 남긴 잡음
  const HIT={
    o:t=>{thump(120,56,t,.7,.42,0,.5);thump(240,110,t,.12,.2,0,.4);hiss(100,900,t,.07,.4,0,.5)},
    t:(t,v,i)=>{thump(210,98,t,.3,.3*v,i%2?.3:-.3,.35);hiss(200,1800,t,.04,.26*v,i%2?.3:-.3,.3)},
    m:(t,v,i)=>{thump(430,330,t,.07,.12*v,.2,.12);hiss(1200,6000,t,.035,.13*v,.2,.1)},
    k:t=>thump(180,56,t,.13,.28),s:(t,v)=>{hiss(900,7000,t,.13,.24*v,0,.12);thump(240,160,t,.07,.13*v)},
    c:t=>{for(const q of [0,.011,.024])hiss(900,4200,t+q,q?.09:.02,.17,.15,.2)},w:(t,v,i)=>voice(0,i%8?86:91,t,0,.13,{pan:.3,pluck:.045}),
    b:(t,v,i)=>{const d=i%4?.05:.16;add(t,d,-.4,.2,(j,s)=>(Math.sin(s*TAU*2150)+.7*Math.sin(s*TAU*3270)+.5*Math.sin(s*TAU*4810))*.042*v*Math.exp(-s*5/d))}, // 꽹과리: 챙, 치키
    h:(t,v,i)=>hiss(7000,15000,t,.04,.12*(i%4===2?1.3:.8),.2)};
  const pon=(t,k=1)=>{let p=0;add(t,.3,.25,.5,(i,s)=>{p+=(230+190*Math.min(1,s/.09))*k/RATE;return Math.sin(p*TAU)*.42*Math.min(1,s/.002)*Math.exp(-s*14)})}; // 소고: 퐁!
  const crash=t=>hiss(3500,15000,t,1.1,.2,-.15,.3);
  // ---- 연주 ----
  for(let bar=0;bar<BGM_BARS;bar++){
    const si=bar>>3,bi=bar%8,sec=song.sections[si],[name,line]=sec.bars[bi],key=bi<7?sec.key||0:0,t0=bar*S8*8,at=x=>t0+at8(x)*S8,root=BGM_CHORD[name][0]+key,tones=BGM_CHORD[name][1].split(' ').map(n=>KEY[(KEY.indexOf(n)+key)%12]),steps=line.split(' '),last=bi===7,big=sec.drum==='grand';
    const inChord=m=>tones.includes(KEY[m%12]),chordFrom=(m,n)=>{const o=[];for(;o.length<n;m++)if(inChord(m))o.push(m);return o};
    for(let i=0;i<8;i++){
      const T=at(i);
      if(big){if(!i)voice(0,root,T,S8*7.6,.22)}                                                             // 베이스: 길게 / 쿵짝 / 옥타브로 뛰기
      else if(sec.oom){if(i%4===0||i===6)voice(0,root-(i===4?5:0),T,S8*.75,.24)}
      else if(sec.gallop){if(!(last&&i>5)){voice(0,root+(i%4===3?12:0),T,S8*.45,.23);if(i%2)voice(0,root+(i%4===3?7:12),T+S8/2,S8*.42,.2)}}
      else if(!(last&&i>5))voice(0,root+(i%2?12:0),T,S8*.8,.21);
      if(steps[i]==='-'||steps[i]==='.')continue;let n=1;while(steps[i+n]==='-')n++;                       // 가락
      const m=midi(steps[i])+key,d=n>1?n*S8*.94:S8*gate;
      if(sec.lead==='flute'){flute(m,T,n*S8*.97,.15);voice(.25,m-12,T,d,.05,{wet:.3})}
      else if(sec.lead==='meow'){sing(m,T,n*S8*.95,.24);bell(m+12,T,.08,.2)}
      else{sham(m,T,d,.4);voice(.5,m,T,d,.17,{pan:.05,wet:.2});if(sec.trem&&(n>1||steps[i+1]==='.'))for(const q of i%4?[1.5]:[1,1.5])sham(m,T+q*S8,S8*.4,.2);bell(m+12,T,.07,.2)}
      if(sec.up)flute(m+12>88?m:m+12,T,Math.max(d,.12),.075,-.3);
      if(sec.choir&&i%2===0)sing(m,T,Math.max(d,S8*1.3),.12,-.3);
      if(sec.duo){let h=m-3;while(!inChord(h))h--;voice(.5,h,T,d,.07,{pan:-.35,wet:.15})}
    }
    const pool=chordFrom(57,6),UP=[0,2,4,3,1,3,5,3];
    for(let i=0;i<16;i++){
      const t=at(i/2),beat=last?BGM_BEAT.fill:BGM_BEAT[sec.build&&bi>3?'build':sec.drum],soft=sec.build&&bi>3&&!last?.35+(bi-4+i/16)*.2:1;
      if(sec.koto[i]==='x'){if(sec.oom)for(const m of pool.slice(1,4))string(m,t,.16,.16,{pan:.4,hold:.97,soft:.5});else string(pool[UP[(big?i/4+bi*4:i)%8]]+(sec.up?0:12),t,big?.7:.24,.24,{pan:.42,wet:.3,hold:big?.996:.988,soft:.45})} // 고토
      for(const k in beat)if(beat[k][i]==='x')HIT[k](t,beat===BGM_BEAT.fill&&i>7?.45+i*.035:(i%4?.75:1)*soft,i);
    }
    if(sec.pad)chordFrom(52,4).forEach((m,i)=>saws(m,t0,S8*8+.05,.036*sec.pad,{pan:[-.5,.5,-.25,.25][i],cut:big?1700:1200,rise:big?.16:.06}));    // 현악
    if(sec.brass)for(const [x,d] of bi%2?[[0,1.4],[3,.8]]:[[0,1.4],[3,.8],[6,1.4]])for(const m of [root+12,root+19,root+24])saws(m,at(x),S8*d,.05,{pan:m%2?.2:-.2,cut:900,rise:.012,open:2600,wet:.3}); // 금관
    if(sec.meow?.[bi])meow(inChord(76)?76:inChord(74)?74:chordFrom(72,1)[0],at(sec.meow[bi]),.3);
    if(!bi&&si)crash(t0);if(big&&bi===4)crash(t0);
    if(last){const g=[];for(let m=57;g.length<14;m++)if(song.scale.split(' ').includes(KEY[m%12]))g.push(m);const n=si===3?14:8;g.slice(14-n).forEach((m,i)=>string(m,t0+S8*(8-(n-i)*.25),.4,.17,{pan:-.4+i/n*.8,wet:.4,hold:.993,soft:.5}))} // 고토로 훑어 올라가기
    if(sec.fx)[...sec.fx[bi]].forEach((c,i)=>{if(c==='M')meow(chordFrom(72,1)[0],at(i),.36);else if(c!=='.')pon(at(i),c==='p'?1.5:1.12)}); // 야옹과 퐁
    else if(big&&last)pon(at(4)),pon(at(5));else if(!big&&bi===3&&!sec.meow)pon(at(6));
    if(bar%2)await rest();
  }
  // 울림: 고리를 두 바퀴 돌려서 끝의 울림이 처음에도 들리게
  const W=[new Float32Array(N),new Float32Array(N)];
  for(const c of [0,1])for(const d of c?[1237,1493,1709,1931]:[1187,1451,1663,1997]){
    const b=new Float32Array(d);let lp=0,k=0;for(let i=0,j=0;i<N*2;i++){const x=b[k];lp+=(x-lp)*.45;b[k]=SEND[j]*.25+lp*.8;if(++k===d)k=0;if(i>=N)W[c][j]+=x;if(++j===N)j=0}
    await rest();
  }
  const D=Math.round(S8*1.5*RATE);let peak=0;
  for(let i=0;i<N;i++){const e=SEND[(i-D+N)%N]*.16;L[i]+=W[0][i]*.75+e;R[i]+=W[1][i]*.75+e;peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))}
  const out=new AudioBuffer({length:N,numberOfChannels:2,sampleRate:RATE}),T=.9/Math.tanh(2);
  [L,R].forEach((d,c)=>{for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]/peak*2)*T;out.copyToChannel(d,c)}); // 부드럽게 눌러서 고르게
  return out;
}
