// 링크 미리보기 그림. 글과 프로젝트는 제목을 넣고, 나머지 화면은 default 하나를 같이 쓴다
import type { APIRoute } from 'astro';
import { getStudy, trail } from '../../features/study';
import { getWorks } from '../../features/works';
import { renderOg } from '../../shared/og/render';

export async function getStaticPaths() {
  const [study, works] = await Promise.all([getStudy(), getWorks()]);
  const page = (path: string, label: string, title: string) => ({ params: { path }, props: { label, title } });
  return [
    page('default', '개인 사이트', '컴퓨터 속을 여행하는 개발자'),
    ...study.posts.map((p) =>
      page(
        `study/${p.path}`,
        trail(study, p.folder)
          .map((f) => f.title)
          .join(' › '),
        p.title,
      ),
    ),
    ...works.map((w) => page(`works/${w.name}`, '작업물', w.title)),
  ];
}

export const GET: APIRoute<{ label: string; title: string }> = async ({ props }) =>
  new Response(await renderOg(props), { headers: { 'Content-Type': 'image/png' } });
