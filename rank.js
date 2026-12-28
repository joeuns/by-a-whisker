// 순위판: 서버(server/worker.js)와 주고받고 화면에 보여줘요.
// 서버가 없거나(파일로 바로 열었을 때) 멈추면 순위 화면만 숨고 게임은 그대로 돼요
const HOME=window.ITCH?'https://by-a-whisker.com':''; // itch.io에 올린 판(tools/itch.sh)은 원래 사이트의 서버를 써요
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
    li.append(el('b','',r.rank),face,el('span','',r.name),el('em','',num(r.score)));return li;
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
    place(el('p','',tt('순위 확인 중…')));
    const ticket=await run;if(!mine())return;
    if(ticket&&(!pending||rec.score>pending.score))pending={...rec,run:ticket}; // 아직 못 올린 기록 중 가장 좋은 것
    if(!pending)return place(el('p','',why({})));
    if(!name)return ask(mine);
    await send(name,mine);
  }
  async function send(as,mine){
    const sent=pending;
    try{
      const r=await call('score',{...sent,name:as,fur:look.fur,band:look.band});
      if(pending===sent)pending=null;name=as;LS.set('paperthin-name',as);
      if(mine())result(r);return'';
    }catch(e){
      if(['score','run','old'].includes(e.code)&&pending===sent)pending=null; // 다시 보내도 안 되는 기록은 버려요
      if(mine()&&!(e.code==='name'||e.code==='badname'))place(el('p','',why(e)));return why(e);
    }
  }
  async function ask(mine){ // 첫 기록: 몇 위인지 먼저 보여주고 이름을 물어봐요
    let r;const p=pending;try{r=await call('score',p)}catch(e){if(['score','run','old'].includes(e.code)&&pending===p)pending=null;if(mine())place(el('p','',why(e)));return}
    if(!mine())return;
    const f=nameForm(tt('올리기'),'',v=>send(v,mine));place(el('strong','',tt('이번 주 {0}위 기록이에요!',num(r.rank))),el('p','',tt('{0}점을 순위판에 남길 이름을 지어주세요.',num(p.score))),f);
  }
  function nameForm(label,value,go){
    const f=el('form','name'),i=el('input'),b=el('button','sub',label),m=el('small');i.id='nameIn';i.value=value;i.maxLength=10;i.placeholder=tt('이름 (2~10자)');i.autocomplete='off';i.setAttribute('aria-label',tt('순위판에 남길 이름'));m.setAttribute('role','alert');
    f.append(i,b,m);f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;m.textContent=await go(i.value.trim())||'';b.disabled=false};return f;
  }
  function result(r){
    const i=r.around.findIndex(x=>x.me),up=r.around[i-1],pct=Math.max(1,Math.ceil(r.rank/r.total*100));
    const ul=el('ol');ul.append(...r.around.map(line));
    place(el('strong','',tt(r.rank===1?'이번 주 1위예요!':r.total>=20?'이번 주 {0}위 (상위 {1}%)':'이번 주 {0}위',num(r.rank),pct)),
      el('p','',up?tt('바로 위 ‘{0}’ 기록까지 딱 {1}점!',up.name,num(up.score-r.score+1)):tt('이 자리를 지켜보세요.')),ul,...(r.better&&self.hint?.()||[]));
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
      $('rename').hidden=!name;
    }catch(e){if(id===boardSeq)list.replaceChildren(el('p','',why(e)))}
  }
  function close(){boardSeq++;$('renameBox').replaceChildren();show(back)}
  $('rename').onclick=()=>{
    const box=$('renameBox');if(box.firstChild)return box.replaceChildren();
    box.append(nameForm(tt('바꾸기'),name,async v=>{try{name=(await call('name',{name:v})).name;LS.set('paperthin-name',name);box.replaceChildren();load(tab)}catch(e){return why(e)}}));$('nameIn')?.focus();
  };
  for(const k of ['week','all'])$('tab-'+k).onclick=()=>load(k);
  $('boardClose').onclick=close;$('rankBtn').onclick=()=>open('start');$('rankBtn2').onclick=()=>open('over');
  let told;const online=new Promise(r=>told=r); // 처음 연결한 결과를 login.js도 같이 써요
  const again=/[?&](login|carry)=/.test(location.search)||(()=>{try{return!!sessionStorage.getItem('paperthin-said')}catch{}})(); // 로그인하느라 다시 연 건 방문으로 안 세요
  if(ON)call('board',{tab:'week',visit:!again,vs:!!new URLSearchParams(location.search).get('s'),from:HOME?'itch':location.search.slice(1).split(/[=&]/)[0]}).then(r=>{$('rankBtn').hidden=$('rankBtn2').hidden=false;told(r)}).catch(()=>{}); // 서버가 있을 때만 버튼이 보여요
  return self={begin,finish,close,call,online,on:ON,get name(){return name},set name(v){name=v},get pending(){return pending},set pending(v){pending=v},nameForm,why,hint:null}; // hint: 결과 화면에 덧붙일 버튼을 만드는 함수 (index.html)
}
