// 구글 로그인: 합치기, 옮기기, 삭제, 남의 계정 침입 막기 (가짜 구글 사용)
import{server,ok,finish,wait}from'./lib.mjs';
const U=await server(8820);
class B{jar={};constructor(id){this.id=id.padStart(32,'0')}
 ck(r){for(const c of r.headers.getSetCookie()){const [k,v]=c.split(';')[0].split('=');if(/Max-Age=0/.test(c))delete this.jar[k];else this.jar[k]=v;this.last=c}return r}
 h(){return{'cf-connecting-ip':'10.0.0.'+(parseInt(this.id.slice(-2),16)||1),cookie:Object.entries(this.jar).map(x=>x.join('=')).join('; ')}}
 async get(u){return this.ck(await fetch(u.startsWith('http')?u:U+u,{redirect:'manual',headers:this.h()}))}
 async p(a,b={}){const r=this.ck(await fetch(U+'/api/'+a,{method:'POST',headers:{'content-type':'application/json',...this.h()},body:JSON.stringify({player:this.id,...b})}));return{s:r.status,...await r.json()}}
 async score(score,name){const{run}=await this.p('start');return this.p('score',{run,score,mult:20,secs:.5,thin:3,name,fur:'#ffffff',band:'#2b2733'})}
 async page(){const g=(await this.get('/login')).headers.get('location');return{g,t:(await(await fetch(g)).text()).replace(/&amp;/g,'&')}}
 async login(i){const{t}=await this.page();return(await this.get(t.match(new RegExp('id=a'+i+' href="([^"]+)'))[1])).headers.get('location')}}
