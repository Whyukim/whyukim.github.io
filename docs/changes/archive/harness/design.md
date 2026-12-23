# harness: 어떻게

- Stop 훅은 종료 코드 2로 돌려보내고, 3번째 실패에는 `systemMessage`로 사람에게 알린 뒤 멈춘다. 새로 시킨 일인지는 `stop_hook_active`로 안다
- 통과한 상태의 지문을 남겨, 바뀐 것이 없으면 다시 돌리지 않는다
- 막는 훅은 `onFailure: "block"`을 쓴다(Claude Code 2.1.295부터). 단순한 명령은 낱말로 나눠 보아서 커밋 메시지 안의 글자는 막지 않고, `$(…)`처럼 헷갈리는 모양은 막는 쪽으로 본다
- 볼 화면이 없는 PR은 AI가 합치기로 해서 `gh pr merge` 권한을 "막음"에서 "묻기"로 바꾼다
- 금지어 목록은 Secret `FORBIDDEN_TOML`로 받는다. 없으면 경고만 한다
- 근거: Claude Code 공식 문서의 hooks, skills, sub-agents
