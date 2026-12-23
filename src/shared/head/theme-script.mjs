// 화면이 그려지기 전에 테마와 움직임 설정을 붙여 깜빡임을 막는 인라인 스크립트.
// 저장소를 못 쓰는 브라우저에서도 운영체제 설정은 따른다.
export const THEME_SCRIPT = `(function(){var g=function(k){try{return localStorage.getItem(k)}catch(e){return null}},q=function(s){return matchMedia(s).matches},r=document.documentElement,t=g('site:theme'),m=g('site:motion');r.classList.toggle('dark',t==='dark'||(t!=='light'&&q('(prefers-color-scheme: dark)')));r.dataset.m=/^(on|reduce|off)$/.test(m)?m:q('(prefers-reduced-motion: reduce)')?'reduce':'on'})();`;
