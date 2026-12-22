// 영문판 도구: 소스의 한국어 문자열을 찾아(extract) 빌드 때 __L()/__Lt`` 호출로 감싼다(transform).
// 사전은 src/i18n/en.json {"한국어 원문": "English"}. 실행 중 언어는 src/i18n.js가 고른다.
// 주석·정규식 안의 한국어는 건드리지 않는다.

const HANGUL = /[가-힣ㄱ-ㆎ]/;
const KW_BEFORE_REGEX = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await', 'instanceof']);

// 소스를 훑어 문자열·템플릿 토큰을 모은다. 템플릿의 ${...} 안도 다시 훑는다.
export function scan(src) {
  const toks = [];
  let i = 0;
  let prevSig = ''; // 마지막 의미 있는 글자 (정규식/나눗셈 구분용)
  let prevWord = '';

  function skipComment() {
    if (src[i] === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; return true; }
    if (src[i] === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; return true; }
    return false;
  }
  function readQuoted(q) {
    const s = i; i++;
    while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; }
    i++;
    toks.push({ kind: 'str', start: s, end: i, text: src.slice(s, i), prevSig, prevWord });
  }
  function readRegex() {
    i++; let inCls = false;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '[') inCls = true; else if (c === ']') inCls = false;
      else if (c === '/' && !inCls) break;
      else if (c === '\n') break;
      i++;
    }
    i++; while (/[a-z]/i.test(src[i] || '')) i++;
  }
  function readTemplate() {
    const s = i; const tagSig = prevSig, tagWord = prevWord; i++;
    const parts = []; const exprs = []; let ps = i;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { parts.push(src.slice(ps, i)); i++; break; }
      if (c === '$' && src[i + 1] === '{') {
        parts.push(src.slice(ps, i)); i += 2; const es = i;
        code(true); // ${ ... } 안을 훑고 닫는 } 뒤에 선다
        exprs.push(src.slice(es, i - 1)); ps = i; continue;
      }
      i++;
    }
    toks.push({ kind: 'tpl', start: s, end: i, text: src.slice(s, i), parts, exprs, prevSig: tagSig, prevWord: tagWord });
    prevSig = '`'; prevWord = '';
  }
  // inExpr: 템플릿 ${ 안 — 짝 없는 } 를 만나면 멈춘다
  function code(inExpr) {
    let depth = 0;
    while (i < src.length) {
      if (skipComment()) continue;
      const c = src[i];
      if (c === "'" || c === '"') { readQuoted(c); prevSig = c; prevWord = ''; continue; }
      if (c === '`') { readTemplate(); continue; }
      if (c === '/') {
        const regexOk = prevSig === '' || '(,=:[!&|?{};+-*%<>~^'.includes(prevSig) || KW_BEFORE_REGEX.has(prevWord);
        if (regexOk) { readRegex(); prevSig = '/'; prevWord = ''; continue; }
      }
      if (c === '{') depth++;
      if (c === '}') { if (inExpr && depth === 0) { i++; return; } depth--; }
      if (/\s/.test(c)) { i++; continue; }
      if (/[A-Za-z0-9_$À-￿]/.test(c)) {
        const s = i; while (i < src.length && /[A-Za-z0-9_$À-￿]/.test(src[i])) i++;
        prevWord = src.slice(s, i); prevSig = 'a'; continue;
      }
      prevSig = c; prevWord = ''; i++;
    }
  }
  code(false);
  return toks;
}

const cook = (raw, q) => Function(`return ${q}${raw}${q}`)();
export const strValue = (t) => Function(`return ${t.text}`)();
export const tplKey = (t) => t.parts.map((p, n) => (n ? `{${n - 1}}` : '') + cook(p, '`')).join('');

// 한국어가 든 토큰과 감쌀 방법. 객체 키·이미 태그가 붙은 템플릿은 건너뛰고 알린다.
export function koTokens(src) {
  const out = []; const skipped = [];
  for (const t of scan(src)) {
    if (t.kind === 'str') {
      if (!HANGUL.test(t.text)) continue;
      const after = src.slice(t.end).match(/^\s*(.)/);
      const isKey = after && after[1] === ':' && (t.prevSig === '{' || t.prevSig === ',');
      if (isKey) { skipped.push({ t, why: 'object key' }); continue; }
      out.push({ t, key: strValue(t) });
    } else {
      if (!t.parts.some((p) => HANGUL.test(p))) continue;
      if (t.prevSig === 'a' && !KW_BEFORE_REGEX.has(t.prevWord) || t.prevSig === ')' || t.prevSig === ']') { skipped.push({ t, why: 'tagged template' }); continue; }
      out.push({ t, key: tplKey(t) });
    }
  }
  return { out, skipped };
}

// 소스를 바꿔 쓴다: '한국어' → __L('한국어'), `…${x}…` → __Lt`…${x}…`
export function transform(src, importPath) {
  const { out } = koTokens(src);
  if (!out.length) return src;
  const sorted = out.map((o) => o.t).sort((a, b) => b.start - a.start);
  let s = src;
  for (const t of sorted) {
    s = t.kind === 'str' ? s.slice(0, t.start) + `__L(${t.text})` + s.slice(t.end) : s.slice(0, t.start) + '__Lt' + s.slice(t.start);
  }
  return `import { __L, __Lt } from ${JSON.stringify(importPath)};\n` + s;
}

// JSON 값 중 한국어 문자열을 모은다 / JS 모듈로 바꾼다
export function jsonKeys(data, acc = []) {
  if (typeof data === 'string') { if (HANGUL.test(data)) acc.push(data); }
  else if (Array.isArray(data)) data.forEach((v) => jsonKeys(v, acc));
  else if (data && typeof data === 'object') Object.values(data).forEach((v) => jsonKeys(v, acc));
  return acc;
}
export function jsonModule(data, importPath) {
  const ser = (v) => {
    if (typeof v === 'string') return HANGUL.test(v) ? `__L(${JSON.stringify(v)})` : JSON.stringify(v);
    if (Array.isArray(v)) return `[${v.map(ser).join(',')}]`;
    if (v && typeof v === 'object') return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}:${ser(x)}`).join(',')}}`;
    return JSON.stringify(v);
  };
  return `import { __L } from ${JSON.stringify(importPath)};\nexport default ${ser(data)};\n`;
}

// index.html 안 글자(태그 사이 글자, title·aria-label 속성)
export function htmlKeys(html) {
  const acc = [];
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  for (const m of body.matchAll(/>([^<>]+)</g)) { const v = m[1].trim(); if (HANGUL.test(v)) acc.push(v); }
  for (const m of body.matchAll(/\s(?:title|aria-label|placeholder)="([^"]+)"/g)) if (HANGUL.test(m[1])) acc.push(m[1]);
  return acc;
}

export { HANGUL };
