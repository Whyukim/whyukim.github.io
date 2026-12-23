import { expect, type Page } from '@playwright/test';

export const PAGES = {
  메인: '/',
  공부: '/study/',
  폴더: '/study/웹/',
  글: '/study/웹/전환-라이브러리/',
  시리즈: '/study/웹/series/페이지-전환/',
  작업물: '/works/',
  프로젝트: '/works/transition-lab/',
  소개: '/about/',
  없는주소: '/no-such-page/',
};

/** 화면을 열고 Swup이 준비될 때까지 기다린다 */
export async function open(page: Page, path: string) {
  const res = await page.goto(path);
  await page.waitForFunction(() => (window as unknown as { swup?: { hooks?: unknown } }).swup?.hooks);
  return res;
}
/** 전환이 다 끝났는지: 막이 숨고 Swup이 쉬고 있다 */
export async function settled(page: Page) {
  await expect(page.locator('#transition-cover')).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/is-(changing|animating|rendering)/);
}
export const setMotion = (page: Page, value: 'on' | 'reduce' | 'off') =>
  page.addInitScript((v) => localStorage.setItem('site:motion', v), value);
export const path = (page: Page) => decodeURI(new URL(page.url()).pathname);
export const nav = (page: Page) => page.getByRole('navigation', { name: '주요 메뉴' });
/** Safari는 기본 설정에서 Tab이 링크를 건너뛴다. 모두 가려면 Option+Tab을 누른다 */
export const tabKey = (browserName: string) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
