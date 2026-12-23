// 사이트 전체에서 쓰는 값. 사이트 주소는 여기가 아니라 astro.config.mjs의 site 한 줄이다.
export const SITE_NAME = 'whyukim';
export const SITE_DESCRIPTION = '프론트엔드 개발자의 공부 기록과 작업물';
export const GITHUB_URL = 'https://github.com/Whyukim';
/** 공개 전에는 검색에 나오지 않게 한다. 순서표 16번(launch)에서 true로 바꾼다 */
export const IS_PUBLIC = false;
/** 시험용 글을 읽을지. 개발 서버와 `pnpm build:sample`에서만 참이다 */
export const USE_SAMPLE = import.meta.env.DEV || import.meta.env.PUBLIC_CONTENT === 'sample';