const all=async()=>(await new B('ffff').p('board',{tab:'all'})).top;
const a=new B('a1'),b=new B('b1'),c=new B('c1'),x=new B('e1');
ok('board says login on',(await a.p('board',{tab:'week'})).login===true);
await a.score(5000,'두부');let g=(await a.get('/login')).headers.get('location');ok('asks only openid, right return address',/scope=openid&/.test(g)&&g.includes(encodeURIComponent('http://localhost:8820/login/back')),g);
ok('login',await a.login(0)==='/?login=ok');ok('cookie flags',/HttpOnly; SameSite=Lax/.test(a.last),a.last);
let r=await a.p('account',{look:{fur:'#ffffff'}});ok('new account asks first',r.ask&&r.fresh&&r.here.score===5000&&!r.there,r);
r=await a.p('account',{merge:true,look:{fur:'#ffffff'}});ok('keep same number',r.player===a.id&&r.name==='두부'&&r.best===5000,r);ok('cookie gone after use',!a.jar.bw_who&&(await a.p('account',{})).s===401);
await b.score(9000,'치즈');await b.login(0);r=await b.p('account');ok('merge question',r.ask&&!r.fresh&&r.here.score===9000&&r.there.score===5000,r);
r=await b.p('account',{merge:true});ok('merged: higher score, account name',r.player===a.id&&r.best===9000&&r.name==='두부'&&r.look.fur==='#ffffff',r);b.id=r.player;let t=await all();ok('one row on board',t.length===1&&t[0].score===9000&&t[0].name==='두부',t);
ok('both devices post as one',(await a.score(9500,'두부')).rank===1&&(await b.p('board',{tab:'all'})).me.rank===1&&(await all()).length===1);
await c.score(100,'손님');await c.login(0);r=await c.p('account',{merge:false});ok('no merge keeps guest row',r.player===a.id&&r.best===9500&&(await all()).length===2,r);
const d=new B('d1');await d.score(300,'친구');await d.login(1);r=await d.p('account',{merge:false});ok('fresh start gets new number',r.player!==d.id&&r.best===0&&/^[0-9a-f]{32}$/.test(r.player),r);
const e=new B('d2');await e.login(1);const r2=await e.p('account');ok('no record: no question',r2.player===r.player&&!r2.ask,r2);
{const old=b.id;await b.login(1);r=await b.p('account');ok('signed-in as A then B: A untouched',r.player===r2.player&&(await a.p('sync')).best===9500,r);b.id=old}
await x.score(7777,'앱속');const id=(await x.p('carry')).id;ok('carry ticket',/^[0-9a-f]{32}$/.test(id));const y=new B('e2');await y.login(2);r=await y.p('account',{carry:id});ok('carry asks',r.ask&&r.from.score===7777&&!r.here,r);
r=await y.p('account',{carry:id,merge:true});ok('carried, not the old number',r.best===7777&&r.name==='앱속'&&r.player===y.id,r);
const z=new B('e3');await z.login(2);r=await z.p('account',{carry:id});ok('carry works once',!r.ask&&r.player===y.id,r);ok('no carry for linked or empty',(await a.p('carry')).id===''&&(await new B('99').p('carry')).id==='');
const w=new B('e4');await w.score(8888,'앱둘');const id2=(await w.p('carry')).id;r=await y.p('account',{carry:id2});ok('already signed in: carry without google',r.ask&&r.there.score===7777,r);r=await y.p('account',{carry:id2,merge:true});ok('carry merged',r.best===8888&&r.name==='앱속',r);
ok('sync look',(await a.p('sync',{look:{fur:'#000000'}})).linked&&(await b.p('sync')).look.fur==='#000000');ok('sync unlinked',(await c.p('sync')).linked===false);ok('huge look ignored',(await a.p('sync',{look:{x:'y'.repeat(700)}})).look.fur==='#000000');
{const run=async(q,score)=>({run:(await q.p('start')).run,score,mult:20,secs:.5,thin:3});
const h=new B('aa1');await h.score(5000,'하나');await h.login(1);const acc=(await h.p('account',{merge:true})).player;
const k=new B('aa2');let rn=await run(k,8000);await k.login(1);r=await k.p('account',{run:rn});ok('unnamed run goes to account',!r.ask&&!r.askName&&r.posted===8000&&r.best===8000&&r.name==='하나'&&r.player===acc,r);
const l=new B('aa3');rn=await run(l,3000);await l.login(3);r=await l.p('account',{run:rn});ok('no name yet: asks',r.askName&&r.score===3000,r);r=await l.p('account',{run:rn,name:'a'});ok('bad name keeps cookie',r.s===400&&r.error==='name'&&!!l.jar.bw_who,r);r=await l.p('account',{run:rn,name:'새이름'});ok('named and posted',r.posted===3000&&r.name==='새이름'&&r.player===l.id,r);
const m=new B('aa4');rn=await run(m,2000);await m.login(3);r=await m.p('account',{run:rn});ok('lower run keeps best',r.best===3000&&r.player===l.id,r);
const o=new B('aa5');rn=await run(o,7000);await o.login(3);r=await o.p('account',{run:rn,merge:false});ok('skip posting',!r.posted&&r.best===3000,r);
const u=new B('aa6');rn=await run(u,99999999);await u.login(3);r=await u.p('account',{run:rn});ok('cheated run ignored',r.posted===0&&r.best===3000,r);
const u2=new B('aa7');rn=await run(k,9999);await u2.login(3);r=await u2.p('account',{run:rn});ok("someone else's run ignored",r.posted===0,r)}
// 임시 이름으로 올라간 기록을 들고 로그인
{const auto=async(q,score)=>{const{run}=await q.p('start');await wait(3300);return q.p('score',{run,score,mult:20,secs:5,thin:3,auto:true,fur:'#e79a45'})},row=async s=>(await all()).find(x=>x.score===s);
const s1=new B('ab1'),s2=new B('ab2'),s3=new B('ab3');await Promise.all([auto(s1,4100),auto(s2,4200),auto(s3,4300)]);const T=(await row(4100)).temp;
await s1.login(4);r=await s1.p('account');ok('temp name: asks, shows temp',r.ask&&r.fresh&&r.here.name===''&&r.here.temp===T&&r.here.fur==='#e79a45',r);
r=await s1.p('account',{merge:true});ok('then asks for a name',r.askName&&r.score===4100&&r.temp===T&&!!s1.jar.bw_who,r);
r=await s1.p('account',{merge:true,keep:true});ok('keep temp name',r.player===s1.id&&r.name===''&&r.best===4100&&(await row(4100)).temp===T,r);ok('sync hides temp name',(await s1.p('sync')).name==='');
await s2.login(4);r=await s2.p('account',{merge:true});ok('second device: asks again',r.askName&&r.score===4200&&r.temp===T,r);r=await s2.p('account',{merge:true,name:'졸업'});ok('named at login',r.name==='졸업'&&r.best===4200&&(await row(4200)).name==='졸업'&&!await row(4100),r);
await s3.login(4);r=await s3.p('account',{merge:true});ok('named account: no question',r.name==='졸업'&&r.best===4300&&(await row(4300)).name==='졸업',r);await s3.p('leave',{player:r.player});r=await s1.p('leave')}
// 공격
const v=new B('f1'),p1=await v.page(),bads=JSON.parse(p1.t.match(/<!--(.*)-->/)[1]),jar={...v.jar};for(const k in bads){v.jar={...jar};ok('reject wrong '+k,(await v.get(bads[k])).headers.get('location')==='/?login=fail'&&!v.jar.bw_who)}
const at=await new B('f2').page(),vic=new B('f3');await vic.page();const link=at.t.match(/id=a0 href="([^"]+)/)[1];ok("someone else's login link",(await vic.get(link)).headers.get('location')==='/?login=fail'&&!vic.jar.bw_who);
const n=new B('f4');ok('no cookie',(await n.get(link)).headers.get('location')==='/?login=fail');n.jar.bw_who='a'.repeat(64)+'.'+Date.now()+'.'+'b'.repeat(64);ok('forged cookie',(await n.p('account')).s===401);
{const q=new B('f5');await q.page();q.jar.bw_who=q.jar.bw_try;ok('cookie kinds not swappable',(await q.p('account')).s===401)}
{const q=new B('f6'),{t}=await q.page();ok('cancel',(await q.get(t.match(/id=no href="([^"]+)/)[1])).headers.get('location')==='/?login=no')}
ok('leave needs account',(await c.p('leave')).s===401);ok('leave',(await a.p('leave')).left&&!(await all()).some(q=>q.score===9500)&&(await b.p('sync')).linked===false);
ok('others remain',(await all()).length===5,await all());await finish();
