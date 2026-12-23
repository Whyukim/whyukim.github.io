import { afterEach, describe, expect, it, vi } from 'vitest';

const fakeBrowser = (storage: Partial<Storage>) => {
  const root = { classList: { toggle: vi.fn() }, dataset: {} as Record<string, string> };
  const media = { matches: false, addEventListener: vi.fn() };
  vi.stubGlobal('window', { matchMedia: () => media });
  vi.stubGlobal('document', { documentElement: root });
  vi.stubGlobal('localStorage', storage);
  return root;
};
const blocked = () => {
  throw new Error('막힘');
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('설정', () => {
  it('저장소를 못 써도 고른 값이 화면에 듣는다', async () => {
    const root = fakeBrowser({ getItem: blocked, setItem: blocked });
    const { $motion, $theme, setMotion, setTheme } = await import('./index');
    expect($theme.get()).toBe('system');
    setTheme('dark');
    setMotion('off');
    expect(root.classList.toggle).toHaveBeenLastCalledWith('dark', true);
    expect(root.dataset.m).toBe('off');
    expect($motion.get()).toBe('off');
  });
  it('이상한 값이 저장돼 있으면 처음 값을 쓴다', async () => {
    fakeBrowser({ getItem: () => '이상한 값', setItem: () => {} });
    const { $motion } = await import('./index');
    expect($motion.get()).toBe('on');
  });
});
