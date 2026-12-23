import { expect, it } from 'vitest';
import { hashesOf, policy } from './csp.mjs';

it('모든 화면의 인라인 스크립트를 겹치지 않게 모은다', () => {
  const hashes = hashesOf([
    '<script>a()</script><script src="/x.js"></script>',
    '<script type="module">b()</script><script>a()</script>',
    '<script type="application/ld+json">{}</script>',
  ]);
  expect(hashes).toHaveLength(2);
  expect(policy(hashes)).toContain(hashes[0]);
  expect(policy(hashes)).not.toMatch(/script-src[^;]*unsafe/);
});
