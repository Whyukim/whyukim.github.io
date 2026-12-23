# 섹션 번호표

화면은 위에서부터 번호가 붙은 섹션을 이어 붙인 것이다(docs/adr/0002). 고칠 때는 "메인 2번을 ○○로"처럼 화면 이름과 번호로 말한다.

- 이 표가 실제 화면과 다르면 테스트가 실패한다(`tests/e2e/sections.spec.ts`)
- 화면에서 번호를 보려면 시험용 판이나 개발 서버에서 주소 끝에 `?sections`를 붙인다. 끌 때는 `?sections=off`
- 내용이 없으면 나오지 않는 섹션이 있다. 그때는 뒤 번호가 당겨지지 않는다. 이 표의 번호로 말한다
- 파일은 `src/features/` 아래에 있다. 순서는 각 영역의 `views/`에서 바꾼다

## 메인 `/`

| 번호 | 이름                  | 보이는 것                         | 움직임                  | 파일                                |
| ---- | --------------------- | --------------------------------- | ----------------------- | ----------------------------------- |
| 1    | `home/hero`           | 한 줄 소개, 입구 두 개, 3D 캐릭터 | `zoom-away`             | `home/sections/Hero.astro`          |
| 2    | `home/fields`         | 공부 분야마다 한 문장             | `sentences`             | `home/sections/Fields.astro`        |
| 3    | `home/path`           | 지나온 길                         | `draw-line`, `slide-in` | `home/sections/Path.astro`          |
| 4    | `home/recent-posts`   | 최근 글 3개                       | `pop-in`                | `home/sections/RecentPosts.astro`   |
| 5    | `home/featured-works` | 대표 작업                         | `grow-and-pan`          | `home/sections/FeaturedWorks.astro` |
| 6    | `home/goodbye`        | 끝인사, 손 흔드는 캐릭터          | -                       | `home/sections/Goodbye.astro`       |

## 공부 폴더 `/study/웹/`

| 번호 | 이름               | 보이는 것              | 움직임 | 파일                               |
| ---- | ------------------ | ---------------------- | ------ | ---------------------------------- |
| 1    | `study/intro`      | 상위 경로, 제목, 소개  | -      | `study/sections/FolderIntro.astro` |
| 2    | `study/subfolders` | 하위 폴더 버튼         | -      | `study/sections/Subfolders.astro`  |
| 3    | `study/shelf`      | 책장(시리즈가 있을 때) | -      | `study/sections/Shelf.astro`       |
| 4    | `study/posts`      | 글 카드                | -      | `study/sections/PostGrid.astro`    |

## 글 `/study/웹/전환-라이브러리/`

| 번호 | 이름               | 보이는 것                        | 움직임 | 파일                             |
| ---- | ------------------ | -------------------------------- | ------ | -------------------------------- |
| 1    | `study/post-head`  | 상위 경로, 제목, 링크 복사, 날짜 | -      | `study/sections/PostHead.astro`  |
| 2    | `study/series-box` | 시리즈 목록 상자(시리즈 글일 때) | -      | `study/sections/SeriesBox.astro` |
| 3    | `study/post-body`  | 본문                             | -      | `study/sections/PostBody.astro`  |
| 4    | `study/post-nav`   | 이전·다음 글                     | -      | `study/sections/PostNav.astro`   |

## 시리즈 `/study/웹/series/페이지-전환/`

| 번호 | 이름                 | 보이는 것                 | 움직임 | 파일                               |
| ---- | -------------------- | ------------------------- | ------ | ---------------------------------- |
| 1    | `study/series-cover` | 표지, 이름, 처음부터 읽기 | -      | `study/sections/SeriesCover.astro` |
| 2    | `study/series-posts` | 순서대로 놓인 글          | -      | `study/sections/SeriesPosts.astro` |

## 작업물 목록 `/works/`

| 번호 | 이름          | 보이는 것          | 움직임 | 파일                              |
| ---- | ------------- | ------------------ | ------ | --------------------------------- |
| 1    | `works/intro` | 제목               | -      | `works/sections/WorksIntro.astro` |
| 2    | `works/grid`  | 종류 거르기와 카드 | -      | `works/sections/WorksGrid.astro`  |

## 프로젝트 `/works/transition-lab/`

| 번호 | 이름                 | 보이는 것                               | 움직임    | 파일                                |
| ---- | -------------------- | --------------------------------------- | --------- | ----------------------------------- |
| 1    | `works/project-head` | 이름, 요약, 기간, 역할, 기술            | -         | `works/sections/ProjectHead.astro`  |
| 2    | `works/story`        | 문제 → 판단 → 행동 → 결과와 바뀌는 그림 | -         | `works/sections/Story.astro`        |
| 3    | `works/metrics`      | 수치(있을 때)                           | `rise-in` | `works/sections/Metrics.astro`      |
| 4    | `works/gallery`      | 작업 이미지(있을 때)                    | -         | `works/sections/Gallery.astro`      |
| 5    | `works/links`        | 바깥 링크, 목록으로                     | -         | `works/sections/ProjectLinks.astro` |

## 소개 `/about/`

| 번호 | 이름            | 보이는 것                 | 움직임 | 파일                           |
| ---- | --------------- | ------------------------- | ------ | ------------------------------ |
| 1    | `about/profile` | 한 줄 소개, 짧은 글, 링크 | -      | `about/sections/Profile.astro` |

## 없는 주소 `/no-such-page/`

| 번호 | 이름        | 보이는 것                  | 움직임 | 파일                       |
| ---- | ----------- | -------------------------- | ------ | -------------------------- |
| 1    | `lost/lost` | 길 잃은 캐릭터, 안내, 입구 | -      | `lost/sections/Lost.astro` |
