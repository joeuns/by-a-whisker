-- 구글 로그인(선택). g: 구글 계정 번호를 비밀 값으로 섞은 것. 이메일과 이름은 받지도 저장하지도 않아요
-- player: 이 계정이 쓰는 번호 (scores.player), look: 꾸미기
CREATE TABLE accounts(g TEXT PRIMARY KEY, player TEXT NOT NULL UNIQUE, look TEXT NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID;
-- 다른 브라우저로 기록을 옮기는 일회용 표 (1시간)
CREATE TABLE carry(id TEXT PRIMARY KEY, player TEXT NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID;
CREATE INDEX carry_at ON carry(at);
