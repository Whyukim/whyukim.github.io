# whyukim.github.io

프론트엔드 개발자의 공부 기록과 작업물을 담는 개인 사이트입니다. → https://whyukim.github.io

- Astro(정적 사이트) + React 섬(움직이는 부분만) + Tailwind CSS 4
- 페이지 전환: Swup + GSAP ([결정 기록](docs/adr/0001-page-transition.md), [비교 실험](https://github.com/Whyukim/astro-transition-lab))
- GitHub Pages, 서버·데이터베이스 없음

## 개발

```sh
nvm use          # Node 26
pnpm install     # pnpm 11 (package.json packageManager)
pnpm dev
pnpm check:full  # 린트·포맷·타입·단위·빌드·HTML·E2E
```

규칙과 폴더 구조는 [AGENTS.md](AGENTS.md)에 있습니다.

## 라이선스

- 코드: [MIT](LICENSE)
- 글·이미지: [CC BY-NC 4.0](LICENSE-CONTENT.md)
