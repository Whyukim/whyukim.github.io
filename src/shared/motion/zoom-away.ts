// 빨려 들어가기: 내리면 [data-zoom="far"]은 작아지고 [data-zoom="fade"]는 사라진다
import { gsap } from 'gsap';

export function zoomAway(el: HTMLElement) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
  tl.to(el.querySelectorAll('[data-zoom="far"]'), { scale: 0.04, ease: 'power1.in' }, 0)
    .to(el.querySelectorAll('[data-zoom="near"]'), { scale: 0.6, opacity: 0, ease: 'none' }, 0)
    .to(el.querySelectorAll('[data-zoom="fade"]'), { opacity: 0, ease: 'none' }, 0);
}
