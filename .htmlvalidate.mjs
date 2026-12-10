// HTML 검사. 권장 규칙 묶음에서 아래만 바꾼다.
export default {
  extends: ['html-validate:recommended'],
  // Astro가 첫 섬 바로 앞(본문 안)에 <style>astro-island{...}</style>을 넣는다. 그 자리의 <style>을 허용한다
  elements: ['html5', { style: { flow: true } }],
  rules: {
    // 코드 상자(Expressive Code)가 토큰 색을 style 속성으로 넣는다
    'no-inline-style': 'off',
    // React는 <input/>처럼 닫고, Astro는 <meta>처럼 닫지 않는다. 둘 다 올바른 HTML이다
    'void-style': 'off',
  },
};
