// 영문 사전 점검: 소스의 한국어 문자열을 모아 사전(src/i18n/en.json)에 없는 것과 더는 안 쓰는 것을 알린다.
//   node site/i18n-extract.mjs            → 요약 + src/i18n/todo.json(번역할 것, 문맥 포함)
//   node site/i18n-extract.mjs --prune    → 안 쓰는 항목을 사전에서 뺀다
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { koTokens, jsonKeys, htmlKeys } from './i18n.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'src');
const SKIP = new Set(['i18n.js', 'figs.js']);
const files = [];
(function walk(d) {
  for (const f of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, f.name);
    if (f.isDirectory()) { if (f.name !== 'i18n' && f.name !== 'img' && f.name !== 'assets') walk(p); }
    else if ((f.name.endsWith('.js') || f.name.endsWith('.json')) && !SKIP.has(f.name)) files.push(p);
  }
})(src);

const found = new Map(); // key → [{file, line, ctx}]
const add = (k, file, line, ctx) => { if (!found.has(k)) found.set(k, []); found.get(k).push({ file, line, ctx }); };
const skipped = [];
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const rel = relative(src, f).replaceAll('\\', '/');
  if (f.endsWith('.json')) { for (const k of jsonKeys(JSON.parse(text))) add(k, rel, 0, ''); continue; }
  const lines = text.split('\n');
  const lineOf = (pos) => text.slice(0, pos).split('\n').length;
  const { out, skipped: sk } = koTokens(text);
  for (const { t, key } of out) {
    const ln = lineOf(t.start);
    // 짧은 조각(단추·이어 붙이는 말)만 문맥 줄을 붙인다
    const ctx = key.length < 50 ? lines.slice(Math.max(0, ln - 2), ln + 1).map((l) => l.trim().slice(0, 240)).join('\n') : '';
    add(key, rel, ln, ctx);
  }
  for (const s of sk) skipped.push(`${rel}:${lineOf(s.t.start)} ${s.why}: ${s.t.text.slice(0, 80)}`);
}
for (const k of htmlKeys(readFileSync(join(src, 'index.html'), 'utf8'))) add(k, 'index.html', 0, '');

const dictPath = join(src, 'i18n/en.json');
mkdirSync(join(src, 'i18n'), { recursive: true });
const dict = existsSync(dictPath) ? JSON.parse(readFileSync(dictPath, 'utf8')) : {};
const todo = [...found].filter(([k]) => dict[k] == null).map(([k, at]) => ({ k, at: at.slice(0, 2).map((a) => (a.ctx ? a : { file: a.file, line: a.line })) }));
const stale = Object.keys(dict).filter((k) => !found.has(k));
writeFileSync(join(src, 'i18n/todo.json'), JSON.stringify(todo, null, 1));
if (process.argv.includes('--prune') && stale.length) {
  for (const k of stale) delete dict[k];
  writeFileSync(dictPath, JSON.stringify(dict, null, 1) + '\n');
}
const chars = (a) => a.reduce((n, s) => n + s.length, 0);
console.log(`files ${files.length}, strings ${found.size} (${chars([...found.keys()])} chars), translated ${found.size - todo.length}, todo ${todo.length} (${chars(todo.map((x) => x.k))} chars), stale ${stale.length}${process.argv.includes('--prune') ? ' (pruned)' : ''}`);
if (skipped.length) console.log('skipped:\n  ' + skipped.join('\n  '));
