---
title: 페이지 전환 실험
summary: 라이브러리 셋을 같은 페이지로 비교했습니다
type: personal
period: { start: '2026-12', end: '2026-12' }
role: 혼자 만듦
stack: [Astro, GSAP, Swup]
thumbnail: ./images/frame-1.png
metrics:
  - { value: 3개, label: 비교한 라이브러리 }
  - { value: 0.65초, label: 제목이 이어지는 시간 }
links:
  - { label: 코드 보기, url: 'https://github.com/Whyukim/astro-transition-lab' }
gallery:
  - { src: ./images/frame-1.png, alt: 시험 페이지의 목록 화면(예시) }
  - { src: ./images/frame-2.png, alt: 시험 페이지의 글 화면(예시) }
order: 1
featured: true
---

## 문제

페이지를 옮기면 화면이 끊겨서 어디서 어디로 갔는지 알기 어려웠습니다.

## 판단

문서만 읽고는 React 컴포넌트가 다시 살아나는지 알 수 없었습니다. 같은 페이지를 세 번 만들어 보기로 했습니다.

## 행동

움직임 코드는 하나로 두고, 바꿔 끼우는 라이브러리만 바꿨습니다.

## 결과

Swup을 골랐고, 전환 코드를 이 사이트로 그대로 옮겼습니다.
