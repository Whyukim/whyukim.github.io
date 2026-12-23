import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { reasonToBlock } from './block-bypass.mjs';

const lines = (...l: string[]) => l.join('\n');

describe('막는 명령', () => {
  it.each([
    'git commit --no-verify -m "x"',
    'git commit "--no-verify" -m x',
    'git commit -nm "x"',
    'git commit -an -m x',
    'git -C dir commit -n',
    'git push --no-verify',
    'LEFTHOOK=0 git commit -m x',
    'LEFTHOOK="0" git commit -m x',
    'export LEFTHOOK=false; git commit -m x',
    'env -i LEFTHOOK=0 git commit -m x',
    'env -u FOO LEFTHOOK=0 git commit -m x',
    'if true; then LEFTHOOK=0 git commit -m x; fi',
    'git add . && git commit -m "x" --no-verify',
    'git -c core.hooksPath=/dev/null commit -m x',
    'git push --force',
    'git push origin main -f',
    'git push --force-with-lease',
    'git push origin +main',
    'gh pr merge 3 --admin --merge',
    'git config core.hooksPath /dev/null',
    lines('git push origin main \\', '  --force'),
    lines(`git commit -m "$(cat <<'EOF'`, 'docs: x', 'EOF', ')" -n'),
    // 명령 안의 명령
    `git commit -m "don't" && echo "$(git push --force)" && echo "it's"`,
    lines('git push origin "$(git branch --show-current)" \\', '  --force'),
    'bash -c "git commit --no-verify -m x"',
    'echo "$(git push --force)"',
    'out="$(git commit --no-verify -m "x" 2>&1)"',
    lines('echo $((1<<2))', 'git push --force'),
    // 주석, 안 닫힌 따옴표, heredoc
    lines("# don't skip", 'git commit --no-verify -m "x"'),
    lines("echo 'a", 'git commit --no-verify'),
    lines('cat <<EOF > a.md', "don't", 'EOF', 'git push --force'),
    lines('bash <<EOF', 'git push --force', 'EOF'),
    lines('cat <<EOF | bash', 'git push --force', 'EOF'),
    lines('cat <<EOF', '$(git push --force)', 'EOF'),
    lines(`bash -c "$(cat <<'EOF'`, 'git push --force', 'EOF', ')"'),
  ])('%s', (command) => expect(reasonToBlock(command)).not.toBeNull());
});

describe('그냥 두는 명령', () => {
  it.each([
    'git commit -m "x" | head -n 5',
    'git commit -m "docs: --no-verify를 막는 이유"',
    'git commit -m "docs: \\`git push --force\\` 막는 이유"',
    'git commit -m "x" && grep -n foo file',
    'git commit -am "x"',
    'git commit -uno -m x',
    'git push -u origin harness',
    'git push -n',
    'git log -n 3',
    'echo "마지막 commit: $(git log -n 1 --format=%h)"',
    'git config --get core.hooksPath',
    'git grep -n -- --no-verify docs',
    'source ~/.nvm/nvm.sh && git commit -m "docs: --no-verify를 막는 이유"',
    'gh pr merge 3 --merge',
    'grep -rn "LEFTHOOK=0" docs',
    'echo "$(git status)" && git commit -m "x"',
    lines(`git commit -m "$(cat <<'EOF'`, "docs: git push --force는 왜 안 되나 (don't)", 'EOF', ')"'),
    lines("cat <<'EOF' > a.md", 'git commit --no-verify', 'EOF'),
  ])('%s', (command) => expect(reasonToBlock(command)).toBeNull());
});

describe('훅으로 돌릴 때', () => {
  const run = (input: string) => spawnSync('node', ['scripts/checks/block-bypass.mjs'], { input }).status;
  it('막을 명령이면 2', () => expect(run('{"tool_input":{"command":"git push --force"}}')).toBe(2));
  it('괜찮은 명령이면 0', () => expect(run('{"tool_input":{"command":"git status"}}')).toBe(0));
  it('입력이 깨지면 막는다', () => expect(run('깨진 입력')).toBe(2));
});
