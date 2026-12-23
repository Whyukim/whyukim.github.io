#!/usr/bin/env bash
# Actions의 금지어 검사. 목록은 FORBIDDEN_TOML(Secret)로 받아 임시 파일에만 둔다.
# Secret이 없으면 경고만 하고 넘어간다: 등록 전이거나, 밖에서 온 PR에는 GitHub이 Secret을 주지 않는다.
set -euo pipefail
if [ -z "${FORBIDDEN_TOML:-}" ]; then
  echo "::warning::금지어 목록(FORBIDDEN_TOML)이 없어 금지어 검사를 하지 않았습니다"
  exit 0
fi
file="${RUNNER_TEMP:-$(mktemp -d)}/words.toml"
trap 'rm -f "$file"' EXIT
(umask 077 && printf '%s\n' "$FORBIDDEN_TOML" >"$file")
SITE_FORBIDDEN_CONFIG="$file" "$(dirname "$0")/forbidden.sh" history
