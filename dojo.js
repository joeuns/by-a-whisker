// 도장 배경: 다다미, 붓글씨, 무기 거치대, 수련 흔적. 게임(index.html)이 buildDojo로 불러요.
// 좌표: x 좌우(0이 가운데), y 높이, z 앞뒤(뒷벽이 -7). 폰에서는 x -3.3 ~ 3.3 정도만 보여요
function buildDojo(kit,room){
  const {T3,mat,flat,mesh,box,ball,tube,tex}=kit,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);
  const speck=(q,w,h,n,a)=>{for(let i=0;i<n;i++){q.fillStyle=Math.random()<.5?`rgba(255,255,255,${a})`:`rgba(20,10,30,${a})`;q.fillRect(rnd(0,w)|0,rnd(0,h)|0,rnd(1,4)|0,1)}};
  const pick=a=>a[Math.random()*a.length|0];
  const slash=(q,w,h,n,c)=>{for(let i=0;i<n;i++){const x=rnd(0,w),y=rnd(0,h),a=rnd(-.9,.9),l=rnd(8,26);q.fillStyle=c;for(let k=0;k<l;k++)q.fillRect(x+Math.cos(a)*k|0,y+Math.sin(a)*k|0,k>l*.2&&k<l*.8?2:1,1)}};
  const stain=(q,w,h,n,a)=>{for(let i=0;i<n;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(8,34),k=q.createRadialGradient(x,y,1,x,y,r);k.addColorStop(0,`rgba(44,34,18,${a})`);k.addColorStop(1,'rgba(44,34,18,0)');q.fillStyle=k;q.fillRect(x-r,y-r,r*2,r*2)}};
  // 다다미: 표창이 잘 보이게 어둡게 바랜 색. 1칸 = 16픽셀, 한 장 = 4x2칸
  const floor=tex(512,384,(q,w,h)=>{
    for(let by=0;by<h;by+=64)for(let bx=0;bx<w;bx+=64)for(let i=0;i<2;i++){
      const across=(bx/64+by/64)%2===0,x=bx+(across?0:i*32),y=by+(across?i*32:0),mw=across?64:32,mh=across?32:64;
      q.fillStyle=pick(across?['#7f7e60','#79795b','#838063']:['#6d7056','#686c52','#727259']);q.fillRect(x,y,mw,mh);
      q.fillStyle='rgba(30,28,12,.13)';if(across)for(let k=1;k<mw;k+=2)q.fillRect(x+k,y,1,mh);else for(let k=1;k<mh;k+=2)q.fillRect(x,y+k,mw,1); // 골풀 결
      q.fillStyle='#2f3b34';if(across){q.fillRect(x,y,mw,2);q.fillRect(x,y+mh-2,mw,2)}else{q.fillRect(x,y,2,mh);q.fillRect(x+mw-2,y,2,mh)}  // 천 테두리
      q.fillStyle='#24271b';if(across)q.fillRect(x,y,1,mh);else q.fillRect(x,y,mw,1);
    }
    speck(q,w,h,700,.07);stain(q,w,h,34,.26);slash(q,w,h,26,'rgba(30,24,12,.5)')});
  const f=mesh(room,new T3.PlaneGeometry(32,24),mat('#fff',{map:floor}),0,0,5);f.rotation.x=-Math.PI/2;
  // 금 가고 얼룩진 흙벽
  const plaster=tex(512,128,(q,w,h)=>{q.fillStyle='#b9b0a0';q.fillRect(0,0,w,h);speck(q,w,h,900,.07);stain(q,w,h,26,.2);slash(q,w,h,12,'rgba(60,46,34,.55)');
    for(let i=0;i<9;i++){let x=rnd(0,w),y=rnd(0,h*.6);q.fillStyle='#7f766a';for(let k=0;k<26;k++){q.fillRect(x|0,y|0,1,1);x+=rnd(-1.4,1.4);y+=rnd(.3,1.4)}}});
  mesh(room,new T3.PlaneGeometry(32,8),mat('#fff',{map:plaster}),0,4,-7);
  box(room,'#a8452f',0,.13,-6.9,32,.26,.25);                      // 걸레받이
  box(room,'#5b3328',0,6.6,-6.8,32,.45,.5);                       // 들보
  for(const x of [-10.6,-4.6,4.6,10.6])box(room,'#5b3328',x,3.6,-6.8,.36,7.2,.36);
  // 장지문
  const shoji=(x,w)=>{
    box(room,flat('#f3e2b0'),x,2.1,-6.95,w,4,.05);
    for(let i=0;i<=4;i++)box(room,'#2f5a48',x-w/2+w*i/4,2.1,-6.85,i%2?.08:.17,4.1,.14);
    for(let i=0;i<=5;i++)box(room,'#2f5a48',x,.12+i*.8,-6.84,w+.15,i%5?.08:.2,.14);
  };
  shoji(1.9,3.3);shoji(-7.6,3.6);shoji(12.6,3);
  // 빨간 서랍장과 브라운관 TV
  const chest=x=>{box(room,'#c2493d',x,.62,-6.1,2.7,1.24,1.3);box(room,'#e06a55',x,1.27,-6.1,2.85,.12,1.42);
    for(const y of [.36,.88]){box(room,'#e8a06a',x,y,-5.44,2.4,.42,.06);box(room,'#33222c',x,y,-5.38,.3,.12,.08)}};
  chest(-2.5);
  const tv=new T3.Group();tv.position.set(-2.5,1.33,-6.05);tv.rotation.y=.28;room.add(tv);
  box(tv,'#26232e',0,.68,0,1.7,1.3,.9);box(tv,'#1b1922',0,.68,-.5,1.2,.95,.5);
  mesh(tv,new T3.PlaneGeometry(1.4,1),flat('#fff',{map:tex(56,40,(q,w,h)=>{ // 화면 속 닌자 게임
    q.fillStyle='#58b6d8';q.fillRect(0,0,w,h);q.fillStyle='#f6d65c';q.fillRect(38,5,9,9);q.fillStyle='#3f8a58';q.fillRect(0,20,w,8);
    q.fillStyle='#2a2438';q.fillRect(21,11,13,10);q.fillRect(21,8,3,3);q.fillRect(31,8,3,3);q.fillStyle='#d6322c';q.fillRect(21,12,13,2);q.fillStyle='#ffd84d';q.fillRect(24,16,2,3);q.fillRect(29,16,2,3);
    q.fillStyle='#2025b8';q.fillRect(0,28,w,12);q.fillStyle='#fff';q.fillRect(4,31,28,2);q.fillRect(4,35,18,2)})}),0,.72,.46);
  box(tv,'#e0a23c',.62,.12,.47,.1,.08,.04);
  // 족자, 선반, 액자, 항아리, 등불, 대나무
  mesh(room,new T3.PlaneGeometry(1.2,2.7),mat('#fff',{map:tex(24,54,(q,w,h)=>{q.fillStyle='#efe2c0';q.fillRect(0,0,w,h);q.fillStyle='#b23a2e';q.fillRect(0,0,w,4);q.fillRect(0,50,w,4);q.fillStyle='#2a2333';
    q.fillRect(6,16,12,9);q.fillRect(6,13,3,3);q.fillRect(15,13,3,3);q.fillRect(8,25,9,12);q.fillRect(17,30,3,2);q.fillRect(19,24,2,7);q.fillStyle='#efe2c0';q.fillRect(8,19,2,2);q.fillRect(14,19,2,2);q.fillStyle='#c93a2c';q.fillRect(16,43,4,4)})}),-.72,4.1,-6.85);
  // 박혀 있는 표창
  const stuck=(on,x,y,z,k=.2,ry=0)=>{const o=new T3.Group();o.position.set(x,y,z);o.rotation.set(rnd(-.3,.3),ry+rnd(-.3,.3),rnd(0,1.5));on.add(o);for(let i=0;i<4;i++){const c=mesh(o,new T3.ConeGeometry(.42,1.5,3),i%2?'#b9bccb':'#8b90a6',0,0,0,k,k,k*.4),a=i*TAU/4;c.position.set(Math.cos(a)*k*.75,Math.sin(a)*k*.75,0);c.rotation.z=a-TAU/4}box(o,'#3a3340',0,0,k*.12,k*.5,k*.5,k*.3)};
  // 붓글씨: 폰트를 받은 뒤 한 번 더 그려요
  const brush=(w,h,lines,px,paperC)=>{
    const t=tex(w,h,()=>{}),ink=()=>{const q=t.image.getContext('2d');q.fillStyle=paperC;q.fillRect(0,0,w,h);speck(q,w,h,w*h/60,.06);stain(q,w,h,4,.2);q.fillStyle='#1d1716';q.font=px+'px "Yuji Boku","Hiragino Mincho ProN","Yu Mincho",serif';q.textAlign='center';q.textBaseline='middle';
      q.strokeStyle='#1d1716';q.lineWidth=px*.035;lines.forEach((c,i)=>{const y=h*(i+.5)/lines.length+px*.02;q.fillText(c,w/2,y);q.strokeText(c,w/2,y)});q.fillStyle='#a8352a';q.fillRect(w-13,h-13,8,8);t.needsUpdate=true};
    ink();document.fonts?.load(px+'px "Yuji Boku"',lines.join('')).then(ink).catch(()=>{});return t};
  // 間一髪(간일발) = 털끝 하나 차이, 一閃 = 일섬
  // 정면 액자와, 플레이 중에도 보이는 낮은 현판
  box(room,'#3b241c',-3.2,3.5,-6.9,2.2,1.25,.12);mesh(room,new T3.PlaneGeometry(1.95,1),mat('#fff',{map:brush(156,80,['間一髪'],48,'#e2d5b4')}),-3.2,3.5,-6.82);
  {const o=new T3.Group();o.position.set(-.45,1.22,-6.55);o.rotation.x=-.12;room.add(o);box(o,'#4a2d20',0,0,0,1.02,2.4,.12);box(o,'#8a6239',0,0,.05,.88,2.24,.06);mesh(o,new T3.PlaneGeometry(.8,2.1),mat('#fff',{map:brush(64,168,['一','閃'],58,'#b98f58')}),0,0,.09)}
  // 무기 거치대: 창, 목검, 칼집에 든 칼, 위에는 표창 진열판
  {const o=new T3.Group();o.position.set(6.75,0,-6.3);room.add(o);
    for(const x of [-1.25,1.25]){box(o,'#5b3328',x,1.5,0,.18,3,.22);box(o,'#5b3328',x,.08,.1,.3,.16,.9);for(const y of [.8,1.5,2.2,2.85])box(o,'#3b241c',x,y-.1,.2,.14,.1,.36)}
    const rod=(y,l,w,c)=>box(o,c,0,y,.24,l,w,w);
    rod(2.85,3.5,.09,'#8a6239');mesh(o,new T3.ConeGeometry(.13,.55,4),'#b9bccb',2,2.85,.24).rotation.z=-TAU/4;box(o,'#a8352a',1.66,2.78,.24,.12,.28,.12);       // 창
    rod(2.2,2.9,.13,'#a9794a');box(o,'#7a5230',-1.1,2.2,.24,.75,.16,.16);                                                             // 목검
    rod(1.5,2.3,.14,'#8f2f28');box(o,'#d2a843',-.95,1.5,.24,.08,.3,.3);box(o,'#2b2733',-1.35,1.5,.24,.75,.15,.15);                    // 칼
    rod(.8,2.8,.13,'#94683e');
    box(o,'#4a2d20',0,4.25,-.55,2.9,1.05,.1);for(const x of [-.95,0,.95])stuck(o,x,4.25,-.42,.27)}
  // 과녁: 표창이 빗나간 자국까지
  const target=(x,y,k)=>{for(const [c,q,z] of [['#6a4630',1,0],['#c9b58c',.84,.05],['#9c3b2e',.6,.09],['#c9b58c',.36,.13],['#9c3b2e',.15,.17]]){const d=mesh(room,new T3.CylinderGeometry(k*q,k*q,.1,10),c,x,y,-6.85+z);d.rotation.x=TAU/4}stuck(room,x+k*.12,y+k*.08,-6.55,.17);stuck(room,x-k*.55,y+k*.4,-6.6,.17);stuck(room,x+k*.9,y-k*.95,-6.85,.17)};
  target(-5.35,3.75,.62);target(9.4,3.6,.95);target(-11.9,3.4,.9);
  // 짚 허수아비: 생쥐 귀를 달아 놓은 연습 상대
  const dummy=(x,z,ry)=>{const o=new T3.Group();o.position.set(x,0,z);o.rotation.set(0,ry,.05);room.add(o);const ST='#b3924f',RO='#5e4326';
    box(o,'#5b3328',0,.08,0,.95,.16,.95);box(o,'#6a4630',0,1.1,0,.17,2.1,.17);tube(o,ST,0,1.2,0,.36,.45,1.15,8);for(const y of [.85,1.5])tube(o,RO,0,y,0,.43,.45,.1,8);
    const a=tube(o,'#a08044',0,1.5,0,.13,.13,1.7,6);a.rotation.z=TAU/4;for(const q of [-1,1]){tube(o,RO,q*.62,1.5,0,.16,.16,.1,6).rotation.z=TAU/4;ball(o,'#7a5c6c',q*.32,2.48,-.02,.2,.2,.07,7,4)}
    ball(o,ST,0,2.13,0,.37,.36,.34,8,6);for(const q of [-1,1])for(const k of [-1,1])box(o,'#2a1f1a',q*.14,2.17,.34,.17,.035,.03).rotation.z=k*.8;box(o,'#2a1f1a',0,1.98,.33,.18,.035,.03);
    stuck(o,.15,1.3,.44,.18);stuck(o,-.2,1.02,.46,.16);for(const [y,k] of [[1.2,.5],[1.02,-.4]])box(o,'#5a4020',.05,y,.44,.55,.035,.03).rotation.z=k};
  dummy(2.75,-5.3,-.25);dummy(-8.3,-5.1,.4);
  // 기둥과 서랍장의 칼자국, 빗나간 표창
  for(const x of [-4.6,4.6])for(let i=0;i<6;i++){const m=box(room,'#c39a68',x+rnd(-.05,.05),rnd(.8,4.6),-6.61,.32,.045,.02);m.rotation.z=rnd(-.7,.7)}
  stuck(room,-4.6,2.5,-6.5,.18);stuck(room,4.62,1.7,-6.5,.18);stuck(room,-1.45,1,-5.36,.17);stuck(room,-1.25,3.1,-6.9,.17);
  const pot=(x,c,s)=>{tube(room,c,x,.5*s,-6,.36*s,.24*s,1*s);tube(room,'#4b2c26',x,1.02*s,-6,.24*s,.34*s,.1*s)};
  pot(-4,'#d3853d',1);pot(4,'#4f7f9c',.8);
  for(const x of [-5.5,9.4,-10.4]){box(room,'#33222c',x,.1,-5.9,.8,.2,.8);box(room,flat('#ffcf6b'),x,.75,-5.9,.62,1.1,.62);box(room,'#33222c',x,1.36,-5.9,.8,.14,.8);
    for(const i of [-.33,.33])for(const j of [-.33,.33])box(room,'#33222c',x+i,.75,-5.9+j,.08,1.2,.08)}
}
