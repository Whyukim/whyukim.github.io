// 큰 문장 넘기기: 섹션을 고정하고 [data-sentence]를 하나씩 바꾼다. 글자([data-char])는 타자 치듯 나온다
import { gsap } from 'gsap';

export function sentences(el: HTMLElement) {
  const items = [...el.querySelectorAll<HTMLElement>('[data-sentence]')];
  if (!items.length) return;
  const tl = gsap.timeline({
    scrollTrigger: { trigger: el, pin: true, start: 'top top', end: `+=${Math.max(1, items.length) * 70}%`, scrub: true },
  });
  items.forEach((item, i) => {
    const at = i * 2;
    gsap.set(item, { opacity: i ? 0 : 1 });
    if (i) tl.set(item, { opacity: 1 }, at);
    tl.fromTo(item.querySelectorAll('[data-char]'), { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.04 }, at + 0.1);
    if (i < items.length - 1) tl.to(item, { opacity: 0, y: -40, duration: 0.4 }, at + 1.5);
  });
}
