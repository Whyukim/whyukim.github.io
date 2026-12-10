import type { APIRoute } from 'astro';

// 사이트 주소는 astro.config.mjs의 site 한 곳에서 읽는다.
// 학습용 AI 크롤러 차단 목록은 공식 문서로 확인한 뒤 넣는다 → docs/backlog.md
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
