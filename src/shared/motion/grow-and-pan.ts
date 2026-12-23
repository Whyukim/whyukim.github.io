// 커져서 가로로 지나가기: 고정한 채 [data-grow]가 70%에서 100%로 커지고, [data-track]이 옆으로 흐른다
import { gsap } from 'gsap';

export function growAndPan(el: HTMLElement) {
  const frame = el.querySelector<HTMLElement>('[data-grow]');
  const track = el.querySelector<HTMLElement>('[data-track]');
  if (!frame || !track) return;
  const distance = () => Math.max(0, track.scrollWidth - frame.clientWidth);
  gsap
    .timeline({
      scrollTrigger: {
        trigger: el,
        pin: true,
        start: 'top top',
        // 지나갈 카드가 많을수록 오래 고정한다
        end: () => `+=${window.innerHeight + distance() * 1.2}`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
    .fromTo(
      frame,
      { scale: 0.7, borderWidth: 16, borderRadius: 30 },
      { scale: 1, borderWidth: 0, borderRadius: 0, duration: 1, ease: 'none' },
    )
    .to(el.querySelectorAll('[data-grow-fade]'), { opacity: 0, y: -40, duration: 0.5 }, 0)
    .to(track, { x: () => -distance(), duration: 2, ease: 'none' }, 1.1);
}
