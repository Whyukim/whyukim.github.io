// 빌드가 끝난 HTML에 CSP(어디서 온 것만 실행할지 정하는 규칙)를 meta 태그로 넣는 Astro 통합.
// Swup은 화면을 바꿔도 문서를 새로 열지 않아서 처음 연 화면의 규칙이 계속 쓰인다.
// 그래서 모든 화면의 인라인 스크립트 해시를 모아 모든 화면에 똑같이 넣는다.
import { createHash } from 'node:crypto';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const INLINE = /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const isCode = (attrs) => !/type="application\/(ld\+)?json"/.test(attrs);

/** 인라인 스크립트 해시를 겹치지 않게 모은다 */
export function hashesOf(pages) {
  const hashes = new Set();
  for (const html of pages) {
    for (const [, attrs, code] of html.matchAll(INLINE)) {
      if (code && isCode(attrs)) hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

export const policy = (hashes) =>
  [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`.trim(),
    // 코드 상자의 글자 색과 GSAP이 style 속성을 쓴다
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ');

export default function csp() {
  return {
    name: 'site-csp',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = globSync('**/*.html', { cwd: root }).map((f) => root + f);
        const pages = files.map((f) => readFileSync(f, 'utf8'));
        const hashes = hashesOf(pages);
        const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(hashes)}">`;
        files.forEach((f, i) => {
          const html = pages[i].replace(/<head>/, `<head>${meta}`);
          if (html === pages[i]) throw new Error(`CSP를 넣을 <head>가 없습니다: ${f}`);
          writeFileSync(f, html);
        });
        logger.info(`${files.length}개 화면에 CSP를 넣음(인라인 스크립트 ${hashes.length}개)`);
      },
    },
  };
}
