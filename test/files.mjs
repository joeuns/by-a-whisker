// 파일 검사: 문법, 공개 목록, 영어 번역, itch.io 묶음
import{execFileSync,spawnSync}from'node:child_process';import fs from'node:fs';import os from'node:os';import path from'node:path';import{ROOT,ok,finish}from'./lib.mjs';
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),html=read('index.html'),open=[...read('.assetsignore').matchAll(/^!(.+)$/gm)].map(m=>m[1]);
for(const f of fs.readdirSync(ROOT).filter(f=>f.endsWith('.js')))ok('문법 '+f,spawnSync('node',['--check',path.join(ROOT,f)]).status===0);
for(const f of open)ok('공개 파일이 있음 '+f,fs.existsSync(path.join(ROOT,f)));
for(const [,f] of html.matchAll(/(?:src|href)="([\w-]+\.(?:js|css|png|ico))"/g))ok('게임이 쓰는 파일이 공개 목록에 있음 '+f,open.includes(f));
ok('테스트 자리표',html.includes('/*TEST*/'));
// 코드에 나오는 한국어 문구가 모두 영어 사전에 있는지
const EN=new Function('localStorage','location','navigator','document',read('lang.js').replace(/if\(LANG==='en'\)[\s\S]*/,'')+';return EN')({getItem(){}},{pathname:'/'},{language:'ko'},{});
const miss=[];for(const f of ['index.html','login.js','rank.js','settings.js','taunt.js','cat.js','gacha.js'])for(const m of read(f).matchAll(/\btt\('([^'\n]*[가-힣][^'\n]*)'/g))if(!EN[m[1]])miss.push(f+': '+m[1]);
ok('영어 번역이 빠진 문구 없음',!miss.length,miss);
{const list=(s,re)=>[...s.match(re)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]),r=read('rank.js'),moods=list(r,/const MOODS=\[([\s\S]*?)\]/),n=+read('server/worker.js').match(/MOODS=(\d+)/)[1];
ok('임시 이름: 서버와 개수가 같고 번역이 있음',moods.length===n&&new Set(moods).size===n&&[...moods,...[...r.match(/const FURS=\{(.*?)\}/)[1].matchAll(/:'([^']+)'/g)].map(m=>m[1])].every(k=>EN[k]),moods.length)}
const slots=(s,re)=>[...new Set(s.match(re)||[])].sort().join();
ok('번역의 빈칸 수가 같음',Object.entries(EN).every(([k,v])=>slots(v,/\{\d\}/g).split(',').every(x=>!x||k.includes(x))));
const zip=path.join(os.tmpdir(),'whisker-itch-'+process.pid+'.zip');execFileSync('sh',[path.join(ROOT,'tools/itch.sh'),zip]);
const list=execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n');fs.rmSync(zip);
ok('itch.io 묶음',list.includes('index.html')&&list.includes('login.js')&&!list.some(f=>/share|privacy|server|test/.test(f)),list);
await finish();
