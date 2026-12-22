// todo.json을 파일 묶음별 조각으로 나눈다 (번역을 여럿이 나눠 할 때)
//   node site/i18n-split.mjs <outdir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const todo = JSON.parse(readFileSync(join(here, 'src/i18n/todo.json'), 'utf8'));
const GROUPS = [
  ['papers', /learn\/papers(_ko)?\.json/],
  ['analysis', /learn\/sec_analysis\.js/],
  ['troubleshoot', /learn\/sec_troubleshoot\.js/],
  ['design', /learn\/sec_design\.js/],
  ['quiz', /learn\/quiz\.json/],
  ['workflow', /learn\/sec_workflow\.js/],
  ['principle_glossary', /learn\/sec_(principle|glossary)\.js/],
  ['mastermix_pipetting', /learn\/sec_(mastermix|pipetting)\.js/],
  ['ui', /./],
];
const buckets = Object.fromEntries(GROUPS.map(([g]) => [g, []]));
for (const it of todo) {
  const f = it.at[0].file;
  const g = GROUPS.find(([, re]) => re.test(f))[0];
  buckets[g].push(it);
}
for (const [g, items] of Object.entries(buckets)) {
  writeFileSync(join(out, `todo_${g}.json`), JSON.stringify(items, null, 1));
  console.log(g, items.length, items.reduce((n, x) => n + x.k.length, 0));
}
