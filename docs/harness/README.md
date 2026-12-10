# 하네스

AI 도구가 실수하지 않게 하는 장치와 그 기록.

## 지금 있는 것

- 규칙: 루트 `AGENTS.md` (CLAUDE.md는 `@AGENTS.md`로 불러오기만)
- 막는 훅: `.claude/settings.json` → `scripts/checks/block-bypass.sh` (`--no-verify`, `commit -n`, `LEFTHOOK=0`). 고장 나면 막는 쪽
- 권한: `.env*`, 금지어 목록 읽기 금지, `gh pr merge`·force push 금지
- 커밋 전 검사(Lefthook, `lefthook.yml`): gitleaks 기본 규칙, 금지어(레포 밖 목록), 사진 위치정보 지우기, commitlint. push 전: 금지어로 기록 전체

## 금지어 목록

- 위치: `~/.config/whyukim-site/forbidden.toml` (또는 `SITE_FORBIDDEN_CONFIG`). 형식: `forbidden.example.toml`
- 규칙 id는 뜻 없는 이름으로 짓는다
- 목록 파일이 없으면 커밋·push가 실패한다

## 아직 없는 것

- Stop 훅 검사 루프(바뀐 파일이 있을 때만 check:fast, 최대 3번)
- "일 시작", "검증" 스킬과 리뷰어 서브에이전트
- Actions의 금지어 검사(목록은 Secrets)

## 기록

AI 실수 → 고친 규칙·훅을 여기에 한 건씩 적는다.
