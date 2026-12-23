// 프로젝트 이야기: 지금 읽는 부분에 맞춰 옆 그림(여섯 조각)의 자리를 바꾼다
import { onPage } from '../../../shared/lib/page';

// 단계마다 [왼쪽, 위, 너비, 높이] %. 흩어짐 → 줄 세움 → 짜 맞춤 → 하나의 화면
const SHAPES = [
  [
    [8, 12, 26, 20],
    [58, 6, 30, 14],
    [40, 34, 18, 26],
    [10, 62, 34, 12],
    [70, 40, 20, 30],
    [48, 74, 30, 16],
  ],
  [
    [10, 12, 80, 9],
    [10, 26, 62, 9],
    [10, 40, 74, 9],
    [10, 54, 50, 9],
    [10, 68, 68, 9],
    [10, 82, 40, 9],
  ],
  [
    [10, 12, 38, 34],
    [52, 12, 38, 15],
    [52, 31, 38, 15],
    [10, 50, 25, 36],
    [38, 50, 25, 36],
    [66, 50, 24, 36],
  ],
  [
    [10, 12, 80, 40],
    [10, 57, 38, 9],
    [52, 57, 38, 9],
    [10, 71, 24, 16],
    [38, 71, 24, 16],
    [66, 71, 24, 16],
  ],
];

onPage('story', (root) => {
  const text = root.querySelector('[data-story]');
  if (!text) return;
  const view = root.querySelector<HTMLElement>('[data-step]')!;
  const pieces = [...view.children] as HTMLElement[];
  const heads = [...text.querySelectorAll('h2')];
  let shown = -1;
  const onScroll = () => {
    const step = Math.max(0, heads.filter((h) => h.getBoundingClientRect().bottom < window.innerHeight * 0.75).length - 1);
    if (step === shown) return;
    shown = step;
    view.dataset.step = String(step);
    pieces.forEach((p, i) =>
      ['--l', '--t', '--w', '--h'].forEach((name, k) => p.style.setProperty(name, `${SHAPES[step][i][k]}%`)),
    );
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
});
