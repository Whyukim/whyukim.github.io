// 공부: 폴더, 글, 시리즈, 옛 주소
import { expect, test } from '@playwright/test';
import { open, PAGES, path, settled } from './helpers';

const section = (name: string) => `[data-section="study/${name}"]`;

test('책장은 시리즈가 있는 폴더에만 있다', async ({ page }) => {
  await page.goto('/study/보안/');
  await expect(page.locator(section('shelf'))).toHaveCount(0);
  await page.goto('/study/웹/');
  await expect(page.locator(section('shelf')).getByRole('link', { name: '페이지 전환' })).toBeVisible();
});

test('하위 폴더의 글은 카드에 없고 글 수에는 들어간다', async ({ page }) => {
  await page.goto('/study/');
  await expect(page.locator(section('posts'))).toHaveCount(0);
  await expect(page.locator(section('subfolders')).getByRole('link', { name: /^웹/ })).toContainText('글 4개');
  await expect(page.getByText('글이 없는 폴더')).toHaveCount(0);
  await page.goto('/study/웹/');
  await expect(page.locator(section('posts')).getByRole('listitem')).toHaveCount(3);
});

test('카드를 누르면 제목이 이어지고 글이 열린다', async ({ page }) => {
  await open(page, '/study/웹/');
  await page
    .locator(section('posts'))
    .getByRole('link', { name: /Swup을 고른 이유/ })
    .click();
  await expect.poll(() => path(page)).toBe(PAGES.글);
  await settled(page);
  const title = page.locator('h1 [data-flip-id]');
  await expect(title).toHaveText('페이지 전환 라이브러리 셋을 비교하고 Swup을 고른 이유');
  await expect.poll(() => title.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
});

test('책을 누르면 시리즈가 순서대로 나오고, 처음부터 읽기는 첫 글로 간다', async ({ page }) => {
  await open(page, '/study/웹/');
  await page.locator(section('shelf')).getByRole('link').click();
  await expect(page.locator('h1')).toHaveText('페이지 전환');
  await settled(page);
  const items = page.locator(section('series-posts')).getByRole('listitem');
  await expect(items).toHaveText([/Swup을 고른 이유/, /다시 살리는 방법/]);
  await page.getByRole('link', { name: '처음부터 읽기' }).click();
  await expect.poll(() => path(page)).toBe(PAGES.글);
});

test('링크 복사: 되면 알리고, 막히면 못 했다고 알린다', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { copied: string; blocked: boolean };
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (t: string) => (w.blocked ? Promise.reject() : ((w.copied = t), Promise.resolve())) },
    });
  });
  await open(page, PAGES.글);
  const toast = page.locator('#toast');
  await page.getByRole('button', { name: '링크 복사' }).click();
  await expect(toast).toHaveText('링크를 복사했습니다');
  expect(decodeURI(await page.evaluate(() => (window as unknown as { copied: string }).copied))).toContain(PAGES.글);
  await page.getByRole('link', { name: '고른 것 링크 복사' }).click();
  await expect(toast).toHaveText('제목 링크를 복사했습니다');
  await page.evaluate(() => ((window as unknown as { blocked: boolean }).blocked = true));
  await page.getByRole('button', { name: '링크 복사' }).click();
  await expect(toast).toHaveText('복사하지 못했습니다');
});

test('목차를 누르면 그 제목으로 가고 머리글에 가리지 않는다', async ({ page, isMobile }) => {
  await open(page, PAGES.글);
  if (isMobile) await page.getByRole('button', { name: '목차' }).click();
  await page.locator('[data-toc]:visible').getByRole('link', { name: '가장 중요한 질문' }).click();
  const heading = page.getByRole('heading', { name: '가장 중요한 질문' });
  const covered = async () => {
    const box = (await heading.boundingBox())!;
    const header = (await page.locator('#site-header').boundingBox())!;
    return box.y >= header.y + header.height && box.y < 300;
  };
  await expect.poll(covered).toBe(true);
});

test('#제목이 붙은 주소로 바로 들어가도 그 자리로 간다', async ({ page }) => {
  await open(page, `${PAGES.글}#가장-중요한-질문`);
  const heading = page.getByRole('heading', { name: '가장 중요한 질문' });
  await expect(heading).toBeInViewport();
  expect((await heading.boundingBox())!.y).toBeGreaterThan(60);
});

test('제목이 없는 글에는 목차가 없고, 넓은 코드는 상자 안에서만 움직인다', async ({ page }) => {
  await page.goto('/study/보안/비밀키-막기/');
  await expect(page.locator('[data-toc]')).toHaveCount(0);
  await page.goto('/study/웹/브라우저/스크롤-정리/');
  const pre = page.locator('pre').last();
  expect(await pre.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(page.getByText('공부 중')).toBeVisible();
});

test('폰: 폴더 버튼으로 폴더 목록을 연다', async ({ page, isMobile }) => {
  test.skip(!isMobile, '넓은 화면에서는 옆에 늘 보인다');
  await open(page, '/study/웹/');
  await page.getByRole('button', { name: '폴더' }).click();
  await page.getByRole('dialog', { name: '폴더' }).getByRole('link', { name: /^보안/ }).click();
  await expect(page.locator('h1')).toHaveText('보안');
});

test('옛 주소로 들어가면 새 주소로 간다', async ({ page }) => {
  await page.goto('/study/transition/');
  await expect.poll(() => path(page)).toBe(PAGES.글);
});

test('자바스크립트가 꺼져 있어도 읽을 수 있다', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGES.글);
  await expect(page.getByText('버튼은 눌려야 합니다')).toBeVisible();
  await page.goto('/works/');
  await expect(page.locator('[data-works] > li')).toHaveCount(4);
  await expect(page.locator('[data-filter]').first()).toBeHidden();
  await context.close();
});
