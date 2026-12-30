# 순위 서버

Cloudflare Workers와 D1(데이터베이스)로 돌아가요. 게임 파일도 같은 주소에서 같이 보내요.

## 내 컴퓨터에서 켜기

Node.js 22.19 이상이 필요해요. 프로젝트 폴더에서 실행해요.

```sh
npx wrangler d1 migrations apply by-a-whisker --local   # 처음 한 번
npx wrangler dev                                        # http://localhost:8787
```

## 테스트

```sh
npm ci      # 처음 한 번
npm test    # 30초쯤. 하나만 하려면 node test/game.mjs
```

시험용 서버와 가짜 구글로 해서 진짜 데이터베이스에는 닿지 않아요. 크롬이 필요해요. 화면은 `test/shots/`에 저장돼요.

| 파일 | 확인하는 것 |
|---|---|
| `test/files.mjs` | 문법, 공개 파일 목록, 빠진 영어 번역, itch.io 묶음 |
| `test/server.mjs` | 점수 저장, 조작 거르기, 이름 검사, 요청 제한, 비공개 파일 |
| `test/login.mjs` | 기록 합치기와 옮기기, 계정 삭제, 남의 계정 침입 막기 |
| `test/game.mjs` | 폰과 컴퓨터, 한국어와 영어로 한 판 하고 순위, 설정, 로그인까지 |
| `test/live.mjs` | 배포 뒤 실제 사이트 확인 (읽기만 해요) |

## 인터넷에 올리기

기능 브랜치 → `dev` → `main` 순서로 합쳐요. **`main`에 푸시하면 자동으로 배포돼요** (`.github/workflows/deploy.yml`).

1. 어느 브랜치든 푸시하면 GitHub에서 테스트해요. `dev`에서 이미 통과한 커밋을 그대로 `main`에 올리면 테스트를 건너뛰고 바로 배포해요. 커밋이 다르거나 `dev` 테스트가 아직 안 끝났으면 `main`에서 다시 테스트해요.
2. `main`이고 테스트를 모두 통과하면 데이터베이스에 새 표를 추가하고, 배포하고, 실제 사이트를 확인해요. 하나라도 실패하면 거기서 멈춰요.

`server/migrations/`에는 새 표나 칸을 **추가하는** 파일만 넣어요. 자동으로 실행되니까 기록을 지우거나 바꾸는 작업은 넣지 마세요.
급한 오류는 `main`에서 갈라진 `fix/` 브랜치에서 고쳐 `main`과 `dev`에 모두 합쳐요.

필요한 GitHub 설정 (Settings → Secrets and variables → Actions): 비밀 값 `CLOUDFLARE_API_TOKEN` (Workers와 D1 편집 권한)과 `CLOUDFLARE_ACCOUNT_ID`

```sh
npx wrangler rollback      # 방금 배포에 문제가 있을 때 이전 버전으로 되돌리기 (데이터베이스는 그대로)
npx wrangler login && npx wrangler deploy   # GitHub 없이 직접 올리기
```

다른 Cloudflare 계정에 올린다면 `npx wrangler d1 create by-a-whisker`로 만든 database_id를 `wrangler.toml`에 넣고, `npx wrangler d1 migrations apply by-a-whisker --remote`를 실행해요.

공개되는 파일은 `.assetsignore`에 적힌 게임 파일뿐이에요.

## 오류 문의를 메일로 받기

Cloudflare에서 도메인의 Email Routing을 켜고, 받을 주소를 등록한 뒤 온 메일에서 인증해요. 그다음 받을 주소를 비밀 값으로 넣어요. 주소는 코드나 `wrangler.toml`에 적지 마세요.

```sh
npx wrangler secret put REPORT_TO
```

안 해도 문의는 데이터베이스에 저장돼요.

## 구글 로그인 (선택 기능)

원하는 사람만 설정 → "기록 이어하기"에서 로그인해요. 로그인하면 어느 브라우저에서든 같은 `player` 번호를 써서 한 사람으로 이어져요.
Google Cloud에서 웹 애플리케이션용 OAuth 클라이언트를 만들고(리디렉션 URI: `https://by-a-whisker.com/login/back`), 받은 값 두 개를 비밀 값으로 넣어요. 둘 중 하나라도 없으면 로그인 버튼이 아예 안 보여요.

