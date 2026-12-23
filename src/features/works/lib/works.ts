// 작업물 규칙: 주소, 순서, 본문 네 부분(명세: docs/specs/works/content.md). DOM도 Astro도 쓰지 않는다.
import { byOrder, stopIf, toSlug } from '../../../shared/lib/slug';

export const TYPES = { company: '회사', personal: '개인', experiment: '애니메이션 실험' } as const;
export type WorkType = keyof typeof TYPES;
export const PARTS = ['문제', '판단', '행동', '결과'];

type WorkData = { period: { start: string; end?: string }; order?: number };
export type WorkFile<D extends WorkData> = { file: string; body: string; data: D };
export type Work<D extends WorkData> = D & { file: string; name: string; href: string };

/** 끝난 때가 최근인 순서. 끝이 비면 지금도 하는 중이라 가장 앞이다 */
const latest = (a: WorkData, b: WorkData) =>
  (b.period.end ?? '9999').localeCompare(a.period.end ?? '9999') || b.period.start.localeCompare(a.period.start);

export function buildWorks<D extends WorkData>(files: WorkFile<D>[]): Work<D>[] {
  const problems: string[] = [];
  const names = new Map<string, string>();
  const works = files.map(({ file, body, data }) => {
    const name = toSlug(
      file
        .split('/')
        .at(-1)!
        .replace(/\.mdx?$/, ''),
    );
    if (!name) problems.push(`${file}: 이름에 주소로 쓸 글자가 없습니다`);
    if (name === 'space') problems.push(`작업물 이름으로 space는 쓸 수 없습니다(메타버스 보기 주소): ${file}`);
    if (names.has(name)) problems.push(`주소 /works/${name}/가 겹칩니다: ${names.get(name)}, ${file}`);
    names.set(name, file);
    const heads = [...body.matchAll(/^## +(.+?) *$/gm)].map((m) => m[1].normalize('NFC'));
    if (heads.join() !== PARTS.join()) {
      problems.push(
        `${file}: 본문은 "## 문제, ## 판단, ## 행동, ## 결과" 네 부분이어야 합니다. 지금: ${heads.join(', ') || '없음'}`,
      );
    }
    return { ...data, file, name, href: `/works/${name}/` };
  });
  stopIf(problems, '작업물');
  return works.sort(byOrder(latest));
}

export const formatPeriod = ({ start, end }: WorkData['period']) => {
  const dots = (s: string) => s.replace('-', '.');
  if (start === end) return dots(start);
  return `${dots(start)} ~ ${end ? dots(end) : '지금'}`;
};
