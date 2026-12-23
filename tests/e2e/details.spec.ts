// 눈으로 놓치기 쉬운 것: 움직이는 중간, 3D 그리기, 키보드, 제목 순서
import { expect, test, type Page } from '@playwright/test';
import { nav, open, PAGES, path, setMotion, settled, tabKey } from './helpers';

/** 누른 뒤 1.5초 동안 고른 요소가 옮겨진 적이 있는지 본다 */
async function movedAfter(page: Page, selector: string, click: () => Promise<void>) {
  await page.evaluate((sel) => {
    const w = window as unknown as { moved: boolean };
    w.moved = false;
    const until = performance.now() + 1500;
    const look = () => {
      for (const el of document.querySelectorAll(sel)) {
        const t = getComputedStyle(el).transform;
        if (t === 'none') continue;
        const m = new DOMMatrix(t);
        if (Math.abs(m.e) + Math.abs(m.f) > 5) w.moved = true;
      }
      if (performance.now() < until) requestAnimationFrame(look);
    };
    look();
  }, selector);
  await click();
  await page.waitForTimeout(1500);
  return page.evaluate(() => (window as unknown as { moved: boolean }).moved);
}

test('머리글에 키보드 포커스가 있으면 내려도 숨지 않는다', async ({ page }) => {
  await open(page, PAGES.글);
  await nav(page).getByRole('link', { name: '작업물' }).focus();
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(500);
  await expect(page.locator('html')).toHaveAttribute('data-head', 'up');
  await expect(page.locator('#site-header')).toBeInViewport({ ratio: 0.9 });
});

test('다크로 저장하면 본문이 생기기 전에 이미 다크다', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('site:theme', 'dark');
    new MutationObserver((_, me) => {
      if (!document.body) return;
      (window as unknown as { early: boolean }).early = document.documentElement.classList.contains('dark');
      me.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/');
  expect(await page.evaluate(() => (window as unknown as { early: boolean }).early)).toBe(true);
});

test('시리즈의 글과 프로젝트 카드도 제목이 이어진다', async ({ page }) => {
  await open(page, PAGES.시리즈);
  const title = '#main h1 [data-flip-id]';
  const post = page.locator('[data-section="study/series-posts"] a').nth(1);
  expect(await movedAfter(page, title, () => post.click())).toBe(true);
  await settled(page);
  await open(page, '/works/');
  const card = page.getByRole('link', { name: /페이지 전환 실험/ });
  expect(await movedAfter(page, title, () => card.click())).toBe(true);
  await expect(page.locator('h1')).toHaveText('페이지 전환 실험');
});

test('거르면 남는 카드가 미끄러지고, 움직임을 줄이면 바로 바뀐다', async ({ page }) => {
  const click = () => page.getByRole('button', { name: '애니메이션 실험' }).click();
  await open(page, '/works/');
  expect(await movedAfter(page, '[data-works] > li', click)).toBe(true);
  await setMotion(page, 'reduce');
  await open(page, '/works/');
  expect(await movedAfter(page, '[data-works] > li', click)).toBe(false);
});

test('움직임을 줄이면 프로젝트 그림이 미끄러지지 않고 바뀐다', async ({ page }) => {
  await setMotion(page, 'reduce');
  await open(page, PAGES.프로젝트);
  const seconds = await page
    .locator('[data-step] > *')
    .first()
    .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
  expect(seconds).toBeLessThan(0.01);
  await page.getByRole('heading', { name: '결과' }).evaluate((h) => h.scrollIntoView({ block: 'center' }));
  await expect(page.locator('[data-step]')).toHaveAttribute('data-step', '3');
});

test('글이 1개인 시리즈도 열린다', async ({ page }) => {
  await open(page, '/study/웹/브라우저/series/스크롤/');
  await expect(page.locator('[data-section="study/series-posts"]').getByRole('listitem')).toHaveCount(1);
  await page.getByRole('link', { name: '처음부터 읽기' }).click();
  await expect.poll(() => path(page)).toBe('/study/웹/브라우저/스크롤-정리/');
});

/** WebGL이 그린 횟수를 센다 */
async function countDraws(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { draws: number };
    w.draws = 0;
    const proto = WebGL2RenderingContext.prototype;
    const draw = proto.drawElements;
    proto.drawElements = function (...args) {
      w.draws++;
      return draw.apply(this, args);
    };
  });
  return async () => {
    const read = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
    const before = await read();
    await page.waitForTimeout(400);
    return (await read()) - before;
  };
}

test('3D: 글이 먼저 보인 뒤에 받고, 안 보이면 그리기를 멈춘다', async ({ page }) => {
  const draws = await countDraws(page);
  await open(page, '/');
  await expect(page.locator('[data-character][data-ready]')).toBeAttached();
  await expect.poll(draws).toBeGreaterThan(0);
  const { paint, scene } = await page.evaluate(() => ({
    paint: performance.getEntriesByName('first-contentful-paint')[0].startTime,
    scene: performance.getEntriesByType('resource').find((r) => /scene\..*\.js/.test(r.name))!.startTime,
  }));
  expect(scene).toBeGreaterThan(paint);
  await page.locator('[data-section="home/recent-posts"]').evaluate((el) => el.scrollIntoView());
  await expect.poll(draws).toBe(0);
});

test('3D: 움직임을 줄이면 가만히 있는다', async ({ page }) => {
  await setMotion(page, 'reduce');
  const draws = await countDraws(page);
  await open(page, '/');
  await expect(page.locator('[data-character][data-ready]')).toBeAttached();
  await page.waitForTimeout(300);
  await page.mouse.move(10, 10);
  expect(await draws()).toBe(0);
});

test('제목 단계를 건너뛰지 않는다', async ({ page }) => {
  for (const p of Object.values(PAGES)) {
    await page.goto(p);
    const levels = await page
      .locator(':is(h1,h2,h3,h4,h5,h6):visible')
      .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    expect(levels[0], p).toBe(1);
    levels.forEach((l, i) => i && expect(l - levels[i - 1], `${p} ${levels}`).toBeLessThanOrEqual(1));
  }
});

test('Tab으로 모든 링크와 버튼에 갈 수 있고 포커스가 보인다', async ({ page, browserName }) => {
  await setMotion(page, 'reduce');
  for (const p of Object.values(PAGES)) {
    await open(page, p);
    const total = await page.evaluate(() => {
      const all = [...document.querySelectorAll<HTMLElement>('a[href], button, summary, input')];
      const seen = all.filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert]') && e.tabIndex >= 0);
      seen.forEach((e) => (e.dataset.want = ''));
      return seen.length;
    });
    const bad: string[] = [];
    for (let i = 0; i < total + 12; i++) {
      await page.keyboard.press(tabKey(browserName));
      const plain = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (!el || el === document.body) return null;
        delete el.dataset.want;
        const s = getComputedStyle(el);
        return s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0 ? el.outerHTML.slice(0, 120) : null;
      });
      if (plain) bad.push(plain);
    }
    const missed = await page.locator('[data-want]').evaluateAll((els) => els.map((e) => e.outerHTML.slice(0, 120)));
    expect({ p, bad, missed }).toEqual({ p, bad: [], missed: [] });
  }
});
