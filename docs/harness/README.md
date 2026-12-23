# 하네스

AI 도구가 실수하지 않게 하는 장치와 그 기록.

## 흐름

```mermaid
flowchart LR
  spec["명세"] --> start["start-work<br/>브랜치 · 할 일 목록"]
  start --> code["코드"]
  code --> stop{"끝낼 때 검사<br/>check:fast"}
  stop -- "실패(3번까지)" --> code
  stop -- "3번 실패" --> human["멈추고 사람에게"]
  stop -- "통과" --> verify["verify-work<br/>전체 검사 · 화면 · 목록"]
  verify --> review["reviewer"]
  review -- "막음" --> code
  review -- "통과" --> pr["PR · CI"]
```

## 지금 있는 것

- 규칙: 루트 `AGENTS.md` (CLAUDE.md는 `@AGENTS.md`로 불러오기만)
- 막는 훅: `scripts/checks/block-bypass.mjs`. 검사 건너뛰기, force push, 관리자 권한 합치기를 막는다. 훅이 고장 나면 명령도 막힌다
- 권한: `.env*`와 금지어 목록 읽기 금지, `gh pr merge`는 사람에게 묻는다
- 끝낼 때 검사: `scripts/checks/stop-check.sh`. `main`과 달라진 것이 있을 때만(커밋했어도) `check:fast`를 돌린다. 실패하면 고치게 하고, 3번째 실패면 멈추고 알린다. 기록은 `.loop/log.tsv`(커밋 안 함)
- 스킬: `start-work`(일 시작), `verify-work`(검증). 리뷰어: `.claude/agents/reviewer.md`
- 커밋 전 검사(Lefthook, `lefthook.yml`): gitleaks 기본 규칙, 금지어(레포 밖 목록), 사진 위치정보 지우기, commitlint. push 전: 금지어로 기록 전체
- PR 검사(`ci.yml`): 비밀키, 금지어(`FORBIDDEN_TOML` Secret), `check:fast`, 빌드, 브라우저 테스트

## 금지어 목록

- 위치: `~/.config/whyukim-site/forbidden.toml` (또는 `SITE_FORBIDDEN_CONFIG`). 형식: `forbidden.example.toml`
- 규칙 id는 뜻 없는 이름으로 짓는다
- 목록 파일이 없으면 커밋·push가 실패한다
- GitHub에서도 검사하려면 같은 파일 내용을 Actions Secret `FORBIDDEN_TOML`로 등록한다. Dependabot PR까지 보려면 Dependabot Secret에도 넣는다. 등록하기 전에는 경고만 남기고 넘어간다

## 기록

AI 실수 → 고친 규칙·훅을 여기에 한 건씩 적는다.

- 2026-12-23 틀린 코드를 커밋해 버리면 작업 폴더가 깨끗해져서 끝낼 때 검사를 빠져나갔다 → 커밋한 변경도 보게 고침(`stop-check.sh`)
- 2026-12-23 막는 훅이 셸 문법을 다 따라가려다 구멍이 거듭 나왔다(리뷰어가 찾음) → 단순한 명령만 정확히 보고 헷갈리면 막는 방식으로 바꿈. 놓친 모양은 모두 `block-bypass.test.ts`에 남김
