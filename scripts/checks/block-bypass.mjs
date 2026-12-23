// Claude Code PreToolUse 훅(Bash): 검사를 건너뛰거나 되돌릴 수 없는 git 명령을 막는다.
// 막는 것: --no-verify, commit -n, LEFTHOOK=0, core.hooksPath 바꾸기, force push, gh pr merge --admin
//
// 실수를 막는 장치다. 셸 문법을 다 따라가지 않는다.
// - 글로만 쓰이는 것이 확실한 heredoc은 빼고 본다
// - $(…), 백틱, bash -c처럼 헷갈리는 것이 남으면 글자만 거칠게 찾아 막는다(막는 쪽)
// - 단순한 명령이면 낱말로 나눠 정확히 본다(따옴표 안의 커밋 메시지는 막지 않는다)
import { pathToFileURL } from 'node:url';

const SHELL = /(^|[\s/;&|(])(bash|sh|zsh|eval|xargs)(?=\s|$)/;
const ROUGH = [
  /--no-veri/,
  /LEFTHOOK=["']?(0|false)/i,
  /core\.hookspath/i,
  /\bgit\b[^;&|\n]*\scommit\b[^;&|\n]*\s-[a-zA-Z]*n[a-zA-Z]*(\s|$)/,
  /\bgit\b[^;&|\n]*\spush\b[^;&|\n]*\s(--force|--mirror|-[a-zA-Z]*f|\+\S)/,
  /\bmerge\b[^;&|\n]*--admin/,
];

/** 글로만 쓰이는 heredoc 본문을 뺀다. 셸로 가거나 안에서 명령이 도는 것은 그대로 둔다 */
function dropPlainHeredocs(text) {
  return text.replace(
    /^([^\n]*?)<<-?[ \t]*(['"]?)([\w.-]+)\2([^\n]*)\n([\s\S]*?)^[ \t]*\3[ \t]*$/gm,
    (all, before, quote, _end, after, body) => {
      const line = before + after;
      const runs = SHELL.test(line) || line.includes('|') || (!quote && /\$\(|`/.test(body));
      return runs || line.includes('$((') ? all : `${before} ${after}`;
    },
  );
}

/** 단순한 명령을 낱말로 나눈다. 못 나누면 null */
function toCommands(text) {
  const commands = [[]];
  // 낱말 | 끊는 글자 | 주석. 낱말은 따옴표 덩어리와 이스케이프를 품을 수 있다
  const token = /\\\n|[ \t\r]+|(#[^\n]*)|([;&|\n()]+)|((?:\\[\s\S]|'[^']*'|"(?:\\[\s\S]|[^"\\])*"|[^\s;&|()'"\\])+)/y;
  while (token.lastIndex < text.length) {
    const m = token.exec(text);
    if (!m) return null;
    if (m[2]) commands.push([]);
    if (m[3]) commands.at(-1).push(m[3]);
  }
  return commands;
}
const unquote = (w) => w.replace(/'([^']*)'|"((?:\\[\s\S]|[^"\\])*)"|\\([\s\S])/g, (_, a, b, c) => a ?? b ?? c);

// commit 짧은 옵션 가운데 값을 받는 것. S와 u는 붙은 값만 받는다
const VALUE_FLAGS = 'mFCctSu';

function commitSkipsHooks(args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') return false;
    if (/^--no-veri/.test(a)) return true;
    if (/^--(message|file|author|date|template|reuse-message|reedit-message)$/.test(a)) i++;
    if (!/^-[a-zA-Z]/.test(a)) continue;
    const value = [...a].findIndex((c, k) => k > 0 && VALUE_FLAGS.includes(c));
    if (a.slice(1, value < 0 ? undefined : value).includes('n')) return true;
    if (value === a.length - 1 && !'Su'.includes(a[value])) i++;
  }
  return false;
}

/** 막아야 하면 이유를, 아니면 null을 돌려준다 */
export function reasonToBlock(input) {
  // 줄 이어 쓰기는 한 줄로, 글만 담은 "$(cat <<'EOF' … )"는 빈 글로 본다
  const text = dropPlainHeredocs(input.replace(/\\\n/g, ' ')).replace(/\$\(\s*cat\s*\)/g, '');
  const commands = toCommands(text);
  // 작은따옴표 안과 이스케이프한 글자는 실행되지 않으니 빼고, 명령 안의 명령이 있는지 본다
  const live = text.replace(/\\[\s\S]/g, '').replace(/("[^"]*")|'[^']*'/g, '$1');
  if (!commands || /\$\(|`|<<|<\(/.test(live) || SHELL.test(live)) {
    return ROUGH.some((r) => r.test(text)) ? '헷갈리는 모양 안에 막는 명령이 있음. 단순한 명령으로 나눠 쓰세요' : null;
  }
  for (const raw of commands) {
    if (raw.some((w) => /^LEFTHOOK=["']?(0|false)/i.test(w))) return '커밋 전 검사 끄기(LEFTHOOK)';
    const words = raw.map(unquote);
    const gh = words.findIndex((w) => /(^|\/)gh$/.test(w));
    if (gh >= 0 && words.includes('merge') && words.includes('--admin')) return '보호 규칙을 건너뛰는 합치기(--admin)';
    const git = words.findIndex((w) => /(^|\/)git$/.test(w));
    if (git < 0) continue;
    if (words.slice(git).some((w) => /^core\.hookspath/i.test(w)) && !words.includes('--get'))
      return '검사 훅 자리 바꾸기(core.hooksPath)';
    let i = git + 1;
    while (words[i]?.startsWith('-')) i += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(words[i]) ? 2 : 1;
    if (/^(grep|log|show|diff|blame|status)$/.test(words[i])) continue; // 읽기만 하는 명령
    const args = words.slice(i + 1);
    if (words[i] === 'commit' ? commitSkipsHooks(args) : args.some((a) => /^--no-veri/.test(a)))
      return '검사 건너뛰기(--no-verify, -n)';
    if (words[i] === 'push' && args.some((a) => /^(--force|--mirror|-[a-zA-Z]*f|\+)/.test(a))) return 'force push';
  }
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let command;
  try {
    let raw = '';
    for await (const chunk of process.stdin) raw += chunk;
    command = JSON.parse(raw).tool_input.command;
    if (typeof command !== 'string') throw new Error();
  } catch {
    console.error('훅 입력을 읽지 못해 막았습니다.');
    process.exit(2);
  }
  const reason = reasonToBlock(command);
  if (reason) {
    console.error(`막은 명령: ${reason}. 검사가 실패하면 원인을 고칩니다.`);
    process.exit(2);
  }
}
