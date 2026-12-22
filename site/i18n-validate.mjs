// 번역 조각 검사: node site/i18n-validate.mjs <todo_X.json> <en_X.json> [--merge]
//   en_X.json = {"0": "English", "1": "...", ...} (todo 순서 번호)
//   --merge: 문제없는 것만 src/i18n/en.json에 더한다
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [todoPath, enPath] = process.argv.slice(2);
const todo = JSON.parse(readFileSync(todoPath, 'utf8'));
const en = JSON.parse(readFileSync(enPath, 'utf8'));
const tags = (s) => (s.match(/<\/?[a-z][^>]*>/gi) || []).map((t) => t.replace(/\s.*$/, '').toLowerCase()).join(' ');
const ph = (s) => (s.match(/\{\d+\}/g) || []).sort().join(' ');
const stars = (s) => (s.match(/\*\*/g) || []).length;
const problems = [];
const ok = {};
todo.forEach((it, i) => {
  const e = en[String(i)];
  const k = it.k;
  if (typeof e !== 'string') { problems.push(`${i} missing`); return; }
  const why = [];
  if (ph(k) !== ph(e)) why.push(`placeholders ${ph(k)} → ${ph(e)}`);
  if (tags(k) !== tags(e)) why.push(`tags ${tags(k)} → ${tags(e)}`);
  if (stars(k) !== stars(e)) why.push(`** ${stars(k)} → ${stars(e)}`);
  if (/^\s/.test(k) !== /^\s/.test(e) && e !== '') why.push('leading space');
  if (/\s$/.test(k) !== /\s$/.test(e) && e !== '') why.push('trailing space');
  if (/[가-힣]/.test(e)) why.push('Korean left');
  if (why.length) problems.push(`${i} ${why.join('; ')} :: ${k.slice(0, 60)}`);
  else ok[k] = e;
});
const extra = Object.keys(en).filter((x) => !(+x >= 0 && +x < todo.length));
if (extra.length) problems.push(`extra keys: ${extra.slice(0, 10).join(',')}`);
console.log(`${todo.length} items, ok ${Object.keys(ok).length}, problems ${problems.length}`);
if (problems.length) console.log(problems.slice(0, 60).join('\n'));
if (process.argv.includes('--merge')) {
  const dictPath = join(here, 'src/i18n/en.json');
  const dict = existsSync(dictPath) ? JSON.parse(readFileSync(dictPath, 'utf8')) : {};
  Object.assign(dict, ok);
  writeFileSync(dictPath, JSON.stringify(dict, null, 1) + '\n');
  console.log('merged', Object.keys(ok).length, '→ en.json', Object.keys(dict).length);
}
