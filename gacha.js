// 두루마리 뽑기: 판이 끝나면 엽전을 받고, 엽전으로 꾸미기 아이템을 뽑아요. 돈으로는 못 사고, 점수에도 영향이 없어요.
// 뽑기 전용 아이템과 등급은 cat.js의 CAT_DRAW에 있어요
const DRAW_COST=100,DRAW_RATE=[70,25,5],DRAW_BACK=[20,40,100],DRAW_SURE=20; // 값, 등급별 확률(%), 이미 있는 게 나왔을 때 돌려주는 엽전, 이 횟수 안에 전설 하나는 꼭 (전설을 다 모았으면 아직 없는 아이템)
const DRAW_TIER=['흔함','희귀','전설'];
// 주머니: own 뽑은 아이템, got 지금까지 받은 엽전, used 쓴 엽전, pulls 뽑은 횟수, dry 전설 없이 뽑은 횟수 (전설을 다 모은 뒤로는 새 아이템 없이 뽑은 횟수)
function bagClean(v){
  const o=v&&typeof v==='object'?v:{},n=k=>Number.isSafeInteger(o[k])&&o[k]>0?o[k]:0;
  return{own:Object.keys(CAT_DRAW).filter(k=>Array.isArray(o.own)&&o.own.includes(k)),got:n('got'),used:Math.min(n('used'),n('got')),pulls:n('pulls'),dry:n('dry')};
}
function bagRead(){try{return bagClean(JSON.parse(localStorage.getItem('paperthin-bag')))}catch{return bagClean()}}
function bagSave(b){try{localStorage.setItem('paperthin-bag',JSON.stringify(b))}catch{}}
// 두 기기의 주머니 합치기. 받은 것과 쓴 것을 따로 세서, 여러 번 합쳐도 엽전이 불어나지 않아요
function bagMerge(a,b){a=bagClean(a);b=bagClean(b);const m=k=>Math.max(a[k],b[k]);return bagClean({own:[...a.own,...b.own],got:m('got'),used:m('used'),pulls:m('pulls'),dry:m('dry')})}
// 안 가진 뽑기 아이템을 걸치고 있으면 벗겨요 (로그아웃하면 주머니도 바뀌니까요)
function bagFit(look){const own=bagRead().own;for(const k in look)if(CAT_DRAW[look[k]]&&!own.includes(look[k]))look[k]={weapon:'sword',neck:'scarf'}[k]||'none';return look}
const bagMiss=b=>Object.keys(CAT_DRAW).filter(k=>!b.own.includes(k)),bagTop=b=>Math.max(-1,...bagMiss(b).map(k=>CAT_DRAW[k][1])); // 아직 없는 아이템들, 그중 가장 높은 등급 (다 모았으면 -1)
// 한 번 뽑기. 등급을 먼저 정하고, 그 등급에서 아직 없는 것부터 나와요
function bagRoll(b,rnd=Math.random){
  const r=rnd()*100,top=bagTop(b),tier=b.dry>=DRAW_SURE-1&&top>=0?top:r<DRAW_RATE[2]?2:r<DRAW_RATE[2]+DRAW_RATE[1]?1:0;
  const all=Object.keys(CAT_DRAW).filter(k=>CAT_DRAW[k][1]===tier),fresh=all.filter(k=>!b.own.includes(k)),from=fresh.length?fresh:all,id=from[Math.min(from.length-1,rnd()*from.length|0)];
  if(b.pulls)b.used+=DRAW_COST;b.pulls++;b.dry=(top===2?tier===2:fresh.length)?0:b.dry+1; // 첫 뽑기는 공짜
  if(fresh.length)b.own.push(id);else b.got+=DRAW_BACK[tier];
  return{id,tier,again:!fresh.length};
}
// 한 판에 받는 엽전. 5초도 안 버티면 없어요
const drawPay=r=>r.secs<5?0:Math.min(100,5+r.thin+Math.floor(Math.sqrt(r.score)/20));

