// 게임 화면: 폰과 컴퓨터, 한국어와 영어에서 한 판 하고 순위, 설정, 로그인까지
import{server,browser,ok,finish,wait}from'./lib.mjs';
const HOOK=`window.Q={get mode(){return mode},over(n){begin();nextDrop=nextEvent=99;setTimeout(()=>{score=n;maxM=20;t=5;thin=3;cheat=false;results()},3400)},
 rules(){begin();const o={},still=n=>{for(let i=0;i<n*60;i++){B=[];warns=[];wells=[];bombs=[];step(1/60)}};
  still(10);o.rest=gauge;still(30);o.cap=gauge;o.mult=mult;charge(9);const g=gauge;still(5);o.over=gauge===g;
  strike();o.used=gauge;while(ult)step(1/60);o.afterOne=hunt>0;charge(200);strike();while(ult)step(1/60);o.moon=moonT>4&&B.length>=8;for(let i=0;i<60;i++){B=[];step(1/60)}{const at=x=>{const b={x:P.x+x,y:P.y-200*(x>200),vx:0,vy:100,a:0,r:5,len:0,age:0,min:99,near:1,done:1};B=[b];const y=b.y;step(1/60);return(b.y-y)*60};o.slowIn=at(60);o.fastOut=at(260);let n=0;while(moonT>0&&n++<400){B=B.slice(0,0);step(1/60)}o.moonEnd=B.length===0&&mode==='play'&&n<250}charge(300);strike();while(ult)step(1/60);o.hunt=hunt;let h=0;while(hunt>0){step(1/60);if(hunt>0)h=Math.max(h,gauge)}o.huntGauge=h;
  B=[];gauge=0;mult=1;const b={x:P.x+HIT+15,y:P.y,vx:0,vy:0,r:5,age:0,min:99};o.alive=mode;for(let i=0;i<1200&&mode==='play';i++){P.x=P.tx=W/2;P.y=P.ty=H*.6;step(1/60)}o.dies=mode;return o}};`;
