// 모든 화면에 같이 적용하는 기준
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { open, PAGES, tabKey } from './helpers';

for (const [name, path] of Object.entries(PAGES)) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${name} ${colorScheme}: 오류, 접근성, 넘침, 누르는 크기`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errors.push(m.text()));
      // 움직이는 중간의 흐린 글자를 재지 않게 줄이기로 본다
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await open(page, path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      // 글 줄 안의 링크는 뺀다(본문, 최근 글처럼 카드 전체가 링크인 것은 넣는다)
      const small = await page.locator('a:visible, button:visible, summary:visible').evaluateAll((els) =>
        els
          .filter((el) => !el.closest('.prose, .expressive-code') && !el.matches('.sr-only'))
          .filter((el) => el.getBoundingClientRect().height < 43.5)
          .map((el) => el.outerHTML.slice(0, 120)),
      );
      expect(small).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test('폭 320px에서도 가로로 넘치지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of Object.values(PAGES)) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test('Tab 첫 번째는 "본문 바로가기"이고 본문으로 간다', async ({ page, browserName }) => {
  await open(page, '/about/');
  await page.keyboard.press(tabKey(browserName));
  const skip = page.getByRole('link', { name: '본문 바로가기' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('개발용 화면은 배포본에 없다', async ({ page }) => {
  expect((await page.goto('/dev/parts/'))?.status()).toBe(404);
});

test('제목, 설명, 미리보기 그림, 구조화 데이터', async ({ page, request }) => {
  await page.goto(PAGES.글);
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  const res = await request.get(new URL(image!).pathname);
  expect(res.headers()['content-type']).toBe('image/png');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /^https:\/\/whyukim\.github\.io\/study\//);
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /시험 페이지/);
  const data = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(data.map((d) => JSON.parse(d)['@type'])).toEqual(['BlogPosting', 'BreadcrumbList']);
});

test('사이트맵, RSS, robots.txt, llms.txt', async ({ request }) => {
  const text = async (path: string) => (await request.get(path)).text();
  const map = decodeURI(await text('/sitemap-0.xml'));
  expect(map).toContain('/study/웹/전환-라이브러리/');
  expect(map).not.toMatch(/404|\/dev\/|\/study\/transition\//);
  expect(await text('/rss.xml')).toContain('Swup을 고른 이유');
  expect(await text('/robots.txt')).toMatch(/GPTBot[\s\S]*Disallow: \/\n/);
  expect(await text('/llms.txt')).toContain('## 작업물');
});
