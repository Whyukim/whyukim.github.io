// Claude Code PreToolUse 훅(Bash): 검사를 건너뛰거나 되돌릴 수 없는 git 명령을 막는다.
// 막는 것: --no-verify, commit -n, LEFTHOOK=0, core.hooksPath 바꾸기, force push, gh pr merge --admin
// 입력을 읽지 못하면 막는다(고장 나면 막는 쪽).
import { pathToFileURL } from 'node:url';

/** 따옴표를 지키며 명령을 나눈다. 돌려주는 값: 명령마다 낱말 목록 */
export function splitCommands(text) {
  const commands = [];
  let words = [];
  let word = '';
  let has = false;
  let quote = '';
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
      if (c === quote) quote = '';
      else if (c === '\\' && quote === '"' && i + 1 < text.length) word += text[++i];
      else word += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      has = true;
    } else if (c === '\\' && i + 1 < text.length) {
      if (text[++i] !== '\n') {
        word += text[i];
        has = true;
      }
    } else if (/[;&|\n()`]/.test(c)) endCommand();
    else if (/\s/.test(c)) endWord();
    else {
      word += c;
      has = true;
    }
  }
  endCommand();
  return commands;
}

const VALUE_FLAGS = 'mFCctS'; // 뒤 글자나 다음 낱말을 값으로 받는 commit 짧은 옵션

function commitSkipsHooks(args) {
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') return false;
    if (/^-[a-zA-Z]/.test(a)) {
      for (let k = 1; k < a.length; k++) {
        if (a[k] === 'n') return true;
        if (VALUE_FLAGS.includes(a[k])) {
          if (k === a.length - 1 && a[k] !== 'S') i++;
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
  for (const words of splitCommands(text)) {
    // 명령 앞(LEFTHOOK=0 git …)이나 export, env 뒤에 온 값만 본다
    for (const w of words) {
      if (/^LEFTHOOK=(0|false)$/i.test(w)) return '커밋 전 검사를 끄는 값(LEFTHOOK)';
      if (!/^(export|env|\w+=.*)$/.test(w)) break;
    }
    const shell = words.findIndex((w) => /(^|\/)(bash|sh|zsh|eval)$/.test(w));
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
