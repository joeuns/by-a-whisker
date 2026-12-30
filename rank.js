// 순위판: 서버(server/worker.js)와 주고받고 화면에 보여줘요.
// 서버가 없거나(파일로 바로 열었을 때) 멈추면 순위 화면만 숨고 게임은 그대로 돼요
const HOME=window.ITCH?'https://by-a-whisker.com':''; // itch.io에 올린 판(tools/itch.sh)은 원래 사이트의 서버를 써요
// 임시 이름: 서버가 정한 기분 번호와 털색으로 지어요. 순서를 바꾸면 사람들의 이름이 바뀌고, 개수는 server/worker.js의 MOODS와 같아야 해요
const MOODS=['졸린','배고픈','심심한','신난','수줍은','용감한','엉뚱한','느긋한','재빠른','새침한','삐진','궁금한','씩씩한','나른한','도도한','통통한','조용한','수상한','억울한','행복한',
  '까칠한','엄숙한','당황한','진지한','얌전한','시무룩한','똑똑한','덤벙대는','꼬질한','우아한','능청맞은','겁 많은','눈치 없는','욕심 많은','고독한','의젓한','뻔뻔한','간지러운','비장한','하품하는'];
const FURS={백묘:'흰냥',흑묘:'깜냥',회묘:'잿빛냥',황묘:'치즈냥',갈묘:'밤톨냥',도묘:'복숭아냥',적묘:'홍시냥',녹묘:'쑥냥',청묘:'하늘냥',자묘:'포도냥'};
const nameOf=r=>r.temp==null?r.name:tt(MOODS[r.temp]||MOODS[0])+' '+tt(FURS[catClan(r.fur)]);
function gameRank($,look,show){
  const LS={get:k=>{try{return localStorage.getItem(k)}catch{}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
  const ON=location.protocol.startsWith('http')&&!/claude/.test(location.hostname);
  let player=LS.get('paperthin-player'),name=LS.get('paperthin-name')||'',run=null,pending=null,self,seq=0,tab='week',back='start',boardSeq=0;
  if(!/^[0-9a-f]{32}$/.test(player||'')){player=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');LS.set('paperthin-player',player)}
  const WHY={name:'이름은 2~10자, 글자와 숫자로 지어주세요.',badname:'이 이름은 쓸 수 없어요. 다른 이름으로 해주세요.',busy:'요청이 너무 많아요. 잠시 뒤에 다시 해주세요.',score:'이 기록은 순위에 올릴 수 없어요.',run:'이 기록은 순위에 올릴 수 없어요.',old:'너무 오래된 판이라 순위에 올릴 수 없어요.'};
  async function call(path,o={}){
    const r=await fetch(HOME+'/api/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({player,...o}),signal:AbortSignal.timeout(6000)});
    const b=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(b.error),{code:b.error});return b;
  }
  const why=e=>tt(WHY[e.code]||'순위 서버에 연결하지 못했어요. 게임은 계속할 수 있어요.'),num=n=>n.toLocaleString();
  // 다른 사람이 지은 이름이 들어가니까 항상 textContent로만 넣어요
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  function line(r){
    const li=el('li',(r.me?'me':'')+(r.rank<4?' top r'+r.rank:'')),face=el('i','face');face.style.setProperty('--fur',r.fur);face.style.setProperty('--band',r.band);
    li.append(el('b','',r.rank),face,el('span',r.temp==null?'':'temp',nameOf(r)),el('em','',num(r.score)));return li;
  }
  // 순위판에서는 줄을 누르면 그 판의 자세한 기록이 펼쳐져요. 한 번에 하나만 열려요
  function openLine(r){
    const li=line(r);if(r.thin==null)return li;
    const b=el('button','line'),d=el('dl','more');d.hidden=true;b.setAttribute('aria-expanded','false');b.append(...li.childNodes,el('i','fold'));
    for(const [k,v] of [['털끝 하나',tt('{0}번',num(r.thin))],['최고 배율','×'+num(r.mult)],['버틴 시간',tt('{0}초',r.secs.toFixed(1))]]){const c=el('div');c.append(el('dt','',tt(k)),el('dd','',v));d.append(c)}
    b.onclick=()=>{
      const on=d.hidden;for(const x of $('board').querySelectorAll('.line[aria-expanded=true]')){x.setAttribute('aria-expanded','false');x.nextSibling.hidden=true}
      b.setAttribute('aria-expanded',on);d.hidden=!on;if(on)li.scrollIntoView({block:'nearest'});
    };
    li.classList.add('has');li.append(b,d);return li;
  }

  // ---- 게임 오버 화면 ----
  function begin(){
    seq++;if(!ON){run=null;return}
    const day=new Date(Date.now()+9*3600e3).toISOString().slice(0,10),last=LS.get('paperthin-day');LS.set('paperthin-day',day); // 마지막으로 논 한국 날짜: 하루에 몇 명이 하는지 세요
    run=call('start',{first:last!==day,fresh:!last}).then(r=>r.run).catch(()=>null);
  }
  const place=(...x)=>$('rank').replaceChildren(...x);
  async function finish(rec){ // rec: {score,mult,secs,thin}, 테스트 판이면 null
    const id=++seq,mine=()=>id===seq;$('rank').hidden=!ON||!rec;if(!ON||!rec)return;
    if(off())return place(el('p','',tt('지금은 순위에 올리지 않아요. 설정에서 바꿀 수 있어요.')));
    place(el('p','',tt('순위 확인 중…')));
    const ticket=await run;if(!mine())return;
    if(ticket&&(!pending||rec.score>pending.score))pending={...rec,run:ticket}; // 아직 못 올린 기록 중 가장 좋은 것
    if(!pending)return place(el('p','',why({})));
    await send(mine);
  }
  async function send(mine){ // 이름을 안 지었으면 서버가 임시 이름으로 올려요
    const sent=pending;
    try{
      const r=await call('score',{...sent,...name?{name}:{auto:true},fur:look.fur,band:look.band});
      if(pending===sent)pending=null;if(!mine())return;
      if(r.short)return place(el('p','',tt('5초는 버텨야 순위에 올라가요.')));
      const me=r.around.find(x=>x.me);if(!name&&me.temp==null)rename(me.name);result(r,mine);
    }catch(e){
      if(['score','run','old'].includes(e.code)&&pending===sent)pending=null; // 다시 보내도 안 되는 기록은 버려요
      if(mine())place(el('p','',why(e)));
    }
  }
  function nameForm(label,value,go){
    const f=el('form','name'),i=el('input'),b=el('button','sub',label),m=el('small');i.id='nameIn';i.value=value;i.maxLength=10;i.placeholder=tt('이름 (2~10자)');i.autocomplete='off';i.setAttribute('aria-label',tt('순위판에 남길 이름'));m.setAttribute('role','alert');
    f.append(i,b,m);f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;m.textContent=await go(i.value.trim())||'';b.disabled=false};return f;
  }
  function askName(r,me,mine){ // 임시 이름 대신 쓸 이름 짓기. 이미 올라간 기록의 이름도 같이 바뀌어요
    const later=el('button','link',tt('나중에 짓기'));later.type='button';later.onclick=()=>result(r,mine);
    place(el('strong','',tt('이름을 지어주세요')),el('p','',tt('지금은 ‘{0}’으로 올라가 있어요.',nameOf(me))),nameForm(tt('정하기'),'',async v=>{
      try{const n=(await call('name',{name:v})).name;rename(n);if(mine()){me.name=n;delete me.temp;result(r,mine)}}catch(e){return why(e)}}),later);$('nameIn').focus();
  }
  const rename=n=>{name=n;LS.set('paperthin-name',n)};
  function result(r,mine){
    const i=r.around.findIndex(x=>x.me),me=r.around[i],nameIt=el('button','link',tt('임시 이름이에요 · 이름 짓기')),up=r.around[i-1],pct=Math.max(1,Math.ceil(r.rank/r.total*100));
    nameIt.type='button';nameIt.onclick=()=>askName(r,me,mine);
    const ul=el('ol');ul.append(...r.around.map(line));
    place(el('strong','',tt(r.rank===1?'이번 주 1위예요!':r.total>=20?'이번 주 {0}위 (상위 {1}%)':'이번 주 {0}위',num(r.rank),pct)),
      el('p','',up?tt('바로 위 ‘{0}’ 기록까지 딱 {1}점!',nameOf(up),num(up.score-r.score+1)):tt('이 자리를 지켜보세요.')),ul,...(me.temp!=null?[nameIt]:r.better&&self.hint?.()||[]));
    while(ul.clientHeight&&ul.scrollHeight>ul.clientHeight&&ul.children.length>1)(ul.lastChild.classList.contains('me')?ul.firstChild:ul.lastChild).remove(); // 칸 높이는 그대로 두고, 넘치면 나에게서 먼 줄부터 빼요
  }

  // ---- 순위판 화면 ----
  function open(from){back=from;show('board');load(tab)}
  async function load(t){
    const id=++boardSeq;tab=t;for(const k of ['week','all']){$('tab-'+k).setAttribute('aria-pressed',k===t);$('tab-'+k).classList.toggle('on',k===t)}
    const list=$('boardList'),me=$('boardMe');list.replaceChildren(el('p','',tt('불러오는 중…')));me.replaceChildren();
    $('boardNote').textContent=tt(t==='week'?'매주 월요일 0시에 새로 시작해요.':'지금까지의 모든 기록이에요.');
    try{
      const r=await call('board',{tab:t});if(id!==boardSeq)return;
      list.replaceChildren(...(r.top.length?r.top.map(openLine):[el('p','',tt('아직 기록이 없어요. 첫 번째 주인공이 되어보세요!'))]));list.scrollTop=0;
      if(r.me&&!r.top.some(x=>x.me))me.append(openLine(r.me.around.find(x=>x.me)));
      const mine=r.me?.around.find(x=>x.me);$('rename').hidden=!name&&!mine;$('rename').textContent=tt(name?'이름 바꾸기':'이름 짓기');
    }catch(e){if(id===boardSeq)list.replaceChildren(el('p','',why(e)))}
  }
  function close(){boardSeq++;$('renameBox').replaceChildren();show(back)}
  $('rename').onclick=()=>{
    const box=$('renameBox');if(box.firstChild)return box.replaceChildren();
    box.append(nameForm(tt(name?'바꾸기':'정하기'),name,async v=>{try{rename((await call('name',{name:v})).name);box.replaceChildren();load(tab)}catch(e){return why(e)}}));$('nameIn')?.focus();
  };
  for(const k of ['week','all'])$('tab-'+k).onclick=()=>load(k);
  $('boardClose').onclick=close;$('rankBtn').onclick=()=>open('start');$('rankBtn2').onclick=()=>open('over');
  // 설정의 "순위에 내 기록 올리기". 끄면 새 기록을 보내지 않아요
  const off=()=>LS.get('paperthin-norank')==='1',box=$('rankOn');$('rankOnRow').hidden=!ON;box.checked=!off();box.onchange=()=>LS.set('paperthin-norank',box.checked?'0':'1');
  let told;const online=new Promise(r=>told=r); // 처음 연결한 결과를 login.js도 같이 써요
  const again=/[?&](login|carry)=/.test(location.search)||(()=>{try{return!!sessionStorage.getItem('paperthin-said')}catch{}})(); // 로그인하느라 다시 연 건 방문으로 안 세요
  if(ON)call('board',{tab:'week',visit:!again,vs:!!new URLSearchParams(location.search).get('s'),from:HOME?'itch':location.search.slice(1).split(/[=&]/)[0]}).then(r=>{$('rankBtn').hidden=$('rankBtn2').hidden=false;told(r)}).catch(()=>{}); // 서버가 있을 때만 버튼이 보여요
  return self={begin,finish,close,call,online,on:ON,get name(){return name},set name(v){name=v},get pending(){return pending},set pending(v){pending=v},nameForm,why,hint:null}; // hint: 결과 화면에 덧붙일 버튼을 만드는 함수 (index.html)
}
