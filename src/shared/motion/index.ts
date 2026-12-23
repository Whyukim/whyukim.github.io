// 이름 붙은 스크롤 움직임. 섹션은 data-motion="이름"만 붙이고 GSAP을 직접 부르지 않는다.
// 움직임이 "켜기"일 때만 붙고, 화면을 떠나면 gsap.context가 모두 되돌린다.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage } from '../lib/page';
import { $motion } from '../preferences';
import { drawLine } from './draw-line';
import { growAndPan } from './grow-and-pan';
import { popIn } from './pop-in';
import { riseIn } from './rise-in';
import { sentences } from './sentences';
import { slideIn } from './slide-in';
import { zoomAway } from './zoom-away';

export type Effect = (el: HTMLElement) => void;

/** 이름표. 새 움직임은 파일 하나를 만들고 여기 한 줄을 더한다 */
export const EFFECTS: Record<string, Effect> = {
  'draw-line': drawLine,
  'grow-and-pan': growAndPan,
  'pop-in': popIn,
  'rise-in': riseIn,
  sentences,
  'slide-in': slideIn,
  'zoom-away': zoomAway,
};

gsap.registerPlugin(ScrollTrigger);

onPage('motion', (root) => {
  if ($motion.get() !== 'on') return;
  const ctx = gsap.context(() => {
    // 고정(pin)이 뒤 섹션을 밀어내므로 화면에 놓인 순서대로 붙인다
    root.querySelectorAll<HTMLElement>('[data-motion]').forEach((el) => EFFECTS[el.dataset.motion ?? '']?.(el));
  });
  ScrollTrigger.refresh();
  return () => ctx.revert();
});
