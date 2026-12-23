import type { APIRoute } from 'astro';

// AI 학습에 쓰는 크롤러만 막아 달라고 요청한다. 검색과 답변용(OAI-SearchBot, Claude-SearchBot 등)은 막지 않는다.
// 이름은 각 회사 공식 문서에서 확인했다(2026-12-23).
const TRAINING_BOTS = [
  'GPTBot', // developers.openai.com/api/docs/bots
  'ClaudeBot', // support.claude.com/en/articles/8896518
  'Google-Extended', // developers.google.com/search/docs/crawling-indexing/google-common-crawlers
  'Applebot-Extended', // support.apple.com/en-us/119829
  'meta-externalagent', // developers.facebook.com/docs/sharing/webmasters/web-crawlers
  'Amazonbot', // developer.amazon.com/amazonbot
  'CCBot', // commoncrawl.org/ccbot (학습 전용은 아니지만 모은 자료가 널리 쓰인다)
];

// 사이트 주소는 astro.config.mjs의 site 한 곳에서 읽는다
export const GET: APIRoute = ({ site }) => {
  const text = [
    ...TRAINING_BOTS.map((bot) => `User-agent: ${bot}`),
    'Disallow: /',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap-index.xml', site)}`,
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
