import { describe, expect, it } from 'vitest';
import { reasonToBlock } from './block-bypass.mjs';

describe('막는 명령', () => {
  it.each([
    'git commit --no-verify -m "x"',
    'git commit -nm "x"',
    'git commit -an -m x',
    'git -C dir commit -n',
    'git push --no-verify',
    'LEFTHOOK=0 git commit -m x',
    'export LEFTHOOK=false; git commit -m x',
    'git add . && git commit -m "x" --no-verify',
    'bash -c "git commit --no-verify -m x"',
    'git -c core.hooksPath=/dev/null commit -m x',
    'git push --force',
    'git push origin main -f',
    'git push --force-with-lease',
    'git push origin +main',
    'gh pr merge 3 --admin --merge',
    '# don\'t skip\ngit commit --no-verify -m "x"',
    "cat <<EOF > a.md\ndon't\nEOF\ngit push --force",
    'bash <<EOF\ngit push --force\nEOF',
    'if true; then LEFTHOOK=0 git commit -m x; fi',
    'env -i LEFTHOOK=0 git commit -m x',
    'echo "$(git push --force)"',
    "echo 'a\ngit commit --no-verify",
  ])('%s', (command) => expect(reasonToBlock(command)).not.toBeNull());
});

describe('그냥 두는 명령', () => {
  it.each([
    'git commit -m "x" | head -n 5',
    'git commit -m "docs: --no-verify를 막는 이유"',
    'git commit -m "x" && grep -n foo file',
    'git commit -am "x"',
    'git push -u origin harness',
    'git push -n',
    'git commit -uno -m x',
    "git commit -m \"$(cat <<'EOF'\ndocs: git push --force는 왜 안 되나 (don't)\nEOF\n)\"",
    "cat <<'EOF' > a.md\ngit commit --no-verify\nEOF",
    'git log -n 3',
    'gh pr merge 3 --merge',
    'grep -rn "LEFTHOOK=0" docs',
  ])('%s', (command) => expect(reasonToBlock(command)).toBeNull());
});
