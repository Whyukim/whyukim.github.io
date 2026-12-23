// 종류로 거르기. 남는 카드는 새 자리로 미끄러진다
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { onPage } from '../../../shared/lib/page';
import { $motion } from '../../../shared/preferences';

gsap.registerPlugin(Flip);

onPage('works-filter', (root) => {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  if (!buttons.length) return;
  const items = [...root.querySelectorAll<HTMLElement>('[data-works] > [data-type]')];
  const empty = root.querySelector<HTMLElement>('[data-empty]')!;
  let running: gsap.core.Timeline | undefined;

  const onClick = (e: Event) => {
    const button = e.currentTarget as HTMLButtonElement;
    const type = button.dataset.filter;
    running?.progress(1);
    const before = Flip.getState(items);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    items.forEach((item) => (item.hidden = type !== 'all' && item.dataset.type !== type));
    empty.hidden = items.some((item) => !item.hidden);
    if ($motion.get() !== 'on') return;
    running = Flip.from(before, {
      duration: 0.35,
      ease: 'power2.out',
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.3, clearProps: 'all' }),
    });
  };
  buttons.forEach((b) => b.addEventListener('click', onClick));
  return () => {
    running?.progress(1);
    buttons.forEach((b) => b.removeEventListener('click', onClick));
  };
});
