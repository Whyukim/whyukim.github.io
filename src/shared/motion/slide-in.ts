// 옆에서 들어오기: 스크롤만큼 왼쪽에서 제자리로
import { gsap } from 'gsap';

export function slideIn(el: HTMLElement) {
  gsap.from(el, {
    x: -30,
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 62%', scrub: true },
  });
}
