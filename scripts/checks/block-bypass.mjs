// Claude Code PreToolUse 훅(Bash): 검사를 건너뛰거나 되돌릴 수 없는 git 명령을 막는다.
// 막는 것: --no-verify, commit -n, LEFTHOOK=0, core.hooksPath 바꾸기, force push, gh pr merge --admin
// 입력을 읽지 못하면 막는다(고장 나면 막는 쪽).
import { pathToFileURL } from 'node:url';

/**
 * 따옴표, 주석, heredoc을 지키며 명령을 나눈다.
 * commands: 명령마다 낱말 목록 / nested: 따로 봐야 할 글(큰따옴표 안의 $(…), 셸에 넘기는 heredoc) / open: 따옴표가 안 닫힘
 */
export function splitCommands(text) {
  const commands = [];
  const nested = [];
  let heredocs = [];
  let words = [];
  let word = '';
  let has = false;
  let quote = '';
  let quoted = '';
  const endWord = () => {
    if (has) words.push(word);
    word = '';
    has = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push(words);
    words = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) {
        if (quote === '"') for (const m of quoted.matchAll(/\$\(([\s\S]*)\)|`([^`]*)`/g)) nested.push(m[1] ?? m[2]);
        quote = '';
      } else {
        const next = c === '\\' && quote === '"' && i + 1 < text.length ? text[++i] : c;
        word += next;
        quoted += next;
      }
    } else if (c === '"' || c === "'") {
      quote = c;
      quoted = '';
      has = true;
    } else if (c === '\\' && i + 1 < text.length) {
      if (text[++i] !== '\n') {
        word += text[i];
        has = true;
      }
    } else if (c === '#' && !has) {
      while (i + 1 < text.length && text[i + 1] !== '\n') i++;
    } else if (text.startsWith('<<<', i)) {
      endWord();
      i += 2;
    } else if (text.startsWith('<<', i)) {
      const m = /^<<(-?)\s*(?:'([^'\n]+)'|"([^"\n]+)"|\\?([\w.-]+))/.exec(text.slice(i));
      endWord();
      if (m) heredocs.push({ end: m[2] ?? m[3] ?? m[4], tabs: m[1] === '-', shell: words.some(isShell) });
      i += (m?.[0].length ?? 2) - 1;
    } else if (c === '\n') {
      endCommand();
      for (const h of heredocs) {
        const body = [];
        while (i + 1 < text.length) {
          const stop = text.indexOf('\n', i + 1);
          const line = text.slice(i + 1, stop < 0 ? text.length : stop);
          i = stop < 0 ? text.length : stop;
          if ((h.tabs ? line.replace(/^\t+/, '') : line) === h.end) break;
          body.push(line);
        }
        if (h.shell) nested.push(body.join('\n'));
      }
      heredocs = [];
    } else if (/[;&|()`]/.test(c)) endCommand();
    else if (/\s/.test(c)) endWord();
    else {
      word += c;
      has = true;
    }
  }
  endCommand();
  return { commands, nested, open: quote !== '' };
}

const isShell = (w) => /(^|\/)(bash|sh|zsh|eval)$/.test(w);
// 명령 앞에 올 수 있는 말. 이 뒤에 온 LEFTHOOK=0도 값으로 듣는다
const BEFORE_COMMAND = /^(export|env|command|exec|nohup|time|then|do|else|elif|if|while|until|!|\{|-.*|\w+=.*)$/;
// 따옴표가 안 닫혀 나눌 수 없을 때 쓰는 거친 검사(막는 쪽)
const ROUGH =
  /--no-veri|LEFTHOOK=(0|false)|core\.hookspath|commit\s+(\S+\s+)*-[a-z]*n|push\s+(\S+\s+)*(--force|-f\b|\+)|--admin/i;

const VALUE_FLAGS = 'mFCctSu'; // 뒤 글자나 다음 낱말을 값으로 받는 commit 짧은 옵션(S, u는 붙은 값만)

function commitSkipsHooks(args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') return false;
    if (/^-[a-zA-Z]/.test(a)) {
      for (let k = 1; k < a.length; k++) {
        if (a[k] === 'n') return true;
        if (VALUE_FLAGS.includes(a[k])) {
          if (k === a.length - 1 && !'Su'.includes(a[k])) i++;
          break;
        }
      }
    } else if (/^--(message|file|author|date|template|reuse-message|reedit-message)$/.test(a)) i++;
    else if (/^--no-veri/.test(a)) return true;
  }
  return false;
}

/** 막아야 하면 이유를, 아니면 null을 돌려준다 */
export function reasonToBlock(text) {
  const { commands, nested, open } = splitCommands(text);
  if (open && ROUGH.test(text)) return '따옴표가 닫히지 않아 확인할 수 없는 명령';
  for (const inner of nested) {
    const reason = reasonToBlock(inner);
    if (reason) return reason;
  }
  for (const words of commands) {
    // 명령 앞(LEFTHOOK=0 git …)이나 export, env 뒤에 온 값만 본다
    for (const w of words) {
      if (/^LEFTHOOK=(0|false)$/i.test(w)) return '커밋 전 검사를 끄는 값(LEFTHOOK)';
      if (!BEFORE_COMMAND.test(w)) break;
    }
    const shell = words.findIndex(isShell);
    if (shell >= 0) {
      for (const w of words.slice(shell + 1)) {
        const inner = /\s/.test(w) ? reasonToBlock(w) : null;
        if (inner) return inner;
      }
    }
    const gh = words.findIndex((w) => /(^|\/)gh$/.test(w));
    if (gh >= 0 && words.includes('merge') && words.includes('--admin')) return '보호 규칙을 건너뛰는 합치기(--admin)';
    const git = words.findIndex((w) => /(^|\/)git$/.test(w));
    if (git < 0) continue;
    if (words.slice(git).some((w) => /^core\.hookspath/i.test(w))) return '검사 훅 자리 바꾸기(core.hooksPath)';
    let i = git + 1;
    while (words[i]?.startsWith('-')) i += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(words[i]) ? 2 : 1;
    const args = words.slice(i + 1);
    if (words[i] === 'commit') {
      if (commitSkipsHooks(args)) return '커밋 전 검사 건너뛰기(--no-verify, -n)';
    } else if (args.some((a) => /^--no-veri/.test(a))) return '검사 건너뛰기(--no-verify)';
    if (words[i] === 'push' && args.some((a) => /^--(force|mirror)/.test(a) || /^-[a-zA-Z]*f/.test(a) || /^\+/.test(a)))
      return 'force push';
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
