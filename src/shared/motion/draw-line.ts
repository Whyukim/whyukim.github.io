// 선 그리기: 세로선이 스크롤만큼 아래로 자란다. 선은 [data-line]
import { gsap } from 'gsap';

export function drawLine(el: HTMLElement) {
  const line = el.querySelector('[data-line]');
  if (!line) return;
  gsap.from(line, {
    scaleY: 0,
    transformOrigin: '50% 0',
    ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 70%', scrub: true },
  });
}