function gameGacha($,ui){ // ui: {calm,tone,wear(id),puff(tier),charge(tier),equip(id),leave(),saved(),canSave(),login(),dev}
  const left=b=>b.got-b.used,can=b=>bagTop(b)>=0&&(!b.pulls||left(b)>=DRAW_COST),num=n=>n.toLocaleString();
  const name=id=>tt(CAT_LOOKS[CAT_DRAW[id][0]][1][id]);
  let busy=false,won=null,seq=0;
  for(const id in CAT_DRAW){const s=document.createElement('span');s.dataset.id=id;s.className='t'+CAT_DRAW[id][1];$('drawList').append(s)}
  function refresh(){
    const b=bagRead(),ok=can(b),top=bagTop(b);
    for(const i of ['dressBtn','drawBtn'])$(i).classList.toggle('dot',ok);
    $('drawCoin').textContent=num(left(b));
    $('drawGo').textContent=top<0&&!busy?tt('다 모았어요!'):b.pulls?tt('뽑기 · 엽전 {0}개',DRAW_COST):tt('첫 뽑기는 공짜!');
    $('drawGo').disabled=busy||!ok;$('drawWear').hidden=!won||busy;$('drawClose').disabled=busy;$('drawTest').hidden=!ui.dev;
    const keep=!busy&&won?.tier>0&&ui.canSave();$('drawSave').hidden=!keep;$('drawNote').hidden=keep; // 희귀나 전설이 나오면 확률 자리에 로그인 안내
    if(!busy)$('drawNote').textContent=top<0?tt('엽전은 계속 모여요.')+'\n'+tt('새 아이템이 나오면 쓸 수 있어요.'):tt('흔함 {0}% · 희귀 {1}% · 전설 {2}%',...DRAW_RATE)+'\n'+tt(top===2?'전설까지 최대 {0}번':'새 아이템까지 최대 {0}번',Math.max(1,DRAW_SURE-b.dry));
    for(const s of $('drawList').children){const has=b.own.includes(s.dataset.id)&&!(busy&&won&&!won.again&&won.id===s.dataset.id);s.textContent=name(s.dataset.id);s.classList.toggle('lock',!has);has?s.removeAttribute('aria-label'):s.setAttribute('aria-label',tt('{0} (아직 없음)',name(s.dataset.id)))}
    if(!won&&!busy)say('',top<0?tt('두루마리를 모두 펼쳤어요!'):ok?tt('두루마리를 펼쳐보세요'):tt('엽전 {0}개를 더 모으면 뽑을 수 있어요',DRAW_COST-left(b)));
    return b;
  }
  function say(small,big,tier=-1){$('drawTier').textContent=small;$('drawName').textContent=big;$('scroll').className='t'+tier+(tier<0?' idle':' open')}
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function go(){
    const b=bagRead();if(busy||!can(b))return;
    const me=++seq,r=bagRoll(b);bagSave(b);busy=true;won=r;ui.saved(); // 결과를 먼저 저장해서, 도중에 창을 닫아도 잃지 않아요
    ui.wear(null);refresh();$('scroll').className='roll';$('drawTier').textContent=$('drawName').textContent='';
    for(let i=0;i<4;i++)setTimeout(()=>ui.tone(150+i*25,.08,.12,'triangle',90),i*150);
    await wait(650);ui.charge(r.tier);
    const n=r.tier===2?9:4;for(let i=0;i<n;i++)setTimeout(()=>ui.tone(260*2**(i/(r.tier===2?6:12)),.09,.09,'square'),i*90);
    await wait(r.tier===2?1000:420);if(me!==seq)return;
    busy=false;ui.wear(r.id);ui.puff(r.tier);
    [[0,7],[0,4,7,12],[0,4,7,12,16,19,24]][r.tier].forEach((k,i)=>setTimeout(()=>ui.tone(440*2**(k/12),.28,.11,'square'),i*70));
    say(tt(DRAW_TIER[r.tier])+(r.again?' · '+tt('이미 있어서 엽전 {0}개를 돌려받았어요',DRAW_BACK[r.tier]):''),name(r.id),r.tier);refresh();$('drawGo').disabled||$('drawGo').focus({preventScroll:true});
  }
  $('drawGo').onclick=go;
  $('drawWear').onclick=()=>{ui.equip(won.id);won=null;ui.leave()};
  $('drawSave').onclick=()=>ui.login();
  $('drawClose').onclick=()=>close();
  // 테스트 버튼: 내 컴퓨터에서만 보여요. 다 잠그면 엽전과 첫 공짜 뽑기까지 처음으로 돌아가요
  const test=f=>()=>{if(busy)return;const b=bagRead();bagSave(f(b)||b);won=null;ui.refit();ui.saved();refresh()};
  $('testCoin').onclick=test(b=>{b.got+=500});$('testOpen').onclick=test(b=>{b.own=Object.keys(CAT_DRAW);b.pulls||=1});$('testLock').onclick=test(()=>bagClean());
  function close(){if(busy)return;won=null;ui.wear(null);ui.leave()}
  return{refresh,close,
    open(){won=null;busy=false;seq++;refresh()},
    // 판이 끝났을 때 결과 화면에 받은 엽전 보여주기. r이 없으면(테스트 판) 숨겨요
    earn(r){
      $('coins').hidden=!r;if(!r)return;
      const n=drawPay(r),b=bagRead();b.got+=n;bagSave(b);refresh();if(n)ui.saved();this.tell(n);
    },
    tell(n=this.last){
      this.last=n;const b=bagRead(),ok=can(b);$('drawBtn2').hidden=!ok;
      $('coinSay').textContent=(n?tt('엽전 +{0}',n):tt('5초는 버텨야 엽전을 받아요'))+(ok||bagTop(b)<0?'':' · '+tt('뽑기까지 {0}개',DRAW_COST-left(b)));
    }
  };
}
