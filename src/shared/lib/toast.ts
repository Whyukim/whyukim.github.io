// 잠깐 떴다 사라지는 알림. 자리는 BaseLayout의 #toast 하나다(화면 낭독기도 읽는다)
let timer = 0;

export function toast(message: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.dataset.on = '';
  clearTimeout(timer);
  timer = window.setTimeout(() => delete el.dataset.on, 2000);
}

/** 복사하고 됐는지 알린다. 막힌 브라우저에서는 못 했다고 알린다 */
export async function copyText(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    toast('복사하지 못했습니다');
  }
}
