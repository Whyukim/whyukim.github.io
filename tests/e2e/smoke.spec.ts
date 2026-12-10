import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/study/', '/works/', '/about/'];

for (const path of pages) {
  test(`${path} 열림 + 접근성 위반 없음`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('없는 주소는 404 페이지', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '페이지를 찾을 수 없습니다' })).toBeVisible();
});

test('새로고침 없이 페이지를 바꾸고, 머리글 설정 값이 남는다', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => (window as unknown as { swup?: { hooks?: unknown } }).swup?.hooks);
  await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));
  await page.getByTestId('motion-off').check();
  await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '작업물' }).click();
  await expect(page).toHaveURL(/\/works\/$/);
  await expect(page.locator('h1')).toHaveText('작업물');
  expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);
  await expect(page.getByTestId('motion-off')).toBeChecked();
});
