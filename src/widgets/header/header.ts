// 내리면 숨고, 조금이라도 올리면 나온다. 맨 위에서는 늘 보인다.
import { areaOf } from '../../shared/transitions/area';

const root = document.documentElement;
let last = 0;

function onScroll() {
  const y = Math.max(0, window.scrollY);
  if (y < 80) root.dataset.head = 'shown';
  else if (Math.abs(y - last) > 6) root.dataset.head = y < last ? 'shown' : 'up';
  else return;
  last = y;
}

function onPageChange() {
  const area = areaOf(location.pathname);
  document.querySelectorAll<HTMLElement>('#site-header [data-area]').forEach((a) => {
    if (a.dataset.area === area) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  root.dataset.head = 'shown';
  last = window.scrollY;
}

window.addEventListener('scroll', onScroll, { passive: true });
document.addEventListener('site:page', onPageChange);
onScroll();
