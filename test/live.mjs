// 배포 뒤 확인: 실제 사이트의 파일이 이 폴더와 같고 서버가 대답하는지. 읽기만 해요
import fs from'node:fs';import path from'node:path';import{ROOT,ok,finish,wait}from'./lib.mjs';
const U='https://by-a-whisker.com',get=(u,o)=>fetch(U+u,{redirect:'manual',signal:AbortSignal.timeout(10e3),...o}).catch(e=>({status:0,headers:new Headers(),text:()=>String(e),json:()=>({})}));
const files=['index.html','style.css','cat.js','dojo.js','bgm.js','audio.js','rank.js','taunt.js','settings.js','login.js','lang.js','privacy.html'],addr=f=>f==='index.html'?'/':'/'+f.replace('.html','');
let old=files;for(let i=0;i<30&&old.length;i++){if(i)await wait(4000);const r=await Promise.all(old.map(async f=>await(await get(addr(f))).text()===fs.readFileSync(path.join(ROOT,f),'utf8')));old=old.filter((_,k)=>!r[k])}
ok('새 파일이 모두 올라감',!old.length,old);
const b=await get('/api/board',{method:'POST',headers:{'content-type':'application/json'},body:'{"tab":"all"}'}),j=await b.json();ok('순위판이 대답함',b.status===200&&Array.isArray(j.top),b.status);ok('로그인 켜짐',j.login===true);
const l=await get('/login');ok('구글로 연결됨',/^https:\/\/accounts\.google\.com\//.test(l.headers.get('location')),l.status);
for(const f of ['/server/worker.js','/wrangler.toml','/package.json','/test/run.mjs','/.github/workflows/deploy.yml','/README.md'])ok('비공개 '+f,(await get(f)).status===404);
await finish();
