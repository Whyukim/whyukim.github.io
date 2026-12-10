#!/usr/bin/env bash
# 금지어 검사. 목록은 레포 밖에 두고 경로를 환경 변수로 넘긴다(목록은 AI도 열지 않는다).
#   SITE_FORBIDDEN_CONFIG  기본값 ~/.config/whyukim-site/forbidden.toml (gitleaks 규칙 파일 형식)
# 쓰는 법: forbidden.sh staged   (커밋 전: 스테이징한 변경)
#          forbidden.sh history  (push 전: 커밋 기록 전체)
# 목록 파일이 없으면 실패한다(고장 나면 막는 쪽).
set -euo pipefail
config="${SITE_FORBIDDEN_CONFIG:-$HOME/.config/whyukim-site/forbidden.toml}"
if [ ! -f "$config" ]; then
  echo "금지어 목록이 없습니다: $config" >&2
  echo "docs/harness/forbidden.example.toml 형식으로 만들어 주세요." >&2
  exit 1
fi
command -v gitleaks >/dev/null || { echo "gitleaks가 없습니다(brew install gitleaks)" >&2; exit 1; }
case "${1:-staged}" in
  staged) gitleaks git --staged --redact --no-banner --config "$config" ;;
  history) gitleaks git --redact --no-banner --config "$config" ;;
  *) echo "모드: staged | history" >&2; exit 2 ;;
esac
