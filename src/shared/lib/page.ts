// 화면마다 붙였다 떼는 동작을 한 곳에서 관리한다.
// Swup은 #main 안만 바꾸므로, 화면 안의 동작은 새 화면마다 다시 붙이고 옛 화면 것은 떼야 한다.
import { $motion } from '../preferences';

type Setup = (root: HTMLElement) => void | (() => void);
type Entry = { setup: Setup; cleanup?: () => void };
type State = { entries: Map<string, Entry>; root: HTMLElement | null };

// 번들이 나뉘어 이 파일이 두 번 불려도 목록은 하나만 쓴다
const w = window as unknown as { __page?: State };
const state = (w.__page ??= { entries: new Map(), root: null });

function run(entry: Entry) {
  entry.cleanup?.();
  entry.cleanup = state.root ? entry.setup(state.root) || undefined : undefined;
}

/** 동작을 이름으로 등록한다. 화면이 이미 있으면 바로 붙인다. 같은 이름이면 갈아 끼운다 */
export function onPage(name: string, setup: Setup) {
  state.entries.get(name)?.cleanup?.();
  const entry: Entry = { setup };
  state.entries.set(name, entry);
  run(entry);
}

export function enterPage(root: HTMLElement) {
  state.root = root;
  state.entries.forEach(run);
}

export function leavePage() {
  state.entries.forEach((entry) => {
    entry.cleanup?.();
    entry.cleanup = undefined;
  });
  state.root = null;
}

// 움직임 설정이 바뀌면 지금 화면의 동작을 다시 붙인다
$motion.listen(() => {
  if (state.root) enterPage(state.root);
});
