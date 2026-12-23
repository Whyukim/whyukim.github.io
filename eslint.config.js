// ESLint 10 flat config.
// - TypeScript: typescript-eslint
// - .astro: eslint-plugin-astro
// - 폴더 방향 규칙: eslint-plugin-boundaries (pages → widgets → features → shared 한 방향)
// - 접근성 린트(eslint-plugin-jsx-a11y)는 아직 ESLint 10을 받지 않아 뺐다. 접근성은 Playwright + axe로 본다.
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import boundaries from 'eslint-plugin-boundaries';

export default defineConfig(
  { ignores: ['dist/', 'dist-sample/', '.astro/', 'node_modules/', 'playwright-report/', 'test-results/'] },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx,astro}'],
    plugins: { boundaries },
    settings: {
      'boundaries/include': ['src/**/*.{ts,tsx,astro,mjs}'],
      'boundaries/elements': [
        { type: 'pages', pattern: 'src/pages', partialMatch: false },
        { type: 'widgets', pattern: 'src/widgets/*', partialMatch: false },
        { type: 'features', pattern: 'src/features/*', capture: ['feature'], partialMatch: false },
        { type: 'shared', pattern: 'src/shared/*', partialMatch: false },
      ],
      'import/resolver': { typescript: { alwaysTryTypes: true } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            { from: { element: { type: 'pages' } }, allow: { to: { element: { type: ['widgets', 'features', 'shared'] } } } },
            { from: { element: { type: 'widgets' } }, allow: { to: { element: { type: ['widgets', 'features', 'shared'] } } } },
            { from: { element: { type: 'features' } }, allow: { to: { element: { type: 'shared' } } } },
            // 영역끼리는 서로 부르지 않는다(같은 영역 안은 됨)
            {
              from: { element: { type: 'features' } },
              allow: { to: { element: { type: 'features', captured: { feature: '{{ from.element.captured.feature }}' } } } },
            },
            { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
          ],
        },
      ],
    },
  },
);
