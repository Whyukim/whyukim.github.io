# 0001. 페이지 전환: Swup + GSAP

- 상태: 결정 (2026-12-09)
- 근거 실험: https://github.com/Whyukim/astro-transition-lab (결과.md)

## 상황

- 영역 사이(예: 공부 → 작업물)는 막이 덮었다 걷히는 전환, 공부 목록 → 글은 누른 카드 제목이 글 제목 자리로 이어지는 전환(GSAP Flip)을 쓴다.
- 브라우저 View Transition API는 쓰지 않는다. 버그가 많았고, 움직임을 GSAP으로 직접 다루고 싶어서다.
- 사이트는 Astro 섬 구조다. 페이지를 바꿔 끼운 뒤 새 페이지의 React 섬이 다시 살아나야 한다.

## 결정

페이지를 바꿔 끼우는 일은 Swup(`@swup/astro`), 움직임은 GSAP이 한다.

- 연결 코드: `src/shared/transitions/swup.ts`
- 움직임: `src/shared/transitions/index.ts`
- 페이지 연출 붙이기/떼기: `src/shared/lib/page-effects.ts` (`gsap.context()`로 정리)

## 고른 이유

1. 바꿔 끼운 뒤 섬이 보완 없이 살아나고, 떠난 섬도 정리됐다(통합이 `astro:after-swap` 등 Astro 이벤트를 쏴 준다).
2. View Transition API를 쓰지 않는 것이 기본이다(`native: false`).
3. 화면 낭독기 알림과 포커스가 a11y 플러그인으로 있다.
4. 판이 꾸준히 나온다(swup 4.10.0 2026-09, a11y 플러그인 2026-12).
5. 연결 코드가 짧다(실험 기준 26줄).

## 버린 것

- Astro ClientRouter: View Transition API를 끄는 공식 방법이 없다(지원 브라우저에서 늘 `startViewTransition`을 부름). 브라우저 API를 지우는 비공식 방법으로만 끌 수 있었다. 전환 관련 JS는 가장 작았다(4.4KB, Swup 15.8KB).
- Barba: 바꿔 끼운 container 안 스크립트를 실행하지 않아 섬이 살아나지 않았고, 옛 섬이 정리되지 않았다. 접근성 기능이 없고 마지막 판이 2024-08, 타입 경로가 깨져 있다.

## 결과(지킬 것)

- 미리 받기는 Swup 미리 받기만 쓰고 Astro prefetch는 끈다(`prefetch: false`). 둘 다 켜면 WebKit에서 같은 페이지를 두 번 받았다. 설계 문서의 "Astro prefetch"를 이것으로 바꾼다.
- `@swup/astro` 설정에 없는 두 가지는 인스턴스에서 바꾼다(`globalInstance: true`): `animateHistoryBrowsing = true`(뒤로 가기 스크롤 위치), 스크롤 플러그인 `animateScroll.betweenPages = false`.
- 바꿔 끼우는 container id를 `swup`으로 두지 않는다(`window.swup`과 부딪힘). 지금은 `#main`.
- a11y 플러그인의 `respectReducedMotion`은 운영체제 설정만 보고 전환을 끈다. 사이트의 3단계 움직임 설정이 `visit:start`에서 다시 정한다.
- 전환 관련 JS가 ClientRouter보다 약 11KB(gzip) 많다.
- CSP: 끼우기 방식은 첫 페이지의 정책을 계속 쓰므로, meta 태그 CSP를 넣을 때는 모든 페이지의 인라인 스크립트 해시를 모아 넣는다.
