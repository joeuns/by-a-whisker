// 순위 서버: 공개 파일, 이름 검사, 점수 저장, 조작 거르기, 요청 제한
import{server,ok,finish,wait}from'./lib.mjs';import{weekOf,cleanName,tempOf}from'../server/worker.js';
const U=await server(8810);
const post=async(p,b,h={'content-type':'application/json'})=>{const r=await fetch(U+'/api/'+p,{method:'POST',headers:h,body:typeof b==='string'?b:JSON.stringify(b)});return{s:r.status,...await r.json()}};
const id=n=>n.toString(16).padStart(32,'0'),R=(run,score,o={})=>({run,score,mult:20,secs:.5,thin:3,...o});
for(const [p,want] of [['/',200],['/index.html',200],['/rank.js',200],['/server/worker.js',404],['/wrangler.toml',404],['/README.md',404],['/.git/config',404],['/.gitignore',404],['/model.html',404],['/.assetsignore',404]]){const r=await fetch(U+p);ok('file '+p+' '+want,r.status===want,r.status)}
const kst=(s)=>Date.parse(s+'+09:00');
ok('week: Sun 23:59 and Mon 00:00 KST',weekOf(kst('2026-12-27T23:59:59'))==='2026-12-21'&&weekOf(kst('2026-12-28T00:00:00'))==='2026-12-28'&&weekOf(kst('2027-01-01T12:00:00'))==='2026-12-28');
const nm=v=>{try{return cleanName(v)}catch(e){return e.message}};
ok('names',nm('  치즈  냥 ')==='치즈 냥'&&nm('a')==='name'&&nm('열글자가넘는이름이에요옹')==='name'&&nm('<b>hi</b>')==='name'&&nm('시1발')==='badname'&&nm('씨 발')==='badname'&&nm('F.u.c.k')==='badname'&&nm('두부\u200b')==='name'&&nm('일곱번째')==='일곱번째'&&nm('시발점')==='badname',[nm('시1발'),nm('두부\u200b')]);
const t=async n=>(await post('start',{player:id(n)})).run;
const A=await t(1);ok('start',/^\d+\.[0-9a-f]{64}$/.test(A),A);
let r=await post('score',{player:id(1),...R(A,5000)});ok('preview does not save',r.saved===false&&r.rank===1&&(await post('board',{player:id(1),tab:'week'})).total===0,r);
r=await post('score',{player:id(1),...R(A,5000),name:'두부',fur:'#e79a45',band:'red;x'});ok('first save',r.saved&&r.better&&r.rank===1&&r.total===1&&r.around[0].me&&r.around[0].band==='#dc3a30',r);
r=await post('score',{player:id(1),...R(A,4000),name:'두부'});ok('lower score keeps best',r.better===false&&r.score===5000,r);
r=await post('score',{player:id(1),...R(A,5000),name:'두부'});ok('resend is harmless',r.better===false&&r.total===1,r);
const B=await t(2);r=await post('score',{player:id(2),...R(B,5000),name:'치즈냥'});ok('tie: earlier first',r.rank===2,r);
r=await post('score',{player:id(2),...R(B,9000),name:'치즈냥'});ok('overtake',r.rank===1&&r.around[1].name==='두부',r);
r=await post('score',{player:id(3),...R(B,100),name:'도둑'});ok("someone else's ticket",r.s===400&&r.error==='run',r);
r=await post('score',{player:id(2),...R((Date.now()-3600e3)+'.'+B.split('.')[1],100),name:'치즈냥'});ok('forged start time',r.error==='run',r);
for(const [n,o] of Object.entries({'too long':{secs:60},'score too high':{score:9e6},'mult too high':{mult:500},'negative':{score:-1},'NaN':{score:'x'},'float':{score:1.5},'null secs is 0':{secs:null,score:63000}})){r=await post('score',{player:id(2),...R(B,9500,o),name:'치즈냥'});ok('reject '+n,r.s===400&&r.error==='score',r)}
for(const [n,b,h] of [['bad json','{'],['array','[]'],['null','null'],['bad player',{player:"' OR 1=1"}],['big',JSON.stringify({x:'a'.repeat(2000)})],['form post','a=1',{'content-type':'application/x-www-form-urlencoded'}]]){r=await post('start',b,h);ok('reject '+n+' '+r.error,r.s>=400&&r.s<500,r)}
r=await post('score',JSON.stringify({player:id(2),...R(B,9500),name:'치즈냥'}).replace('"secs":0.5','"secs":1e999'));ok('reject infinite',r.error==='score',r);
ok('unknown path',(await post('constructor',{})).s===404&&(await post('toString',{})).s===404);
r=await post('name',{player:id(2),name:'새치즈'});const w=await post('board',{tab:'week',player:id(2)}),al=await post('board',{tab:'all'});ok('rename both boards',w.top[0].name==='새치즈'&&al.top[0].name==='새치즈'&&al.me===null,{w,al});
ok('no player numbers leak',!JSON.stringify([w,al]).includes(id(2)));
r=await Promise.all([6000,8000,7000].map(async s=>post('score',{player:id(4),...R(await t(4),s),name:'동시'})));const f=await post('board',{tab:'week',player:id(4)});ok('simultaneous saves keep the best',f.me.score===8000&&f.total===3,f.me);
// 임시 이름
ok('temp name fits the word list',[...Array(200).keys()].every(i=>+tempOf(id(i*7919<<8)).slice(1)<40)&&nm('~3')==='name');
{const T=await t(5),S=await t(6);r=await post('score',{player:id(5),...R(T,700),auto:true});ok('too short: not saved',r.saved===false&&r.short===true&&(await post('board',{tab:'all'})).total===3,r);await wait(3300);
r=await post('score',{player:id(5),...R(T,700,{secs:5}),auto:true,fur:'#e79a45'});const m=r.around.find(x=>x.me);ok('auto save with temp name',r.saved&&r.better&&m.temp===+tempOf(id(5)).slice(1)&&!m.name.includes('~')&&m.fur==='#e79a45',r);
r=await post('score',{player:id(5),...R(T,900,{secs:1}),auto:true});ok('short run later: old one stays',r.saved&&!r.better&&r.score===700,r);
r=await post('name',{player:id(5),name:'지은이름'});r=await post('score',{player:id(5),...R(T,800,{secs:5}),auto:true});ok('named elsewhere: keeps the real name',r.better&&r.around.find(x=>x.me).name==='지은이름'&&r.around.find(x=>x.me).temp===undefined,r);
r=await post('score',{player:id(6),...R(S,600,{secs:5}),name:'~3'});ok('cannot fake a temp name',r.error==='name',r)}
let codes=[];for(let i=0;i<260&&!codes.includes(429);i++)codes.push((await post('board',{tab:'week'})).s); // 도중에 분이 바뀌면 횟수가 0부터라 두 배까지 보내요
ok('rate limit kicks in',codes.includes(429),codes.at(-1));
await finish();
