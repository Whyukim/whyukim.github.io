// 작업물: 거르기, 프로젝트, 소개의 링크
import { expect, test } from '@playwright/test';
import { open, settled } from './helpers';

test('종류로 거르고, 없는 종류는 없다고 알린다', async ({ page }) => {
  await open(page, '/works/');
  const cards = page.locator('[data-works] > li:visible');
  await expect(cards).toHaveCount(4);
  await page.getByRole('button', { name: '애니메이션 실험' }).click();
  await expect(cards).toHaveCount(2);
  await expect(page.getByRole('button', { name: '애니메이션 실험' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '전체' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: '회사' }).click();
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('이 종류의 작업물이 아직 없습니다')).toBeVisible();
  await page.getByRole('button', { name: '전체' }).click();
  await expect(cards).toHaveCount(4);
});

test('프로젝트: 내리면 네 부분이 차례로, 올리면 되돌아간다', async ({ page }) => {
  await open(page, '/works/');
  await page.getByRole('link', { name: /페이지 전환 실험/ }).click();
  await expect(page.locator('h1')).toHaveText('페이지 전환 실험');
  await settled(page);
  const step = page.locator('[data-step]');
  const go = (name: string) => page.getByRole('heading', { name }).evaluate((h) => h.scrollIntoView({ block: 'center' }));
  for (const [i, name] of ['문제', '판단', '행동', '결과'].entries()) {
    await go(name);
    await expect(step).toHaveAttribute('data-step', String(i));
  }
  await go('판단');
  await expect(step).toHaveAttribute('data-step', '1');
});

test('수치와 이미지가 없으면 자리째 없다', async ({ page }) => {
  await page.goto('/works/site/');
  await expect(page.locator('[data-section="works/metrics"], [data-section="works/gallery"]')).toHaveCount(0);
});

test('소개: 준비된 링크만 있고 실제로 가리킨다', async ({ page }) => {
  await page.goto('/about/');
  const links = page.locator('[data-section="about/profile"]').getByRole('link');
  await expect(links).toHaveCount(1);
  await expect(links).toHaveAttribute('href', 'https://github.com/Whyukim');
});
