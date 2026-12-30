// 두루마리 뽑기: 확률, 엽전 계산, 두 기기 합치기, 화면, 로그인과 로그아웃
import fs from'node:fs';import path from'node:path';
import{ROOT,server,browser,ok,finish,wait}from'./lib.mjs';
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const G=new Function('localStorage','tt',read('cat.js')+read('gacha.js')+';return{CAT_DRAW,CAT_LOOKS,CAT_LOOK,catLook,bagClean,bagMerge,bagRoll,bagTop,drawPay,DRAW_BACK,DRAW_COST}')({getItem:()=>null},s=>s);
{ // 규칙
  const ids=Object.keys(G.CAT_DRAW);ok('뽑기 아이템이 모두 꾸미기에 있음',ids.every(k=>G.CAT_LOOKS[G.CAT_DRAW[k][0]][1][k]));ok('기본 차림에는 뽑기 아이템이 없음',!Object.values(G.CAT_LOOK).some(v=>G.CAT_DRAW[v]));
  const n=[0,0,0];for(let i=0;i<60000;i++)n[G.bagRoll({own:[],got:0,used:0,pulls:0,dry:0}).tier]++;const p=n.map(x=>x/600);ok('확률 82, 15, 3',Math.abs(p[0]-82)<1&&Math.abs(p[1]-15)<1&&Math.abs(p[2]-3)<.5,p);
  let worst=0,pulls=0,bad=0;for(let k=0;k<400;k++){const b=G.bagClean();let gap=0;while(b.own.length<ids.length){b.got+=100;const had=b.own.length,top=G.bagTop(b),r=G.bagRoll(b);gap++;pulls++;if(top===2?r.tier===2:!r.again){worst=Math.max(worst,gap);gap=0}if(r.again===(b.own.length>had)||new Set(b.own).size!==b.own.length)bad++}}
  ok('20번 안에 전설, 전설을 다 모았으면 새 아이템',worst<=20,worst);
  {const some=(...miss)=>G.bagClean({own:ids.filter(k=>!miss.includes(k)),got:9e5,pulls:50,dry:19}),one=(b,v)=>G.bagRoll(b,()=>v);let b=some('rock');ok('희귀 하나만 남으면 20번째에 그 희귀',one(b,.99).id==='rock'&&b.dry===0&&G.bagTop(b)===-1,b);
   b=some('mikan','rock');ok('흔함과 희귀가 남으면 희귀부터',one(b,.99).id==='rock');b=some('mikan','bolt');ok('전설이 남았으면 전설',one(b,.99).id==='bolt'&&b.dry===0);
   b=some('rock');b.dry=5;ok('이미 있는 전설이 나와도 횟수는 이어짐',one(b,.01).again&&b.dry===6,b);b=some('rock','bolt');b.dry=5;one(b,.2);ok('전설이 남았으면 희귀로는 안 끊김',b.dry===6,b)}
 ok('겹치지 않고 다 모임',!bad,bad);console.log('       다 모을 때까지 평균 '+(pulls/400).toFixed(1)+'번');
  const b=G.bagClean({got:250});G.bagRoll(b,()=>.99);ok('첫 뽑기는 공짜',b.used===0);G.bagRoll(b,()=>.99);ok('두 번째부터 100개',b.used===100);
  ok('너무 짧은 판은 엽전 없음',G.drawPay({secs:4,thin:9,score:1e6})===0&&G.drawPay({secs:30,thin:4,score:3000})===11&&G.drawPay({secs:300,thin:200,score:2e6})===100);
  const x=G.bagMerge({own:['mikan'],got:300,used:200,pulls:3},{own:['bolt'],got:250,used:0});ok('합치면 아이템은 더하고 엽전은 안 불어남',x.own.join()==='mikan,bolt'&&x.got===300&&x.used===200&&JSON.stringify(G.bagMerge(x,x))===JSON.stringify(x),x);
  ok('목은 비울 수 없고 기본은 목도리',!('none' in G.CAT_LOOKS.neck[1])&&G.catLook({...G.CAT_LOOK,neck:'none'}).neck==='scarf');
  ok('이상한 값은 버림',JSON.stringify(G.bagClean({own:['mikan','mikan','x',3],got:-5,used:1e99,pulls:'1'}))===JSON.stringify(G.bagClean({own:['mikan']}))&&G.bagClean(null).got===0);
  ok('계정에 담기는 크기',JSON.stringify({...G.CAT_LOOK,bag:{own:ids,got:9e9,used:9e9,pulls:99999,dry:19}}).length<=600);
}
const HOOK=`window.Q={get mode(){return mode},get worn(){return worn},get look(){return look},over(n,secs=20,c=false){begin();nextDrop=nextEvent=99;setTimeout(()=>{score=n;maxM=20;t=secs;thin=5;cheat=c;results()},300)},
  cut(lv){begin();nextDrop=nextEvent=99;charge(lv*100);strike();for(let i=0;i<150&&ult;i++){step(1/60);draw()}}};`;
