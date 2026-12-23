// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import swup from '@swup/astro';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';
import { satteri } from '@astrojs/markdown-satteri';
import { readFileSync } from 'node:fs';
import csp from './scripts/csp.mjs';
import { prosePlugin } from './src/shared/markdown/plugin.mjs';

// 시험용 글을 넣은 판은 다른 폴더에 만든다. 배포는 dist만 쓴다
const outDir = process.env.PUBLIC_CONTENT === 'sample' ? './dist-sample' : './dist';

/** 옛 주소를 새 주소로 넘기는 빈 페이지는 사이트맵에서 뺀다 */
const isRealPage = (/** @type {string} */ url) =>
  !readFileSync(`${outDir}${decodeURI(new URL(url).pathname)}index.html`, 'utf8').includes('http-equiv="refresh"');

export default defineConfig({
  // 사이트 주소는 이 한 줄에서만 정한다(사이트맵·canonical·OG·RSS·robots가 읽음).
  site: 'https://whyukim.github.io',
  trailingSlash: 'always',
  // 미리 받기는 Swup 미리 받기(마우스 올림·포커스·터치 시작)만 쓴다.
  // Astro prefetch와 같이 쓰면 WebKit에서 같은 페이지를 두 번 받았다(전환 시험 결과, docs/adr/0001).
  prefetch: false,
  outDir,
  markdown: { processor: satteri({ hastPlugins: [prosePlugin()] }) },
  integrations: [
    // Expressive Code는 MDX보다 앞에 둔다(뒤에 두면 빌드가 멈춘다).
    expressiveCode({
      themes: ['github-light', 'github-dark'],
      // 운영체제가 아니라 사이트의 테마 설정(html.dark)을 따른다
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => (theme.type === 'dark' ? '.dark' : ':root:not(.dark)'),
      styleOverrides: { borderRadius: '1rem', codeFontSize: '1rem', uiFontSize: '0.9375rem' },
    }),
    mdx(),
    react(),
    icon(),
    sitemap({ filter: isRealPage }),
    csp(),
    swup({
      theme: false, // 움직임은 GSAP(src/shared/transitions)이 한다
      containers: ['#main'], // id를 swup으로 두면 window.swup과 부딪힌다
      animationClass: false,
      globalInstance: true, // 연결 코드가 window.swup에 훅을 건다
      preload: true,
      accessibility: true,
      reloadScripts: true, // 바꿔 끼운 뒤 섬을 깨우는 인라인 스크립트를 다시 돌린다
      updateHead: true,
      updateBodyClass: false,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
