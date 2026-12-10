/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// 단위 테스트는 코드 옆(*.test.ts). E2E는 tests/e2e/
export default getViteConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
});
