// 작업물 영역의 공개 창구
export { default as ProjectView } from './views/ProjectView.astro';
export { default as WorksView } from './views/WorksView.astro';
export { getWorks, type WorkItem } from './lib/load';
