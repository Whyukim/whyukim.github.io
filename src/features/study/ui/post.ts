// 글 화면의 동작: 읽기 진행 막대, 목차 표시, 링크 복사, 맨 위로
import { onPage } from '../../../shared/lib/page';
import { copyText } from '../../../shared/lib/toast';
import { $motion } from '../../../shared/preferences';

onPage('post', (root) => {
  const bar = root.querySelector<HTMLElement>('[data-read-bar]');
  if (!bar) return;
  const top = root.querySelector<HTMLElement>('[data-to-top]')!;
  const headings = [...root.querySelectorAll<HTMLElement>('.prose > :is(h2, h3)')];
  const links = [...root.querySelectorAll<HTMLAnchorElement>('[data-toc] a')];

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    top.toggleAttribute('data-on', window.scrollY > 600);
    if (!headings.length) return;
    // 화면 위쪽을 지난 마지막 제목이 지금 읽는 곳이다. 끝까지 내리면 마지막 제목
    const passed = headings.filter((h) => h.getBoundingClientRect().top < 160);
    const now = window.scrollY >= max - 2 && max > 0 ? headings.at(-1)! : (passed.at(-1) ?? headings[0]);
    links.forEach((a) => {
      if (decodeURIComponent(a.hash.slice(1)) === now.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  const onClick = (e: MouseEvent) => {
    const el = e.target as HTMLElement;
    if (el.closest('[data-copy-link]')) void copyText(location.href.split('#')[0], '링크를 복사했습니다');
    const heading = el.closest<HTMLAnchorElement>('.heading-link');
    if (heading) void copyText(heading.href, '제목 링크를 복사했습니다');
    if (el.closest('[data-to-top]')) {
      window.scrollTo({ top: 0, behavior: $motion.get() === 'on' ? 'smooth' : 'auto' });
      root.focus({ preventScroll: true });
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  root.addEventListener('click', onClick);
  return () => {
    window.removeEventListener('scroll', onScroll);
    root.removeEventListener('click', onClick);
  };
});
