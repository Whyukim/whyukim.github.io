// 공부 글의 주소, 순서, 시리즈 규칙. 파일 목록을 받아 폴더 나무를 만들고, 어긋나면 빌드를 멈춘다.
// DOM도 Astro도 쓰지 않는 순수 함수다(명세: docs/specs/study/content.md).
import { byOrder, stopIf, toSlug } from '../../../shared/lib/slug';

export type PostData = {
  title: string;
  date: Date;
  description?: string;
  updated?: Date;
  order?: number;
  status: 'studying' | 'done';
  slug?: string;
  tags: string[];
  series?: string;
  seriesOrder?: number;
  aliases: string[];
};
export type FolderData = { title?: string; description?: string; order?: number };
/** file은 study 폴더 안의 경로(예: "웹/렌더링/글.md") */
export type PostFile = { file: string; data: PostData };
export type FolderFile = { file: string; data: FolderData };

export type Post = PostData & { file: string; path: string; href: string; folder: string };
export type Series = { name: string; path: string; href: string; folder: string; posts: Post[] };
export type Folder = {
  path: string;
  href: string;
  title: string;
  description?: string;
  order?: number;
  /** _index.md 파일. 소개 본문을 그릴 때 쓴다 */
  file?: string;
  parent?: string;
  children: Folder[];
  posts: Post[];
  series: Series[];
  /** 더 아래 폴더의 글까지 센 수 */
  total: number;
};
export type Study = { root: Folder; folders: Map<string, Folder>; posts: Post[]; series: Series[]; aliases: Map<string, Post> };

export const hrefOf = (path: string) => (path ? `/study/${path}/` : '/study/');
const newest = (a: Post, b: Post) => b.date.getTime() - a.date.getTime() || a.path.localeCompare(b.path, 'ko');
const dirOf = (file: string) => file.split('/').slice(0, -1);

