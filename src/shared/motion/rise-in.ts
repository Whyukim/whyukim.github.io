// 떠오르기: 화면에 들어오면 아래에서 한 번 올라온다
import { gsap } from 'gsap';

export function riseIn(el: HTMLElement) {
  gsap.from(el, {
    y: 32,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 90%' },
  });
}
