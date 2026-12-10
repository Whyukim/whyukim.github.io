// 종류(feat:, fix:, docs: ...)만 영어, 내용은 한국어
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-case': [0],
  },
};
