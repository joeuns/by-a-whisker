// 고양이 모델: 게임(index.html)과 모델 편집기(model.html)가 함께 써요.
// 생김새를 바꾸려면 아래 CAT_SHAPE 숫자만 고치면 돼요. 편집기에서 복사한 값도 여기에 넣어요.
const CAT_SHAPE1={ // 옛 얼굴 (편집기에서 비교용)
  headW:1.08,headH:.86,headD:.86,headY:.12,                                    // 머리 너비, 높이, 앞뒤, 목 높이
  earX:.68,earY:1.62,earW:.42,earH:.85,earTilt:.3,                              // 귀 간격, 높이, 너비, 길이, 벌어짐
  eyeX:.475,eyeY:.68,eyeW:.31,eyeH:.33,pupil:1,pupilIn:.03,pupilY:-.07,         // 눈 간격, 높이, 크기 / 눈동자 크기, 모임, 높이
  lid:.5,lidTilt:0,                                                            // 눈꺼풀 감김(0~1), 기울기(+ 처진 눈, - 화난 눈)
  mouthY:.47,mouthW:.115,mouthH:1,mouthT:.03,                                   // ω 입 높이, 너비, 깊이, 굵기
  blushX:.7,blushY:.4,blushS:1,whiskerY:.5,whiskerL:.5,whiskerGap:.15,          // 볼터치, 수염
  bodyTop:.36,bodyBottom:.52,bodyH:.95,                                        // 몸통 어깨 폭, 밑단 폭, 길이
  armX:.42,armL:.5,armW:.14,paw:1,legX:.24,legL:.4,legW:.17,foot:1,              // 팔, 앞발, 다리, 뒷발
  tailL:.42,tailW:.13                                                          // 꼬리 마디 길이, 굵기
};
// 지금 게임에 쓰는 얼굴 (납작한 얼굴, 큰 귀, 단색 눈)
// 여기서 귀 값은 머리 크기에 대한 비율이에요: earX/earH 귀 끝 위치, earY 바깥쪽 뿌리 높이, earW 안쪽 뿌리 폭
const CAT_SHAPE={...CAT_SHAPE1,face:2,headW:1.28,headH:.86,headD:.92,
  earX:.83,earH:1.62,earY:.2,earW:.66,
  eyeX:.76,eyeY:.52,eyeW:.205,eyeH:.205,lid:.25,lidTilt:.13,                     // lid: 0이면 동그란 눈, 클수록 위가 많이 잘려요
  mouthY:.36,mouthW:.099,mouthH:1,mouthT:.03,whiskerY:.55,whiskerL:.52,whiskerGap:.2};
// 꾸미기 선택지와 기본 차림. 색은 흰색, 회색, 검정 다음에 무지개 순서로, '없음'은 맨 뒤에 둬요
const CAT_LOOKS={
  fur:['털 색',['#ffffff','#8d8a9c','#3d3a3e','#8a5a3c','#e79a45','#8fc4e8','#f0a3bd']],
  eye:['눈 색',['#f4f0fa','#17131f','#6e0c04','#ffcf1f','#3fd07a','#359dff','#8f68ff']],
  suit:['옷 색',['#e6e0ee','#2b2733','#e8794a','#efc04a','#3f8a5a','#39428f','#7a4fc0']],
  band:['띠 색',['#f4f0fa','#2b2733','#dc3a30','#f2c230','#2fa565','#2f6fe0','#f26fa6']],
  head:['머리',{band:'머리띠',hat:'삿갓',crown:'왕관',bow:'리본',fish:'생선',onigiri:'주먹밥',sakura:'벚꽃',chick:'병아리',mikan:'귤',bread:'식빵',frog:'개구리',teacup:'찻잔',rock:'반려돌',rabbit:'달토끼',none:'없음'}],
  face:['얼굴',{shades:'선글라스',round:'동글 안경',patch:'안대',mask:'복면',fox:'여우 가면',bandage:'반창고',leaf:'풀잎',snot:'콧물 방울',blush:'볼터치',oni:'도깨비 가면',none:'없음'}],
  neck:['목',{scarf:'목도리',bell:'방울',cape:'망토',beads:'염주',bundle:'보따리',bowtie:'나비넥타이',phones:'헤드폰',baby:'아기 고양이'}],
  weapon:['무기',{sword:'칼',leek:'대파',spatula:'뒤집개',rod:'낚싯대',brush:'붓',umbrella:'우산',broom:'빗자루',taiyaki:'붕어빵',paw:'냥냥펀치',bolt:'번개 칼'}]}; // 도발장 링크에 순서대로 들어가니 새 자리는 맨 뒤에만 추가해요
// 두루마리 뽑기(gacha.js)로만 얻는 아이템: 종류 이름 → [자리, 등급]. 등급은 0 흔함, 1 희귀, 2 전설. 여기 없는 아이템은 처음부터 열려 있어요
const CAT_DRAW={mikan:['head',0],bread:['head',0],snot:['face',0],blush:['face',0],bowtie:['neck',0],umbrella:['weapon',0],broom:['weapon',0],
  frog:['head',1],teacup:['head',1],rock:['head',1],oni:['face',1],phones:['neck',1],taiyaki:['weapon',1],paw:['weapon',1],rabbit:['head',2],baby:['neck',2],bolt:['weapon',2]};
