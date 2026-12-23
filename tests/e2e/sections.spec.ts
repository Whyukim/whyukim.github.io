// 섹션 번호표(docs/specs/sections.md)와 실제 화면이 같은지 본다
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const doc = readFileSync('docs/specs/sections.md', 'utf8');
for (const [, title, path, table] of doc.matchAll(/^## (.+?) `(.+?)`\n\n([\s\S]*?)(?=\n## |$(?![\s\S]))/gm)) {
  test(`섹션 번호: ${title}`, async ({ page }) => {
    const rows = [...table.matchAll(/^\| (\d+) +\| `(.+?)`.*\| `(.+?)` +\|$/gm)];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.map((r) => Number(r[1]))).toEqual(rows.map((_, i) => i + 1));
    for (const [, , , file] of rows) expect(existsSync(`src/features/${file}`), file).toBe(true);
    await page.goto(`${path}?sections`);
    const names = await page.locator('[data-section]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.section));
    expect(names).toEqual(rows.map((r) => r[2]));
    await expect(page.locator('.section-label')).toHaveText(rows.map((r) => `${r[1]}. ${r[2]}`));
  });
}
