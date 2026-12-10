// 페이지마다 붙였다 떼는 GSAP 연출을 한 곳에서 관리한다.
// 끼우기 쪽은 "새 페이지가 들어온 뒤 mount", "옛 페이지가 나가기 전 unmount"만 부른다.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $motion } from '../preferences';
import { scrollReveal } from './scroll-reveal';

gsap.registerPlugin(ScrollTrigger);

let ctx: gsap.Context | null = null;
let root: ParentNode | null = null;

export function mountPageEffects(scope: ParentNode = document) {
  unmountPageEffects();
  root = scope;
  ctx = gsap.context(() => scrollReveal(scope));
  ScrollTrigger.refresh();
}

export function unmountPageEffects() {
  ctx?.revert(); // 이 페이지에서 만든 트윈·ScrollTrigger를 모두 되돌리고 없앤다
  ctx = null;
}

// 움직임 설정이 바뀌면 지금 페이지 연출을 다시 붙인다
$motion.listen(() => {
  if (root) mountPageEffects(root);
});
