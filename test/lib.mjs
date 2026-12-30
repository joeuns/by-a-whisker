// 테스트 공용 도구: 시험용 서버, 가짜 구글, 크롬 조종
import{spawn,spawnSync}from'node:child_process';import fs from'node:fs';import http from'node:http';import os from'node:os';import path from'node:path';
export const ROOT=path.resolve(import.meta.dirname,'..');
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
let bad=0;
export function ok(name,pass,detail){if(!pass)bad++;console.log(pass?'  ok   '+name:'  FAIL '+name+' '+(JSON.stringify(detail)??''))}
const ends=[];
export async function finish(){for(const f of ends.reverse())await f();console.log(bad?bad+'개 실패':'모두 통과');process.exit(bad?1:0)}
process.on('unhandledRejection',async e=>{ok('예상 못 한 오류',false,String(e?.stack||e));await finish()});
const stop=p=>{try{process.kill(-p.pid,'SIGTERM')}catch{}};

// 가짜 구글: 계정 다섯 개 중에 골라요. HTML 주석에는 잘못된 로그인 표를 넣어둬요
export function fakeGoogle(port){
  const codes=new Map(),b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let n=0;
  const s=http.createServer(async(q,r)=>{
    const u=new URL(q.url,'http://x');
    if(u.pathname==='/auth'){
      const p=u.searchParams,to=p.get('redirect_uri')+'?state='+p.get('state');
      const code=(sub,o={})=>{const c='c'+n++;codes.set(c,{iss:'https://accounts.google.com',aud:p.get('client_id'),exp:Date.now()/1e3+3600,nonce:p.get('nonce'),sub,...o});return to+'&code='+c};
      r.writeHead(200,{'content-type':'text/html; charset=utf-8'});
      return r.end([0,1,2,3,4].map(i=>`<a id=a${i} href="${code('10'+i)}">시험 계정 ${i}</a> `).join('')+`<a id=no href="${to}&error=access_denied">취소</a><!--${JSON.stringify({aud:code('100',{aud:'other'}),nonce:code('100',{nonce:'x'}),exp:code('100',{exp:1}),iss:code('100',{iss:'https://evil.example'})})}-->`);
    }
    let t='';for await(const c of q)t+=c;const p=new URLSearchParams(t),c=codes.get(p.get('code'));codes.delete(p.get('code'));
    const good=c&&p.get('client_secret')==='s';r.writeHead(good?200:400,{'content-type':'application/json'});r.end(JSON.stringify(good?{id_token:'h.'+b64(c)+'.s'}:{error:'invalid_grant'}));
  }).listen(port,'127.0.0.1');
  ends.push(()=>s.close());
}
// 빈 데이터베이스로 시험용 서버 켜기. 진짜 서버에는 닿지 않아요
export async function server(port){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'whisker-')),bin=path.join(ROOT,'node_modules/.bin/wrangler'),env={...process.env,CI:'1',WRANGLER_SEND_METRICS:'false'};
  const m=spawnSync(bin,['d1','migrations','apply','by-a-whisker','--local','--persist-to',dir],{cwd:ROOT,env,encoding:'utf8'});
  if(m.status)throw Error('데이터베이스 준비 실패\n'+m.stdout+m.stderr);
  fakeGoogle(port+1);const v={ORIGIN:`http://localhost:${port}`,GOOGLE_ID:'gid',GOOGLE_SECRET:'s',GOOGLE_AUTH:`http://localhost:${port+1}/auth`,GOOGLE_TOKEN:`http://127.0.0.1:${port+1}/token`};
  let log='';const p=spawn(bin,['dev','--persist-to',dir,'--port',port,'--inspector-port',port+2,'--ip','127.0.0.1','--var',...Object.entries(v).map(x=>x.join(':'))],{cwd:ROOT,env,detached:true});
  for(const o of [p.stdout,p.stderr])o.on('data',d=>log+=d);
  ends.push(async()=>{stop(p);await wait(300);fs.rmSync(dir,{recursive:true,force:true})});
  for(let i=0;i<120;i++){try{await fetch(`http://localhost:${port}/`);return`http://localhost:${port}`}catch{await wait(500)}}
  throw Error('서버가 켜지지 않았어요\n'+log.slice(-2000));
}
// 크롬 창 하나. hook은 index.html의 /*TEST*/ 자리에 들어가서 게임 안쪽 값을 볼 수 있어요
export async function browser(port,base,{width,height,lang,hook}){
  const chrome=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));if(!chrome)throw Error('크롬을 찾지 못했어요');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'whisker-c-')),gl=process.platform==='darwin'?['--use-angle=metal']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage'];
  const p=spawn(chrome,['--headless=new',...gl,'--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','about:blank'],{stdio:'ignore',detached:true});
  const close=async()=>{stop(p);await wait(300);try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:5})}catch{}};ends.push(close);
  let t;for(let i=0;i<100&&!t;i++){await wait(200);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const w={},errors=[],html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace('/*TEST*/',()=>hook);
  const cmd=(method,params={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method,params}))});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)return w[m.id](m.result);
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description);
    if(m.method==='Fetch.requestPaused')cmd('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'content-type',value:'text/html; charset=utf-8'}],body:Buffer.from(html).toString('base64')})};
  const run=async x=>{const r=await cmd('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r?.exceptionDetails?'ERR '+r.exceptionDetails.exception?.description:r?.result?.value};
  const until=async(x,sec=20)=>{for(let i=0;i<sec*5;i++){if(await run(x)===true)return true;await wait(200)}return false};
  await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Fetch.enable',{patterns:[{urlPattern:base+'/'},{urlPattern:base+'/\\?*'}]});
  await cmd('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await cmd('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Macintosh) Chrome/130 Safari/537.36',acceptLanguage:lang});
  const shot=async n=>{const d=path.join(ROOT,'test/shots');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,n+'.png'),Buffer.from((await cmd('Page.captureScreenshot')).data,'base64'))};
  return{run,until,errors,close,shot,open:async u=>{await cmd('Page.navigate',{url:base+u});await wait(500);return until("!!window.Q&&!document.getElementById('rankBtn').hidden",40)}};
}
