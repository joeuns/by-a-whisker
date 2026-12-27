// 고양이 모델: 게임(index.html)과 모델 편집기(model.html)가 함께 써요.
// 생김새를 바꾸려면 아래 CAT_SHAPE 숫자만 고치면 돼요. 편집기에서 복사한 값도 여기에 넣어요.
const CAT_SHAPE={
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
// 꾸미기 선택지와 기본 차림
const CAT_LOOKS={
  fur:['털 색',['#3b3650','#8d8a9c','#ece8f2','#e79a45','#8a5a3c','#f0a3bd','#8fc4e8']],
  suit:['옷 색',['#e6e0ee','#39428f','#2b2733','#3f8a5a','#7a4fc0','#efc04a','#e8794a']],
  band:['띠 색',['#dc3a30','#2f6fe0','#2fa565','#f2c230','#f26fa6','#2b2733','#f4f0fa']],
  head:['머리',{band:'머리띠',hat:'삿갓',crown:'왕관',bow:'리본',fish:'생선',none:'없음'}],
  face:['얼굴',{none:'없음',shades:'선글라스',round:'동글 안경',patch:'안대',mask:'복면'}],
  neck:['목',{scarf:'목도리',bell:'방울',cape:'망토',none:'없음'}]};
const CAT_LOOK={fur:'#3b3650',suit:'#e6e0ee',band:'#dc3a30',head:'band',face:'none',neck:'scarf'};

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
  return{T3,mat,flat,mesh,box,ball,tube};
}
function catLights(T3,scene){
  scene.add(new T3.AmbientLight('#b9b4d6',.72));
  const l=new T3.DirectionalLight('#fff0cf',.62);l.position.set(-.6,1,.9);scene.add(l);
}
// 마지막에 화면 전체에 입히는 색: 낮은 채도, 바랜 사진, 필름 입자, 디더링
function catPost(T3,texture,sat){
  return new T3.ShaderMaterial({depthTest:false,uniforms:{t:{value:texture},tint:{value:new T3.Vector3(1,1,1)},sat:{value:sat},time:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec3 tint;uniform float sat,time;
    float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
    void main(){vec3 c=texture2D(t,u).rgb*tint;
    float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,sat);
    c=c*vec3(.93,.89,.79)+vec3(.05,.042,.04);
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
  C.lids=[];const head=C.head=new T3.Group();head.position.y=S.headY;cat.add(head);
  ball(head,FUR,0,HY,0,S.headW,S.headH,S.headD,10,7);
  const eyeZ=onFace(S.eyeX,S.eyeY,.785,D.eyeX,D.eyeY);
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
  // ---- 액세서리: 이름이 wear:자리:종류 인 묶음
  const wear=(on,name)=>{const w=new T3.Group();w.name='wear:'+name;on.add(w);return w};
  const onHead=name=>{const w=wear(head,name),i=new T3.Group();w.scale.set(kx,ky,kz);w.position.y=HY*(1-ky);w.add(i);return i};
  const onEyes=name=>{const w=wear(head,name);w.position.set(0,S.eyeY-D.eyeY,eyeZ-.785);return w};
  const band=onHead('head:band');
  mesh(band,new T3.CylinderGeometry(1.03,1.13,.25,10),RED,0,1.1,0,1,1,.86);
  box(band,'#c9d0de',0,1.1,.92,.56,.26,.09);box(band,'#5b6478',0,1.1,.98,.16,.16,.04);
  const knot=C.knot=new T3.Group();knot.position.set(.95,1.1,-.45);band.add(knot);
  box(knot,RED,.4,.05,0,.8,.17,.05).rotation.z=.2;box(knot,K.band2,.36,-.18,-.05,.7,.16,.05).rotation.z=-.3;
  const GOLD3='#f2c230';
  {const w=onHead('head:hat');mesh(w,new T3.ConeGeometry(1.6,.85,10),'#d9b36a',0,1.72,-.05);mesh(w,new T3.CylinderGeometry(.62,.8,.12,10),RED,0,1.83,-.05);ball(w,'#b98d45',0,2.14,-.05,.1,.1,.1,5,4)}
  {const w=onHead('head:crown');tube(w,GOLD3,0,1.74,0,.52,.46,.28,8);for(let i=0;i<6;i++){const a=i/6*TAU+TAU/4;mesh(w,new T3.ConeGeometry(.15,.32,4),GOLD3,Math.cos(a)*.42,2,Math.sin(a)*.42);ball(w,RED,Math.cos(a)*.5,1.74,Math.sin(a)*.5,.08,.08,.08,5,4)}}
  {const w=onHead('head:bow');w.position.set(.62,1.5,.42);w.rotation.z=-.35;for(const q of [-1,1])mesh(w,new T3.ConeGeometry(.3,.52,4),RED,q*.3,0,0,1,1,.55).rotation.z=q*Math.PI/2;ball(w,K.band2,0,0,.05,.15,.15,.13,6,5)}
  {const w=onHead('head:fish');w.position.set(0,1.86,.05);w.rotation.z=.12;ball(w,'#6fa3c9',0,0,0,.72,.3,.3,8,5);mesh(w,new T3.ConeGeometry(.32,.42,4),'#6fa3c9',-.8,0,0,1,1,.35).rotation.z=-Math.PI/2;ball(w,flat('#fff'),.42,.08,.22,.11,.11,.06,6,4);ball(w,EYE,.43,.08,.27,.05,.05,.04,5,4)}
  {const w=onEyes('face:shades');for(const q of [-1,1]){const l=box(w,EYE,q*S.eyeX,.7,.94,.68,.4,.12);l.rotation.y=q*.3;box(w,flat('#8fb4ff'),q*(S.eyeX+.025),.8,1.02,.2,.07,.04).rotation.y=q*.3}box(w,EYE,0,.8,1,.3,.09,.08)}
  {const w=onEyes('face:round');for(const q of [-1,1])mesh(w,new T3.TorusGeometry(.37,.05,4,10),GOLD3,q*S.eyeX,.67,.955).rotation.y=q*.4;box(w,GOLD3,0,.72,1.05,.2,.07,.06)}
  {const w=wear(head,'face:patch');const l=mesh(w,new T3.CylinderGeometry(1.02,1.05,.09,10),EYE,0,hy(.9),0,1.05*kx,1,.86*kz);l.rotation.z=.18;ball(w,EYE,S.eyeX,S.eyeY,eyeZ+.1,.37,.37,.14,7,5).rotation.y=.38}
  {const w=onHead('face:mask');mesh(w,new T3.SphereGeometry(1,10,4,0,TAU,Math.PI*.59,Math.PI*.41),RED,0,.78,0,1.13,.92,.95)}
  // ---- 몸: 어깨 높이(TOP)는 고정하고 아래로 늘어나요
  const body=C.body=new T3.Group(),TOP=-.045,bk=S.bodyH/D.bodyH,wk=S.bodyBottom/D.bodyBottom,drop=S.bodyH-D.bodyH;cat.add(body);
  tube(body,SUIT,0,TOP-S.bodyH/2,0,S.bodyTop,S.bodyBottom,S.bodyH);tube(body,RED,0,TOP-.675*bk,0,.5*wk,.53*wk,.17);
  mesh(wear(body,'neck:scarf'),new T3.CylinderGeometry(.44,.5,.24,8),RED,0,-.04,0);
  {const w=wear(body,'neck:bell');mesh(w,new T3.CylinderGeometry(.42,.45,.12,8),RED,0,-.06,0);ball(w,GOLD3,0,-.2,.5,.19,.19,.19,7,5);box(w,EYE,0,-.24,.67,.2,.04,.04)}
  {const w=wear(body,'neck:cape');mesh(w,new T3.CylinderGeometry(.46,.54,.18,8),RED,0,-.05,0);const c=mesh(w,new T3.CylinderGeometry(.5,1,1.25,8,1,true,Math.PI*.55,Math.PI*.9),K.band2,0,-.68,-.12);c.material=mat('#fff',{side:T3.DoubleSide});K.cape=c.material}
  const kat=C.kat=new T3.Group();kat.position.set(.1,-.3,-.45);kat.rotation.z=-.75;body.add(kat); // 등에 멘 칼
  box(kat,DARK,0,0,0,.13,1.9,.1);box(kat,'#e0b040',0,.75,0,.32,.08,.2);box(kat,RED,0,1.02,0,.13,.5,.12);
  const limb=(x,y,c,l,w)=>{const p=new T3.Group();p.position.set(x,y,0);cat.add(p);tube(p,c,0,-l/2,0,w,w*.85,l,6);return p};
  for(const s of [-1,1]){
    const a=C[s<0?'armL':'armR']=limb(s*S.armX,-.2,SUIT,S.armL,S.armW);ball(a,FUR,0,-S.armL-.08,.02,.18*S.paw,.17*S.paw,.18*S.paw,6,5);
    const l=C[s<0?'legL':'legR']=limb(s*S.legX,-.9-drop,DARK,S.legL,S.legW);ball(l,FUR,0,-S.legL-.04,.08,.2*S.foot,.13*S.foot,.27*S.foot,6,4);
  }
  const sw=C.sword=new T3.Group();sw.position.set(0,-S.armL-.1,.1);sw.rotation.x=Math.PI/2;C.armR.add(sw); // 손에 쥔 칼
  box(sw,RED,0,.05,0,.13,.5,.13);box(sw,'#e0b040',0,.32,0,.36,.08,.24);box(sw,flat('#fff'),0,1.35,0,.15,2,.07);box(sw,flat('#9fd8ff'),.09,1.3,0,.06,1.9,.08);
  let p=body;C.tail=[];
  for(let i=0;i<4;i++){const q=new T3.Group();q.position.set(0,i?S.tailL-.06:-.8-drop,i?0:-.42);p.add(q);tube(q,i>2?'#e6e0ee':FUR,0,S.tailL/2-.03,0,S.tailW*.846,S.tailW,S.tailL,5);C.tail.push(q);p=q}
  for(const n of ['armL','armR','legL','legR','head','sword','kat'])C[n].name=n; // 분신에서 관절을 찾을 때 쓰는 이름
  // 배를 축으로 방향을 틀고 몸을 숙이는 뼈대
  const runner=new T3.Group(),hips=new T3.Group(),all=[...cat.children];
  runner.rotation.order='YXZ';runner.position.y=-.6;hips.position.y=.6;hips.add(...all);runner.add(hips);cat.add(runner);
  return{cat,C,runner};
}
const CAT_BASE=Object.freeze({headW:1.08,headH:.86,headD:.86,eyeX:.475,eyeY:.68,mouthW:.115,mouthY:.47,blushX:.7,blushY:.4,whiskerL:.5,bodyH:.95,bodyBottom:.52,legL:.4}); // 액세서리를 만들 때의 기준 치수 (고치지 마세요)

// 색과 액세서리 입히기. roots: 고양이와 분신들
function paintCat(T3,C,roots,look){
  const K=C.paint,mix=new T3.Color(),c=(m,v,to,k=0)=>{m.color.set(v);if(to)m.color.lerp(mix.set(to),k)};
  c(K.fur,look.fur);c(K.lid,look.fur,'#ffffff',.12);c(K.blush,look.fur,'#f0607a',.42);
  const light=K.fur.color.r*.3+K.fur.color.g*.59+K.fur.color.b*.11;if(light>.7)c(K.lid,look.fur,'#4a4060',.2); // 밝은 털이면 눈꺼풀, 수염, 입은 어둡게
  c(K.line,light>.45?'#3a3048':'#a79fc0');
  c(K.suit,look.suit);c(K.pants,look.suit,'#1a1526',.16);c(K.band,look.band);c(K.band2,look.band,'#1a1526',.22);K.cape.color.copy(K.band2.color);
  for(const o of roots)o.traverse(m=>{if(m.name==='mouth')m.visible=look.face!=='mask';if(m.name.startsWith('wear:')){const [,slot,id]=m.name.split(':');m.visible=look[slot]===id}});
}