const CAT_LOOK={fur:'#ffffff',eye:'#6e0c04',suit:'#39428f',band:'#2b2733',head:'band',face:'leaf',neck:'scarf',weapon:'sword'};
// 저장된 차림 불러오기. 한 번도 안 바꾼 예전 기본 차림이면 새 기본 차림으로
function catLook(saved){
  const o=saved&&typeof saved==='object'?{...saved}:{},look={...CAT_LOOK};
  o.fur={'#3b3650':'#3d3a3e','#ece8f2':'#ffffff'}[o.fur]||o.fur;if(o.fur&&!o.eye)o.eye=o.fur==='#ffffff'?'#17131f':'#8f68ff';if(o.eye==='#ff4b38')o.eye='#6e0c04'; // 예전 빨간 눈은 지금의 검붉은 색으로
  const was={fur:'#3d3a3e',eye:'#8f68ff',suit:'#e6e0ee',band:'#dc3a30',head:'band',face:'none',neck:'scarf'};
  if(!o.weapon&&Object.keys(was).every(k=>o[k]===was[k]))return look;
  for(const k in look){const v=CAT_LOOKS[k][1];if(Array.isArray(v)?/^#[0-9a-f]{6}$/i.test(o[k]):Object.hasOwn(v,o[k]))look[k]=o[k]}
  return look;
}

// 털색을 부르는 한자 이름: 백묘(흰), 흑묘(검은), 회묘(회색), 황묘(노란), 갈묘(갈색), 도묘(복숭아색), 적묘, 녹묘, 청묘, 자묘(보라)
function catClan(fur){
  const n=parseInt(fur.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2,s=d?d/(1-Math.abs(2*l-1)):0;
  if(l<.15||l<.3&&s<.3)return'흑묘';if(l>.94||l>.85&&s<.3)return'백묘';if(s<.15)return'회묘';
  const h=((hi===r?(g-b)/d:hi===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360;
  if(h>=320||h<15)return l>.65?'도묘':'적묘';
  return h<70?l<.45?'갈묘':'황묘':h<165?'녹묘':h<250?'청묘':'자묘';
}

// ---- 로우폴리 도구: 꼭짓점을 픽셀 격자(res)에 붙여서 PS1 느낌을 내요 ----
function catKit(T3,res){
  const snap=s=>{s.uniforms.res=res;s.vertexShader='uniform vec2 res;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.xy=floor(gl_Position.xy/gl_Position.w*res*.5+.5)/(res*.5)*gl_Position.w;')};
  const mat=(color,o={})=>{const m=new T3.MeshLambertMaterial({color,...o});m.onBeforeCompile=snap;return m};
  const flat=(color,o={})=>{const m=new T3.MeshBasicMaterial({color,...o});m.onBeforeCompile=snap;return m};
  function mesh(parent,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){
    if(geo.index)geo=geo.toNonIndexed();geo.computeVertexNormals(); // 면마다 각지게
    const o=new T3.Mesh(geo,typeof m==='object'?m:mat(m));o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
  }
  const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T3.BoxGeometry(1,1,1),c,x,y,z,w,h,d);
  const ball=(p,c,x,y,z,sx,sy,sz,a=8,b=6)=>mesh(p,new T3.SphereGeometry(1,a,b),c,x,y,z,sx,sy,sz);
  const tube=(p,c,x,y,z,r1,r2,h,n=7)=>mesh(p,new T3.CylinderGeometry(r1,r2,h,n),c,x,y,z);
  function tex(w,h,fn,rx=1,ry=1){
    const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
    const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rx,ry);return t;
  }
  return{T3,mat,flat,mesh,box,ball,tube,tex};
}
function catLights(T3,scene,k=1){ // k: 밝기
  scene.add(new T3.AmbientLight('#b9b4d6',.72*k));
  const l=new T3.DirectionalLight('#fff0cf',.62*k);l.position.set(-.6,1,.9);scene.add(l);
}
// 마지막에 화면 전체에 입히는 색: 낮은 채도, 바랜 사진, 필름 입자, 디더링
function catPost(T3,texture,sat){
  return new T3.ShaderMaterial({depthTest:false,uniforms:{t:{value:texture},tint:{value:new T3.Vector3(1,1,1)},sat:{value:sat},time:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec3 tint;uniform float sat,time;
    float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
    void main(){vec3 c=texture2D(t,u).rgb*tint;
    float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,sat);
    c=c*vec3(.955,.928,.86)+vec3(.05,.044,.045); // 빨강, 초록, 파랑의 세기. 파랑을 낮출수록 누렇게 바래요
    c+=(fract(sin(dot(gl_FragCoord.xy+floor(time*10.)*7.3,vec2(12.99,78.23)))*43758.5)-.5)*.035;float d=b2(gl_FragCoord.xy*.5)*.25+b2(gl_FragCoord.xy);
    gl_FragColor=vec4(floor(c*22.+d)/22.,1.);}`});
}

// ---- 닌자 고양이 (빨간 판정점은 배 가운데) ----
function buildCat(kit,S=CAT_SHAPE){
  const {T3,mat,flat,mesh,box,ball,tube}=kit,TAU=Math.PI*2,D=CAT_BASE;
  const cat=new T3.Group(),C={headY:S.headY,foot:1.42+(S.bodyH-D.bodyH)+(S.legL-D.legL)};
  // 색을 한 번에 바꿀 수 있게 재질을 공유해요 (분신도 같은 재질을 써요)
  const K=C.paint={fur:mat('#fff'),lid:mat('#fff'),suit:mat('#fff'),pants:mat('#fff'),band:mat('#fff'),band2:mat('#fff'),line:flat('#fff'),blush:flat('#fff')};
  const FUR=K.fur,SUIT=K.suit,DARK=K.pants,RED=K.band,EYE=flat('#17131f'),HY=.78; // HY = 머리 중심 높이
  // 머리 크기가 바뀌면 귀, 눈, 액세서리가 따라가요
  const kx=S.headW/D.headW,ky=S.headH/D.headH,kz=S.headD/D.headD,hy=y=>HY+(y-HY)*ky;
  const surf=(P,x,y)=>P.headD*Math.sqrt(Math.max(.04,1-(x/P.headW)**2-((y-HY)/P.headH)**2));
  const onFace=(x,y,z0,x0,y0)=>z0+surf(S,x,y)-surf(D,x0,y0); // 얼굴 표면에서 떨어진 거리를 유지
  // ---- 머리
  C.lids=[];C.wide=[];const head=C.head=new T3.Group();head.position.y=S.headY;cat.add(head);
  let eyeZ;
  if(S.face===2)eyeZ=face2(kit,S,C,head,HY);else{
  ball(head,FUR,0,HY,0,S.headW,S.headH,S.headD,10,7);
  eyeZ=onFace(S.eyeX,S.eyeY,.785,D.eyeX,D.eyeY);
  for(const s of [-1,1]){
    const e=mesh(head,new T3.ConeGeometry(S.earW,S.earH,4),FUR,s*S.earX*kx,hy(S.earY),-.05);e.rotation.z=-s*S.earTilt;
    const i=mesh(head,new T3.ConeGeometry(S.earW*.5714,S.earH*.647,4),'#f08a9c',s*(S.earX-.01)*kx,hy(S.earY-.05),.17);i.rotation.z=-s*S.earTilt;
    const eye=new T3.Group();eye.position.set(s*S.eyeX,S.eyeY,eyeZ);eye.rotation.y=s*.42*S.eyeX/D.eyeX;head.add(eye);
    ball(eye,flat('#ffd84d'),0,0,0,S.eyeW,S.eyeH,.1);ball(eye,EYE,-s*S.pupilIn,S.pupilY,.07,.15*S.pupil,.17*S.pupil,.1);
    const lid=new T3.Group(),lw=S.eyeW*1.113,lh=S.eyeH*1.091,a=Math.PI*S.lid;lid.rotation.z=-s*S.lidTilt;eye.add(lid);C.lids.push(lid); // 반쯤 감긴 눈꺼풀 = 죽은 눈
    mesh(lid,new T3.SphereGeometry(1,8,4,0,TAU,0,a),K.lid,0,.01,0,lw,lh,.22);
    box(lid,EYE,0,.005+Math.cos(a)*lh,.1,S.eyeW*2.0645*Math.max(.45,Math.sin(a)),.05,.26);
    C[s<0?'eyeL':'eyeR']=eye;
    ball(head,K.blush,s*S.blushX,S.blushY,onFace(S.blushX,S.blushY,.66,D.blushX,D.blushY),.14*S.blushS,.08*S.blushS,.06,6,4);
  }
  // 옆으로 누운 3자 입 (ω)
  for(const s of [-1,1]){const m=mesh(head,new T3.TorusGeometry(S.mouthW,S.mouthT,4,7,Math.PI),K.line,s*S.mouthW,S.mouthY,onFace(S.mouthW,S.mouthY,.845,D.mouthW,D.mouthY),1,S.mouthH,1);m.rotation.z=Math.PI;m.name='mouth'}
  for(const s of [-1,1])for(const i of [0,1])box(head,K.line,s*(S.headW-.1+(S.whiskerL-D.whiskerL)/2),S.whiskerY-i*S.whiskerGap,.5*kz,S.whiskerL,.03,.03).rotation.z=s*(.12-i*.24);
  }
  // ---- 액세서리: 이름이 wear:자리:종류 인 묶음
  const wear=(on,name)=>{const w=new T3.Group();w.name='wear:'+name;on.add(w);return w};
  const onHead=name=>{const w=wear(head,name),i=new T3.Group();w.scale.set(kx,ky,kz);w.position.y=HY*(1-ky);w.add(i);return i};
  const onEyes=name=>{const w=wear(head,name);w.position.set(0,S.eyeY-D.eyeY,eyeZ-.785);return w};
  const NEWFACE=S.face===2;if(NEWFACE)wear2(kit,S,C,head,HY,wear,EYE);else{
  const band=onHead('head:band');
  mesh(band,new T3.CylinderGeometry(1.03,1.13,.25,10),RED,0,1.1,0,1,1,.86);
  box(band,'#c9d0de',0,1.1,.92,.56,.26,.09);box(band,'#5b6478',0,1.1,.98,.16,.16,.04);
  const knot=C.knot=new T3.Group();knot.position.set(.95,1.1,-.45);band.add(knot);
  box(knot,RED,.4,.05,0,.8,.17,.05).rotation.z=.2;box(knot,K.band2,.36,-.18,-.05,.7,.16,.05).rotation.z=-.3;
  }
  const GOLD3='#f2c230';
  {const w=onHead('head:hat');mesh(w,new T3.ConeGeometry(1.6,.85,10),'#d9b36a',0,1.72,-.05);mesh(w,new T3.CylinderGeometry(.62,.8,.12,10),RED,0,1.83,-.05);ball(w,'#b98d45',0,2.14,-.05,.1,.1,.1,5,4)}
  {const w=onHead('head:crown');tube(w,GOLD3,0,1.74,0,.52,.46,.28,8);for(let i=0;i<6;i++){const a=i/6*TAU+TAU/4;mesh(w,new T3.ConeGeometry(.15,.32,4),GOLD3,Math.cos(a)*.42,2,Math.sin(a)*.42);ball(w,RED,Math.cos(a)*.5,1.74,Math.sin(a)*.5,.08,.08,.08,5,4)}}
  {const w=onHead('head:bow');w.position.set(.62,1.5,.42);w.rotation.z=-.35;for(const q of [-1,1])mesh(w,new T3.ConeGeometry(.3,.52,4),RED,q*.3,0,0,1,1,.55).rotation.z=q*Math.PI/2;ball(w,K.band2,0,0,.05,.15,.15,.13,6,5)}
  {const w=onHead('head:fish');w.position.set(0,1.86,.05);w.rotation.z=.12;ball(w,'#6fa3c9',0,0,0,.72,.3,.3,8,5);mesh(w,new T3.ConeGeometry(.32,.42,4),'#6fa3c9',-.8,0,0,1,1,.35).rotation.z=-Math.PI/2;ball(w,flat('#fff'),.42,.08,.22,.11,.11,.06,6,4);ball(w,EYE,.43,.08,.27,.05,.05,.04,5,4)}
  if(!NEWFACE){
  {const w=onEyes('face:shades');for(const q of [-1,1]){const l=box(w,EYE,q*S.eyeX,.7,.94,.68,.4,.12);l.rotation.y=q*.3;box(w,flat('#8fb4ff'),q*(S.eyeX+.025),.8,1.02,.2,.07,.04).rotation.y=q*.3}box(w,EYE,0,.8,1,.3,.09,.08)}
  {const w=onEyes('face:round');for(const q of [-1,1])mesh(w,new T3.TorusGeometry(.37,.05,4,10),GOLD3,q*S.eyeX,.67,.955).rotation.y=q*.4;box(w,GOLD3,0,.72,1.05,.2,.07,.06)}
  {const w=wear(head,'face:patch');const l=mesh(w,new T3.CylinderGeometry(1.02,1.05,.09,10),EYE,0,hy(.9),0,1.05*kx,1,.86*kz);l.rotation.z=.18;ball(w,EYE,S.eyeX,S.eyeY,eyeZ+.1,.37,.37,.14,7,5).rotation.y=.38}
  {const w=onHead('face:mask');mesh(w,new T3.SphereGeometry(1,10,4,0,TAU,Math.PI*.59,Math.PI*.41),RED,0,.78,0,1.13,.92,.95)}
  }
  // ---- 몸: 어깨 높이(TOP)는 고정하고 아래로 늘어나요
  const body=C.body=new T3.Group(),TOP=-.045,bk=S.bodyH/D.bodyH,wk=S.bodyBottom/D.bodyBottom,drop=S.bodyH-D.bodyH;cat.add(body);
  tube(body,SUIT,0,TOP-S.bodyH/2,0,S.bodyTop,S.bodyBottom,S.bodyH);tube(body,RED,0,TOP-.675*bk,0,.5*wk,.53*wk,.17);
  mesh(wear(body,'neck:scarf'),new T3.CylinderGeometry(.44,.5,.24,8),RED,0,-.04,0);
  {const w=wear(body,'neck:bell');mesh(w,new T3.CylinderGeometry(.42,.45,.12,8),RED,0,-.06,0);ball(w,GOLD3,0,-.2,.5,.19,.19,.19,7,5);box(w,EYE,0,-.24,.67,.2,.04,.04)}
  {const w=wear(body,'neck:cape');mesh(w,new T3.CylinderGeometry(.46,.54,.18,8),RED,0,-.05,0);const c=mesh(w,new T3.CylinderGeometry(.5,1,1.25,8,1,true,Math.PI*.55,Math.PI*.9),K.band2,0,-.68,-.12);c.material=mat('#fff',{side:T3.DoubleSide});K.cape=c.material}
  const kat=C.kat=new T3.Group();kat.position.set(.1,-.3,-.45);kat.rotation.z=-.75;body.add(kat); // 등에 멘 칼
  {const w=wear(kat,'weapon:sword');box(w,DARK,0,0,0,.13,1.9,.1);box(w,'#e0b040',0,.75,0,.32,.08,.2);box(w,RED,0,1.02,0,.13,.5,.12)}
  const limb=(x,y,c,l,w)=>{const p=new T3.Group();p.position.set(x,y,0);cat.add(p);tube(p,c,0,-l/2,0,w,w*.85,l,6);return p};
  for(const s of [-1,1]){
    const a=C[s<0?'armL':'armR']=limb(s*S.armX,-.2,SUIT,S.armL,S.armW);ball(a,FUR,0,-S.armL-.08,.02,.18*S.paw,.17*S.paw,.18*S.paw,6,5);
    const l=C[s<0?'legL':'legR']=limb(s*S.legX,-.9-drop,DARK,S.legL,S.legW);ball(l,FUR,0,-S.legL-.04,.08,.2*S.foot,.13*S.foot,.27*S.foot,6,4);
  }
  const sw=C.sword=new T3.Group();sw.position.set(0,-S.armL-.1,.1);sw.rotation.x=Math.PI/2;C.armR.add(sw); // 손에 쥔 칼
  {const w=wear(sw,'weapon:sword');box(w,RED,0,.05,0,.13,.5,.13);box(w,'#e0b040',0,.32,0,.36,.08,.24);box(w,flat('#fff'),0,1.35,0,.15,2,.07);box(w,flat('#9fd8ff'),.09,1.3,0,.06,1.9,.08)}
  catItems(kit,S,C,HY,{wear,onHead,head,body,kat,sw});
  let p=body;C.tail=[];
  for(let i=0;i<4;i++){const q=new T3.Group();q.position.set(0,i?S.tailL-.06:-.8-drop,i?0:-.42);p.add(q);tube(q,i>2?'#e6e0ee':FUR,0,S.tailL/2-.03,0,S.tailW*.846,S.tailW,S.tailL,5);C.tail.push(q);p=q}
  for(const n of ['armL','armR','legL','legR','head','sword','kat'])C[n].name=n; // 분신에서 관절을 찾을 때 쓰는 이름
  // 배를 축으로 방향을 틀고 몸을 숙이는 뼈대
  const runner=new T3.Group(),hips=new T3.Group(),all=[...cat.children];
  runner.rotation.order='YXZ';runner.position.y=-.6;hips.position.y=.6;hips.add(...all);runner.add(hips);cat.add(runner);
  return{cat,C,runner};
}
// ---- 새 얼굴 ----
function face2({T3,flat,mesh},S,C,head,HY){
  const K=C.paint,P=2.35,W=S.headW,H=S.headH,D=S.headD,TAU=Math.PI*2; // P: 2면 타원, 클수록 네모난 얼굴
  K.eye=flat('#fff');K.whisker=flat('#17131f');const GLINT=flat('#fffaf0'),LINE=flat('#17131f',{side:T3.BackSide});
  const z=(x,y)=>D*Math.max(.02,1-Math.abs(x/W)**P-Math.abs((y-HY)/H)**P)**(1/P);
  const geo=v=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));return g};
  const line=(g,x,y,zz,k)=>{mesh(head,g,LINE,x,y,zz,k).name='outline'};
  const h=new T3.SphereGeometry(1,16,10),p=h.attributes.position;
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],n=v.reduce((a,c)=>a+Math.abs(c)**P,0)**(-1/P);p.setXYZ(i,v[0]*n*W,v[1]*n*H,v[2]*n*D)}
  mesh(head,h,K.fur,0,HY,0);line(h,0,HY,0,1.035);
  // 얼굴 곡면에 붙는 납작한 모양: pts는 (x,y), 기준점은 (cx,cy)
  const decal=(on,m,cx,cy,pts,up)=>{const v=[],at=(x,y)=>v.push(x-cx,y-cy,z(x,y)+up-z(cx,cy)),mx=pts.reduce((a,q)=>a+q[0],0)/pts.length,my=pts.reduce((a,q)=>a+q[1],0)/pts.length;
    pts.forEach((q,i)=>{const n=pts[(i+1)%pts.length];at(mx,my);at(...q);at(...n)});return mesh(on,geo(v),m)};
  const round=(cx,cy,rx,ry,n)=>[...Array(n)].map((_,i)=>[cx+Math.cos(i/n*TAU)*rx,cy+Math.sin(i/n*TAU)*ry]);
  for(const s of [-1,1]){
    // 귀: 바깥쪽은 거의 수직, 안쪽은 비스듬한 큰 삼각형
    const o=[[.97,S.earY],[S.earX+.035,S.earH-.09],[S.earX-.03,S.earH],[S.earX-.1,S.earH-.05],[(S.earX+.97-S.earW)/2,(S.earH+.95)/2+.05],[.97-S.earW,.93],[.5,.3]].map(([x,y])=>[x*W,y*H]);
    const c=[.68*W,(.55+S.earH*.27)*H],v=[];
    o.forEach((a,i)=>{const b=o[(i+1)%o.length],A=[s*(a[0]-c[0]),a[1]-c[1],0],B=[s*(b[0]-c[0]),b[1]-c[1],0];if(s<0)v.push(...B,...A,0,0,.3,...A,...B,0,0,-.3);else v.push(...A,...B,0,0,.3,...B,...A,0,0,-.3)});
    mesh(head,geo(v),K.fur,s*c[0],HY+c[1],-.05);line(geo(v),s*c[0],HY+c[1],-.05,1.09);
    // 귀 안쪽 분홍색: 귀 앞면에 살짝 띄워 붙여요
    const k=.62,q=[];o.forEach((a,i)=>{const b=o[(i+1)%o.length],[A,B]=[a,b].map(e=>[s*(e[0]-c[0])*k,(e[1]-c[1])*k,.3*(1-k)+.02]);q.push(...(s<0?[...B,...A]:[...A,...B]),0,0,.32)});
    mesh(head,geo(q),'#f08a9c',s*c[0],HY+c[1],-.05);
    // 눈: 평소에는 위가 비스듬히 잘린 반달, 놀라면 동그라미
    const x=s*S.eyeX,y=S.eyeY,eye=new T3.Group();eye.position.set(x,y,z(x,y));head.add(eye);C[s<0?'eyeL':'eyeR']=eye;
    const full=round(x,y,S.eyeW,S.eyeH,16),cut=full.map(([a,b])=>[a,Math.max(y-S.eyeH*.98,Math.min(b,y+S.eyeH*(1-S.lid*2)+(a-x)*s*S.lidTilt))]);
    C.lids.push(decal(eye,K.eye,x,y,cut,.03));const w=decal(eye,K.eye,x,y,full,.03);w.visible=false;C.wide.push(w);
    const g=decal(eye,GLINT,x,y,round(x-s*.015,y-.025,.085,.1,14),.05);g.visible=false;C.wide.push(g); // 놀랄 때만 생기는 흰 안광
    const m=mesh(head,new T3.TorusGeometry(S.mouthW,S.mouthT,4,8,Math.PI),K.line,s*S.mouthW,S.mouthY,z(S.mouthW,S.mouthY)+.015,1,S.mouthH,1);m.rotation.z=Math.PI;m.name='mouth';
    for(const i of [0,1]){const l=mesh(head,new T3.BoxGeometry(1,1,1),K.whisker,s*(W*.93+(S.whiskerL-.5)/2),S.whiskerY-i*S.whiskerGap,.42,S.whiskerL,.034,.034);l.rotation.z=s*(.03-i*.16)}
  }
  // 놀랐을 때 벌어지는 입
  const my=S.mouthY-S.mouthW*1.75,mo=new T3.Group();mo.position.set(0,my,z(0,my));mo.visible=false;head.add(mo);C.wide.push(mo);C.yawn=mo;
  decal(mo,K.line,0,my,round(0,my,S.mouthW*.98,S.mouthW*1.65,12),.03);decal(mo,flat('#d98a90'),0,my,round(0,my,S.mouthW*.62,S.mouthW*1.25,12),.045);
  return z(S.eyeX,S.eyeY);
}
// 새 얼굴용 머리띠와 얼굴 액세서리: 얼굴 곡면을 살짝 키운 껍질을 잘라서 써요
function wear2({T3,flat,mesh,box},S,C,head,HY,wear,EYE){
  const K=C.paint,RED=K.band,GOLD='#f2c230',P=2.35,W=S.headW,H=S.headH,D=S.headD,PI=Math.PI,fy=y=>(y-HY)/H;
  const at=(a,y,m)=>{const c=Math.cos(a),s=Math.sin(a),r=Math.max(0,1-Math.abs(y)**P)**(1/P)*(Math.abs(c)**P+Math.abs(s)**P)**(-1/P);return[c*r*W*m,HY+y*H*m,s*r*D*m]};
  const angle=(x,y)=>{const q=Math.max(-1,Math.min(1,x/W/Math.max(.01,1-Math.abs(y)**P)**(1/P)));return Math.atan2((1-Math.abs(q)**P)**(1/P),q)};
  // lo, hi: 각도마다 아래쪽과 위쪽 높이(-1~1), a0~a1: 두르는 범위 (0 = 오른쪽, PI/2 = 정면)
  const shell=(on,m,lo,hi,{k=1.045,a0=0,a1=PI*2,n=16,rows=1}={})=>{const v=[],q=(i,j)=>{const a=a0+(a1-a0)*i/n,l=lo(a),h=hi(a);return at(a,l+(h-l)*j/rows,k)};
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const A=q(i,j),B=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);v.push(...A,...c,...B,...A,...d,...c)}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));return mesh(on,g,m)};
  const ey=fy(S.eyeY),ea=angle(S.eyeX,ey),spot=(s,m,up=0)=>{const p=at(ea,ey,m);return[s*p[0],p[1]+up,p[2]]},turn=PI/2-ea;
  {const w=wear(head,'head:band'),y=.42,p=at(PI/2,y,1.07);shell(w,RED,()=>y-.12,()=>y+.12);
    const o=new T3.Group();o.position.set(...p);o.rotation.x=-.24;w.add(o);box(o,'#c9d0de',0,0,0,.52,.23,.08);box(o,'#5b6478',0,0,.05,.15,.14,.04);
    const n=C.knot=new T3.Group();n.position.set(W*.9,HY+y*H,-.4);w.add(n);box(n,RED,.4,.05,0,.8,.17,.05).rotation.z=.2;box(n,K.band2,.36,-.18,-.05,.7,.16,.05).rotation.z=-.3}
  {const w=wear(head,'face:shades');shell(w,EYE,()=>ey+.09,()=>ey+.19,{k:1.06,a0:0,a1:PI,n:10});
    for(const s of [-1,1]){const o=new T3.Group();o.position.set(...spot(s,1.07,-.01));o.rotation.y=s*turn;w.add(o);box(o,EYE,0,0,0,.6,.37,.1);box(o,flat('#8fb4ff'),-.1,.09,.055,.18,.06,.02)}}
  {const w=wear(head,'face:round'),R=.29,g={k:1.05,n:4},lo=()=>ey-.005,hi=()=>ey+.06;
    for(const s of [-1,1]){const o=mesh(w,new T3.TorusGeometry(R,.042,4,12),GOLD,...spot(s,1.06));o.rotation.y=s*turn;const a=angle(s*(S.eyeX+R*.9),ey);shell(w,GOLD,lo,hi,{...g,a0:s>0?0:a,a1:s>0?a:PI})}
    shell(w,GOLD,lo,hi,{...g,a0:angle(S.eyeX-R,ey),a1:angle(R-S.eyeX,ey)})}
  {const w=wear(head,'face:patch'),y=a=>ey+.12+.3*(S.eyeX/W-Math.cos(a));shell(w,EYE,a=>y(a)-.035,a=>y(a)+.035,{k:1.04});
    const o=mesh(w,new T3.CylinderGeometry(.29,.31,.07,9),EYE,...spot(1,1.05));o.rotation.set(PI/2,turn,0,'YXZ')}
  {const w=wear(head,'face:mask');shell(w,RED,()=>-1,a=>fy(Math.max(.27,Math.sin(a)>0?.75-Math.abs(at(a,-.35,1)[0])*.61:0)),{k:1.06,rows:9,n:64})} // 콧등이 꼭짓점인 삼각형으로 덮고, 눈 아래를 지나 뒤로 둘러요
}
// 나중에 추가한 꾸미기 아이템
function catItems({T3,mat,flat,mesh,box,ball,tube,tex},S,C,HY,{wear,onHead,head,body,kat,sw}){
  const K=C.paint,PI=Math.PI,TAU=PI*2,INK=flat('#17131f'),P=S.face===2?2.35:2;
  const skin=(x,y)=>S.headD*Math.max(.02,1-Math.abs(x/S.headW)**P-Math.abs((y-HY)/S.headH)**P)**(1/P); // 얼굴 표면의 앞뒤 위치
  const group=(on,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T3.Group();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);on.add(o);return o};
  const plate=(on,m,pts,d,x=0,y=0,z=0)=>mesh(on,new T3.ExtrudeGeometry(new T3.Shape(pts.map(p=>new T3.Vector2(...p))),{depth:d,bevelEnabled:false}).translate(0,0,-d/2),m,x,y,z); // 납작한 판
  // ---- 머리
  {const w=onHead('head:onigiri');w.position.set(0,1.6,.05);w.rotation.z=.08;w.scale.setScalar(.7);
    plate(w,'#f7f3e8',[[-.5,0],[.5,0],[.62,.1],[.6,.27],[.16,.93],[0,1],[-.16,.93],[-.6,.27],[-.62,.1]],.5);box(w,'#26352f',0,.2,0,.44,.44,.56)}
  {const w=onHead('head:sakura');w.position.set(.74,1.32,.5);w.rotation.set(0,.35,-.5);
    box(w,'#6b4a35',.05,.12,-.05,.08,1.15,.08);box(w,'#6b4a35',.2,.3,-.05,.42,.07,.07).rotation.z=.7;
    for(const [x,y,r,t] of [[-.02,.0,.34,0],[.36,.42,.27,.5],[-.1,.62,.24,1]]){
      const pts=[...Array(30)].map((_,i)=>{const a=i/30*TAU,q=r*(.5+.5*Math.abs(Math.sin(a*2.5))**.6);return[Math.cos(a+t)*q,Math.sin(a+t)*q]});
      plate(w,'#f59cbb',pts,.12,x,y,.06);ball(w,'#ffe08a',x,y,.13,r*.24,r*.24,.05,6,4)}}
  {const w=onHead('head:chick');w.position.set(0,1.84,.05);w.scale.setScalar(.7);const Y='#ffd23e';
    ball(w,Y,0,0,-.05,.46,.4,.46,8,6);ball(w,Y,0,.42,.1,.33,.31,.32,8,6);
    mesh(w,new T3.ConeGeometry(.12,.24,4),'#f0802e',0,.38,.48).rotation.x=PI/2;
    for(const q of [-1,1]){ball(w,INK,q*.15,.48,.37,.055,.065,.04,6,4);ball(w,'#f2b51f',q*.43,.02,-.05,.1,.22,.28,6,4)}
    mesh(w,new T3.ConeGeometry(.15,.3,4),'#f2b51f',0,.12,-.52).rotation.x=-1;box(w,Y,0,.78,.08,.06,.16,.06).rotation.z=.3}
  {const w=onHead('head:mikan');w.position.set(0,1.92,.05);ball(w,'#f28a1e',0,0,0,.52,.42,.52,10,7);ball(w,'#5f7a34',0,.41,0,.1,.05,.1,5,4);
    plate(w,'#4f9a45',[[0,0],[.16,.1],[.36,.1],[.5,0],[.34,-.09],[.14,-.08]],.05,.03,.47,.05).rotation.set(-.5,0,.25)}
  {const w=onHead('head:frog');w.position.set(0,1.8,.05);w.scale.setScalar(.82);const G='#5fae4b';
    ball(w,G,0,0,0,.62,.4,.5,10,7);ball(w,'#e6efc0',0,-.1,.16,.46,.26,.38,8,6);box(w,INK,0,.09,.485,.5,.035,.05);
    for(const q of [-1,1]){ball(w,G,q*.3,.36,.12,.2,.2,.2,7,6);ball(w,flat('#fff'),q*.3,.39,.24,.13,.13,.11,7,5);ball(w,INK,q*.3,.39,.33,.065,.075,.05,6,4);ball(w,G,q*.52,-.24,.24,.2,.14,.24,6,4);ball(w,'#f0a3bd',q*.42,.06,.36,.08,.05,.05,5,4)}}
  {const w=onHead('head:bread'),c=new T3.Shape(),e=[[-1.28,-.98],[1.28,-.98],[1.3,.5],[1.5,.72],[1.46,1.05],[1.12,1.24],[-1.12,1.24],[-1.46,1.05],[-1.5,.72],[-1.3,.5]]; // 식빵 가운데에 얼굴을 쏙
    w.position.set(0,HY-.02,-.2);const ring=(k,m,d,z)=>{const s=new T3.Shape(e.map(([x,y])=>new T3.Vector2(x*k,y*k)));s.holes.push(new T3.Path([...Array(18)].map((_,i)=>new T3.Vector2(Math.cos(-i/18*TAU)*.99,Math.sin(-i/18*TAU)*.79))));mesh(w,new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,z)};
    ring(1,'#b9712f',.26,-.13);ring(.91,'#f6dfae',.3,-.15)}
  {const w=onHead('head:teacup');w.position.set(.05,1.72,.05);w.rotation.z=-.12;tube(w,'#dfe6dc',0,-.03,0,.6,.42,.08,10);tube(w,'#f3f0e4',0,.27,0,.46,.32,.54,9);tube(w,'#4a6fa8',0,.33,0,.468,.42,.1,9);tube(w,flat('#8fae4a'),0,.545,0,.39,.39,.02,9);
    box(w,'#5f7a34',.1,.6,.05,.05,.18,.05);const st=flat('#fff',{transparent:true,opacity:.55,depthWrite:false});for(const [x,y,r] of [[-.1,.78,.1],[.04,.98,.13],[-.08,1.2,.09]])ball(w,st,x,y,0,r,r*1.2,r,6,5)}
  {const w=onHead('head:rock');w.position.set(0,1.72,.1);w.rotation.z=.05;w.scale.setScalar(.8); // 반려돌: 울퉁불퉁한 돌에 콩눈
    const o=new T3.SphereGeometry(1,8,5),p=o.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.09*Math.sin(x*5+y*3)+.07*Math.cos(z*6-y*4);p.setXYZ(i,x*k*(y<0?1.08:1),Math.max(y,-.62)*k,z*k)}
    mesh(w,o,'#9b968d',0,.08,0,.47,.4,.4);
    for(const q of [-1,1]){ball(w,INK,q*.15,.13,.345,.07,.095,.055,8,6);ball(w,flat('#fff'),q*.15+.02,.17,.395,.024,.028,.015,5,4)}}
  {const w=onHead('head:rabbit');w.position.set(0,1.62,.05);w.scale.setScalar(.82); // 초승달에 앉은 달토끼
    const a=[...Array(13)].map((_,i)=>Math.PI*(1.02+i/12*.96)),o=[...a.map(t=>[Math.cos(t)*.92,Math.sin(t)*.62+.42]),...a.reverse().map(t=>[Math.cos(t)*.78,Math.sin(t)*.34+.46])];plate(w,flat('#ffd95a'),o,.3);
    const r=group(w,0,.2,.03),F='#fdfaf4';ball(r,F,0,.16,0,.33,.32,.3,8,6);ball(r,F,0,.56,.06,.29,.26,.26,8,6);ball(r,F,.0,.05,-.3,.12,.12,.12,5,4);
    for(const q of [-1,1]){const e=ball(r,F,q*.14,.96,0,.085,.3,.07,6,5);e.rotation.z=-q*.16;const i=ball(r,'#f5a3b5',q*.145,.96,.05,.045,.2,.04,5,4);i.rotation.z=-q*.16;ball(r,flat('#c0283a'),q*.12,.58,.295,.04,.05,.03,6,4);ball(r,'#f5a3b5',q*.2,.49,.26,.05,.03,.03,5,4);ball(r,F,q*.14,.2,.27,.08,.08,.09,5,4)}
    box(r,INK,0,.51,.32,.05,.03,.02)}
  // ---- 얼굴
  {const w=wear(head,'face:blush'),m=flat('#f4778f'),l=flat('#c9405f');for(const q of [-1,1]){const x=q*.66,y=S.eyeY-.3,o=group(w,x,y,skin(x,y)+.015,.12,q*.62,0);ball(o,m,0,0,0,.2,.12,.035,10,5);for(const i of [-1,0,1])box(o,l,i*.09,0,.035,.028,.1,.015).rotation.z=-.45}}
  {const x=-.8*S.headW,y=1.3,w=group(wear(head,'face:oni'),x,y,skin(x,y)+.22,-.2,-.62,.3),R='#c8352c',Y='#f2c230';
    plate(w,R,[[-.2,-.52],[.2,-.52],[.44,-.24],[.5,.12],[.36,.44],[0,.52],[-.36,.44],[-.5,.12],[-.44,-.24]],.18);ball(w,'#a92820',0,-.02,.14,.13,.1,.12,6,4);
    box(w,'#2b1a1a',0,-.3,.1,.5,.14,.04);for(const q of [-1,1]){mesh(w,new T3.ConeGeometry(.11,.42,5),Y,q*.24,.62,0).rotation.z=-q*.22;ball(w,flat('#fff4c4'),q*.21,.12,.1,.12,.09,.05,6,4);ball(w,INK,q*.19,.11,.145,.045,.05,.03,5,4);box(w,'#2b1a1a',q*.22,.27,.1,.28,.08,.06).rotation.z=q*.4;mesh(w,new T3.ConeGeometry(.05,.2,4),'#fff',q*.17,-.25,.14)}}
  {const x=.3,y=S.mouthY+.03,w=group(wear(head,'face:snot'),x-.1,y,skin(x-.1,y));C.bubble=group(w,.02,-.02,0); // 숨 쉴 때마다 부풀어요 (poseCat)
    ball(C.bubble,flat('#a9dcf5',{transparent:true,opacity:.72,depthWrite:false}),.2,-.12,.16,.25,.25,.22,10,8);ball(C.bubble,flat('#fff'),.27,-.02,.35,.05,.065,.03,5,4)}
  {const x=-.8*S.headW,y=1.3,w=group(wear(head,'face:fox'),x,y,skin(x,y)+.2,-.2,-.62,.34),W='#fbf6ea',R='#d8362c';
    plate(w,W,[[0,-.55],[.2,-.42],[.46,-.02],[.5,.2],[.48,.72],[.17,.4],[-.17,.4],[-.48,.72],[-.5,.2],[-.46,-.02],[-.2,-.42]],.14);
    mesh(w,new T3.ConeGeometry(.17,.3,4),W,0,-.27,.16).rotation.x=PI/2;ball(w,INK,0,-.27,.32,.055,.045,.04,5,4);
    for(const q of [-1,1]){plate(w,R,[[q*.43,.58],[q*.43,.3],[q*.26,.38]],.04,0,0,.08);box(w,INK,q*.24,.08,.08,.24,.06,.04).rotation.z=q*.35;box(w,R,q*.33,-.1,.08,.18,.05,.04).rotation.z=q*.3}
    ball(w,R,0,.22,.08,.07,.1,.03,6,4)}
  {const y=.86,w=group(wear(head,'face:bandage'),0,y,skin(0,y)+.05,-.08,0,0);
    for(const q of [-1,1]){const o=group(w,0,0,q*.012,0,0,q*.7);box(o,'#c97b45',0,0,0,.54,.15,.06)}box(w,'#eab887',0,0,.05,.16,.16,.06)}
  {const x=.13,y=S.mouthY-.05,w=group(wear(head,'face:leaf'),x,y,skin(x,y),0,-.5,-2.05),G='#4f9a45';
    box(w,G,0,.4,.05,.055,.85,.055);plate(w,G,[[0,0],[.15,.2],[.13,.42],[0,.66],[-.13,.42],[-.15,.2]],.05,0,.68,.05);plate(w,'#7cc05c',[[0,0],[.2,.1],[.3,.32],[.08,.2]],.05,0,.42,.05)}
  // ---- 목
  {const w=wear(body,'neck:beads'),n=11;for(let i=0;i<n;i++){const a=i/n*TAU+PI/2,f=Math.sin(a),r=i?.17:.2;ball(w,i?i%2?'#a8683c':'#7a4526':'#d8362c',Math.cos(a)*.56,-.13-.14*Math.max(0,f),f*.56,r,r,r,6,5)}
    box(w,'#d8362c',0,-.55,.62,.12,.28,.08)}
  {const w=wear(body,'neck:bundle'),cloth=mat('#fff',{map:tex(48,24,q=>{q.fillStyle='#3f8a55';q.fillRect(0,0,48,24);q.strokeStyle='#e9f0d2';q.lineWidth=1.6; // 당초무늬
      for(const [x,y,d] of [[8,7,0],[24,16,1],[40,7,0],[8,20,1],[40,20,1]]){q.beginPath();for(let i=0;i<=22;i++){const a=i*.42+d*3,r=.6+i*.21;q.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}q.stroke()}},2,1)}),G='#3f8a55';
    ball(w,cloth,0,-.42,-.86,.74,.6,.5,10,7);for(const q of [-1,1])mesh(w,new T3.ConeGeometry(.17,.42,4),G,q*.2,.12,-.92).rotation.z=-q*.75;
    mesh(w,new T3.CylinderGeometry(.44,.5,.17,8),G,0,-.06,0);for(const q of [-1,1])box(w,G,q*.17,-.24,.5,.13,.32,.07).rotation.z=q*.55;ball(w,'#357548',0,-.11,.52,.13,.11,.1,6,4)}
  {const w=wear(body,'neck:bowtie');mesh(w,new T3.CylinderGeometry(.42,.46,.16,8),'#f3efe4',0,-.05,0);const o=group(w,0,-.15,.56);for(const q of [-1,1])mesh(o,new T3.ConeGeometry(.2,.36,4),'#d8362c',q*.2,0,0,1,1,.5).rotation.z=q*PI/2;ball(o,'#a92820',0,0,.05,.1,.1,.09,6,4)}
  {const w=wear(body,'neck:phones'),B='#2b2733',M='#3fc1c9';mesh(w,new T3.CylinderGeometry(.42,.47,.16,8),K.suit,0,-.05,0);
    const r=mesh(w,new T3.TorusGeometry(.58,.075,5,12,PI*1.25),B,0,-.05,-.02);r.rotation.set(PI/2,0,PI*.875);
    for(const q of [-1,1]){const o=group(w,q*.44,-.14,.46,PI/2,0,-q*.55);tube(o,B,0,0,0,.24,.24,.16,9);tube(o,M,0,.1,0,.17,.2,.07,9);tube(o,'#4a4555',0,-.1,0,.2,.17,.07,9)}}
  {const w=wear(body,'neck:baby'),o=group(w,-.86,-.2,-.46,0,-.3,.18),F=K.fur;o.scale.setScalar(1.02); // 등에 업혀서 옆으로 얼굴을 내민 아기 고양이
    ball(o,'#e6c24a',0,-.5,-.12,.5,.5,.4,9,6);ball(o,F,0,.12,.04,.5,.42,.4,10,7);
    for(const q of [-1,1]){const e=mesh(o,new T3.ConeGeometry(.17,.32,4),F,q*.3,.5,0);e.rotation.z=-q*.3;const i=mesh(o,new T3.ConeGeometry(.09,.19,4),'#f08a9c',q*.295,.48,.09);i.rotation.z=-q*.3;
      ball(o,INK,q*.19,.13,.41,.06,.075,.04,6,4);ball(o,flat('#fff'),q*.19+.02,.16,.445,.02,.025,.02,4,3);ball(o,'#f0a3bd',q*.32,.0,.35,.07,.045,.04,5,4);ball(o,F,q*.36,-.3,.22,.11,.1,.1,6,4);
      const b=box(w,'#e6c24a',q*.3,-.24,.42,.15,.62,.08);b.rotation.set(.1,q*.35,q*.32)}
    box(o,INK,0,.03,.44,.07,.04,.03);mesh(w,new T3.CylinderGeometry(.44,.5,.16,8),'#e6c24a',0,-.05,0)}
  // ---- 무기: 손잡이가 y=0, 끝이 위쪽. 손에 쥔 것과 등에 멘 것(거꾸로)을 같은 모양으로 두 번 만들어요
  const WEAPON={
    umbrella(w){box(w,'#7a4a2c',0,.05,0,.13,.7,.13);tube(w,'#2b2733',0,.42,0,.13,.1,.1,8); // 접은 종이우산
      tube(w,'#c4382f',0,1.15,0,.1,.33,1.4,8);tube(w,'#f4ead0',0,.86,0,.285,.325,.24,8);tube(w,'#2b2733',0,1.88,0,.07,.11,.12,8);box(w,'#7a4a2c',0,2.03,0,.07,.22,.07)},
    broom(w){tube(w,'#c9a05a',0,.7,0,.06,.065,1.9,6);for(const y of [.25,.85,1.4])tube(w,'#a87f3c',0,y,0,.075,.075,.05,6);tube(w,'#d8b45a',0,2.02,0,.44,.13,.78,8);tube(w,'#b98d3c',0,2.44,0,.4,.45,.08,8);tube(w,'#c8352c',0,1.72,0,.19,.16,.1,8);tube(w,'#c8352c',0,1.92,0,.28,.24,.07,8)},
    taiyaki(w){const A='#d08a3c',D='#a8642a';plate(w,A,[[0,.1],[.34,-.12],[.4,.16],[.2,.5],[.42,.85],[.46,1.25],[.3,1.62],[0,1.82],[-.3,1.62],[-.46,1.25],[-.42,.85],[-.2,.5],[-.4,.16],[-.34,-.12]],.3);
      for(const z of [-.17,.17]){for(const [x,y] of [[-.2,.8],[0,.8],[.2,.8],[-.1,1.02],[.1,1.02],[-.25,1.02],[.25,1.02]])ball(w,D,x,y,z,.085,.06,.02,6,3);box(w,D,0,1.24,z,.72,.05,.04);ball(w,INK,.16,1.45,z,.055,.055,.03,6,4);for(const x of [-.17,0,.17])box(w,D,x,.14,z,.04,.32,.04)}},
    paw(w){box(w,'#8a5230',0,.05,0,.14,.7,.14);for(let i=0;i<5;i++){const c=mesh(w,new T3.TorusGeometry(.13,.035,4,8),'#c9d0de',0,.5+i*.12,0);c.rotation.x=PI/2+(i%2?.25:-.25)} // 용수철 끝에 달린 큰 앞발
      ball(w,'#f7f3ea',0,1.5,0,.5,.52,.34,10,7);for(const x of [-.34,-.115,.115,.34])ball(w,'#f7f3ea',x,1.93-Math.abs(x)*.35,0,.16,.19,.22,7,5);
      for(const z of [-1,1]){ball(w,'#f08aa0',0,1.4,z*.29,.24,.19,.1,8,5);for(const x of [-.32,-.11,.11,.32])ball(w,'#f08aa0',x,1.83-Math.abs(x)*.4,z*.2,.085,.1,.07,6,4)}},
    bolt(w){const y=flat('#ffd21f'),l=flat('#fff6b8'),pts=[[-.1,0],[.22,.05],[.02,.75],[.36,.7],[.1,1.42],[.34,1.38],[-.12,2.4],[-.04,1.62],[-.3,1.66],[-.12,.95],[-.38,1]];
      box(w,'#2b2733',0,-.02,0,.15,.56,.15);box(w,'#e0b040',0,.28,0,.5,.1,.24);plate(w,y,pts.map(([a,b])=>[a,b*.93+.33]),.14);plate(w,l,pts.map(([a,b])=>[a*.45,b*.8+.45]),.2)},
    leek(w){tube(w,'#f4f2df',0,.45,0,.13,.15,1.3,7);ball(w,'#d9cfae',0,-.24,0,.17,.1,.17,6,4);tube(w,'#a9cf78',0,1.3,0,.14,.13,.5,7);
      for(const [a,l,z,c] of [[.3,.72,.03,'#3f8a45'],[-.26,.8,-.03,'#4f9e4e'],[.02,.95,0,'#357a40']]){const o=group(w,0,1.45,z,0,0,-a);box(o,c,0,l/2,0,.2,l,.09);const t=group(o,0,l-.04,0,0,0,-a*2.2);box(t,c,0,.14,0,.17,.32,.08)}},
    spatula(w){box(w,'#8a5230',0,.1,0,.17,.75,.15);box(w,'#c9d0de',0,.95,0,.08,1.1,.07);
      const m=flat('#dfe5ef');plate(w,m,[[-.24,0],[.24,0],[.38,.2],[.42,.95],[-.42,.95],[-.38,.2]],.08,0,1.4,0);for(const x of [-.2,0,.2])box(w,'#4a5266',x,1.92,0,.075,.5,.1)},
    rod(w){box(w,'#3a2a22',0,.05,0,.15,.6,.14);tube(w,'#c08a4a',0,1.35,0,.035,.075,2.1,5);ball(w,'#d8362c',.12,.4,0,.13,.13,.1,7,5);
      const l=group(w,0,2.38,0,0,0,.5);box(l,flat('#f4f0fa'),0,-.5,0,.03,1,.03);const f=group(l,0,-1.2,0,0,0,PI/2);ball(f,'#5fa0d0',0,0,0,.34,.17,.13,7,5);mesh(f,new T3.ConeGeometry(.19,.26,4),'#5fa0d0',-.38,0,0,1,1,.4).rotation.z=-PI/2;ball(f,INK,.18,.05,.11,.035,.035,.03,5,4)},
    brush(w){tube(w,'#c9a05a',0,.65,0,.09,.09,1.7,6);tube(w,'#dc3a30',0,1.5,0,.17,.12,.18,7);ball(w,'#f1e6cc',0,1.78,0,.24,.3,.24,7,5);mesh(w,new T3.ConeGeometry(.235,.62,7),INK,0,2.16,0);ball(w,'#dc3a30',0,-.24,0,.06,.09,.06,5,4)}};
  for(const n in WEAPON){const h=wear(sw,'weapon:'+n),w=wear(kat,'weapon:'+n);h.rotation.y=-.9;WEAPON[n](h);w.rotation.z=PI;w.position.y=1.05;WEAPON[n](w)} // 손에 들면 넓은 면이 앞을 보게 돌려요
}
// 표정: 놀람(wide)과 깜빡임. 게임과 편집기가 함께 써요
function catFace(C,look,wide,shut){
  for(const l of C.lids)l.visible=!wide;for(const l of C.wide)l.visible=wide&&(l!==C.yawn||look.face!=='mask');
  C.eyeL.scale.y=C.eyeR.scale.y=wide?(C.yawn?1:1.25):shut?.12:1;
}
const CAT_BASE=Object.freeze({headW:1.08,headH:.86,headD:.86,eyeX:.475,eyeY:.68,mouthW:.115,mouthY:.47,blushX:.7,blushY:.4,whiskerL:.5,bodyH:.95,bodyBottom:.52,legL:.4}); // 액세서리를 만들 때의 기준 치수 (고치지 마세요)

// 색과 액세서리 입히기. roots: 고양이와 분신들. 안 쓰는 액세서리는 위치 계산도 건너뛰어요
function paintCat(T3,C,roots,look){
  const K=C.paint,mix=new T3.Color(),c=(m,v,to,k=0)=>{m.color.set(v);if(to)m.color.lerp(mix.set(to),k)};
  c(K.fur,look.fur);c(K.lid,look.fur,'#ffffff',.12);c(K.blush,look.fur,'#f0607a',.42);
  const light=K.fur.color.r*.3+K.fur.color.g*.59+K.fur.color.b*.11;if(light>.7)c(K.lid,look.fur,'#4a4060',.2); // 밝은 털이면 눈꺼풀, 수염, 입은 어둡게
  c(K.line,light>.45?'#3a3048':'#a79fc0');
  c(K.suit,look.suit);c(K.pants,look.suit,'#1a1526',.16);c(K.band,look.band);c(K.band2,look.band,'#1a1526',.22);K.cape.color.copy(K.band2.color);
  for(const n of ['fur','lid','suit','pants','band','band2','cape'])K[n].color.offsetHSL(0,K[n].color.getHSL({}).s*.3,0); // 화면 전체 채도를 낮춘 만큼 고양이만 진하게

  if(K.eye){c(K.eye,look.eye);const e=K.eye.color,l=e.r*.3+e.g*.59+e.b*.11;if(Math.abs(l-light)<.1)e.lerp(mix.set(light>.7?'#17131f':'#ffffff'),.55)} // 눈이 털에 묻히면 구분되게
  for(const o of roots)o.traverse(m=>{if(m.name==='outline')m.visible=!!look.outline;if(m.name==='mouth')m.visible=look.face!=='mask';if(m.name.startsWith('wear:')){const [,slot,id]=m.name.split(':');m.visible=look[slot]===id;m.updateMatrixWorld=m.visible?T3.Object3D.prototype.updateMatrixWorld:()=>{}}});
}
