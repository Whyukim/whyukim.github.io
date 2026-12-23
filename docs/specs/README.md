# 명세

영역·화면별 "지금" 명세. 늘 최신으로 둔다.
명세와 화면 폴더는 짝이다: `docs/specs/study/post.md` ↔ `src/features/study/views/post/`

- `flow.md`: 화면 목록, 화면 사이 이동, 전환 규칙, 화면 배치(대략)
- `shared/design-tokens.md`: 색·글꼴 값

- `shared/layout.md`, `shared/settings.md`: 공통 틀과 404, 설정 창
- `shared/quality.md`: 성능, 접근성, SEO, 보안 기준
- `study/`: `content.md`(글과 주소 규칙), `folder.md`, `series.md`, `post.md`
- `works/`: `content.md`(데이터), `list.md`, `project.md`
- `home/index.md`, `about/index.md`

명세마다 끝에 "끝났다의 기준"이 있다. 괄호는 확인하는 방법이다: 단위 테스트, E2E(브라우저 테스트), 눈으로.
**(임시)** 는 만들 때 다른 방향으로 바꿀 수 있는 것이다.

아직 만들기 전이라 지금은 "만들 것"의 명세다. 바꿀 일이 생기면 `docs/changes/`에서 쓰고, 끝나면 여기에 합친다.