export function buildStudy(postFiles: PostFile[], folderFiles: FolderFile[] = []): Study {
  const problems: string[] = [];
  const folders = new Map<string, Folder>();
  const owner = new Map<string, string>(); // 주소 → 그 주소를 쓰는 파일이나 폴더

  const claim = (path: string, who: string) => {
    const other = owner.get(path);
    if (other && other !== who) problems.push(`주소 ${hrefOf(path)}가 겹칩니다: ${other}, ${who}`);
    else owner.set(path, who);
  };

  const makeFolder = (names: string[]): Folder => {
    const path = names.map(toSlug).join('/');
    const real = names.join('/').normalize('NFC');
    if (names.length) {
      const last = toSlug(names.at(-1)!);
      if (!last) problems.push(`폴더 "${real}"의 이름에 주소로 쓸 글자가 없습니다`);
      if (last === 'series') problems.push(`폴더 이름으로 series는 쓸 수 없습니다: ${real}`);
      claim(path, `${real}/`);
    }
    const found = folders.get(path);
    if (found) return found;
    const parent = names.length ? makeFolder(names.slice(0, -1)) : undefined;
    const folder: Folder = {
      path,
      href: hrefOf(path),
      title: names.at(-1)?.normalize('NFC') ?? '공부',
      parent: parent?.path,
      children: [],
      posts: [],
      series: [],
      total: 0,
    };
    folders.set(path, folder);
    parent?.children.push(folder);
    return folder;
  };
  const root = makeFolder([]);

  const posts = postFiles.map(({ file, data }): Post => {
    const folder = makeFolder(dirOf(file));
    const name = toSlug(
      data.slug ??
        file
          .split('/')
          .at(-1)!
          .replace(/\.mdx?$/, ''),
    );
    if (!name) problems.push(`${file}: 이름에 주소로 쓸 글자가 없습니다. slug를 적으세요`);
    if (name === 'series') problems.push(`글 이름으로 series는 쓸 수 없습니다: ${file}`);
    const path = [folder.path, name].filter(Boolean).join('/');
    claim(path, file.normalize('NFC'));
    const post: Post = { ...data, file, path, href: hrefOf(path), folder: folder.path };
    folder.posts.push(post);
    return post;
  });

  for (const { file, data } of folderFiles) {
    // 글이 없는 폴더의 _index.md는 화면에 나오지 않는다(가장 위 폴더는 늘 있다)
    const folder = folders.get(dirOf(file).map(toSlug).join('/'));
    if (folder) Object.assign(folder, { ...data, title: data.title ?? folder.title, file });
  }

  // 시리즈: 같은 폴더 안에서만 묶는다
  const series: Series[] = [];
  const seriesHome = new Map<string, Series>();
  for (const post of posts) {
    if (!post.series) continue;
    const name = post.series.normalize('NFC').trim();
    const slug = toSlug(name);
    if (!slug) problems.push(`${post.file}: 시리즈 이름 "${name}"에 주소로 쓸 글자가 없습니다`);
    const home = seriesHome.get(slug);
    if (home && home.folder !== post.folder) {
      problems.push(`시리즈 "${name}"가 다른 폴더에 나뉘어 있습니다: ${home.posts[0].file}, ${post.file}`);
    } else if (home && home.name !== name) {
      problems.push(`시리즈 "${home.name}"와 "${name}"의 주소가 같습니다: ${home.posts[0].file}, ${post.file}`);
    } else if (home) home.posts.push(post);
    else {
      const path = [post.folder, 'series', slug].filter(Boolean).join('/');
      const made: Series = { name, path, href: hrefOf(path), folder: post.folder, posts: [post] };
      seriesHome.set(slug, made);
      series.push(made);
      folders.get(post.folder)!.series.push(made);
    }
  }
  for (const s of series) {
    s.posts.sort((a, b) =>
      byOrder<{ order?: number; post: Post }>((x, y) => -newest(x.post, y.post))(
        { order: a.seriesOrder, post: a },
        { order: b.seriesOrder, post: b },
      ),
    );
  }

  // 옛 주소
  const aliases = new Map<string, Post>();
  const taken = new Set([...folders.keys(), ...posts.map((p) => p.path), ...series.map((s) => s.path)]);
  for (const post of posts) {
    for (const alias of post.aliases) {
      const m = /^\/study\/(.+?)\/?$/.exec(alias.normalize('NFC'));
      if (!m) problems.push(`${post.file}: 옛 주소는 /study/로 시작해야 합니다: ${alias}`);
      else if (taken.has(m[1])) problems.push(`${post.file}: 옛 주소 ${alias}가 지금 있는 주소와 같습니다`);
      else if (aliases.has(m[1]))
        problems.push(`옛 주소 ${alias}를 두 글이 같이 씁니다: ${aliases.get(m[1])!.file}, ${post.file}`);
      else aliases.set(m[1], post);
    }
  }
  stopIf(problems, '공부 글');

  const finish = (folder: Folder): number => {
    folder.children.sort(byOrder((a, b) => a.title.localeCompare(b.title, 'ko')));
    folder.posts.sort(byOrder(newest));
    folder.total = folder.posts.length + folder.children.reduce((sum, child) => sum + finish(child), 0);
    return folder.total;
  };
  finish(root);

  return { root, folders, posts: [...posts].sort(newest), series, aliases };
}

/** 가장 위 폴더부터 이 폴더까지 */
export function trail(study: Study, path: string): Folder[] {
  const out: Folder[] = [];
  for (let f = study.folders.get(path); f; f = f.parent === undefined ? undefined : study.folders.get(f.parent)) out.unshift(f);
  return out;
}

/** 이전·다음 글. 시리즈 글은 시리즈 순서, 아니면 같은 폴더의 시리즈가 아닌 글 순서 */
export function neighbors(study: Study, post: Post): { prev?: Post; next?: Post } {
  const list = post.series
    ? study.series.find((s) => s.posts.includes(post))!.posts
    : study.folders.get(post.folder)!.posts.filter((p) => !p.series);
  const i = list.indexOf(post);
  return { prev: list[i - 1], next: list[i + 1] };
}
