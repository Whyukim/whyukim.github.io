// 링크 미리보기 그림(1200×630)을 빌드 때 만든다. 글꼴은 Pretendard를 그대로 쓴다
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { SITE_NAME } from '../config';

const require = createRequire(`${process.cwd()}/package.json`);
const font = (name: string) => readFileSync(require.resolve(`pretendard/dist/web/static/woff/Pretendard-${name}.woff`));
const fonts = [
  { name: 'Pretendard', weight: 600 as const, data: font('SemiBold') },
  { name: 'Pretendard', weight: 800 as const, data: font('ExtraBold') },
];
const logo = `data:image/svg+xml;base64,${readFileSync('public/favicon.svg').toString('base64')}`;

type Node = { type: string; props: Record<string, unknown> };
const box = (style: Record<string, unknown>, children?: unknown, type = 'div'): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});
const image = (size: number, style = {}): Node => ({ type: 'img', props: { src: logo, width: size, height: size, style } });

export async function renderOg({ label, title }: { label: string; title: string }): Promise<Uint8Array<ArrayBuffer>> {
  const tree = box(
    {
      width: 1200,
      height: 630,
      padding: 72,
      flexDirection: 'column',
      background: '#fff',
      color: '#141414',
      fontFamily: 'Pretendard',
    },
    [
      box({ fontSize: 32, fontWeight: 600, color: '#4A4A4A' }, label),
      // 제목이 길어도 로고와 겹치지 않게 세 줄까지만 보인다
      box(
        {
          display: 'block',
          lineClamp: 3,
          marginTop: 18,
          maxWidth: 900,
          fontSize: 76,
          fontWeight: 800,
          lineHeight: 1.25,
          wordBreak: 'keep-all',
        },
        title,
      ),
      box({ marginTop: 'auto', alignItems: 'center', gap: 18, fontSize: 36, fontWeight: 800 }, [image(64), SITE_NAME]),
      image(380, { position: 'absolute', right: -40, bottom: -90 }),
    ],
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts });
  return new Uint8Array(new Resvg(svg).render().asPng());
}
