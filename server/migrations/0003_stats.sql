-- 날짜별 이용 숫자. 누가 했는지는 저장하지 않아요
-- day: 한국 날짜, k: 무엇을 셌는지 (뜻은 server/README.md), n: 횟수
CREATE TABLE stats(day TEXT NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY(day,k)) WITHOUT ROWID;
