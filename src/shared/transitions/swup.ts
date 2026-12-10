// Swup 연결 코드. 언제 움직일지만 정하고, 움직임은 ./index.ts가 한다.
// 근거: docs/adr/0001-page-transition.md
import type Swup from 'swup';
import { chooseKind, enter, leave, type Kind } from './index';
import { mountPageEffects, unmountPageEffects } from '../lib/page-effects';

const container = () => document.querySelector('#main');

function setup(swup: Swup) {
  let kind: Kind = 'none';
  // 뒤로·앞으로에도 전환을 하고, 스크롤은 스크롤 플러그인이 기억한 위치로 되돌린다.
  // (기본값 false면 짧은 옛 페이지 위에서 브라우저가 되돌려 위치가 틀어졌다) @swup/astro 설정에 없어 직접 켠다.
  swup.options.animateHistoryBrowsing = true;
  history.scrollRestoration = 'manual';
  // 페이지 사이 이동 때 맨 위로 "부드럽게" 굴러가는 기본값을 끈다(막이 걷힐 때 보인다)
  const scroll = swup.findPlugin('SwupScrollPlugin') as { options: { animateScroll: Record<string, boolean> } } | undefined;
  if (scroll) scroll.options.animateScroll = { ...scroll.options.animateScroll, betweenPages: false };

  swup.hooks.on('visit:start', (visit) => {
    kind = chooseKind({ from: visit.from.url, to: visit.to.url, trigger: visit.trigger.el });
    // a11y 플러그인은 운영체제 설정만 보고 전환을 통째로 끈다. 사이트의 3단계 설정으로 다시 정한다
    visit.animation.animate = kind !== 'none';
  });
  swup.hooks.replace('animation:out:await', () => leave(kind, container(), swup.visit.trigger.el));
  swup.hooks.before('content:replace', () => unmountPageEffects());
  swup.hooks.replace('animation:in:await', () => enter(kind, container()));
  swup.hooks.on('page:view', () => mountPageEffects(container() ?? document));
  // content:announce는 a11y 플러그인이 만드는 훅이라 swup 타입에 없다
  (swup.hooks.before as unknown as (name: string, fn: (visit: { a11y: { announce?: string } }) => void) => void)(
    'content:announce',
    (visit) => {
      const h1 = container()?.querySelector('h1')?.textContent?.trim();
      visit.a11y.announce = `${h1 ?? document.title} 페이지로 이동했습니다`;
    },
  );
}

mountPageEffects(container() ?? document);
// 통합이 window.swup에 인스턴스를 걸 때까지 기다린다(기본은 브라우저가 한가할 때 불러옴)
const w = window as unknown as { swup?: Swup };
const tryInit = () => (w.swup?.hooks ? (setup(w.swup), true) : false);
if (!tryInit()) document.addEventListener('swup:enable', () => setTimeout(tryInit), { once: true });
