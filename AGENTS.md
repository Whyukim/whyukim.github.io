# AGENTS.md

AI 도구(Claude Code, Codex)가 이 레포에서 일할 때 지키는 규칙. 사람에게도 같은 규칙이다.

## 무엇

프론트엔드 개발자의 공부 기록과 작업물을 담는 개인 사이트. Astro 정적 사이트를 GitHub Pages(https://whyukim.github.io)에 올린다. 서버와 데이터베이스는 없다.

## 명령

- `pnpm dev` 개발 서버, `pnpm build` 빌드, `pnpm preview` 빌드 결과 보기
- `pnpm check:fast` 린트·포맷·타입·단위 테스트 (커밋 전에 돌린다)
- `pnpm check:full` check:fast + 빌드 + HTML 검사 + E2E (push 전에 돌린다)
- Node 26(`.nvmrc`), pnpm 판은 package.json `packageManager`

## 폴더 지도

- `src/pages/` 주소. 여기서 영역 데이터를 모아 아래로 넘긴다
- `src/widgets/` 틀(layouts, header, footer)
- `src/features/<영역>/` 영역(study, works, about, home, settings). 화면은 `views/`, 규칙은 `lib/`, 밖에는 `index.ts`로만 연다
- 화면은 번호 붙은 섹션(`src/features/<영역>/sections/`)을 이어 붙여 만든다. 섹션 번호표는 `docs/specs/sections.md`, 움직임은 `src/shared/motion/`에 이름을 붙여 둔다(docs/adr/0002)
- `src/shared/` 공통(ui, lib, head, transitions, preferences, styles)
- 부르는 방향은 pages → widgets → features → shared 한 방향. 영역끼리는 서로 부르지 않는다. ESLint(boundaries)가 막는다
- 단위 테스트는 코드 옆 `*.test.ts`, E2E는 `tests/e2e/`, 검사 스크립트는 `scripts/checks/`
- 문서: `docs/roadmap.md`(작업 순서), `docs/specs/`(현재 명세), `docs/changes/`(바꾸는 일 하나에 폴더 하나), `docs/adr/`(결정 기록), `docs/harness/`

## 금지

- 회사 이름, 회사 코드, 내부 주소·리소스 이름, 개인 연락처를 레포에 넣지 않는다
- `.env*`, 금지어 목록(`~/.config/whyukim-site/`)을 읽거나 옮기지 않는다
- 커밋 전 검사를 건너뛰지 않는다(`--no-verify`, `commit -n`, `LEFTHOOK=0`). 끝낼 때 도는 검사가 실패하면 규칙을 끄지 말고 원인을 고친다
- force push 하지 않는다
- 화면이 바뀌는 PR은 사람이 눌러 보고 괜찮다고 한 뒤에만 합친다. 볼 화면이 없는 PR(문서, 패키지, 검사 장치)은 CI가 통과하면 AI가 합치고 알린다
- View Transition API, Framer Motion, 관성 스크롤(Lenis 등)을 넣지 않는다(docs/adr/0001)
- 도구 판·설정 이름은 기억으로 쓰지 않고 공식 문서로 확인한다

## 일하는 순서

시작은 `start-work` 스킬, 마무리는 `verify-work` 스킬을 쓴다.

1. 작업마다 브랜치를 만든다. 브랜치 이름 = `docs/changes/<작업 이름>/` 폴더 이름
2. 작업 폴더에 requirements.md, design.md, tasks.md를 쓰고, 관련 `docs/specs/`를 읽는다
3. 커밋 메시지: 종류(`feat:`, `fix:`, `docs:` …)만 영어, 내용은 한국어
4. push 전에 `pnpm check:full`과 리뷰를 먼저 한다
5. PR 설명에 "AI가 한 일 / 사람이 확인한 것"을 적는다

## 완료 조건

- `pnpm check:full` 통과
- 바뀐 화면은 Playwright로 열어 봄(로컬 주소만)
- 명세가 바뀌었으면 `docs/specs/`에 합침
