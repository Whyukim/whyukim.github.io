import { describe, expect, it } from 'vitest';
import { buildStudy, neighbors, trail, type PostData } from './study';

const post = (file: string, data: Partial<PostData> = {}) => ({
  file,
  data: { title: file, date: new Date('2026-01-01'), status: 'done' as const, tags: [], aliases: [], ...data },
});
const day = (d: string) => new Date(d);

describe('주소와 폴더', () => {
  it('폴더 경로와 글 이름으로 주소를 만든다', () => {
    const s = buildStudy([post('웹/Java Script/이벤트 루프(1).md')]);
    expect(s.posts[0].href).toBe('/study/웹/java-script/이벤트-루프1/');
    expect(trail(s, s.posts[0].folder).map((f) => f.title)).toEqual(['공부', '웹', 'Java Script']);
  });
  it('맥의 한글 파일 이름(NFD)도 주소가 같다', () => {
    const nfd = '웹/글.md'.normalize('NFD');
    expect(buildStudy([post(nfd)]).posts[0].path).toBe('웹/글');
  });
  it('slug는 마지막 이름만 바꾼다', () => {
    expect(buildStudy([post('웹/글.md', { slug: 'event loop' })]).posts[0].path).toBe('웹/event-loop');
  });
  it('글 수는 하위 폴더까지 세고, 글이 없는 폴더는 없다', () => {
    const s = buildStudy(
      [post('웹/a.md'), post('웹/js/b.md')],
      [
        { file: '보안/_index.md', data: { title: '보안' } },
        { file: '웹/_index.md', data: { title: '웹 화면', order: 1 } },
      ],
    );
    expect(s.folders.get('웹')).toMatchObject({ total: 2, title: '웹 화면' });
    expect(s.folders.get('웹')!.posts).toHaveLength(1);
    expect(s.root.children.map((f) => f.title)).toEqual(['웹 화면']);
  });
  it('글이 하나도 없어도 /study/는 있다', () => {
    expect(buildStudy([]).root).toMatchObject({ href: '/study/', total: 0 });
  });
});

describe('순서', () => {
  it('order가 먼저, 나머지는 최신순', () => {
    const s = buildStudy([
      post('a.md', { date: day('2026-01-01') }),
      post('b.md', { date: day('2026-03-01') }),
      post('c.md', { order: 2 }),
      post('d.md', { order: 1 }),
    ]);
    expect(s.root.posts.map((p) => p.path)).toEqual(['d', 'c', 'b', 'a']);
  });
  it('시리즈는 seriesOrder 순서, 없으면 작성일 순서', () => {
    const s = buildStudy([
      post('a.md', { series: 'S', date: day('2026-03-01') }),
      post('b.md', { series: 'S', date: day('2026-01-01') }),
      post('c.md', { series: 'S', seriesOrder: 1, date: day('2026-05-01') }),
    ]);
    expect(s.series[0]).toMatchObject({ href: '/study/series/s/' });
    expect(s.series[0].posts.map((p) => p.path)).toEqual(['c', 'b', 'a']);
  });
  it('이전·다음은 시리즈 글과 아닌 글을 섞지 않는다', () => {
    const s = buildStudy([
      post('a.md', { series: 'S', seriesOrder: 1 }),
      post('b.md', { series: 'S', seriesOrder: 2 }),
      post('c.md', { order: 1 }),
      post('d.md', { order: 2 }),
    ]);
    const near = (path: string) => {
      const n = neighbors(
        s,
        s.posts.find((p) => p.path === path)!,
      );
      return [n.prev?.path, n.next?.path];
    };
    expect(near('a')).toEqual([undefined, 'b']);
    expect(near('b')).toEqual(['a', undefined]);
    expect(near('c')).toEqual([undefined, 'd']);
    expect(near('d')).toEqual(['c', undefined]);
  });
});

describe('빌드를 멈추는 경우', () => {
  const stops = (...posts: ReturnType<typeof post>[]) => expect(() => buildStudy(posts));
  it('정리한 뒤 같아지는 글', () => stops(post('웹/A b.md'), post('웹/a-b.md')).toThrow('겹칩니다'));
  it('같은 이름의 글과 폴더', () => stops(post('js.md'), post('js/a.md')).toThrow('겹칩니다'));
  it('정리한 뒤 같아지는 폴더', () => stops(post('JS/a.md'), post('js/b.md')).toThrow('겹칩니다'));
  it('이름이 series인 글', () => stops(post('웹/Series.md')).toThrow('series는 쓸 수 없습니다'));
  it('이름이 series인 폴더', () => stops(post('series/a.md')).toThrow('series는 쓸 수 없습니다'));
  it('다른 폴더에 나뉜 시리즈', () =>
    stops(post('a/1.md', { series: 'S' }), post('b/2.md', { series: 'S' })).toThrow('나뉘어 있습니다'));
  it('지금 있는 주소와 같은 옛 주소', () =>
    stops(post('a.md', { aliases: ['/study/b/'] }), post('b.md')).toThrow('지금 있는 주소'));
  it('두 글이 같이 쓰는 옛 주소', () =>
    stops(post('a.md', { aliases: ['/study/x/'] }), post('b.md', { aliases: ['/study/x'] })).toThrow('두 글이'));
  it('/study/ 밖의 옛 주소', () => stops(post('a.md', { aliases: ['/blog/a/'] })).toThrow('/study/로 시작'));
  it('특수문자뿐인 이름', () => stops(post('!!.md')).toThrow('주소로 쓸 글자'));
  it('문제를 한 번에 모아 알린다', () =>
    stops(post('series.md'), post('b.md', { aliases: ['/x/'] })).toThrow(/series[\s\S]*\/study\/로 시작/));
});

it('옛 주소는 새 글을 가리킨다', () => {
  const s = buildStudy([post('a.md', { aliases: ['/study/옛/글/'] })]);
  expect(s.aliases.get('옛/글')?.href).toBe('/study/a/');
});
