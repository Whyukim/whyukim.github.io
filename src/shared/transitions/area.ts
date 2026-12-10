// 주소에서 영역 이름을 뽑는다(DOM 없이 도는 순수 함수, 단위 테스트 대상).
// "/study/js/closure/" → "study", "/" → "home"
export function areaOf(pathname: string, base = '/'): string {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return rest.split('/').filter(Boolean)[0] ?? 'home';
}
