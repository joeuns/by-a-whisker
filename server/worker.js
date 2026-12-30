// 순위 서버 (Cloudflare Workers + D1). 게임 파일은 Cloudflare가 바로 보내고, /api/ 요청만 여기로 와요.
// 저장하는 것: 이름, 최고점수와 그 판의 기록, 고양이 색, 브라우저마다 만든 임의의 번호, 오류 문의, 날짜별 이용 숫자, (로그인한 사람만) 섞은 구글 계정 번호와 꾸미기
import{login}from'./login.js';
const HOUR=3600e3,TOP=50,MAXROWS=5000;
const AUTO_SECS=5,MOODS=40;                // 자동으로 올릴 가장 짧은 판(초), 임시 이름의 기분 가짓수 (rank.js의 MOODS와 같아야 해요)
const RUN_LIFE=3*HOUR;                    // 시작 표의 유효 시간
const PER_SEC={mult:20,score:600};        // 조작 판별 기준. 테스트 봇의 최고치는 6.8과 189 (index.html의 점수 규칙을 바꾸면 같이 확인)
const BAD=/시발|씨발|씨빨|시빨|ㅅㅂ|ㅆㅂ|병신|븅신|ㅂㅅ|지랄|좆|존나|개새|새끼|느금|니애미|니미|보지|자지|섹스|창녀|걸레년|한남충|김치녀|노무현|일베|fuck|shit|bitch|cunt|nigg|faggot|penis|vagina|porn|hitler/i;

