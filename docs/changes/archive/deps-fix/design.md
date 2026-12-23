# deps-fix: 어떻게

- `microbundle`: Swup 플러그인을 만드는 사람용 명령에서만 쓰는 도구라 `overrides`에서 뺀다. 옛 `css-what`과 `serialize-javascript`가 같이 사라진다
- `css-select`, `css-what`, `domutils`: `svgo` 4.1.0이 아직 옛 판을 찾아서 `overrides`로 고친 판을 쓴다. 큰 판이 바뀌므로 svgo의 선택자 기능을 따로 돌려 확인한다
- `overrides`는 위 패키지가 고친 판을 받으면 지운다
