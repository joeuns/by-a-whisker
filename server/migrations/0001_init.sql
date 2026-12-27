-- week: 그 주 월요일 날짜(한국 시간), 전체 순위는 'all'
CREATE TABLE scores(
  week TEXT NOT NULL, player TEXT NOT NULL, name TEXT NOT NULL, fur TEXT NOT NULL, band TEXT NOT NULL,
  score INTEGER NOT NULL, mult INTEGER NOT NULL, secs REAL NOT NULL, thin INTEGER NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY(week,player)
) WITHOUT ROWID;
CREATE INDEX scores_rank ON scores(week,score DESC,at);
CREATE TABLE meta(k TEXT PRIMARY KEY,v TEXT NOT NULL) WITHOUT ROWID;
INSERT INTO meta VALUES('secret',lower(hex(randomblob(32)))); -- 시작 표에 도장 찍는 비밀 값
