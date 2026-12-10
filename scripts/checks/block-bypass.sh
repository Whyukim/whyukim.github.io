#!/usr/bin/env bash
# Claude Code PreToolUse 훅(Bash): 커밋 전 검사를 건너뛰는 명령을 막는다.
# 막는 것: --no-verify, git commit -n, LEFTHOOK=0
# 입력(stdin)을 읽지 못하면 막는다(고장 나면 막는 쪽).
set -uo pipefail
input=$(cat) || { echo "훅 입력을 읽지 못했습니다" >&2; exit 2; }
cmd=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).tool_input?.command??"")}catch{process.exit(3)}})') || { echo "훅 입력이 JSON이 아닙니다" >&2; exit 2; }
if printf '%s' "$cmd" | grep -Eq -- '--no-verify|LEFTHOOK=0|git([[:space:]]+-[^[:space:]]+)*[[:space:]]+commit([[:space:]]+[^[:space:]]+)*[[:space:]]+-[a-zA-Z]*n'; then
  echo "커밋 전 검사를 건너뛰는 명령은 쓸 수 없습니다(--no-verify, commit -n, LEFTHOOK=0)." >&2
  exit 2
fi
exit 0
