import { describe, expect, it } from 'vitest';
import { areaOf } from './area';

describe('areaOf', () => {
  it('첫 칸이 영역이다', () => {
    expect(areaOf('/study/js/closure/')).toBe('study');
    expect(areaOf('/works/space/')).toBe('works');
  });
  it('루트는 home', () => {
    expect(areaOf('/')).toBe('home');
  });
  it('base 경로를 뺀다', () => {
    expect(areaOf('/lab/study/', '/lab/')).toBe('study');
  });
});
