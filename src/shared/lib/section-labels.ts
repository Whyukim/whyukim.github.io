// 섹션 번호 보기. 개발 서버와 시험용 판에서만 쓴다.
// 주소 끝에 ?sections를 붙이면 켜지고 ?sections=off면 꺼진다. 다른 화면으로 가도 남는다.
import { onPage } from './page';

const KEY = 'site:sections';

onPage('section-labels', (root) => {
  const value = new URLSearchParams(location.search).get('sections');
  if (value !== null) sessionStorage.setItem(KEY, value === 'off' ? '' : '1');
  if (!sessionStorage.getItem(KEY)) return;
  const labels = [...root.querySelectorAll<HTMLElement>('[data-section]')].map((section, i) => {
    const label = document.createElement('span');
    label.className = 'section-label';
    label.textContent = `${i + 1}. ${section.dataset.section}`;
    section.append(label);
    return label;
  });
  return () => labels.forEach((l) => l.remove());
});
