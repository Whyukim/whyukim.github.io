// 작업물 파일을 읽어 규칙 함수에 넘긴다
import { getCollection, render } from 'astro:content';
import { buildWorks } from './works';

const load = async () => {
  const entries = await getCollection('works');
  return {
    works: buildWorks(entries.map((e) => ({ file: e.id, body: e.body ?? '', data: e.data }))),
    entries: new Map(entries.map((e) => [e.id, e])),
  };
};
let cached: ReturnType<typeof load> | undefined;
const loaded = () => (import.meta.env.DEV ? load() : (cached ??= load()));

export const getWorks = async () => (await loaded()).works;
export type WorkItem = Awaited<ReturnType<typeof getWorks>>[number];
export const renderWork = async (work: WorkItem) => render((await loaded()).entries.get(work.file)!);