const base=await server(8830),L=k=>`localStorage.getItem('paperthin-${k}')`,$=i=>`document.getElementById('${i}')`;
const G="document.querySelector('#account .google')",CASES=[['폰',360,740,'ko-KR',0],['컴퓨터',1100,740,'ko-KR',1],['영어 폰',360,740,'en-US',2]];
for(const [name,width,height,lang,acc] of CASES){
  const b=await browser(8840+acc,base,{width,height,lang,hook:HOOK}),ko=lang==='ko-KR',is=(n,x)=>ok(name+': '+n,x);
  const see=async n=>{ // 옆으로 넘치거나, 영어 화면에 한국어가 남았는지
    const r=JSON.parse(await b.run(`JSON.stringify([...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&!['SCRIPT','CANVAS'].includes(e.tagName)).flatMap(e=>{const o=[],t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('')+['title','aria-label','placeholder'].map(a=>e.getAttribute(a)||'').join('');
      if(e.getBoundingClientRect().right>innerWidth+1)o.push('넘침 '+e.tagName+'#'+e.id);if(${!ko}&&/[가-힣]/.test(t.replace(/시험냥\\d/g,''))&&!e.closest('[lang=ko]'))o.push('한국어 '+t.slice(0,30));return o}))`));ok(name+': '+n+' 화면',!r.length,r)};
  const click=(ko?{out:'로그아웃',cancel:'취소'}:{out:'Sign out',cancel:'Cancel'}),press=t=>b.run(`[...document.querySelectorAll('#account button')].find(b=>b.textContent==='${t}').click()`);
  const google=async i=>{await b.run(G+'.click()');await b.until(`!!${$('a'+i)}`);await b.run($('a'+i)+'.click()')};
  const signed=()=>b.until(`!!window.Q&&${L('login')}==='1'&&!location.search&&!${$('account')}.hidden&&!${G}`);

  is('게임이 열림',await b.open('/'));await see('시작');
  if(acc===0){
    const r=await b.run('Q.rules()');
    ok('저절로 차는 게이지',Math.abs(r.rest-30)<.5&&r.cap>=100&&r.cap<100.1&&r.over&&r.mult===1,r);ok('필살기를 쓰면 게이지를 다 씀',r.used===0&&!r.afterOne,r);ok('달빛 원 안에서만 느려짐',r.slowIn>15&&r.slowIn<30&&r.fastOut>140&&r.moonEnd,r);ok('월영참과 사냥 시간',r.moon&&r.hunt>4&&r.huntGauge===0,r);ok('가만히 있으면 언젠가 맞음',r.dies==='dead',r);await b.open('/');
  }
  await b.run($('dressBtn')+'.click()');await see('꾸미기');await b.run($('dressed')+'.click()');
  await b.run($('go')+'.click()');await wait(700);is('한 판 시작',await b.run('Q.mode')==='play');
  await b.run($('pauseBtn')+'.click()');is('멈춤',await b.run('Q.mode')==='pause');await see('멈춤');await b.run($('gearBtn2')+'.click()');is('멈춤에서는 로그인 대신 안내',await b.run(`!${G}&&!${$('account')}.hidden`));await b.run($('settingsClose')+'.click()');await b.run($('resume')+'.click()');await wait(300);is('다시 하기',await b.run('Q.mode')==='play');
  // 임시 이름으로 올라간 기록을 들고 로그인
  await b.run('Q.over(3000)');const spot=()=>b.run(`(()=>{const r=${$('again')}.getBoundingClientRect(),k=${$('rank')};return[Math.round(r.top),k.offsetHeight,k.scrollHeight<=k.clientHeight+1,r.bottom<=innerHeight].join()})()`);
  await b.until('!'+$('over')+'.hidden');const at=await spot();is('임시 이름으로 자동으로 올라감',await b.until("!!document.querySelector('#rank .me .temp')&&!!document.querySelector('#rank .link')"));await wait(200);const then=await spot();ok(name+': 순위가 떠도 다시 하기 버튼은 그대로',at===then&&at.endsWith('true,true'),[at,then]);await see('결과');await b.shot('result'+acc);
  await b.run("document.querySelector('#rank .link').click()");is('이름 짓기 칸',await b.run("!!document.querySelector('#rank #nameIn')")&&await spot()===at);await see('이름 짓기');await b.shot('name'+acc);await b.run("document.querySelector('#rank .link').click()");is('나중에 짓기',await b.run("!!document.querySelector('#rank .me .temp')"));
  await b.run($('gearBtn')+'.click()');is('결과 화면에서도 로그인 버튼',await b.run(`!!${G}&&!${$('account')}.hidden`));await see('설정');await b.shot('set'+acc);
  await google(acc);is('로그인 뒤 이름 묻기',await b.until("!!document.querySelector('#account #nameIn')"));await see('로그인 이름 짓기');is('이름 칸에 임시 이름이 적혀 있음',await b.run("document.querySelector('#account #nameIn').value.length>3"));await b.shot('login'+acc);
  await b.run(`(()=>{const i=document.querySelector('#account #nameIn');if(${acc!==1})i.value='${ko?'시험냥'+acc:'Mochi'}';i.form.requestSubmit()})()`);
  is('로그인하고 기록 올림',await signed()&&await b.run(L('best'))==='3000');if(acc===1)is('그대로 저장하면 임시 이름 그대로',!await b.run(L('name')));await wait(800);
  await press(click.out);await see('로그아웃 확인');await press(click.cancel);is('로그아웃 취소',await b.run(L('login'))==='1');
  await press(click.out);await press(click.out);is('로그아웃하면 새로 시작',await b.until(`!!window.Q&&${L('login')}===null&&!!${G}`)&&await b.run(L('name'))===null);await wait(500);
  await google(acc);is('다시 로그인하면 돌아옴',await signed()&&await b.run(L('best'))==='3000');await wait(800);
  await b.run($('settingsClose')+'.click()');await b.run($('rankBtn')+'.click()');await b.until("!!document.querySelector('#boardList .line')");await b.run("document.querySelector('#boardList .line').click()");
  is('순위판에서 기록 펼치기',await b.run("!document.querySelector('#boardList .more').hidden&&!!document.querySelector('#boardList .r1 .face')"));if(ko)await see('순위판');
  await b.run($('boardClose')+'.click()');await b.run($('gearBtn')+'.click()');await b.run($('rankOn')+'.click()');await b.shot('off'+acc);await b.run($('settingsClose')+'.click()');await b.run('Q.over(9999)');await b.until('Q.mode==="play"');await b.until('!'+$('over')+'.hidden');await wait(500);is('끄면 순위에 안 올림',await b.run(L('norank'))==='1'&&!await b.run("document.querySelector('#rank li')"));await see('순위 끔');
  ok(name+': 오류 없음',!b.errors.length,b.errors);await b.shot(String(acc));await b.close();
}
await finish();
