// 공부 영역의 공개 창구
export { default as FolderView } from './views/FolderView.astro';
export { default as PostView } from './views/PostView.astro';
export { default as SeriesView } from './views/SeriesView.astro';
export { getStudy } from './lib/load';
export { trail } from './lib/study';
export type { Folder, Post, Series, Study } from './lib/study';
