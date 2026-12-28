#!/bin/sh
# itch.io에 올릴 ZIP 만들기: sh tools/itch.sh [저장할 파일.zip]
# 게임 파일은 .assetsignore 목록 그대로 쓰고, 원래 사이트의 서버를 쓰라는 표시(ITCH)만 넣어요
set -e
cd "$(dirname "$0")/.."
out=${1:-$HOME/Downloads/by-a-whisker-itch.zip}
case $out in /*) ;; *) out=$PWD/$out;; esac
dir=$(mktemp -d)
for f in $(sed -n 's/^!//p' .assetsignore | grep -v -e '^share' -e '^privacy'); do cp "$f" "$dir/"; done
sed 's#<script src="lang.js">#<script>window.ITCH=1</script>&#' index.html > "$dir/index.html"
grep -q 'window.ITCH=1' "$dir/index.html"
rm -f "$out"
(cd "$dir" && zip -qX "$out" *)
rm -r "$dir"
echo "$out"
