// 구글 로그인(선택): 설정 화면의 "기록 이어하기". 로그인 없이도 게임은 그대로 돼요.
// 로그인하면 서버(server/login.js)가 준 번호를 paperthin-player에 넣어서, 다른 기기에서도 한 사람으로 이어져요
function gameLogin($,pack,rank,settings,apply){ // pack(): 저장할 꾸미기와 뽑기 주머니 // apply({best,look}): 서버에 있던 최고점수와 꾸미기를 게임에 넣기
  const LS={get:k=>{try{return localStorage.getItem(k)}catch{}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
  const SS={get:k=>{try{return sessionStorage.getItem(k)}catch{}},set:(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}};
  const ua=navigator.userAgent,HERE=HOME||location.origin;
  // 구글이 로그인을 막는 앱 속 브라우저 (X, 인스타, 스레드, 카톡, 네이버 등)
  const APP=/Twitter|FBAN|FBAV|Instagram|Barcelona|KAKAOTALK|NAVER|Line\/|; wv\)/i.test(ua)||/iPhone|iPad|iPod/.test(ua)&&!/Safari\//.test(ua);
  const box=$('account'),num=n=>n.toLocaleString(),on=()=>LS.get('paperthin-login')==='1';
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}; // 이름이 들어가니까 textContent만 써요
  const btn=(text,go,cls='sub')=>{const b=el('button',cls,text);b.type='button';b.onclick=go;return b};
  const pair=(...x)=>{const d=el('div','pair');d.append(...x);return d};
  const note=text=>{const s=el('small','note',text);s.setAttribute('role','status');return s};
  const put=(...x)=>box.replaceChildren(el('b','',tt('기록 이어하기')),...x);
  const guest={player:'paperthin-player',name:'paperthin-name',best:'paperthin-best',bag:'paperthin-bag'};
  const wear=v=>{for(const k in guest)LS.set(guest[k],v?.[k]??null)}; // 이 브라우저의 주인 바꾸기. 없으면 새 사람으로 시작해요
  const reload=said=>{SS.set('paperthin-said',said);location.replace('/')};

  let busy=false; // 합칠지 묻는 중에는 설정을 닫았다 열어도 그대로 둬요
  function draw(said){
    busy=false;
    const say=note(said||'');
    if(on()){
      put(el('p','',rank.name?tt('{0}님으로 로그인했어요.',rank.name):tt('로그인했어요.')),say,pair(btn(tt('로그아웃'),askOut),btn(tt('계정 삭제'),askLeave)));
    }else if(HOME||APP)handoff(said);
    else{
      const b=btn('',start,'google');b.append(logo(),el('span','',tt('Google로 로그인')));
      put(el('p','',tt('로그인하면 다른 기기에서도 같은 기록으로 할 수 있어요.')),b,say,pair(btn(tt('로그인이 안 되나요?'),()=>handoff(),'link'),terms()));
    }
  }
  const terms=()=>{const a=el('a','link',tt('개인정보 안내'));a.href=HERE+'/privacy';a.target='_blank';a.rel='noopener';return a};
  function logo(){ // 구글 로고 (정해진 모양과 색을 그대로 써야 해요)
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 48 48');s.setAttribute('width','20');s.setAttribute('height','20');s.setAttribute('aria-hidden','true');
    for(const [c,d] of [['#EA4335','M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],['#4285F4','M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
      ['#FBBC05','M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],['#34A853','M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z']]){
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('fill',c);p.setAttribute('d',d);s.append(p)}
    return s;
  }
  function start(){LS.set('paperthin-lang',LANG);if(rank.pending)SS.set('paperthin-run',JSON.stringify({...rank.pending,player:LS.get(guest.player)})); // 아직 이름을 안 정한 기록은 들고 가요
    location.href='/login'} // 돌아왔을 때 보던 언어 그대로

  // 로그인이 막히는 곳: 기록을 가지고 다른 브라우저로 가는 주소를 줘요
  async function handoff(said){
    put(note(tt('불러오는 중…')));
    let id='';try{id=(await rank.call('carry')).id}catch{}
    if(on())return draw();
    const url=HERE+'/'+(id?'?carry='+id:''),i=el('input'),say=note(said||'');i.readOnly=true;i.value=url;i.setAttribute('aria-label',tt('이어하기 주소'));i.onclick=()=>i.select();
    const copy=btn(tt('주소 복사'),async()=>{try{await navigator.clipboard.writeText(url);say.textContent=tt('복사했어요! 다른 브라우저 주소창에 붙여넣으세요.')}catch{i.focus();i.select();say.textContent=tt('위 주소를 길게 눌러 복사해 주세요.')}});
    const x=[copy];if(HOME){const a=el('a','btn',tt('새 창으로 열기'));a.href=url;a.target='_blank';a.rel='noopener';x.unshift(a)}else if(!APP)x.push(btn(tt('돌아가기'),()=>draw()));
    put(el('p','',tt(HOME?'로그인은 by-a-whisker.com에서 할 수 있어요.':APP?'이 앱 안에서는 구글 로그인이 막혀 있어요. 아래 주소를 크롬이나 사파리에서 열어주세요.':'아래 주소를 크롬이나 사파리에서 열고 로그인해 주세요.')+(id?' '+tt('이 기록도 따라가요. (1시간 동안, 한 번만)'):'')),i,pair(...x),say);
  }

  // 구글에서 돌아온 뒤: 이 브라우저의 기록을 합칠지 정하고 번호를 받아요
  async function enter(merge,name,keep){ // keep: 임시 이름 그대로 쓰기
    const items=merge!==false; // 이 브라우저에서 뽑은 아이템도 계정에 넣을지
    busy=true;const run=rank.pending;if(name==null)put(note(tt('불러오는 중…')));
    try{
      const r=await rank.call('account',{look:pack(items),carry:SS.get('paperthin-carry')||undefined,merge,run:run||undefined,name,keep});
      if(r.ask)return r.fresh&&!r.from&&r.here.temp!=null?askName(r.here,true,true):ask(r);if(r.askName)return askName(r,merge);
      SS.set('paperthin-carry',null);
      if(merge===false&&!on()&&r.player!==LS.get(guest.player))LS.set('paperthin-guest',JSON.stringify(Object.fromEntries(Object.entries(guest).map(([k,v])=>[k,LS.get(v)])))); // 합치지 않은 기록은 로그아웃하면 돌아와요
      const bag=!items&&r.player!==LS.get(guest.player)?bagClean(r.look?.bag):bagMerge(bagRead(),r.look?.bag); // 합치지 않으면 이 브라우저의 아이템도 두고 가요
      wear({bag:JSON.stringify(bag),player:r.player,name:r.name,best:Math.max(r.best,merge||r.player===LS.get(guest.player)?+LS.get(guest.best)||0:0)});
      if(r.look)LS.set('paperthin-look',JSON.stringify(r.look));
      LS.set('paperthin-login','1');reload(r.posted?'로그인하고 방금 기록도 순위판에 올렸어요!':'로그인했어요! 이제 다른 기기에서도 로그인하면 이어져요.');
    }catch(e){if(name!=null&&(e.code==='name'||e.code==='badname'))return rank.why(e);draw(tt(e.code==='login'?'로그인 시간이 지났어요. 다시 로그인해 주세요.':'로그인하지 못했어요. 잠시 뒤에 다시 해주세요.'))}
  }
  function askName(r,merge,fresh){ // 임시 이름으로 올라간 기록을 계정에 저장하기 전에 이름을 지을 기회를 줘요. fresh: 새 계정이라 저장할지도 같이 물어요
    const temp=nameOf(r),f=rank.nameForm(tt('저장하기'),temp,v=>v===temp?enter(merge,undefined,true):enter(merge,v)),i=f.querySelector('input');i.onfocus=()=>i.select(); // 임시 이름을 미리 써두고, 안 고치면 그대로 써요
    put(el('p','',tt('{0}점 기록을 계정에 저장해요. 순위판에 보일 이름을 지어주세요.',num(r.score))),f,...(fresh?[btn(tt('내 기록이 아니에요. 새로 시작'),()=>enter(false),'link')]:[]));
  }
  function ask(r){
    const row=(k,v)=>{const d=el('div');d.append(el('span','',k),el('em','',v?tt('{0} · {1}점',nameOf(v),num(v.score)):tt('기록 없음')));return d},t=el('div','cmp');
    if(r.here)t.append(row(tt('이 브라우저'),r.here));if(r.from)t.append(row(tt('가져온 기록'),r.from));if(!r.fresh)t.append(row(tt('내 계정'),r.there));
    put(el('p','',tt(r.fresh?'이 기록을 내 계정에 저장할까요?':'기록을 하나로 합칠까요? 더 높은 점수가 남아요.')),t,
      pair(btn(tt(r.fresh?'저장하기':'합치기'),()=>enter(true),'gold'),btn(tt(r.fresh?'새로 시작':'합치지 않기'),()=>enter(false))),note(tt(r.fresh?'내 기록이 아니라면 새로 시작을 눌러주세요.':'내 기록이 아니라면 합치지 마세요.')));
  }
  function askOut(){
    put(el('p','',tt(LS.get('paperthin-guest')?'로그아웃하면 이 브라우저는 로그인 전 기록으로 돌아가요. 지금 기록은 계정에 남아 있고, 다시 로그인하면 돌아와요.':'로그아웃하면 이 브라우저는 새로 시작해요. 지금 기록은 계정에 남아 있고, 다시 로그인하면 돌아와요.')),pair(btn(tt('취소'),()=>draw()),btn(tt('로그아웃'),logout,'gold')));
  }
  function logout(){ // 다음 사람과 기록이 섞이지 않게 로그인 전 상태로 돌려놔요
    let g=null;try{g=JSON.parse(LS.get('paperthin-guest'))}catch{}
    wear(g);LS.set('paperthin-guest',null);LS.set('paperthin-login',null);reload('로그아웃했어요. 기록은 계정에 남아 있어요.');
  }
  function askLeave(){
    const say=note('');
    put(el('p','',tt('계정과 순위 기록이 모두 지워지고 되돌릴 수 없어요. 정말 지울까요?')),pair(btn(tt('취소'),()=>draw()),btn(tt('모두 지우기'),async e=>{
      e.target.disabled=true;
      try{await rank.call('leave');let g=null;try{g=JSON.parse(LS.get('paperthin-guest'))}catch{}wear(g);LS.set('paperthin-guest',null);LS.set('paperthin-login',null);reload('계정과 기록을 모두 지웠어요.')}
      catch{e.target.disabled=false;say.textContent=tt('지우지 못했어요. 잠시 뒤에 다시 해주세요.')}
    },'red')),say);
  }

  let ready=false;
  // 서버가 로그인을 쓸 수 있다고 알려준 뒤에 시작해요
  rank.online?.then(r=>{
    if(!r?.login)return;
    ready=true;const q=new URLSearchParams(location.search),said=SS.get('paperthin-said'),back=q.get('login'),carry=q.get('carry');SS.set('paperthin-said',null);
    if(back||carry)try{history.replaceState(null,'','/')}catch{}
    if(/^[0-9a-f]{32}$/.test(carry||''))SS.set('paperthin-carry',carry);
    try{const r=JSON.parse(SS.get('paperthin-run'));if(r?.player===LS.get(guest.player)&&!rank.pending){delete r.player;rank.pending=r}}catch{} // 취소하고 돌아와도 다음 판이 끝나면 같이 올릴 수 있어요
    SS.set('paperthin-run',null);
    if((back||carry||said)&&!$('start').hidden)settings.open('start');
    draw(said&&tt(said));
    if(back==='ok'||carry&&on())return enter();
    if(back)return draw(tt(back==='no'?'로그인을 취소했어요.':'로그인하지 못했어요. 잠시 뒤에 다시 해주세요.'));
    if(carry&&!HOME&&!APP)draw(tt('기록을 가져왔어요. 로그인하면 내 계정에 저장돼요.'));
    if(on())rank.call('sync').then(r=>{
      if(!r.linked){wear(null);LS.set('paperthin-login',null);return reload('이 계정은 다른 기기에서 삭제됐어요.')}
      if(r.name){rank.name=r.name;LS.set(guest.name,r.name)}
      const mine=bagRead(),all=bagMerge(mine,r.look?.bag);bagSave(all);apply(r);if(JSON.stringify(all)!==JSON.stringify(bagClean(r.look?.bag)))save(); // 다른 기기에서 뽑은 아이템 맞추기
      if($('settings').hidden)draw();
    }).catch(()=>{});
  });
  function save(){if(ready&&on())rank.call('sync',{look:pack()}).catch(()=>{})}
  $('dressed').addEventListener('click',save);$('drawWear').addEventListener('click',save);
  return{save,
    // 하던 판이 사라지지 않게, 멈춤 화면에서는 안내만 보여요
    show(from){
      box.hidden=!ready;if(!ready||busy)return;
      if(from==='pause')put(el('p','',tt('로그인과 로그아웃은 이 판이 끝난 뒤에 할 수 있어요.')));else draw();
    },
    get hint(){return ready&&!on()},
    get canSave(){return ready&&!on()&&!HOME&&!APP} // 여기서 바로 로그인할 수 있을 때만. itch.io와 앱 속 브라우저의 아이템은 못 옮겨요
  };
}
