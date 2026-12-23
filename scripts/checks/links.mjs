// 빌드 결과의 사이트 안 링크 검사: 가리키는 파일과 #제목이 진짜 있는지 본다. 바깥 링크는 매주 따로 본다(links.yml)
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';

const root = process.argv[2] ?? 'dist-sample';
const site = 'https://whyukim.github.io';
const files = globSync('**/*.html', { cwd: root });
if (!files.length) {
  console.error(`${root}에 볼 화면이 없습니다. 먼저 빌드하세요`);
  process.exit(1);
}
const decode = (s) => s.replaceAll('&#38;', '&').replaceAll('&amp;', '&');
const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file))
    ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))));
  return ids.get(file);
};
const bad = [];
let count = 0;
for (const file of files) {
  const here = `${site}/${file.replace(/index\.html$/, '')}`;
  const html = readFileSync(`${root}/${file}`, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  const found = [...html.matchAll(/\s(?:href|src|content)="([^"]*)"/g)].map((m) => decode(m[1]));
  for (const link of new Set(found.filter((l) => /^(\/|#|\.|https:\/\/whyukim\.github\.io)/.test(l)))) {
    count++;
    const url = new URL(link, here);
    const path = decodeURIComponent(url.pathname);
    const target = root + (path.endsWith('/') ? `${path}index.html` : path);
    if (!existsSync(target) || !statSync(target).isFile()) bad.push(`${file}: ${link} (없는 주소)`);
    else if (url.hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(url.hash.slice(1))))
      bad.push(`${file}: ${link} (없는 제목)`);
  }
}
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
console.log(`사이트 안 링크 ${count}개 확인`);
