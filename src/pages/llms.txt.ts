// AI가 읽기 쉬운 사이트 안내(llmstxt.org 모양)
import type { APIRoute } from 'astro';
import { getStudy } from '../features/study';
import { getWorks } from '../features/works';
import { SITE_DESCRIPTION, SITE_NAME } from '../shared/config';

export const GET: APIRoute = async ({ site }) => {
  const [{ posts }, works] = await Promise.all([getStudy(), getWorks()]);
  const line = (title: string, href: string, text?: string) => `- [${title}](${new URL(href, site)})${text ? `: ${text}` : ''}`;
  const part = (title: string, lines: string[]) => (lines.length ? `\n## ${title}\n\n${lines.join('\n')}\n` : '');
  return new Response(
    `# ${SITE_NAME}\n\n> ${SITE_DESCRIPTION}\n` +
      part(
        '공부',
        posts.map((p) => line(p.title, p.href, p.description)),
      ) +
      part(
        '작업물',
        works.map((w) => line(w.title, w.href, w.summary)),
      ) +
      part('소개', [line('소개', '/about/')]),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
