// 도발장: 내 기록을 링크로 보내고(/vs?...), 받은 사람은 그 점수에 도전해요.
// 링크에 이름, 점수, 멘트 번호, 고양이 차림이 다 들어 있어서 서버에 따로 저장하지 않아요
const TAUNTS=['내 수염 한 올도 못 스칠 것이오.','이 점수, 뒷발로 냈소이다.','츄르를 걸고 승부를 청하오.','통나무는 물러가시오.','낮잠 자다 낸 점수외다.','두렵거든 캣타워로 도망치시오.','하품하며 피했소이다. 하암.','꼬리를 내리고 항복하시오.']; // 순서를 바꾸면 이미 보낸 링크의 멘트도 바뀌어요. 새 멘트는 맨 뒤에
function gameTaunt($,look,myName){
  const ON=location.protocol.startsWith('http')&&!/claude/.test(location.hostname),num=n=>n.toLocaleString();
  let vs=read(),pick=0,mine=0,won=false,passed=false;
  function read(){ // 받은 링크. 누구나 고쳐 쓸 수 있는 값이라 모양이 이상하면 무시해요
    const q=new URLSearchParams(location.search),score=+q.get('s'),n=(q.get('n')||'').normalize('NFC').trim();
    if(!Number.isSafeInteger(score)||score<1)return null;
    const l=(q.get('l')||'').split('-'),o={};Object.keys(CAT_LOOKS).forEach((k,i)=>{if(l[i])o[k]=Array.isArray(CAT_LOOKS[k][1])?'#'+l[i]:l[i]});
    return{score,name:/^[\p{L}\p{N} _.\-]{2,10}$/u.test(n)?n:tt('이름 모를 닌자'),say:tt(TAUNTS[+q.get('t')]||TAUNTS[0]),look:catLook(o)};
  }
  function link(){
    const q=new URLSearchParams({s:mine,t:pick});if(LANG==='en')q.set('e',1); // e: 링크 미리보기를 영어로
    if(myName())q.set('n',myName());
    q.set('l',Object.keys(CAT_LOOKS).map(k=>look[k].replace('#','')).join('-'));return(HOME||location.origin)+'/vs?'+q;
  }
  const h=$('help'),intro=[...h.childNodes];
  if(vs){
    const b=document.createElement('b'),m=document.createElement('small');b.textContent=tt('{0}님의 도전장!',vs.name);
    m.textContent=tt('{0}점을 넘으면 승리! 표창은 피하지 말고 아슬아슬하게 스치세요.',num(vs.score));h.replaceChildren(b,'“'+vs.say+'”',document.createElement('br'),m);$('go').textContent=tt('도전하기');
  }
  const draw=()=>{$('tauntSay').textContent='“'+tt(TAUNTS[pick])+'”';$('tauntNote').textContent=''};
  $('tauntBtn').onclick=()=>{$('tauntBtn').hidden=true;$('tauntCard').hidden=false;$('tauntSend').focus({preventScroll:true})};
  $('tauntNext').onclick=()=>{pick=(pick+1)%TAUNTS.length;draw()};
  $('tauntSend').onclick=async()=>{
    const url=link(),text=(myName()?myName()+': ':'')+'“'+tt(TAUNTS[pick])+'” '+tt('{0}점, 넘을 수 있겠소?',num(mine)),note=$('tauntNote');
    if(navigator.share&&matchMedia('(pointer: coarse)').matches){ // 폰: 카톡 같은 앱을 고르는 창
      try{await navigator.share({title:tt('털끝 하나 차이'),text,url});note.textContent=tt('도발장을 날렸소이다!');return}catch(e){if(e.name==='AbortError')return}
    }
    try{await navigator.clipboard.writeText(text+'\n'+url);note.textContent=tt('복사했어요! 친구에게 붙여넣으세요.')}
    catch{const i=document.createElement('input');i.readOnly=true;i.value=url;i.setAttribute('aria-label',tt('도발장 링크'));note.replaceChildren(tt('이 링크를 복사해서 보내세요.'),i);i.select()}
  };
  return{
    get vs(){return vs},
    begin(){passed=false;$('taunt').hidden=true},
    // 도전 점수를 넘는 순간 한 번만 true
    pass(score){return!!vs&&!passed&&Math.floor(score)>vs.score&&(passed=true)},
    // 한 판이 끝났을 때. 도전 중이었으면 보여줄 결과 문구를 돌려줘요
    finish(score,cheat){
      $('taunt').hidden=!ON||cheat||score<1;if(cheat)return'';
      mine=score;const v=vs;won=!!v&&score>v.score;
      $('tauntBtn').textContent=tt(won?'친구에게 복수장 보내기':'친구에게 도발장 보내기');$('tauntBtn').hidden=false;$('tauntCard').hidden=true;pick=Math.random()*TAUNTS.length|0;draw();
      if(won){vs=null;$('go').textContent=tt('시작하기');h.replaceChildren(...intro);try{history.replaceState(null,'','/')}catch{}} // 이겼으면 도전 끝
      return won?tt('{0}님을 꺾었소이다!',v.name):v?tt('{0}님까지 딱 {1}점',v.name,num(v.score-score+1)):'';
    }
  };
}
