// 머리글, 설정 창, 화면 전환, 404
import { expect, test, type Page } from '@playwright/test';
import { nav, open, PAGES, path, setMotion, settled } from './helpers';

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

test('머리글: 내리면 숨고 올리면 나온다', async ({ page }) => {
  await open(page, PAGES.글);
  const header = page.locator('#site-header');
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect(header).not.toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 560));
  await expect(header).toBeInViewport({ ratio: 0.9 });
});

test('지금 영역을 메뉴에 표시한다', async ({ page }) => {
  await open(page, '/');
  await expect(nav(page).locator('[aria-current]')).toHaveCount(0);
  await nav(page).getByRole('link', { name: '작업물' }).click();
  await expect(nav(page).locator('[aria-current=page]')).toHaveText('작업물');
});

test('영역을 옮겨도 새로 불러오지 않고, 뒤로 가면 보던 자리로 온다', async ({ page }) => {
  await open(page, '/works/transition-lab/');
  await page.evaluate(() => {
    (window as unknown as { marker: number }).marker = 1;
    window.scrollTo(0, 700);
  });
  await nav(page)
    .getByRole('link', { name: '소개' })
    .evaluate((a: HTMLElement) => a.click());
  await expect(page.locator('h1')).toContainText('프론트엔드 개발자');
  await settled(page);
  expect(await scrollY(page)).toBe(0);
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('페이지 전환 실험');
  await settled(page);
  await expect.poll(() => scrollY(page)).toBe(700);
  expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);
});

test('전환 도중에 다른 메뉴를 눌러도 마지막에 누른 화면으로 간다', async ({ page }) => {
  await open(page, '/');
  await nav(page)
    .getByRole('link', { name: '공부' })
    .evaluate((a: HTMLElement) => a.click());
  await page.waitForTimeout(150);
  await nav(page)
    .getByRole('link', { name: '소개' })
    .evaluate((a: HTMLElement) => a.click());
  await expect.poll(() => path(page)).toBe('/about/');
  await expect(page.locator('h1')).toContainText('프론트엔드 개발자');
  await settled(page);
  await expect(page.locator('#main')).toHaveCSS('opacity', '1');
});

test('화면을 오가도 스크롤 움직임과 3D가 쌓이지 않는다', async ({ page }) => {
  await open(page, '/');
  await expect(page.locator('[data-character] canvas')).toHaveCount(1);
  const pins = () => page.locator('.pin-spacer').count();
  const before = await pins();
  expect(before).toBe(2);
  for (let i = 0; i < 3; i++) {
    await nav(page)
      .getByRole('link', { name: '소개' })
      .evaluate((a: HTMLElement) => a.click());
    await expect(page.locator('[data-section="about/profile"]')).toBeVisible();
    await settled(page);
    expect(await pins()).toBe(0);
    await expect(page.locator('canvas')).toHaveCount(0);
    await page.goBack();
    await expect(page.locator('[data-section="home/hero"]')).toBeVisible();
    await settled(page);
  }
  expect(await pins()).toBe(before);
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('설정: 고른 값이 새로고침과 이동 뒤에도 남는다', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: '설정' }).click();
  const dialog = page.getByRole('dialog', { name: '설정' });
  await dialog.getByRole('radio', { name: '다크' }).check();
  await dialog.getByRole('radio', { name: '끄기' }).check();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveAttribute('data-m', 'off');
  await page.waitForFunction(() => (window as unknown as { swup?: { hooks?: unknown } }).swup?.hooks);
  await nav(page).getByRole('link', { name: '작업물' }).click();
  await expect(page.locator('h1')).toHaveText('작업물');
  await page.getByRole('button', { name: '설정' }).click();
  await expect(dialog.getByRole('radio', { name: '다크' })).toBeChecked();
  await expect(dialog.getByRole('radio', { name: '끄기' })).toBeChecked();
});

test('설정 창은 Esc, 닫기, 바깥 누르기로 닫히고 포커스가 버튼으로 돌아온다', async ({ page }) => {
  await open(page, '/');
  const button = page.getByRole('button', { name: '설정' });
  const dialog = page.getByRole('dialog', { name: '설정' });
  const ways = [
    () => page.keyboard.press('Escape'),
    () => dialog.getByRole('button', { name: '닫기' }).click(),
    () => page.mouse.click(5, 300),
  ];
  for (const close of ways) {
    await button.click();
    await expect(dialog).toBeVisible();
    await close();
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
});

test('시스템 테마는 운영체제를 바로 따라간다', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, '/about/');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveClass(/dark/);
});

for (const motion of ['reduce', 'off'] as const) {
  test(`움직임 ${motion}: 메인의 모든 섹션이 그냥 보인다`, async ({ page }) => {
    await setMotion(page, motion);
    await open(page, '/');
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
    for (const text of [
      '주소를 누르고',
      '올리면 안 되는',
      '첫 번째 일',
      '스크롤 애니메이션을 정리',
      '스크롤로 그리는 선',
      '고맙습니다',
    ]) {
      const el = page.locator('#main').getByText(text).first();
      await expect(el).toBeAttached();
      expect(
        await el.evaluate((e) => {
          for (let x: Element | null = e; x; x = x.parentElement) if (getComputedStyle(x).opacity !== '1') return false;
          return true;
        }),
        text,
      ).toBe(true);
    }
  });
}

test('404: 상태 코드, 입구, 누르면 반응하는 캐릭터', async ({ page }) => {
  const res = await open(page, PAGES.없는주소);
  expect(res?.status()).toBe(404);
  await page.getByRole('button', { name: '길 잃은 캐릭터 불러 보기' }).click();
  await expect(page.locator('[data-say]')).toHaveText('깜짝이야!');
  await page.locator('#main').getByRole('link', { name: '작업물' }).click();
  await expect(page.locator('h1')).toHaveText('작업물');
});

test('3D를 못 불러와도 메인과 404의 입구가 보인다', async ({ page }) => {
  await page.route(/scene\..*\.js/, (r) => r.abort());
  await open(page, PAGES.없는주소);
  await expect(page.locator('.zero')).toBeVisible();
  await open(page, '/');
  const main = page.locator('[data-section="home/hero"]');
  await expect(main.getByRole('link', { name: '작업물' })).toBeVisible();
  await main.getByRole('link', { name: '공부' }).click();
  await expect(page.locator('h1')).toHaveText('공부');
});

test('메인: 다른 화면에 갔다가 뒤로 오면 보던 장면으로 온다', async ({ page }) => {
  await open(page, '/');
  const works = page.locator('[data-section="home/featured-works"]');
  const y = await works.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY + 200));
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await expect.poll(() => scrollY(page)).toBe(y);
  await works
    .getByRole('link')
    .first()
    .evaluate((a: HTMLElement) => a.click());
  await expect(page.locator('h1')).toHaveText('페이지 전환 실험');
  await settled(page);
  await page.goBack();
  await expect(works).toBeInViewport();
  await settled(page);
  await expect.poll(() => scrollY(page)).toBe(y);
});

test('three.js는 메인과 404에서만 받는다', async ({ page }) => {
  const loaded: string[] = [];
  page.on('request', (r) => /scene\..*\.js/.test(r.url()) && loaded.push(r.url()));
  for (const p of ['/study/', PAGES.글, '/works/', '/works/site/', '/about/']) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
  }
  expect(loaded).toEqual([]);
  await page.goto('/');
  await expect.poll(() => loaded.length).toBe(1);
});
