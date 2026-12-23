// public/favicon.svg 하나에서 파비콘과 홈 화면 아이콘을 만든다. 로고를 바꾸면 `pnpm icons`를 다시 돌린다.
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const svg = readFileSync('public/favicon.svg', 'utf8');
const square = svg.replace('rx="16"', 'rx="0"'); // 홈 화면 아이콘은 운영체제가 모서리를 깎는다
const png = (source, width) => new Resvg(source, { fitTo: { mode: 'width', value: width } }).render().asPng();

writeFileSync('public/apple-touch-icon.png', png(square, 180));
writeFileSync('public/icon-192.png', png(square, 192));
writeFileSync('public/icon-512.png', png(square, 512));

// ICO: 머리 6바이트 + 그림마다 16바이트 + PNG 그대로
const images = [16, 32, 48].map((size) => ({ size, data: png(svg, size) }));
const head = Buffer.alloc(6 + images.length * 16);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(images.length, 4);
let offset = head.length;
images.forEach(({ size, data }, i) => {
  const at = 6 + i * 16;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(data.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += data.length;
});
writeFileSync('public/favicon.ico', Buffer.concat([head, ...images.map((x) => x.data)]));
