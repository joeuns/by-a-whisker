// 구글 로그인(선택 기능). 로그인하면 어느 브라우저에서든 같은 player 번호를 돌려줘서 한 사람으로 이어져요.
// 순서: /login → 구글 → /login/back(본인 확인, 10분짜리 쿠키) → /api/account(기록을 합칠지 정하고 번호 받기)
// 구글에서는 계정 번호만 받고(scope=openid), 비밀 값으로 섞어서 저장해요
const HOUR=3600e3,WAIT=10*60e3;
const hex=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
const cookieOf=(req,name)=>(req.headers.get('cookie')||'').split(/;\s*/).find(c=>c.startsWith(name+'='))?.slice(name.length+1)||'';
const lookOf=v=>{if(!v||typeof v!=='object'||Array.isArray(v))return'';const s=JSON.stringify(v);return s.length<=600?s:''}; // 내용은 게임(catLook)이 다시 검사해요

export function login({stamp,Bad,playerOf,cleanName,tempOf,forget,check,post}){
  const baseOf=(env,url)=>env.ORIGIN||url.origin; // ORIGIN, GOOGLE_AUTH, GOOGLE_TOKEN은 내 컴퓨터에서 시험할 때만 써요
  const ready=env=>!!(env.GOOGLE_ID&&env.GOOGLE_SECRET);
  const cookie=(env,url,name,v,age)=>`${name}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${baseOf(env,url).startsWith('https:')?'; Secure':''}`;
  const seal=async(env,kind,v,now)=>`${v}.${now}.${await stamp(env,`${kind}:${v}.${now}`)}`;
  async function unseal(env,kind,text,now){
    const [v,at,sign]=text.split('.');
    return v&&sign&&now-at>=0&&now-at<WAIT&&sign===await stamp(env,`${kind}:${v}.${at}`)?v:null;
  }
  const go=(to,...cookies)=>{const h=new Headers({location:to,'cache-control':'no-store'});for(const c of cookies)h.append('set-cookie',c);return new Response(null,{status:302,headers:h})};

  async function start(url,env,now){
    if(!ready(env))return go('/?login=fail');
    const nonce=hex(),q=new URLSearchParams({client_id:env.GOOGLE_ID,redirect_uri:baseOf(env,url)+'/login/back',response_type:'code',scope:'openid',state:nonce,nonce,prompt:'select_account'});
    return go((env.GOOGLE_AUTH||'https://accounts.google.com/o/oauth2/v2/auth')+'?'+q,cookie(env,url,'bw_try',await seal(env,'try',nonce,now),600));
  }
  async function back(url,env,now,req){
    const done=cookie(env,url,'bw_try','',0),q=url.searchParams;
    try{
      // 이 브라우저에서 시작한 로그인만 받아요. 남이 만든 링크로 남의 계정에 들어가는 걸 막아요
      const nonce=await unseal(env,'try',cookieOf(req,'bw_try'),now);
      if(!ready(env)||!nonce||q.get('state')!==nonce)return go('/?login=fail',done);
      if(!q.get('code'))return go(q.get('error')==='access_denied'?'/?login=no':'/?login=fail',done);
      const r=await fetch(env.GOOGLE_TOKEN||'https://oauth2.googleapis.com/token',{method:'POST',signal:AbortSignal.timeout(8000),
        body:new URLSearchParams({code:q.get('code'),client_id:env.GOOGLE_ID,client_secret:env.GOOGLE_SECRET,redirect_uri:baseOf(env,url)+'/login/back',grant_type:'authorization_code'})});
      const b=await r.json();if(!r.ok)throw Error('google '+r.status+' '+b.error);
      // 구글 서버에서 https로 직접 받은 표라서 서명 대신 내용만 확인하면 돼요
      const c=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.id_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))));
      if(!/^(https:\/\/)?accounts\.google\.com$/.test(c.iss)||c.aud!==env.GOOGLE_ID||!(c.exp*1000>now)||c.nonce!==nonce||typeof c.sub!=='string'||!c.sub)throw Error('id_token');
      return go('/?login=ok',done,cookie(env,url,'bw_who',await seal(env,'who',await stamp(env,'google:'+c.sub),now),600));
    }catch(e){console.error('login',e);return go('/?login=fail',done)}
  }

  const best=(env,p)=>env.DB.prepare("SELECT name,score,fur FROM scores WHERE week='all' AND player=?").bind(p).first();
  const real=r=>r&&r.name[0]!=='~'?r.name:''; // 직접 지은 이름만. 임시 이름은 '~기분번호'예요
  const show=r=>r&&{name:real(r),score:r.score,...(!real(r)&&{temp:+r.name.slice(1),fur:r.fur})};
  const linked=(env,p)=>env.DB.prepare('SELECT g,player,look FROM accounts WHERE player=?').bind(p).first();
  const byG=(env,g)=>env.DB.prepare('SELECT g,player,look FROM accounts WHERE g=?').bind(g).first();
  // from의 기록을 to로 옮겨요. 주마다 더 높은 점수만 남아요
  const move=(env,from,to)=>[
    env.DB.prepare(`INSERT INTO scores SELECT week,?,name,fur,band,score,mult,secs,thin,at FROM scores WHERE player=? ON CONFLICT(week,player) DO UPDATE SET fur=excluded.fur,band=excluded.band,
      score=excluded.score,mult=excluded.mult,secs=excluded.secs,thin=excluded.thin,at=excluded.at WHERE excluded.score>scores.score`).bind(to,from),
    env.DB.prepare('DELETE FROM scores WHERE player=?').bind(from),
    env.DB.prepare('UPDATE reports SET player=? WHERE player=?').bind(to,from)];

  const api={
    // merge를 안 보냈는데 이 브라우저에 기록이 있으면, 합치기 전에 먼저 물어봐요
    async account(env,b,now,ctx,req){
      const url=new URL(req.url),me=playerOf(b.player),mine=await linked(env,me);
      const carried=/^[0-9a-f]{32}$/.test(b.carry)?await env.DB.prepare('SELECT player FROM carry WHERE id=? AND at>?').bind(b.carry,now-HOUR).first('player'):null;
      const g=await unseal(env,'who',cookieOf(req,'bw_who'),now)||(b.carry&&mine?.g);if(!g)throw new Bad('login',401); // 이미 로그인한 브라우저는 옮기기 표만 있어도 돼요
      let acc=mine?.g===g?mine:await byG(env,g);
      const here=mine?null:await best(env,me),from=carried&&carried!==me&&carried!==acc?.player&&!await linked(env,carried)?await best(env,carried):null;
      const there=acc&&await best(env,acc.player);
      if((here||from)&&typeof b.merge!=='boolean')return{ask:true,here:show(here),from:show(from),there:show(there),fresh:!acc};
      // run: 아직 못 올린 방금 한 판. 새로 저장할 기록이 있는데 지은 이름이 없으면 물어보고, keep이면 임시 이름 그대로 써요
      let run=null;if(b.run&&b.merge!==false)try{run=await check(env,me,b.run,now)}catch(e){if(!(e instanceof Bad))throw e}
      const rows=[there,...(b.merge?[here,from]:[])].filter(Boolean),named=rows.map(real).find(Boolean)||'';
      const name=named||(b.name!=null&&(run||rows.length)?cleanName(b.name):'');
      if(!name&&(run||b.merge&&(here||from))&&b.keep!==true)return{askName:true,...show([...rows,...run?[{name:tempOf(me),fur:b.look?.fur||'#ffffff',score:run.score}]:[]].reduce((x,y)=>y.score>x.score?{...y,name:x.name}:x))};
      if(!acc){
        await env.DB.prepare('INSERT INTO accounts VALUES(?,?,?,?) ON CONFLICT(g) DO NOTHING').bind(g,mine||here&&!b.merge?hex():me,lookOf(b.look),now).run();
        acc=await byG(env,g);
      }
      const to=acc.player,q=[],as=name||rows[0]?.name||tempOf(to);
      if(b.merge)for(const p of [here&&me,from&&carried])if(p&&p!==to)q.push(...move(env,p,to));
      if(rows.length&&(q.length||as!==there?.name))q.push(env.DB.prepare('UPDATE scores SET name=? WHERE player=?').bind(as,to));
      if(carried)q.push(env.DB.prepare('DELETE FROM carry WHERE id=?').bind(b.carry));
      if(q.length)await env.DB.batch(q);
      if(run)await post(env,{...run,player:to,name:as},b.look||{},now);
      if(q.length||run)forget();
      const top=await best(env,to);
      return{body:{posted:run?.score||0,player:to,name:real(top),best:top?.score||0,look:acc.look?JSON.parse(acc.look):null},cookie:cookie(env,url,'bw_who','',0)};
    },
    // 게임을 열 때와 꾸미기를 마쳤을 때: 다른 기기에서 바꾼 이름, 최고점수, 꾸미기를 맞춰요
    async sync(env,b){
      const player=playerOf(b.player),acc=await linked(env,player);if(!acc)return{linked:false};
      const look=lookOf(b.look);if(look)await env.DB.prepare('UPDATE accounts SET look=? WHERE player=?').bind(look,player).run();
      const top=await best(env,player);
      return{linked:true,name:real(top),best:top?.score||0,look:look?b.look:acc.look?JSON.parse(acc.look):null};
    },
    // 계정과 순위 기록을 모두 지워요. 보낸 문의는 누구인지만 지워요
    async leave(env,b){
      const player=playerOf(b.player);if(!await linked(env,player))throw new Bad('login',401);
      await env.DB.batch([...['accounts','scores','carry'].map(t=>env.DB.prepare(`DELETE FROM ${t} WHERE player=?`).bind(player)),env.DB.prepare("UPDATE reports SET player='' WHERE player=?").bind(player)]);
      forget();return{left:true};
    },
    // 앱 속 브라우저나 itch.io처럼 로그인이 막히는 곳의 기록을 다른 브라우저로 옮기는 표
    async carry(env,b,now){
      const player=playerOf(b.player);if(!await best(env,player)||await linked(env,player))return{id:''};
      const id=hex();
      await env.DB.batch([env.DB.prepare('DELETE FROM carry WHERE at<? OR player=?').bind(now-HOUR,player),env.DB.prepare('INSERT INTO carry VALUES(?,?,?)').bind(id,player,now)]);
      return{id};
    }
  };
  return{ready,start,back,api};
}
