# 순위 서버

Cloudflare Workers와 D1(데이터베이스)로 돌아가요. 게임 파일도 같은 주소에서 같이 보내요.

## 내 컴퓨터에서 켜기

Node.js 22.19 이상이 필요해요. 프로젝트 폴더에서 실행해요.

```sh
npx wrangler d1 migrations apply by-a-whisker --local   # 처음 한 번
npx wrangler dev                                        # http://localhost:8787
```

## 인터넷에 올리기

```sh
npx wrangler login                                      # 처음 한 번
npx wrangler deploy                                     # 고친 게임을 올릴 때마다
```

`server/migrations/`에 파일을 추가했다면 `npx wrangler d1 migrations apply by-a-whisker --remote`를 먼저 해요.
다른 Cloudflare 계정에 올린다면 `npx wrangler d1 create by-a-whisker`로 만든 database_id를 `wrangler.toml`에 넣고, 같은 migrations 명령을 실행해요.

공개되는 파일은 `.assetsignore`에 적힌 게임 파일뿐이에요.

## 오류 문의를 메일로 받기

Cloudflare에서 도메인의 Email Routing을 켜고, 받을 주소를 등록한 뒤 온 메일에서 인증해요. 그다음 받을 주소를 비밀 값으로 넣어요. 주소는 코드나 `wrangler.toml`에 적지 마세요.

```sh
npx wrangler secret put REPORT_TO
```

안 해도 문의는 데이터베이스에 저장돼요.

## 규칙

- 이번 주 순위는 한국 시간 월요일 0시에 새로 시작해요. 한 사람당 가장 높은 기록 하나만 남아요. 동점이면 먼저 세운 사람이 위예요.
- 저장하는 것: 이름, 최고점수와 그 판의 기록, 고양이 색, 브라우저마다 만든 임의의 번호, 오류 문의 (글과 기기 종류, 화면 크기, 최근 오류)
- 게임을 시작할 때 서버가 도장 찍힌 표를 줘요. 실제로 흐른 시간보다 오래 버텼거나, 시간과 배율에 비해 점수가 너무 높으면 거절해요. 점수를 브라우저에서 계산하기 때문에 **그럴듯하게 꾸민 가짜 점수까지는 못 막아요.**

## 관리

`--remote`를 `--local`로 바꾸면 내 컴퓨터의 기록에 적용돼요. 순위표를 잠깐 외워두기 때문에 지운 기록이 화면에서 사라지는 데 조금 걸려요.

```sh
# 오류 문의 읽기 (최근 20개, 한국 시간)
npx wrangler d1 execute by-a-whisker --remote --command "SELECT id,datetime(at/1000,'unixepoch','+9 hours') time,text,info FROM reports ORDER BY id DESC LIMIT 20"
# 이상한 기록 찾기
npx wrangler d1 execute by-a-whisker --remote --command "SELECT player,name,score,mult,secs,thin FROM scores WHERE week='all' ORDER BY score DESC LIMIT 20"
# 그 사람의 기록 모두 지우기
npx wrangler d1 execute by-a-whisker --remote --command "DELETE FROM scores WHERE player='위에서 찾은 player'"
```
