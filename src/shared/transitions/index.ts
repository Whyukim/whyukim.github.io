// 전환 움직임(GSAP). 끼우기 라이브러리와 상관없이 쓴다.
// 연결 코드(swup.ts)는 "언제" leave/enter를 부를지만 정한다. 영역 코드를 부르지 않는다.
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { $motion } from '../preferences';
import { areaOf } from './area';

gsap.registerPlugin(Flip);

export type Kind = 'cover' | 'flip' | 'fade' | 'none';

/** 눌린 요소가 Flip 카드([data-flip-card]) 안에 있으면 그 제목([data-flip-id])을 돌려준다 */
function flipSource(trigger: Element | null | undefined): HTMLElement | null {
  const card = trigger instanceof Element ? trigger.closest('[data-flip-card]') : null;
  return card?.querySelector<HTMLElement>('[data-flip-id]') ?? null;
}

/**
 * 어떤 전환을 할지 정한다.
 * 움직임 줄이기면 페이드, 끄기면 없음. 켜기면 영역이 바뀔 때 덮고 걷기,
 * 목록 카드를 눌렀으면 Flip, 나머지는 페이드.
 */
export function chooseKind(opts: { from: string; to: string; trigger?: Element | null }): Kind {
  const motion = $motion.get();
  if (motion === 'off') return 'none';
  if (motion === 'reduce') return 'fade';
  const path = (u: string) => new URL(u, location.href).pathname;
  if (areaOf(path(opts.from)) !== areaOf(path(opts.to))) return 'cover';
  if (flipSource(opts.trigger)) return 'flip';
  return 'fade';
}

// 한 번의 전환 동안 leave에서 enter로 넘길 값
type Pending = { id: string; state: Flip.FlipState; box: DOMRect; font: number };
let pending: Pending | null = null;
const fontSize = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
/** 이어지는 요소를 품지 않은 덩어리들. 이것만 흐려졌다 나타난다 */
const others = (container: Element, el: Element) =>
  [...container.querySelectorAll('[data-section] > *, aside')].filter((x) => !x.contains(el) && !x.closest('[data-flip-card]'));

const cover = () => document.getElementById('transition-cover');
const D = { cover: 0.5, fade: 0.18, flip: 0.65 };

/** 옛 화면을 내보낸다. container는 바뀔 부분, trigger는 누른 링크 */
export async function leave(kind: Kind, container: Element | null, trigger?: Element | null): Promise<void> {
  pending = null;
  if (kind === 'none') return;

  if (kind === 'cover') {
    const el = cover();
    if (!el) return;
    el.hidden = false;
    await gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: D.cover, ease: 'power3.inOut' });
    return;
  }

  if (kind === 'flip') {
    const title = flipSource(trigger);
    if (title?.dataset.flipId) {
      pending = {
        id: title.dataset.flipId,
        state: Flip.getState(title),
        box: title.getBoundingClientRect(),
        font: fontSize(title),
      };
      await gsap.to(container ? others(container, title) : [], { opacity: 0, duration: D.fade, ease: 'power1.out' });
      return;
    }
  }

  if (container) await gsap.to(container, { opacity: 0, duration: D.fade, ease: 'power1.out' });
}

/** 새 화면을 들여온다. 바꿔 끼운 뒤(새 container가 DOM에 있을 때) 부른다 */
export async function enter(kind: Kind, container: Element | null): Promise<void> {
  if (kind === 'none') {
    if (container) gsap.set(container, { clearProps: 'opacity' });
    return;
  }

  if (kind === 'cover') {
    const el = cover();
    if (container) gsap.set(container, { clearProps: 'opacity' });
    if (!el) return;
    await gsap.to(el, { yPercent: -100, duration: D.cover, ease: 'power3.inOut' });
    el.hidden = true;
    gsap.set(el, { yPercent: 100 });
    return;
  }

  if (kind === 'flip' && pending && container) {
    const target = container.querySelector<HTMLElement>(`[data-flip-id="${CSS.escape(pending.id)}"]`);
    const { state, box, font } = pending;
    pending = null;
    if (target) {
      gsap.set(container, { clearProps: 'opacity' });
      // 제목은 줄바꿈이 달라져도 글자가 찌그러지지 않게 글자 크기 비율로만 줄인다. 책 표지는 모양째 펼친다
      const to = target.getBoundingClientRect();
      const move = target.closest('h1')
        ? gsap.from(target, {
            x: box.left - to.left,
            y: box.top - to.top,
            scale: font / fontSize(target),
            transformOrigin: '0 0',
            duration: D.flip,
            ease: 'power3.inOut',
            clearProps: 'transform',
          })
        : Flip.from(state, { targets: target, duration: D.flip, ease: 'power3.inOut', scale: true });
      const rest = others(container, target);
      gsap.fromTo(rest, { opacity: 0 }, { opacity: 1, duration: 0.26, delay: 0.26, clearProps: 'opacity' });
      await move;
      return;
    }
  }

  if (container)
    await gsap.fromTo(container, { opacity: 0 }, { opacity: 1, duration: D.fade, ease: 'power1.out', clearProps: 'opacity' });
}
