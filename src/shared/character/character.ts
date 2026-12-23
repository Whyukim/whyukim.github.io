// 캐릭터를 언제 불러오고 치울지만 정한다. 그리는 일은 scene.ts가 한다.
import { onPage } from '../lib/page';
import { $motion, $theme } from '../preferences';

onPage('character', (root) => {
  const box = root.querySelector<HTMLElement>('[data-character]');
  if (!box) return;
  let stop: (() => void) | undefined;
  let gone = false;

  const start = async () => {
    try {
      const { mountCharacter } = await import('./scene');
      if (gone) return;
      stop = mountCharacter(box, box.dataset.character === 'lost' ? 'lost' : 'follow', $motion.get() === 'on');
      box.dataset.ready = '';
    } catch {
      // 3D를 못 쓰는 브라우저. 글과 입구는 그대로 있다
    }
  };
  // 글이 그려지고 브라우저가 한가해진 다음에 부른다(Safari에는 requestIdleCallback이 없을 수 있다)
  const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
  const wait = () => idle(() => void start());
  if (document.readyState === 'complete') wait();
  else window.addEventListener('load', wait, { once: true });

  const offTheme = $theme.listen(() => {
    stop?.();
    void start();
  });
  return () => {
    gone = true;
    offTheme();
    window.removeEventListener('load', wait);
    stop?.();
    delete box.dataset.ready;
  };
});
