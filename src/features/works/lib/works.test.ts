import { describe, expect, it } from 'vitest';
import { buildWorks, formatPeriod } from './works';

const BODY = '## 문제\n\n가\n\n## 판단\n\n나\n\n## 행동\n\n다\n\n## 결과\n\n라\n';
const work = (file: string, data: { start?: string; end?: string; order?: number } = {}, body = BODY) => ({
  file,
  body,
  data: { period: { start: data.start ?? '2026-01', end: data.end }, order: data.order },
});

describe('작업물', () => {
  it('order가 먼저, 나머지는 끝난 때가 최근인 순서', () => {
    const list = buildWorks([
      work('old.md', { end: '2024-01' }),
      work('new.md', { end: '2026-01' }),
      work('now.md'),
      work('first.md', { order: 1, end: '2020-01' }),
    ]);
    expect(list.map((w) => w.name)).toEqual(['first', 'now', 'new', 'old']);
    expect(list[0].href).toBe('/works/first/');
  });
  it('이름이 space면 멈춘다', () => expect(() => buildWorks([work('Space.md')])).toThrow('space는 쓸 수 없습니다'));
  it('네 부분이 빠지면 멈춘다', () =>
    expect(() => buildWorks([work('a.md', {}, BODY.replace('## 결과', '결과'))])).toThrow('네 부분'));
  it('주소가 겹치면 멈춘다', () => expect(() => buildWorks([work('A b.md'), work('a-b.md')])).toThrow('겹칩니다'));
  it('기간을 보여 준다', () => {
    expect(formatPeriod({ start: '2026-11', end: '2026-12' })).toBe('2026.11 ~ 2026.12');
    expect(formatPeriod({ start: '2026-11' })).toBe('2026.11 ~ 지금');
    expect(formatPeriod({ start: '2026-11', end: '2026-11' })).toBe('2026.11');
  });
});
