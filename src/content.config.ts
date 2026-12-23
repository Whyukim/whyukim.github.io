// 글과 작업물을 읽어 온다. 칸의 뜻은 docs/specs/study/content.md, docs/specs/works/content.md
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { USE_SAMPLE } from './shared/config';

// 시험용 글은 개발과 테스트에서만 읽는다. 배포본(astro build)에는 들어가지 않는다
const base = USE_SAMPLE ? './tests/content' : './src/content';

// 주소는 규칙 함수(buildStudy, buildWorks)가 만든다. id는 파일 경로 그대로 둬서 겹침을 우리가 찾는다
const generateId = ({ entry }: { entry: string }) => entry;

const day = z.date().refine((d) => d.getTime() % 86_400_000 === 0, '날짜만 적으세요(예: 2026-12-23)');
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, '년-월로 적으세요(예: "2026-12")');
const order = z.number().optional();

const study = defineCollection({
  loader: glob({ base: `${base}/study`, pattern: ['**/*.{md,mdx}', '!**/_*'], generateId }),
  schema: z.strictObject({
    title: z.string().min(1),
    date: day,
    description: z.string().optional(),
    updated: day.optional(),
    order,
    status: z.enum(['studying', 'done']).default('done'),
    slug: z.string().optional(),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    seriesOrder: z.number().optional(),
    aliases: z.array(z.string()).default([]),
  }),
});

const folders = defineCollection({
  loader: glob({ base: `${base}/study`, pattern: '**/_index.md', generateId }),
  schema: z.strictObject({ title: z.string().optional(), description: z.string().optional(), order }),
});

const works = defineCollection({
  loader: glob({ base: `${base}/works`, pattern: '*.md', generateId }),
  schema: ({ image }) =>
    z.strictObject({
      title: z.string().min(1),
      summary: z.string().min(1),
      type: z.enum(['company', 'personal', 'experiment']),
      period: z.strictObject({ start: month, end: month.optional() }),
      role: z.string(),
      stack: z.array(z.string()).min(1),
      thumbnail: image(),
      company: z.string().optional(),
      team: z.string().optional(),
      metrics: z.array(z.strictObject({ value: z.string(), label: z.string() })).default([]),
      links: z.array(z.strictObject({ label: z.string(), url: z.url() })).default([]),
      gallery: z.array(z.strictObject({ src: image(), alt: z.string().min(1) })).default([]),
      order,
      featured: z.boolean().default(false),
      space: z.record(z.string(), z.unknown()).optional(),
    }),
});

/** 메인의 "지나온 길". 위에서 아래로 적힌 순서대로 보인다 */
const history = defineCollection({
  loader: file(`${base}/history.json`),
  schema: z.strictObject({ id: z.string(), period: z.string(), title: z.string(), text: z.string().optional() }),
});

export const collections = { study, folders, works, history };
