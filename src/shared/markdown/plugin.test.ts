import { describe, expect, it } from 'vitest';
import { prosePlugin } from './plugin.mjs';

describe('글 안의 스크립트', () => {
  const plugin = prosePlugin()();
  it('태그로 쓰면 빌드를 멈춘다', () => {
    expect(() => plugin.raw({ value: '<p>글</p><SCRIPT src="x">' })).toThrow('<script>');
    const rule = plugin.element.find((e) => e.filter.includes('script')) as unknown as { visit(): void };
    expect(() => rule.visit()).toThrow('<script>');
  });
  it('다른 HTML은 그대로 둔다', () => {
    expect(() => plugin.raw({ value: '<details>글</details>' })).not.toThrow();
  });
});
