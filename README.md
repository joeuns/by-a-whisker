<div align="center">

<img src="icon.png" width="96" alt="남색 두건을 쓴 고양이 아이콘">

# 털끝 하나 차이

**피하지 말고, 스쳐라!**<br>
날아오는 표창을 아슬아슬하게 스칠수록 점수가 폭등하는 고양이 닌자 게임

### [▶ 지금 플레이하기 · by-a-whisker.com](https://by-a-whisker.com)

설치 없이 폰과 컴퓨터 브라우저에서 바로 돼요 · [English](https://by-a-whisker.com/en) · [itch.io](https://twonaps.itch.io/by-a-whisker)

[![테스트와 배포](https://github.com/joeuns/by-a-whisker/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/joeuns/by-a-whisker/actions/workflows/deploy.yml)
[![three.js r128](https://img.shields.io/badge/three.js-r128-33439a)](https://threejs.org)

<img src="docs/play.webp" width="720" alt="표창을 스친 뒤 백묘난무를 쓰는 장면">

</div>

> **By a Whisker**: Don't dodge. Graze! A one-finger ninja cat game where the closer the shuriken, the bigger your score. [Play in your browser](https://by-a-whisker.com/en).

## 🐾 이런 게임이에요

- **스칠수록 이득:** 표창에 가까이 붙을수록 점수 배율과 필살기 게이지가 올라가요. 멀리 도망만 다니면 점수가 거의 안 올라요.
- **필살기 3단계:** 바로 써서 살아남을지, 끝까지 모아 크게 터뜨릴지 골라요.
- **고양이 꾸미기:** 털, 눈, 옷 색부터 병아리 모자와 대파까지 마음대로 골라요.
- **두루마리 뽑기:** 판마다 받는 엽전으로 번개 칼이나 아기 고양이 같은 특별한 아이템을 뽑아요. 돈은 안 들고, 점수에도 영향이 없어요.
- **순위판:** 매주 월요일에 새로 시작하는 이번 주 순위와 전체 순위가 있어요. 1등은 왕관을 써요. 이름을 안 지으면 "졸린 치즈냥" 같은 임시 이름으로 올라가요.
- **도발장:** 내 점수를 링크로 보내 친구에게 결투를 신청해요.
- **기록 이어하기:** 원하면 구글로 로그인해서 다른 기기에서도 이어서 해요. 로그인 없이도 다 할 수 있어요.

<table>
<tr>
<td width="50%"><img src="docs/start.png" alt="시작 화면"></td>
<td width="50%"><img src="docs/moon.png" alt="월영참을 쓰는 장면"></td>
</tr>
<tr>
<td><img src="docs/dress.png" alt="고양이 꾸미기 화면"></td>
<td><img src="docs/board.png" alt="순위판 화면"></td>
</tr>
</table>

## 🎮 하는 법

| 조작 | 키보드와 마우스 | 터치 |
|---|---|---|
| 이동 | 마우스, 방향키 | 드래그 |
| 필살기 | 클릭, 스페이스 | 게이지 버튼 |
| 멈춤 | Esc, P | 멈춤 버튼 |

- 고양이 배의 **빨간 점**에 맞으면 끝이에요. 귀나 꼬리는 스쳐도 괜찮아요.
- 한동안 못 스치면 배율이 끊겨요.

| 필살기 | 게이지 | 특징 |
|---|---|---|
| **일섬** | 100 | 화면의 공격을 모두 베어요. 스치지 않아도 여기까지는 조금씩 차요 |
| **월영참** | 200 | 점수 3배, 5초 동안 고양이 둘레에서 표창이 느려지고 스치는 점수가 1.5배예요 |
| **난무** | 300 | 점수 6배, 5초 동안 무적으로 표창을 사냥해요. 이름은 털색에 따라 백묘난무, 흑묘난무처럼 바뀌어요 |

난이도와 점수 계산이 궁금하면 [게임 설계](docs/design.md)를 봐주세요.

## 🛠 직접 실행하기

게임만 해보려면 `index.html`을 브라우저로 열면 돼요. 라이브러리와 글꼴을 받아야 해서 인터넷 연결은 필요해요.

순위판까지 보려면 Node.js 22.19 이상이 필요해요.

```sh
npm ci
npx wrangler d1 migrations apply by-a-whisker --local   # 처음 한 번
npx wrangler dev                                        # http://localhost:8787
npm test                                                # 자동 테스트 (크롬 필요)
```

`main`에 올리면 테스트를 통과한 뒤 자동으로 배포돼요. 자세한 건 [서버 안내](server/README.md)에 있어요.

## 🧩 만든 방법

빌드 도구 없이 HTML, CSS, JavaScript로 만들었어요. 고양이와 도장은 three.js 도형으로 짜 맞췄고, **음악과 효과음도 음원 파일 없이 코드로 연주해요.** 순위 서버는 Cloudflare Workers와 D1이에요.

<details>
<summary><b>파일 살펴보기</b></summary>

| 파일 | 내용 |
|---|---|
| `index.html` | 게임 규칙과 그리기 |
| `style.css` | 화면 디자인 |
| `cat.js` | 고양이 모델과 꾸미기 목록. 생김새는 `CAT_SHAPE` 숫자로 조절 |
| `dojo.js` | 도장 배경 |
| `audio.js`, `bgm.js` | 소리 재생과 효과음, 코드로 연주하는 8비트 배경음악 |
| `gacha.js` | 두루마리 뽑기와 엽전 |
| `rank.js` | 순위판 화면 |
| `taunt.js` | 도발장: 기록을 링크로 보내고 도전받기 |
| `settings.js` | 설정 화면: 소리 크기, 언어, 오류 문의 |
| `login.js`, `privacy.html` | 구글 로그인(선택)과 개인정보 처리방침 |
| `lang.js` | 영어 사전과 언어 고르기 |
| `server/` | 순위와 로그인 서버 |
| `test/`, `.github/` | 자동 테스트와 자동 배포 |
| `tools/itch.sh` | itch.io에 올릴 ZIP 만들기 |
| `model.html`, `bgm.html` | 개발용: 고양이 모델 편집기, 배경음악 들어보기 |
| `favicon.ico`, `icon*.png`, `share*.jpg` | 아이콘과 링크 미리보기 그림 |

</details>

## 📜 라이선스

© 2026 joeuns. 코드는 자유롭게 읽고 공부해도 되지만 **오픈소스는 아니에요.** 복사하거나 고쳐서 다른 곳에 올리려면 먼저 허락을 받아주세요. 자세한 건 [LICENSE](LICENSE)에 있어요.

함께 쓴 [three.js](https://threejs.org), 글꼴 [Galmuri](https://github.com/quiple/galmuri)와 [Yuji Boku](https://fonts.google.com/specimen/Yuji+Boku)는 각각의 라이선스를 따라요.
