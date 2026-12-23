// 글 본문을 HTML로 바꿀 때 거치는 처리(Sätteri hast 플러그인).
// - 제목 id를 주소와 같은 함수로 만들고 링크를 붙임 - 바깥 링크 표시 - 넓은 표를 상자에 넣음 - 스크립트 막음
import { toSlug } from '../lib/slug.ts';

const NO_SCRIPT = '글 안에는 <script>를 쓸 수 없습니다. 움직이는 예제는 MDX 컴포넌트로 만드세요.';

export function prosePlugin() {
  return () => {
    const used = new Map();
    return {
      name: 'site-prose',
      raw(node) {
        if (/<script[\s>]/i.test(node.value)) throw new Error(NO_SCRIPT);
      },
      element: [
        {
          filter: ['script'],
          visit() {
            throw new Error(NO_SCRIPT);
          },
        },
        {
          filter: ['h2', 'h3', 'h4'],
          visit(node, ctx) {
            const text = ctx.textContent(node);
            const base = toSlug(text) || 'section';
            const n = used.get(base) ?? 0;
            used.set(base, n + 1);
            const id = n ? `${base}-${n}` : base;
            ctx.setProperty(node, 'id', id);
            ctx.appendChild(node, {
              type: 'element',
              tagName: 'a',
              properties: { href: `#${id}`, className: ['heading-link'], ariaLabel: `${text} 링크 복사` },
              children: [],
            });
          },
        },
        {
          filter: ['a'],
          visit(node, ctx) {
            if (!/^https?:/.test(String(node.properties?.href ?? ''))) return;
            ctx.appendChild(node, {
              type: 'element',
              tagName: 'span',
              properties: { className: ['external-mark'] },
              children: [{ type: 'text', value: '(바깥 링크)' }],
            });
          },
        },
        {
          filter: ['table'],
          visit(node, ctx) {
            ctx.wrapNode(node, {
              type: 'element',
              tagName: 'div',
              properties: { className: ['table-box'], tabIndex: 0, role: 'group', ariaLabel: '표' },
              children: [],
            });
          },
        },
      ],
    };
  };
}
