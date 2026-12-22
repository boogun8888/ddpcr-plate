// 화면 언어: ?lang=en|ko → 저장한 선택 → 브라우저 언어(한국어가 아니면 영어)
// build.mjs가 소스의 한국어 문자열을 __L('…'), 템플릿을 __Lt`…`로 감싼다. 사전은 i18n/en.json.
import EN from './i18n/en.json';

const KEY = 'ddpcr-lang';
function pick() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'ko') return q;
  } catch { /* 주소를 못 읽는 보기 화면 */ }
  try {
    const s = localStorage.getItem(KEY);
    if (s === 'en' || s === 'ko') return s;
  } catch { /* 저장 못 하는 보기 화면 */ }
  return /^ko\b/i.test((typeof navigator !== 'undefined' && navigator.language) || 'ko') ? 'ko' : 'en';
}

export const LANG = pick();
const missing = new Set();
if (typeof window !== 'undefined') window.__i18nMissing = missing;

export function __L(s) {
  if (LANG === 'ko') return s;
  const e = EN[s];
  if (e == null) { missing.add(s); return s; }
  return e;
}

export function __Lt(strs, ...v) {
  const join = () => { let o = strs[0]; for (let i = 0; i < v.length; i++) o += v[i] + strs[i + 1]; return o; };
  if (LANG === 'ko') return join();
  let k = strs[0];
  for (let i = 0; i < v.length; i++) k += `{${i}}` + strs[i + 1];
  const e = EN[k];
  if (e == null) { missing.add(k); return join(); }
  return e.replace(/\{(\d+)\}/g, (_, n) => String(v[+n]));
}

// 언어 바꾸기: 주소에 lang이 있으면 주소를 바꾸고, 없으면 선택을 저장한 뒤 다시 읽는다
export function setLang(l) {
  let saved = false;
  try { localStorage.setItem(KEY, l); saved = localStorage.getItem(KEY) === l; } catch { /* 무시 */ }
  let hasQ = false;
  try { hasQ = new URLSearchParams(location.search).has('lang'); } catch { /* 무시 */ }
  if (hasQ || !saved) {
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    location.replace(u.href);
  } else location.reload();
}

// index.html에 처음부터 적힌 글자(머리·도구 막대·불러오는 중)를 바꾼다
export function translateStatic(root = document.body) {
  document.documentElement.lang = LANG;
  if (LANG === 'ko') return;
  document.title = __L(document.title);
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walk.nextNode()) { const p = walk.currentNode.parentElement; if (!p || !p.closest('script,style')) nodes.push(walk.currentNode); } // 코드 묶음(script)은 건드리지 않는다
  for (const n of nodes) {
    const v = n.nodeValue.trim();
    if (v && /[가-힣]/.test(v)) n.nodeValue = n.nodeValue.replace(v, __L(v));
  }
  for (const el of root.querySelectorAll('[title],[aria-label],[placeholder]')) {
    for (const a of ['title', 'aria-label', 'placeholder']) {
      const v = el.getAttribute(a);
      if (v && /[가-힣]/.test(v)) el.setAttribute(a, __L(v));
    }
  }
}
