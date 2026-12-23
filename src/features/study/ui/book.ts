// 책 색은 책장에 놓인 순서대로 셋을 돌려 쓴다. 책장과 시리즈 표지가 같은 색이어야 이어져 보인다
import type { Series, Study } from '../lib/study';

const COLORS = [
  'bg-grad bg-origin-border text-on-grad border-transparent',
  'bg-ink text-bg border-ink',
  'bg-soft text-ink border-line',
];
export const bookColor = (study: Study, series: Series) =>
  COLORS[study.folders.get(series.folder)!.series.indexOf(series) % COLORS.length];