const base=await server(8860),$=i=>`document.getElementById('${i}')`,bag="JSON.parse(localStorage.getItem('paperthin-bag')||'{}')";
const go=async([name,width,height,lang],i)=>{
  const b=await browser(8870+i,base,{width,height,lang,hook:HOOK}),is=(n,x,d)=>ok(name+': '+n,x,d),click=x=>b.run($(x)+'.click()');
  const see=async n=>{const r=JSON.parse(await b.run(`JSON.stringify([...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&!['SCRIPT','CANVAS','I'].includes(e.tagName)).flatMap(e=>{const o=[],q=e.getBoundingClientRect(),t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('')+(e.getAttribute('aria-label')||'');
    if(q.right>innerWidth+1||q.left<-1)o.push('넘침 '+e.tagName+'#'+e.id);if(${lang!=='ko-KR'}&&/[가-힣]/.test(t)&&!e.closest('[lang=ko]'))o.push('한국어 '+t.slice(0,30));return o}))`));is(n+' 화면',!r.length,r);await b.shot('draw-'+i+'-'+n)};
  const pull=async(...rolls)=>{await b.run(`(()=>{const q=${JSON.stringify(rolls)},m=Math.random;Math.random=()=>q.shift()??m();${$('drawGo')}.click();Math.random=m})()`); // 누르는 순간에만 난수를 바꿔요
    is('뽑는 중에는 못 닫음',await b.run($('drawClose')+'.disabled&&'+$('drawGo')+'.disabled'));return b.until("document.getElementById('scroll').classList.contains('open')&&!"+$('drawClose')+'.disabled',6)};
  is('열림',await b.open('/'));is('공짜 뽑기 알림 점',await b.run($('dressBtn')+".classList.contains('dot')"));
  await click('dressBtn');await b.run("document.querySelector('[data-gate=weapon]').click()");is('자물쇠를 누르면 뽑기로',await b.run('!'+$('draw')+".hidden&&Q.look.weapon==='sword'"));await wait(500);await see('뽑기 전');
  is('첫 뽑기 공짜로 나옴',await pull(.01,.99));is('전설: 바로 입혀 보여줌',await b.run("Q.worn.weapon==='bolt'&&Q.look.weapon==='sword'&&"+bag+".own.join()==='bolt'"));await see('전설');
  is('전설이면 로그인 안내',await b.run('!'+$('drawSave')+'.hidden&&'+$('drawNote')+'.hidden'));await click('drawSave');is('누르면 로그인 버튼',await b.run('!'+$('settings')+".hidden&&!!document.querySelector('#account .google')"));await see('로그인 안내');await click('settingsClose');is('닫으면 뽑기로',await b.run('!'+$('draw')+".hidden&&Q.worn.weapon==='bolt'&&!"+$('drawWear')+'.hidden'));
  is('엽전이 없으면 못 뽑음',await b.run($('drawGo')+'.disabled'));await click('drawWear');is('입기',await b.run("Q.look.weapon==='bolt'&&!"+$('dress')+".hidden&&JSON.parse(localStorage.getItem('paperthin-look')).weapon==='bolt'"));
  await b.run("(()=>{const o={};for(let i=0;i<60;i++){document.getElementById('shuffle').click();for(const k in Q.look)o[Q.look[k]]=1}window.R=Object.keys(CAT_DRAW).filter(k=>k!=='bolt'&&o[k])})()");is('랜덤은 없는 아이템을 안 입힘',(await b.run('R.join()'))==='',await b.run('R'));
  await b.run("document.querySelector('[data-v=bolt]').click()");await click('dressed');
  for(const lv of [1,2,3])await b.run('Q.cut('+lv+')');is('번개 칼로 필살기',!b.errors.length,b.errors);
  await b.run('Q.over(9000)');await b.until('!'+$('over')+'.hidden');is('엽전 받음',await b.run(bag+'.got')===14,await b.run(bag));is('모자라면 버튼 숨김',await b.run($('drawBtn2')+'.hidden'));await see('결과');
  await b.run('Q.over(9000,3)');await wait(500);is('3초 만에 끝나면 없음',await b.run(bag+'.got')===14);await b.run('Q.over(9000,50,true)');await wait(500);is('테스트 판은 없음',await b.run(bag+'.got===14&&'+$('coins')+'.hidden'));
  await b.run(`localStorage.setItem('paperthin-bag',JSON.stringify({...${bag},got:200}));Q.over(9000)`);await wait(500);is('모이면 버튼 보임',await b.run('!'+$('drawBtn2')+'.hidden'));await see('결과에서 뽑기');await click('drawBtn2');is('결과에서 뽑기',await pull(.9,.0));is('흔함',await b.run("Q.worn.head==='mikan'"));await see('흔함');is('흔함이면 안내 없음',await b.run($('drawSave')+'.hidden&&!'+$('drawNote')+'.hidden'));
  await click('drawClose');is('결과로 돌아옴, 안 입음',await b.run('!'+$('over')+".hidden&&Q.mode==='over'&&Q.worn.head!=='mikan'"));
  // 테스트 버튼 (내 컴퓨터에서만)
  await click('drawBtn2');const kept=await b.run("localStorage.getItem('paperthin-bag')");await click('testOpen');is('다 열기',await b.run(bag+'.own.length===Object.keys(CAT_DRAW).length&&!document.querySelector("#drawList .lock")'));
  await b.run("Q.look.neck='baby'");await click('testLock');is('다 잠그면 벗고 처음부터',await b.run(bag+".own.length===0&&Q.look.neck==='scarf'&&Q.look.weapon==='sword'&&document.querySelectorAll('#drawList .lock').length===Object.keys(CAT_DRAW).length&&!"+$('drawGo')+'.disabled'));await see('다 잠금');
  await b.run(`localStorage.setItem('paperthin-bag',${JSON.stringify(kept)})`);await click('drawClose');
  // 다 모으면 잠겨요
  await b.run(`localStorage.setItem('paperthin-bag',JSON.stringify({own:Object.keys(CAT_DRAW).filter(k=>k!=='rock'),got:500,used:0,pulls:60,dry:19}))`);await click('drawBtn2');is('새 아이템까지 1번',await b.run($('drawNote')+`.textContent.includes(tt('새 아이템까지 최대 {0}번',1))`));
  is('마지막 하나',await pull(.99,.99)&&await b.run("Q.worn.head==='rock'&&"+$('drawGo')+".disabled&&"+$('drawGo')+".textContent===tt('다 모았어요!')&&!"+$('dressBtn')+".classList.contains('dot')"));await see('다 모음');await click('drawClose');is('결과 버튼도 숨김',await b.run($('drawBtn2')+".hidden&&!"+$('coinSay')+".textContent.includes('-')"));
  await click('homeBtn');await click('dressBtn');await click('drawBtn');await see('다 모은 뒤');await click('drawGo');is('더 못 뽑음',await b.run(bag+'.pulls')===61);await click('drawClose');await click('dressed');
  await b.run(`localStorage.setItem('paperthin-bag',${JSON.stringify(kept)});Q.over(9000)`);await wait(500);
  // 창을 닫아도 뽑은 건 남아요
  await click('drawBtn2');await b.run(`(()=>{const q=[.1],m=Math.random;Math.random=()=>q.shift()??.2;${$('drawGo')}.click();Math.random=m})()`);const had=await b.run(bag+'.own.join()');await b.open('/');is('도중에 새로고침해도 남음',await b.run(bag+'.own.join()')===had&&had.includes('teacup'),had);
  if(!i){ // 로그인하면 계정에, 로그아웃하면 두고 가기
    const google=async()=>{await click('gearBtn');await b.run("document.querySelector('#account .google').click()");await b.until("!!document.getElementById('a0')");await b.run("document.getElementById('a0').click()");return b.until("!!window.Q&&localStorage.getItem('paperthin-login')==='1'&&!location.search&&[...document.querySelectorAll('#account button')].some(b=>b.textContent==='로그아웃')")}; // 로그아웃 버튼은 새로고침까지 끝나야 보여요. 느린 컴퓨터에서 미리 누르지 않게 기다려요
    const out=async()=>{const p="[...document.querySelectorAll('#account button')].find(b=>b.textContent==='로그아웃').click()";await b.run(p);await b.run(p);await b.until("!!window.Q&&localStorage.getItem('paperthin-login')===null&&!!document.querySelector('#account .google')");await wait(400)};
    is('로그인',await google());is('아이템이 계정에 따라감',await b.run(bag+'.own.sort().join()')===had.split(',').sort().join());await wait(700);await out();is('로그아웃하면 빈 주머니, 번개 칼도 벗음',await b.run('!'+bag+".own?.length&&Q.look.weapon!=='bolt'"));
    await b.run("localStorage.setItem('paperthin-bag',JSON.stringify({own:['baby'],got:10,used:0,pulls:1}))");is('다른 곳에서 뽑고 로그인',await google());const all=await b.run(bag+'.own.join()');is('둘이 합쳐짐',all.includes('baby')&&all.includes('bolt'),all);
    await wait(900);await b.run("localStorage.setItem('paperthin-bag','{}')");await b.open('/');is('새 기기에서도 계정 것이 내려옴',await b.until(bag+".own?.join()==='"+all+"'",5),await b.run(bag));
  }
  if(!i){ // 너무 짧아서 안 올라간 판 뒤에 로그인해도 아이템은 따라가요
    const p=t=>b.run("[...document.querySelectorAll('#account button')].find(b=>b.textContent==='"+t+"').click()");await click('gearBtn');await p('로그아웃');await p('로그아웃');await b.until("!!window.Q&&localStorage.getItem('paperthin-login')===null&&!!document.querySelector('#account .google')");await wait(400);
    await b.run("localStorage.setItem('paperthin-bag',JSON.stringify({own:['oni'],got:10,used:0,pulls:1}));Q.over(300,.2)");await b.until("/5초/.test(document.getElementById('rank').textContent)");await click('gearBtn');await b.run("document.querySelector('#account .google').click()");await b.until("!!document.getElementById('a0')");await b.run("document.getElementById('a0').click()");
    is('기록은 없어도 아이템은 따라감',await b.until("!!window.Q&&localStorage.getItem('paperthin-login')==='1'&&!location.search&&"+bag+".own.includes('oni')&&"+bag+".own.includes('bolt')&&[...document.querySelectorAll('#account button')].some(b=>b.textContent==='로그아웃')",20),await b.run(bag));
    await b.run(`localStorage.setItem('paperthin-bag',JSON.stringify({own:['bolt'],got:500,used:0,pulls:1}));${$('settings')}.hidden||${$('settingsClose')}.click();${$('dressBtn')}.click();${$('drawBtn')}.click()`);await pull(.1,.0);is('로그인한 사람에게는 안내 없음',await b.run("document.getElementById('scroll').classList.contains('t1')&&"+$('drawSave')+'.hidden'));
  }
  is('오류 없음',!b.errors.length,b.errors);await b.close();
};
await Promise.all([['폰',360,740,'ko-KR'],['영어 컴퓨터',1100,740,'en-US']].map(go));await finish();
