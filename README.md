# 털끝 하나 차이 (By a Whisker)

**피하지 말고, 스쳐라!** 날아오는 표창을 아슬아슬하게 스칠수록 점수가 폭등하는 고양이 닌자 게임이에요.

![시작 화면](docs/start.png)

## 하는 법

| 조작 | 키보드와 마우스 | 터치 |
|---|---|---|
| 이동 | 마우스, 방향키 | 드래그 |
| 필살기 | 클릭, 스페이스 | 게이지 버튼 |
| 멈춤 | Esc, P | 멈춤 버튼 |

- 빨간 점에 맞으면 끝이에요. 점만 안 맞으면 귀나 꼬리는 스쳐도 괜찮아요.
- 가까이 스칠수록 점수 배율과 필살기 게이지가 올라가요. 한동안 못 스치면 배율이 끊겨요.
- 필살기는 모은 만큼 세져요: **일섬 → 월영참 → 난무**. 마지막 기술 이름은 고양이 털색에 따라 바뀌어요.
- 꾸미기에서 털, 눈, 옷 색과 액세서리를 바꿀 수 있어요.

![백묘난무](docs/skill.png)

## 실행

설치나 빌드가 필요 없어요. `index.html`을 브라우저로 열면 돼요. 라이브러리와 글꼴을 CDN에서 받아서 인터넷 연결은 필요해요.

순위판까지 보려면 서버를 같이 켜야 해요. [server/README.md](server/README.md)를 봐주세요. 서버가 없으면 순위판만 숨고 게임은 그대로 돼요.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 게임 규칙과 그리기 |
| `style.css` | 화면 디자인 |
| `dojo.js` | 도장 배경 |
| `audio.js` | 효과음과 음악 재생 |
| `rank.js` | 순위판 화면 |
| `taunt.js` | 도발장: 기록을 링크로 보내고 도전받기 |
| `settings.js` | 설정 화면: 소리 크기, 언어, 오류 문의 |
| `login.js`, `privacy.html` | 구글 로그인(선택)과 개인정보 처리방침 |
| `lang.js` | 영어 사전과 언어 고르기 |
| `favicon.ico`, `icon.png`, `icon-home.png` | 탭 아이콘, 폰 홈 화면 아이콘 |
| `share.jpg`, `share-en.jpg` | 링크 미리보기 그림 |
| `docs/design.md` | 난이도, 점수, 기술 설계 |
| `server/` | 순위 서버. 실행과 배포 방법은 [server/README.md](server/README.md) |
| `test/`, `.github/` | 자동 테스트(`npm test`)와 자동 배포 |
| `cat.js` | 고양이 모델. 생김새는 `CAT_SHAPE` 숫자로 조절 |
| `bgm.js` | 배경음악. 코드로 연주하는 8비트 곡이고, 악보는 `BGM_SONGS` |
| `bgm.html` | 배경음악 들어보기 |
| `model.html` | 고양이 모델 편집기 |

## 사용한 것

- [three.js](https://threejs.org) r128
- 글꼴: [Galmuri](https://github.com/quiple/galmuri), [Yuji Boku](https://fonts.google.com/specimen/Yuji+Boku)

## 라이선스

코드는 [MIT](LICENSE) 라이선스예요. 글꼴과 라이브러리는 각각의 라이선스를 따라요.
