#!/usr/bin/env bash
# Claude Code Stop 훅: main과 달라진 것이 있으면(커밋했어도) check:fast를 돌리고, 실패하면 고치게 돌려보낸다.
# 한 번 시킨 일에서 3번째 실패면 더 돌려보내지 않고 사람에게 알린다.
# 기록: .loop/log.tsv (시각, 세션, 회차, 결과, 실패한 검사). 커밋하지 않는다.
set -uo pipefail
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 1
max=3
input=$(cat)
read -r session active agents < <(printf '%s' "$input" | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);
console.log(String(j.session_id??"none").replace(/[^\w-]/g,"").slice(0,64)||"none",j.stop_hook_active===true,
(j.background_tasks??[]).filter(t=>["subagent","workflow"].includes(t.type)).length)})' 2>/dev/null) || {
  echo "Stop 훅 입력을 읽지 못해 검사를 못 했습니다" >&2
  exit 1
}

[ "$agents" -gt 0 ] && exit 0                    # 맡긴 일이 아직 도는 중
# 바뀐 파일도 없고 main과 같은 커밋이면 볼 것이 없다. 커밋해 버린 변경도 검사한다
base=$(git rev-parse -q --verify origin/main || true)
[ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$base" ] && exit 0

mkdir -p .loop
count_file=".loop/$session.count"
pass_file=".loop/passed"
[ "$active" = true ] || rm -f "$count_file"      # 새로 시킨 일이면 처음부터 센다
mark=$({ git rev-parse HEAD; git diff HEAD --binary; git ls-files -o --exclude-standard -z | xargs -0 shasum; } 2>/dev/null | shasum | cut -d' ' -f1)
[ -f "$pass_file" ] && [ "$(cat "$pass_file")" = "$mark" ] && exit 0  # 통과한 뒤 그대로

# 컴퓨터 기본 Node가 달라도 .nvmrc 판으로 돌린다
if [ "$(node -p 'process.versions.node.split(".")[0]')" != "$(cat .nvmrc)" ] && [ -s "$HOME/.nvm/nvm.sh" ]; then
  set +u; . "$HOME/.nvm/nvm.sh"; nvm use >/dev/null; set -u
fi

n=$(($(cat "$count_file" 2>/dev/null || echo 0) + 1))
log() { printf '%s\t%s\t%s\t%s\t%s\n' "$(date '+%F %T')" "$session" "$n" "$1" "$2" >>.loop/log.tsv; }
if out=$(NO_COLOR=1 pnpm check:fast 2>&1); then
  echo "$mark" >"$pass_file"
  rm -f "$count_file"
  log 통과 -
  exit 0
fi
failed=$(printf '%s\n' "$out" | grep '^\$ ' | tail -1 | cut -c3-)
if [ "$n" -ge "$max" ]; then
  rm -f "$count_file"
  log 멈춤 "$failed"
  FAILED="$failed" node -e 'console.log(JSON.stringify({systemMessage:`검사가 3번 연속 실패해서 멈췄습니다: ${process.env.FAILED}. 끝난 일이 아닙니다.`}))'
  exit 0
fi
echo "$n" >"$count_file"
log 실패 "$failed"
{
  echo "check:fast 실패 ($n/$max): $failed"
  echo "원인을 고치세요. 검사 규칙을 끄거나 테스트를 지워서 통과시키지 않습니다."
  [ "$n" -eq $((max - 1)) ] && echo "다음에도 실패하면 멈춥니다. 못 고치겠으면 무엇이 왜 막혔는지 사람에게 적으세요."
  printf '%s\n' "$out" | tail -50
} >&2
exit 2
