// 튀어 열리기: 안의 [data-pop]이 스크롤에 맞춰 하나씩 창처럼 열린다
import { gsap } from 'gsap';

export function popIn(el: HTMLElement) {
  el.querySelectorAll('[data-pop]').forEach((item, i) => {
    gsap.from(item, {
      scale: 0.5,
      opacity: 0,
      ease: 'back.out(2)',
      scrollTrigger: { trigger: el, start: `top ${80 - i * 12}%`, end: `top ${55 - i * 12}%`, scrub: true },
    });
  });
}