```sh
npx wrangler secret put GOOGLE_ID
npx wrangler secret put GOOGLE_SECRET
```

- 구글에서는 계정 번호만 받고(`scope=openid`), `meta` 표의 `secret`으로 섞어서 저장해요. **`secret`을 바꾸면 모든 계정의 연결이 끊겨요.**
- X, 카톡 같은 앱 속 브라우저와 itch.io에서는 로그인이 막혀서, 기록을 가지고 가는 1시간짜리 주소(`/?carry=…`)를 줘요.
- 이름을 안 지은 사람의 기록은 `scores.name`에 `~기분번호`로 저장돼요 (`worker.js`의 `tempOf`). 화면에서는 `rank.js`의 `MOODS`와 털색으로 "졸린 치즈냥"처럼 보여요. `MOODS`의 순서를 바꾸면 이름이 바뀌고, 개수는 서버의 `MOODS`와 같아야 해요.
- 지은 이름 없이 로그인하면 그때 이름을 물어봐요. 이름 칸에 임시 이름이 미리 적혀 있고, 그대로 저장하면 계속 임시 이름이에요. 계정에 지은 이름이 이미 있으면 그 이름으로 합쳐요.
- 저장하는 정보를 바꾸면 `privacy.html`(개인정보 처리방침)도 같이 고쳐요.
- 로그인한 사람 수: `SELECT COUNT(*) FROM accounts`

## 규칙

- 이번 주 순위는 한국 시간 월요일 0시에 새로 시작해요. 한 사람당 가장 높은 기록 하나만 남아요. 동점이면 먼저 세운 사람이 위예요.
- 저장하는 것: 이름, 최고점수와 그 판의 기록, 고양이 색, 브라우저마다 만든 임의의 번호, 오류 문의 (글과 기기 종류, 화면 크기, 최근 오류), 날짜별 이용 숫자 (누구인지는 안 남아요), 로그인한 사람은 섞은 구글 계정 번호와 꾸미기, 모은 아이템과 엽전
- 게임을 시작할 때 서버가 도장 찍힌 표를 줘요. 실제로 흐른 시간보다 오래 버텼거나, 시간과 배율에 비해 점수가 너무 높으면 거절해요. 점수를 브라우저에서 계산하기 때문에 **그럴듯하게 꾸민 가짜 점수까지는 못 막아요.**

## 얼마나 이용하는지 보기

```sh
# 최근 14일 (한국 날짜)
npx wrangler d1 execute by-a-whisker --remote --command "SELECT day,SUM(n*(k='visit')) visit,SUM(n*(k='people')) people,SUM(n*(k='new')) fresh,SUM(n*(k='play')) play,SUM(n*(k='duel')) duel,SUM(n*(k='from-x')) from_x FROM stats GROUP BY day ORDER BY day DESC LIMIT 14"
```

| 이름 | 뜻 |
|---|---|
| `visit` | 게임을 연 횟수 (새로고침 포함) |
| `people` | 그날 한 판이라도 한 사람 수. 브라우저마다 한 명으로 세요 |
| `new` (표에서는 `fresh`) | 그중 처음 해보는 사람 수 |
| `play` | 시작한 판 수 |
| `duel` | 도발장 링크로 연 횟수 |
| `from-x` 등 | 홍보 링크로 연 횟수. `by-a-whisker.com/?x`처럼 주소 뒤에 표시를 붙여요. 쓸 수 있는 표시는 `worker.js`의 `FROM`에 있어요. 영어로 홍보할 때는 `by-a-whisker.com/en?reddit`처럼 `/en`을 써요 (미리보기도 영어) |

브라우저가 알려주는 값이라 정확한 통계보다는 흐름을 보는 용도예요.
나라, 기기 종류, 들어온 사이트는 Cloudflare의 Web Analytics에서 봐요 (Add a site → by-a-whisker.com, 코드는 필요 없어요).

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

## itch.io에 올리기

`sh tools/itch.sh`를 실행하면 다운로드 폴더에 `by-a-whisker-itch.zip`이 생겨요. itch.io 게임 편집 화면에서 예전 ZIP을 지우고 새로 올리면 돼요.
itch.io판도 by-a-whisker.com 서버에 연결해서 순위를 같이 써요. 그래서 서버를 바꿨으면 배포를 먼저 하고, 게임을 고칠 때마다 ZIP도 새로 올려야 해요.
