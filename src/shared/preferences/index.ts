// 테마·움직임 설정. 여러 섬(React 컴포넌트)과 전환 코드가 같이 읽는다.
import { atom } from 'nanostores';

export type Theme = 'light' | 'dark' | 'system';
/** on: 전부 / reduce: 짧은 페이드만, 스크롤 연출 끔 / off: 전환 없음 */
export type Motion = 'on' | 'reduce' | 'off';

const THEME_KEY = 'site:theme';
const MOTION_KEY = 'site:motion';

const isBrowser = typeof window !== 'undefined';

function read<T extends string>(key: string, allowed: readonly T[]): T | null {
  if (!isBrowser) return null;
  try {
    const v = localStorage.getItem(key);
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : null;
  } catch {
    return null;
  }
}

/** 저장소를 못 써도(사생활 모드 등) 고른 값은 이 화면에서 그대로 듣는다 */
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 저장만 못 한다
  }
}

function osPrefersReducedMotion(): boolean {
  return isBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 처음 값: 저장된 값이 없으면 운영체제 "동작 줄이기" 설정을 따른다 */
function initialMotion(): Motion {
  return read<Motion>(MOTION_KEY, ['on', 'reduce', 'off']) ?? (osPrefersReducedMotion() ? 'reduce' : 'on');
}

// 여러 번 불려도(번들이 둘로 나뉘어도) 한 저장소만 쓰도록 window에 걸어 둔다.
type Stores = { $theme: ReturnType<typeof atom<Theme>>; $motion: ReturnType<typeof atom<Motion>> };
const g = (isBrowser ? window : globalThis) as unknown as { __sitePrefs?: Stores };

function create(): Stores {
  const $theme = atom<Theme>(read<Theme>(THEME_KEY, ['light', 'dark', 'system']) ?? 'system');
  const $motion = atom<Motion>(initialMotion());
  if (isBrowser) {
    $theme.subscribe((v) => {
      applyTheme(v);
    });
    $motion.subscribe((v) => {
      document.documentElement.dataset.m = v;
    });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme($theme.get()));
    // 저장된 값이 없을 때만 운영체제 설정 변화를 따라간다
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      if (read(MOTION_KEY, ['on', 'reduce', 'off'] as const) === null) $motion.set(e.matches ? 'reduce' : 'on');
    });
  }
  return { $theme, $motion };
}

export function applyTheme(theme: Theme) {
  if (!isBrowser) return;
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

const stores = g.__sitePrefs ?? (g.__sitePrefs = create());
export const $theme = stores.$theme;
export const $motion = stores.$motion;

/** 사용자가 고른 값만 저장한다. 저장된 값이 없으면 운영체제 설정을 계속 따른다 */
export function setMotion(v: Motion) {
  write(MOTION_KEY, v);
  $motion.set(v);
}

export function setTheme(v: Theme) {
  write(THEME_KEY, v);
  $theme.set(v);
}
