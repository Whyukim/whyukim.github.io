// 주소와 제목 링크에 쓰는 이름을 만드는 함수. 이 파일 하나만 쓴다(명세: docs/specs/study/content.md).

/** NFC로 통일, 소문자, 띄어쓰기는 하이픈, 괄호와 특수문자는 뺌. 한글은 그대로 */
export function toSlug(name: string): string {
  return name
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s-]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** order가 있는 것이 먼저(작은 수부터), 나머지는 rest로 정한다 */
export function byOrder<T extends { order?: number }>(rest: (a: T, b: T) => number) {
  return (a: T, b: T) => {
    if (a.order !== undefined && b.order !== undefined) return a.order - b.order || rest(a, b);
    if (a.order !== undefined) return -1;
    if (b.order !== undefined) return 1;
    return rest(a, b);
  };
}

/** 모은 문제를 한 번에 알리고 빌드를 멈춘다 */
export function stopIf(problems: string[], where: string) {
  if (problems.length) throw new Error(`${where}에 고칠 것이 있습니다.\n${problems.map((p) => `- ${p}`).join('\n')}`);
}
