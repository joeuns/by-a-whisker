// 설정 화면: 소리 크기와 개발자에게 오류 문의
// 최근 오류를 모아뒀다가 문의할 때 같이 보내요
const RECENT=[];
addEventListener('error',e=>{RECENT.push((e.message||'파일을 불러오지 못함')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||0));if(RECENT.length>3)RECENT.shift()});
addEventListener('unhandledrejection',e=>{RECENT.push(String(e.reason?.message||e.reason));if(RECENT.length>3)RECENT.shift()});

function gameSettings($,show,sound,rank,where){ // where(): 지금 어느 화면에서 뭘 하던 중인지 짧은 글
  let back='start',onOpen=()=>{};
  const label=(k,v)=>{$(k+'Now').textContent=v?v+'%':tt('끔')};
  for(const [k,part] of [['volBgm','bgm'],['volSfx','sfx']]){
    const i=$(k);i.value=sound.volume(part);label(k,+i.value);
    i.oninput=()=>{sound.setVolume(part,+i.value);label(k,+i.value)};
    i.onchange=()=>{if(part==='sfx')sound.tone(660,.14,.13,'square',990)}; // 놓는 순간 들려줘요
  }
  function open(from){back=from;$('reportNote').textContent='';$('langRow').hidden=from!=='start';onOpen(from);show('settings')}
  function close(){show(back)}
  // 언어 바꾸기: 새로 열어야 해서 시작 화면에서 들어왔을 때만 보여요 (하던 판이 사라지지 않게)
  for(const l of ['ko','en']){const b=$('lang-'+l);b.classList.toggle('on',l===LANG);b.setAttribute('aria-pressed',l===LANG);
    b.onclick=()=>{if(l===LANG)return;try{localStorage.setItem('paperthin-lang',l)}catch{}location.reload()}}
  $('settingsClose').onclick=close;
  $('gearBtn').onclick=()=>open($('over').hidden?'start':'over');$('gearBtn2').onclick=()=>open('pause');

  const WHY={text:'조금만 더 자세히 적어주세요. (5자 이상)',many:'오늘은 문의를 많이 보내셨어요. 내일 다시 보내주세요.',busy:'요청이 너무 많아요. 잠시 뒤에 다시 해주세요.'};
  $('report').hidden=!rank.on;
  $('report').onsubmit=async e=>{
    e.preventDefault();const b=$('reportSend'),n=$('reportNote'),text=$('reportText').value.trim();
    if(text.length<5){n.textContent=tt(WHY.text);return}
    b.disabled=true;n.textContent=tt('보내는 중…');
    try{
      await rank.call('report',{text,info:[where()+' '+LANG,innerWidth+'x'+innerHeight+' @'+devicePixelRatio,navigator.userAgent,...RECENT].join('\n').slice(0,900)});
      $('reportText').value='';n.textContent=tt('꾹! 보냈어요. 알려줘서 고마워요!');
    }catch(err){n.textContent=tt(WHY[err.code]||'보내지 못했어요. 적은 글은 그대로 있으니 잠시 뒤에 다시 눌러주세요.')}
    b.disabled=false;
  };
  return{close,open,set onOpen(f){onOpen=f}};
}
