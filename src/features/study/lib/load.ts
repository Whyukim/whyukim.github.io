// 글 파일을 읽어 규칙 함수에 넘긴다. 빌드 한 번에 한 번만 만든다
import { getCollection, render, type CollectionEntry } from 'astro:content';
import { buildStudy, type Study } from './study';

type Loaded = { study: Study; entries: Map<string, CollectionEntry<'study'> | CollectionEntry<'folders'>> };
let cached: Promise<Loaded> | undefined;

async function load(): Promise<Loaded> {
  const [posts, folders] = await Promise.all([getCollection('study'), getCollection('folders')]);
  return {
    study: buildStudy(
      posts.map((e) => ({ file: e.id, data: e.data })),
      folders.map((e) => ({ file: e.id, data: e.data })),
    ),
    entries: new Map([...posts, ...folders].map((e) => [e.id, e])),
  };
}

const loaded = () => (import.meta.env.DEV ? load() : (cached ??= load()));

export const getStudy = async () => (await loaded()).study;

/** 글이나 폴더 소개의 본문. 비어 있으면 undefined */
export async function renderBody(file: string | undefined) {
  const entry = file ? (await loaded()).entries.get(file) : undefined;
  return entry?.body?.trim() ? render(entry) : undefined;
}
