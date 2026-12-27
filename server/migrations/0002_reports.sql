-- 오류 문의. info: 하던 화면, 화면 크기, 브라우저 종류, 최근 오류
CREATE TABLE reports(id INTEGER PRIMARY KEY, at INTEGER NOT NULL, player TEXT NOT NULL, text TEXT NOT NULL, info TEXT NOT NULL);
CREATE INDEX reports_at ON reports(at);
