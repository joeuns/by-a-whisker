// 모든 테스트: npm test  (하나만: node test/game.mjs)
import{spawn}from'node:child_process';import path from'node:path';
const run=f=>new Promise(done=>{const t=Date.now(),p=spawn('node',[path.join(import.meta.dirname,f+'.mjs')]);let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);const stop=setTimeout(()=>{out+='\n  FAIL 5분 안에 안 끝났어요';p.kill('SIGKILL')},300e3);
  p.on('close',code=>{clearTimeout(stop);console.log(`\n[${f}] ${code===0?'통과':'실패'} ${((Date.now()-t)/1e3).toFixed(0)}초\n${out.trimEnd()}`);done(code===0)})});
const r=await Promise.all(['files','server','login'].map(run));r.push(await run('game'),await run('gacha')); // 화면 테스트는 무거워서 따로
console.log(r.every(Boolean)?'\n전부 통과했어요':'\n실패한 테스트가 있어요');process.exit(r.every(Boolean)?0:1);