// itch.io에 올린 게임도 순위를 같이 쓰도록 다른 주소에서 온 요청도 받아요. 쿠키는 로그인 직후에만 쓰고 다른 사이트에서는 안 붙어서(SameSite) 열어둬도 괜찮아요
const OPEN={'access-control-allow-origin':'*'};
const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...OPEN}});
class Bad extends Error{constructor(code,status=400){super(code);this.status=status}}
// 한국 시간 월요일 0시에 새 주가 시작돼요
export function weekOf(now){const d=new Date(now+9*HOUR);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
export function cleanName(v){
  const s=String(v??'').normalize('NFC').replace(/\s+/g,' ').trim(),n=[...s].length;
  if(n<2||n>10||!/^[\p{L}\p{N} _.\-]+$/u.test(s))throw new Bad('name');
  if(BAD.test(s.replace(/[ _.\-\d]/g,'')))throw new Bad('badname');
  return s;
}
// 임시 이름: 이름을 안 지은 사람은 '~기분번호'로 저장하고, 화면(rank.js)이 털색과 합쳐 '졸린 치즈냥'처럼 보여줘요. 사람이 지은 이름에는 ~를 못 써서 안 섞여요
export const tempOf=player=>'~'+parseInt(player.slice(0,6),16)%MOODS;
const playerOf=v=>{if(!/^[0-9a-f]{32}$/.test(v))throw new Bad('player');return v};
const color=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;

// 시작 표: 누가 언제 시작했는지에 서버만 만들 수 있는 도장을 찍어서 줘요
let key;
async function stamp(env,text){
  key??=await crypto.subtle.importKey('raw',new TextEncoder().encode(await env.DB.prepare("SELECT v FROM meta WHERE k='secret'").first('v')),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return[...new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function checkRun(env,player,b,now){
  const [at,sign]=String(b.run).split('.');
  if(sign!==await stamp(env,player+at))throw new Bad('run');
  const secs=+b.secs,mult=+b.mult,score=+b.score,thin=+b.thin,gone=now-at;
  if(gone>RUN_LIFE)throw new Bad('old');
  if(![score,mult,thin].every(v=>Number.isSafeInteger(v)&&v>=0)||!(secs>=0)||secs>gone/1000+2)throw new Bad('score');
  if(mult<1||mult-1>PER_SEC.mult*(secs+5)||score>PER_SEC.score*mult*(secs+5))throw new Bad('score');
  return{score,mult,secs:Math.round(secs*10)/10,thin};
}

// 순위표는 잠깐 외워두고 써요. 사람이 많을수록 오래 외워서 무료 한도(하루 500만 줄 읽기)를 아껴요
const boards=new Map();
async function board(env,week,now){
  let b=boards.get(week);
  if(!b||now>b.until){
    const {results}=await env.DB.prepare('SELECT player,name,fur,band,score,mult,secs,thin,at FROM scores WHERE week=? ORDER BY score DESC,at LIMIT ?').bind(week,MAXROWS).all();
    for(const k of boards.keys())if(k!=='all'&&k!==week)boards.delete(k);
    boards.set(week,b={rows:results,until:now+Math.max(15e3,results.length*100)});
  }
  return b;
}
const order=(a,b)=>b.score-a.score||a.at-b.at;
function put(b,row){if(b.rows.some(r=>r.player===row.player&&r.score>=row.score))return;b.rows=b.rows.filter(r=>r.player!==row.player);b.rows.push(row);b.rows.sort(order)} // 방금 올린 내 기록은 바로 보이게
const pub=(r,i,player)=>({rank:i+1,...(r.name[0]==='~'?{name:'이름 없는 냥',temp:+r.name.slice(1)}:{name:r.name}),fur:r.fur,band:r.band,score:r.score,mult:r.mult,secs:r.secs,thin:r.thin,...(r.player===player&&{me:true})});
const mine=(env,week,player)=>env.DB.prepare('SELECT player,name,fur,band,score,mult,secs,thin,at FROM scores WHERE week=? AND player=?').bind(week,player).first();
function standing(b,player){
  const i=b.rows.findIndex(r=>r.player===player);if(i<0)return null;
  const from=Math.max(0,Math.min(i-2,b.rows.length-4));
  return{rank:i+1,total:b.rows.length,score:b.rows[i].score,around:b.rows.slice(from,Math.max(i+2,from+4)).map((r,k)=>pub(r,from+k,player))};
}

// 문의를 개발자 메일로도 보내요. 받을 주소는 비밀 값 REPORT_TO에 있고, 없으면 저장만 해요
async function mail(env,text,info){
  if(!env.MAIL||!env.REPORT_TO)return;
  try{await env.MAIL.send({from:{email:'report@by-a-whisker.com',name:'털끝 하나 차이'},to:env.REPORT_TO,subject:'[오류 문의] '+text.replace(/\s+/g,' ').slice(0,40),text:text+'\n\n---- 함께 온 정보 ----\n'+info})}
  catch(e){console.error('mail',e)}
}

// 이용 숫자 세기: 날짜별 횟수만 더하고 누구인지는 남기지 않아요. 실패해도 게임에는 영향이 없어요
const FROM=['x','insta','threads','youtube','kakao','blog','reddit','itch']; // 홍보 링크 표시: by-a-whisker.com/?x
function count(env,ctx,now,keys){
  const day=new Date(now+9*HOUR).toISOString().slice(0,10),q=env.DB.prepare('INSERT INTO stats VALUES(?,?,1) ON CONFLICT(day,k) DO UPDATE SET n=n+1');
  ctx.waitUntil(env.DB.batch(keys.filter(Boolean).map(k=>q.bind(day,k))).catch(e=>console.error('stats',e)));
}

// 이번 주와 전체에 저장. 더 높은 점수일 때만 바뀌어요
function save(env,r,week){
  const q=env.DB.prepare(`INSERT INTO scores VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(week,player) DO UPDATE SET name=excluded.name,fur=excluded.fur,band=excluded.band,
    score=excluded.score,mult=excluded.mult,secs=excluded.secs,thin=excluded.thin,at=excluded.at WHERE excluded.score>scores.score`);
  return env.DB.batch([week,'all'].map(w=>q.bind(w,r.player,r.name,r.fur,r.band,r.score,r.mult,r.secs,r.thin,r.at)));
}
const google=login({stamp,Bad,playerOf,cleanName,tempOf,forget:()=>boards.clear(),
  check:(env,player,b,now)=>checkRun(env,player,b,now),
  post:(env,r,b,now)=>save(env,{...r,fur:color(b.fur,'#ffffff'),band:color(b.band,'#dc3a30'),at:now},weekOf(now))});
const api={
  ...google.api,
  // first: 이 브라우저의 오늘 첫 판, fresh: 태어나서 첫 판
  async start(env,b,now,ctx){
    const run=now+'.'+await stamp(env,playerOf(b.player)+now);
    count(env,ctx,now,['play',b.first===true&&'people',b.fresh===true&&'new']);
    return{run};
  },
  // auto: 이름을 안 지은 사람의 기록도 임시 이름으로 올려요. 너무 짧은 판은 빼요
  // 이름도 auto도 없으면 저장하지 않고 몇 위가 될지만 알려줘요 (예전 itch.io판이 써요)
  async score(env,b,now){
    const player=playerOf(b.player),r=await checkRun(env,player,b,now),week=weekOf(now),bd=await board(env,week,now);
    if(b.name==null&&b.auto!==true)return{saved:false,rank:bd.rows.filter(x=>x.player!==player&&x.score>=r.score).length+1};
    const old=await mine(env,week,player);
    if(b.name==null&&r.secs<AUTO_SECS&&!old)return{saved:false,short:true};
    const name=b.name!=null?cleanName(b.name):old?.name||(await mine(env,'all',player))?.name||tempOf(player); // 다른 기기에서 이름을 지었으면 그 이름으로
    const row={player,name,fur:color(b.fur,'#ffffff'),band:color(b.band,'#dc3a30'),score:r.score,mult:r.mult,secs:r.secs,thin:r.thin,at:now};
    if(!old||r.score>old.score&&(b.name!=null||r.secs>=AUTO_SECS)){
      await save(env,row,week);
      for(const w of [week,'all'])if(boards.has(w))put(boards.get(w),row);
    }else put(bd,old);
    return{saved:true,better:!old||r.score>old.score&&(b.name!=null||r.secs>=AUTO_SECS),...standing(bd,player)};
  },
  async name(env,b,now){
    const player=playerOf(b.player),name=cleanName(b.name);
    await env.DB.prepare('UPDATE scores SET name=? WHERE player=?').bind(name,player).run();
    for(const x of boards.values())for(const r of x.rows)if(r.player===player)r.name=name;
    return{name};
  },
  // 오류 문의: 한 사람은 하루 5개, 모두 합쳐 하루 300개까지
  async report(env,b,now,ctx){
    const player=playerOf(b.player),text=String(b.text??'').trim(),info=String(b.info??'').slice(0,900);
    if(text.length<5||text.length>500)throw new Bad('text');
    const n=await env.DB.prepare('SELECT COUNT(*) total,COALESCE(SUM(player=?),0) mine FROM reports WHERE at>?').bind(player,now-24*HOUR).first();
    if(n.mine>=5||n.total>=300)throw new Bad('many',429);
    await env.DB.prepare('INSERT INTO reports(at,player,text,info) VALUES(?,?,?,?)').bind(now,player,text,info).run();
    ctx.waitUntil(mail(env,text,info)); // 메일이 실패해도 문의는 이미 저장됐어요
    return{sent:true};
  },
  async board(env,b,now,ctx){
    if(b.visit===true)count(env,ctx,now,['visit',b.vs===true&&'duel',FROM.includes(b.from)&&'from-'+b.from]); // 게임을 열 때 한 번
    const week=b.tab==='all'?'all':weekOf(now),bd=await board(env,week,now),player=b.player?playerOf(b.player):null;
    if(player&&!bd.rows.some(r=>r.player===player)){const r=await mine(env,week,player);if(r)put(bd,r)}
    return{top:bd.rows.slice(0,TOP).map((r,i)=>pub(r,i,player)),total:bd.rows.length,me:player&&standing(bd,player),login:google.ready(env)};
  }
};
// 도발장 링크(/vs)와 영어 홍보 주소(/en): 게임은 똑같고, 카톡이나 레딧 같은 곳에 뜨는 미리보기만 바꿔요
async function challenge(url,env){
  const en=url.pathname==='/en'||url.searchParams.has('e');
  const page=await env.ASSETS.fetch(new URL('/',url)),score=+url.searchParams.get('s');let who='';
  try{who=cleanName(url.searchParams.get('n'))+(en?' challenges you: ':'님의 도전장: ')}catch{}
  const title=Number.isSafeInteger(score)&&score>0?who+score.toLocaleString('en-US')+(en?' points. Canst thou beat it?':'점, 넘을 수 있겠소?'):en?'By a Whisker':'털끝 하나 차이';
  const set=v=>({element(e){e.setAttribute('content',v)}});
  const r=new HTMLRewriter().on('meta[property="og:title"]',set(title)).on('meta[property="og:image"]',set(url.origin+(en?'/share-en.jpg':'/share.jpg')));
  if(en)r.on('meta[property="og:description"]',set("Don't dodge. Graze! A ninja cat game about almost getting hit.")).on('title',{element(e){e.setInnerContent('By a Whisker')}}).on('html',{element(e){e.setAttribute('lang','en')}});
  return r.transform(page);
}
export default{
  async fetch(req,env,ctx){
    const url=new URL(req.url);if((url.pathname==='/vs'||url.pathname==='/en')&&(req.method==='GET'||req.method==='HEAD'))return challenge(url,env);
    if(req.method==='GET'&&(url.pathname==='/login'||url.pathname==='/login/back')){
      if(env.LIMIT&&!(await env.LIMIT.limit({key:req.headers.get('cf-connecting-ip')||'local'})).success)return new Response('Too many requests',{status:429});
      return url.pathname==='/login'?google.start(url,env,Date.now()):google.back(url,env,Date.now(),req);
    }
    const run=url.pathname.startsWith('/api/')&&Object.hasOwn(api,url.pathname.slice(5))&&api[url.pathname.slice(5)];
    if(!run)return json({error:'none'},404);
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...OPEN,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}});
    if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'method'},405);
    try{
      if(env.LIMIT&&!(await env.LIMIT.limit({key:req.headers.get('cf-connecting-ip')||'local'})).success)throw new Bad('busy',429);
      const text=await req.text();if(text.length>(url.pathname==='/api/report'?4000:1000))throw new Bad('big',413);
      let b;try{b=JSON.parse(text)}catch{throw new Bad('json')}
      if(!b||typeof b!=='object')throw new Bad('json');
      const o=await run(env,b,Date.now(),ctx,req);if(!o.cookie)return json(o);
      const r=json(o.body);r.headers.append('set-cookie',o.cookie);return r;
    }catch(e){
      if(e instanceof Bad)return json({error:e.message},e.status);
      console.error(e);return json({error:'server'},500);
    }
  }
};
