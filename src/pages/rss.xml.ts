import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getStudy } from '../features/study';
import { SITE_DESCRIPTION, SITE_NAME } from '../shared/config';

export const GET: APIRoute = async ({ site }) => {
  const { posts } = await getStudy();
  return rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: site!,
    customData: '<language>ko</language>',
    items: posts.map((p) => ({ title: p.title, link: encodeURI(p.href), pubDate: p.date, description: p.description })),
  });
};
