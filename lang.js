// 영어 화면. 코드에는 한국어를 그대로 쓰고, 영어로 볼 때만 아래 사전에서 바꿔요.
// 새 문구를 넣을 때: 코드에는 tt('최고 {0}',점수)처럼 쓰고, 같은 한국어를 EN에 추가해요. 사전에 없으면 한국어가 그대로 나와요
const LANG=(()=>{ // 직접 고른 언어 → 영어 홍보 주소(/en) → 브라우저 언어 순서로 정해요
  try{const v=localStorage.getItem('paperthin-lang');if(v==='ko'||v==='en')return v}catch{}
  return location.pathname==='/en'||!/^ko\b/i.test(navigator.language||'ko')?'en':'ko';
})();
const EN={
  // 화면
  '털끝 하나 차이':'By a Whisker','게임 화면':'Game screen','설정':'Settings','언어':'Language','멈춤':'Pause','순위판':'Leaderboard',
  '피하지 말고, 스쳐라!':"Don't dodge. Graze!",'표창이 가까이 스칠수록 점수가 폭등해요.':'The closer the shuriken, the bigger the score.',
  '이동: 마우스, 드래그, 방향키 / 필살기: 클릭':'Move: mouse, drag or arrow keys / Special: click',
  '시작하기':'Play','꾸미기':'Dress up','고양이 꾸미기':'Dress up the cat','랜덤':'Random','완료':'Done','테스트: 기술 충전 (T)':'Test: charge (T)',
  '잠깐 멈췄어요':'Paused','계속하기':'Resume','배경음악':'Music','효과음':'Sound','끔':'Off','닫기':'Close',
  '개발 닌자에게 오류 문의':'Report a bug to the dev ninja','어떤 화면에서 무슨 일이 있었는지 적어주세요.':'What happened, and on which screen?',
  '기기 종류, 화면 크기, 오류 정보가 함께 전달돼요.':'Your device type, screen size and error details are sent too.','보내기':'Send',
  '최고 배율':'Top combo','털끝 하나':'By a whisker','버틴 시간':'Survived','친구에게 도발장 보내기':'Taunt a friend','친구에게 복수장 보내기':'Send your revenge','다른 말로':'Another line',
  '다시 하기':'Play again','홈으로':'Home','이번 주':'This week','전체':'All time','순위':'Ranking','내 순위':'My rank','이름 바꾸기':'Rename',
  '3D 엔진을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.':"Couldn't load the 3D engine. Check your connection and refresh.",
  // 플레이
  '일섬':'Flash Cut','월영참':'Moon Slash','백묘난무':'White Cat Frenzy','흑묘난무':'Black Cat Frenzy','회묘난무':'Gray Cat Frenzy','도묘난무':'Pink Cat Frenzy','적묘난무':'Red Cat Frenzy',
  '갈묘난무':'Brown Cat Frenzy','황묘난무':'Golden Cat Frenzy','녹묘난무':'Green Cat Frenzy','청묘난무':'Blue Cat Frenzy','자묘난무':'Purple Cat Frenzy',
  '되돌아온다!':'It comes back!','폭탄 생선!':'Bomb fish!','배율 {0} 돌파!':'Combo ×{0}!','{0} 준비!':'{0} ready!',
  '사냥 시간! 몸을 던져라!':'Hunt time! Ram them!','사냥 끝! {0}개 +{1}':'{0} hunted! +{1}','찍!':'Squeak!','회 떴다!':'Sashimi!',
  '{0}개 베기 +{1}':'{0} cut +{1}','허공을 갈랐다…':'Only cut the air…','달빛 시간! 마구 스쳐라!':'Moonlight! Graze away!','달빛 끝! {0}번 스침 +{1}':'{0} moonlit grazes! +{1}','털끝 하나!':'By a whisker!','털끝 하나! +{0}':'By a whisker! +{0}','{0}님 추월!':'You passed {0}!',
  '여기를 눌러 발동!':'Tap here to strike!','클릭해서 발동!':'Click to strike!','가득 찼어요! {0}':'Fully charged! {0}',
  '사냥 시간! {0}개':'Hunt time! {0} cut','{0} 최대!':'{0}!','{0} 발동!':'{0}!','참으면 {0} ×3 · {1}':'Save up: {0} ×3 · {1}','참으면 {0} ×6 + 사냥 · {1}':'Save up: Frenzy ×6 · {1}','점수 ×6 + 사냥 시간':'Score ×6 + Hunt time',
  // 결과
  '테스트 판 (기록 안 됨)':'Test run (not recorded)','신기록이에요!':'New record!','첫 기록이에요!':'Your first record!','신기록까지 딱 {0}점':'Just {0} short of your record','통나무였습니다':'It was just a log',
  '가장 아슬아슬했던 틈 {0}mm':'Closest call: {0} mm','더 가까이 스쳐야 점수가 터져요':'Graze closer to make the score explode','{0}번':'{0}','{0}초':'{0}s','최고 {0}':'Best {0}',
  // 꾸미기
  '털 색':'Fur','눈 색':'Eyes','옷 색':'Outfit','띠 색':'Sash','머리':'Head','얼굴':'Face','목':'Neck','무기':'Weapon','없음':'None','직접 고르기':'Pick a color',
  '머리띠':'Headband','삿갓':'Straw hat','왕관':'Crown','리본':'Bow','생선':'Fish','주먹밥':'Rice ball','벚꽃':'Blossom','병아리':'Chick',
  '선글라스':'Shades','동글 안경':'Glasses','안대':'Eyepatch','복면':'Mask','여우 가면':'Fox mask','반창고':'Bandage','풀잎':'Leaf',
  '목도리':'Scarf','방울':'Bell','망토':'Cape','염주':'Beads','보따리':'Bundle','칼':'Sword','대파':'Leek','뒤집개':'Spatula','낚싯대':'Fishing rod','붓':'Brush',
  '귤':'Tangerine','식빵':'Bread','찻잔':'Teacup','반려돌':'Pet rock','달토끼':'Moon rabbit','볼터치':'Blush','도깨비 가면':'Oni mask','나비넥타이':'Bow tie','헤드폰':'Headphones','빗자루':'Broom','개구리':'Frog','콧물 방울':'Snot bubble','아기 고양이':'Baby cat','우산':'Umbrella','붕어빵':'Taiyaki','냥냥펀치':'Paw punch','번개 칼':'Thunder blade',
  // 두루마리 뽑기
  '뽑기':'Scrolls','테스트':'Test','엽전 +500':'+500 coins','다 열기':'Unlock all','다 잠그기':'Lock all','두루마리 뽑기':'Ninja scrolls','뽑기 아이템':'Scroll items','모은 엽전':'Your coins','입기':'Wear it','흔함':'Common','희귀':'Rare','전설':'Legendary',
  '뽑기 · 엽전 {0}개':'Open · {0} coins','첫 뽑기는 공짜!':'First one is free!','흔함 {0}% · 희귀 {1}% · 전설 {2}%':'Common {0}% · Rare {1}% · Legendary {2}%','다 모았어요!':'All collected!','두루마리를 모두 펼쳤어요!':'You opened every scroll!','새 아이템까지 최대 {0}번':'A new item within {0} scrolls','엽전은 계속 모여요.':'You still earn coins.','새 아이템이 나오면 쓸 수 있어요.':'Spend them when new items arrive.','전설까지 최대 {0}번':'A legendary within {0} scrolls',
  '{0} (아직 없음)':'{0} (not found yet)','뽑기로 얻는 아이템 {0}개':'{0} more from scrolls','두루마리를 펼쳐보세요':'Open a scroll','엽전 {0}개를 더 모으면 뽑을 수 있어요':'{0} more coins to open one',
  '이미 있어서 엽전 {0}개를 돌려받았어요':'Already yours, {0} coins back','로그인하면 아이템을 잃어버리지 않아요':'Sign in so you never lose your items','엽전 +{0}':'+{0} coins','5초는 버텨야 엽전을 받아요':'Survive 5 seconds to earn coins','뽑기까지 {0}개':'{0} to the next scroll',
  // 순위
  '이름은 2~10자, 글자와 숫자로 지어주세요.':'Use 2–10 letters or numbers.','이 이름은 쓸 수 없어요. 다른 이름으로 해주세요.':"That name isn't allowed. Try another.",'요청이 너무 많아요. 잠시 뒤에 다시 해주세요.':'Too many requests. Try again in a moment.',
  '이 기록은 순위에 올릴 수 없어요.':"This score can't be ranked.",'너무 오래된 판이라 순위에 올릴 수 없어요.':"This run is too old to be ranked.",'순위 서버에 연결하지 못했어요. 게임은 계속할 수 있어요.':"Couldn't reach the leaderboard. You can keep playing.",
  '순위 확인 중…':'Checking your rank…','5초는 버텨야 순위에 올라가요.':'Survive 5 seconds to get on the leaderboard.','지금은 순위에 올리지 않아요. 설정에서 바꿀 수 있어요.':'Your runs stay off the leaderboard. Change this in Settings.','순위에 내 기록 올리기':'Post my runs to the leaderboard',
  '임시 이름이에요 · 이름 짓기':'Temporary name · Pick yours','이름을 지어주세요':'Pick your name','지금은 ‘{0}’으로 올라가 있어요.':'You are “{0}” for now.','정하기':'Set','나중에 짓기':'Maybe later','이름 짓기':'Pick a name',
  // 임시 이름 (rank.js의 MOODS, FURS)
  '졸린':'Sleepy','배고픈':'Hungry','심심한':'Bored','신난':'Excited','수줍은':'Shy','용감한':'Brave','엉뚱한':'Goofy','느긋한':'Laid-back','재빠른':'Speedy','새침한':'Snooty','삐진':'Sulky','궁금한':'Curious','씩씩한':'Perky','나른한':'Drowsy','도도한':'Haughty','통통한':'Chubby','조용한':'Quiet','수상한':'Shady','억울한':'Wronged','행복한':'Happy','까칠한':'Grumpy','엄숙한':'Solemn','당황한':'Flustered','진지한':'Serious','얌전한':'Polite','시무룩한':'Gloomy','똑똑한':'Clever','덤벙대는':'Clumsy','꼬질한':'Scruffy','우아한':'Elegant','능청맞은':'Sly','겁 많은':'Timid','눈치 없는':'Clueless','욕심 많은':'Greedy','고독한':'Lonely','의젓한':'Dignified','뻔뻔한':'Shameless','간지러운':'Ticklish','비장한':'Resolute','하품하는':'Yawning',
  '흰냥':'Snow','깜냥':'Soot','잿빛냥':'Ash','치즈냥':'Cheese','밤톨냥':'Chestnut','복숭아냥':'Peach','홍시냥':'Ginger','쑥냥':'Matcha','하늘냥':'Sky','포도냥':'Grape',
  '이름 (2~10자)':'Name (2–10)','순위판에 남길 이름':'Name for the leaderboard','이번 주 1위예요!':"You're #1 this week!",'이번 주 {0}위':'#{0} this week','이번 주 {0}위 (상위 {1}%)':'#{0} this week (top {1}%)',
  '바로 위 ‘{0}’ 기록까지 딱 {1}점!':'Just {1} points to pass “{0}”!','이 자리를 지켜보세요.':'Now defend your throne.','불러오는 중…':'Loading…',
  '매주 월요일 0시에 새로 시작해요.':'Resets every Monday, 00:00 Korea time.','지금까지의 모든 기록이에요.':'Every record so far.','아직 기록이 없어요. 첫 번째 주인공이 되어보세요!':'No records yet. Be the first!','바꾸기':'Change',
  // 도발장
  '내 수염 한 올도 못 스칠 것이오.':'Thou shalt not graze even one whisker of mine.','이 점수, 뒷발로 냈소이다.':'This score? I did it with my hind paws.','츄르를 걸고 승부를 청하오.':'I wager my finest cat treat. Face me!','통나무는 물러가시오.':'Begone, thou wooden log.',
  '낮잠 자다 낸 점수외다.':'I scored this betwixt two naps.','두렵거든 캣타워로 도망치시오.':'If thou art afraid, flee to thy cat tree.','하품하며 피했소이다. 하암.':'I yawned as I dodged. Yaaawn.','꼬리를 내리고 항복하시오.':'Tuck thy tail and surrender.',
  '이름 모를 닌자':'A nameless ninja','{0}님의 도전장!':'{0} challenges you!','{0}점을 넘으면 승리! 표창은 피하지 말고 아슬아슬하게 스치세요.':"Beat {0} points to win! Don't dodge the shuriken, graze them.",'도전하기':'Accept',
  '{0}점, 넘을 수 있겠소?':'{0} points. Canst thou beat it?','도발장을 날렸소이다!':'Thy taunt hath flown!','복사했어요! 친구에게 붙여넣으세요.':'Copied! Paste it to a friend.','도발장 링크':'Taunt link','이 링크를 복사해서 보내세요.':'Copy this link and send it.',
  '{0}님을 꺾었소이다!':'Thou hast bested {0}!','{0}님까지 딱 {1}점':'Just {1} short of {0}',
  // 문의
  '조금만 더 자세히 적어주세요. (5자 이상)':'Please add a bit more detail. (5+ characters)','오늘은 문의를 많이 보내셨어요. 내일 다시 보내주세요.':"You've sent a lot of reports today. Please try again tomorrow.",'보내는 중…':'Sending…',
  '꾹! 보냈어요. 알려줘서 고마워요!':'Paw-stamped and sent. Thank you!','보내지 못했어요. 적은 글은 그대로 있으니 잠시 뒤에 다시 눌러주세요.':"Couldn't send it. Your text is still here, so try again in a moment.",
  // 로그인
  '기록 이어하기':'Keep your record',
  '{0}님으로 로그인했어요.':'Signed in as {0}.',
  '로그인했어요.':"You're signed in.",
  '로그아웃':'Sign out',
  '계정 삭제':'Delete account',
  'Google로 로그인':'Sign in with Google',
  '로그인하면 다른 기기에서도 같은 기록으로 할 수 있어요.':'Sign in to keep the same record on every device.',
  '로그인이 안 되나요?':"Can't sign in?",
  '개인정보 안내':'Privacy',
  '이어하기 주소':'Transfer link',
  '주소 복사':'Copy link',
  '복사했어요! 다른 브라우저 주소창에 붙여넣으세요.':"Copied! Paste it into another browser's address bar.",
  '위 주소를 길게 눌러 복사해 주세요.':'Press and hold the link above to copy it.',
  '새 창으로 열기':'Open in new tab',
  '돌아가기':'Back',
  '로그인은 by-a-whisker.com에서 할 수 있어요.':'You can sign in at by-a-whisker.com.',
  '이 앱 안에서는 구글 로그인이 막혀 있어요. 아래 주소를 크롬이나 사파리에서 열어주세요.':'Google sign-in is blocked inside this app. Open the link below in Chrome or Safari.',
  '아래 주소를 크롬이나 사파리에서 열고 로그인해 주세요.':'Open the link below in Chrome or Safari and sign in there.',
  '이 기록도 따라가요. (1시간 동안, 한 번만)':'Your record comes along. (valid 1 hour, one use)',
  '로그인했어요! 이제 다른 기기에서도 로그인하면 이어져요.':'Signed in! Sign in on any device to pick up where you left off.',
  '로그인 시간이 지났어요. 다시 로그인해 주세요.':'Sign-in expired. Please sign in again.',
  '로그인하지 못했어요. 잠시 뒤에 다시 해주세요.':"Couldn't sign in. Try again in a moment.",
  '로그인을 취소했어요.':'Sign-in canceled.',
  '{0} · {1}점':'{0} · {1}',
  '기록 없음':'No record',
  '이 브라우저':'This browser',
  '가져온 기록':'Brought along',
  '내 계정':'My account',
  '이 기록을 내 계정에 저장할까요?':'Save this record to your account?',
  '기록을 하나로 합칠까요? 더 높은 점수가 남아요.':'Merge these records? The higher score stays.',
  '저장하기':'Save',
  '합치기':'Merge',
  '새로 시작':'Start fresh',
  '합치지 않기':"Don't merge",
  '내 기록이 아니라면 합치지 마세요.':"If this record isn't yours, don't merge.",'로그인과 로그아웃은 이 판이 끝난 뒤에 할 수 있어요.':'You can sign in or out after this run ends.','{0}점 기록을 계정에 저장해요. 순위판에 보일 이름을 지어주세요.':'Saving your {0}-point record. Pick a name for the leaderboard.','‘{0}’ 그대로 쓰기':'Stay “{0}”','내 기록이 아니에요. 새로 시작':'Not my record. Start fresh','로그인하고 방금 기록도 순위판에 올렸어요!':'Signed in, and your last run is on the leaderboard!',
  '로그아웃하면 이 브라우저는 새로 시작해요. 지금 기록은 계정에 남아 있고, 다시 로그인하면 돌아와요.':'This browser will start fresh. Your record stays in your account and comes back when you sign in again.',
  '로그아웃하면 이 브라우저는 로그인 전 기록으로 돌아가요. 지금 기록은 계정에 남아 있고, 다시 로그인하면 돌아와요.':'This browser will go back to the record it had before. Your account record stays safe and comes back when you sign in again.',
  '내 기록이 아니라면 새로 시작을 눌러주세요.':"If this record isn't yours, choose Start fresh.",
  '로그아웃했어요. 기록은 계정에 남아 있어요.':'Signed out. Your record is safe in your account.',
  '계정과 순위 기록이 모두 지워지고 되돌릴 수 없어요. 정말 지울까요?':"Your account and all your rankings will be deleted. This can't be undone. Delete?",
  '취소':'Cancel',
  '모두 지우기':'Delete all',
  '계정과 기록을 모두 지웠어요.':'Your account and records are deleted.',
  '지우지 못했어요. 잠시 뒤에 다시 해주세요.':"Couldn't delete. Try again in a moment.",
  '기록을 가져왔어요. 로그인하면 내 계정에 저장돼요.':'Record received. Sign in to save it to your account.',
  '이 계정은 다른 기기에서 삭제됐어요.':'This account was deleted on another device.',
  '다른 기기에서도 이 기록 이어하기':'Keep this record on other devices'
};
const tt=(s,...v)=>((LANG==='en'&&EN[s])||s).replace(/\{(\d)\}/g,(_,i)=>v[i]);
if(LANG==='en'){ // index.html에 적힌 글자 바꾸기 (이 파일은 화면 요소 뒤, 다른 스크립트보다 먼저 불러와요)
  document.documentElement.lang='en';document.title=tt('털끝 하나 차이');
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,k=n.data.trim();if(EN[k])n.data=n.data.replace(k,()=>EN[k])}
  for(const a of ['aria-label','title','placeholder'])for(const e of document.querySelectorAll('['+a+']'))e.setAttribute(a,tt(e.getAttribute(a)));
}
