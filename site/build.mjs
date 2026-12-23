// 한 파일짜리 index.html을 만든다: three.js+앱 코드 묶음, CSS, GLB(base64)를 모두 넣음
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform as i18nTransform, jsonModule } from './i18n.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const NB = ' ';
// 한국어 줄바꿈 다듬기: 가운뎃점 앞뒤, 숫자와 단위 사이에서 줄이 끊기지 않게 붙는 공백으로
const tidy = (s) => s.replaceAll(' · ', `${NB}·${NB}`).replace(/(\d) (?=µL|°C|nM|ng|nL|sec|min|cm|%)/g, `$1${NB}`);

// 학습 자료 그림(blender/v3/render_hq.py가 만든 src/learn/img/*.jpg) 목록을 만든다
const imgDir = join(here, 'src/learn/img');
const figs = existsSync(imgDir) ? readdirSync(imgDir).filter((f) => f.endsWith('.jpg')).sort() : [];
writeFileSync(join(here, 'src/learn/figs.js'), `// build.mjs가 만든 파일 (고치지 않음)\n${figs.map((f, i) => `import f${i} from './img/${f}';`).join('\n')}\nexport const FIGS = {${figs.map((f, i) => ` ${JSON.stringify(f.replace(/\.jpg$/, ''))}: f${i}`).join(',')} };\n`);

// 영문판: src 안 코드의 한국어 문자열을 __L('…')·__Lt`…`로, JSON 값은 __L(…)로 감싼다 (사전 src/i18n/en.json, 런타임 src/i18n.js)
const srcDir = join(here, 'src');
const i18nPlugin = {
  name: 'i18n',
  setup(b) {
    b.onLoad({ filter: /\.(js|json)$/ }, (args) => {
      const p = args.path;
      const rel = relative(srcDir, p).replaceAll('\\', '/');
      if (rel.startsWith('..') || rel.startsWith('i18n/') || rel === 'i18n.js' || rel === 'learn/figs.js') return undefined;
      let imp = relative(dirname(p), join(srcDir, 'i18n.js')).replaceAll('\\', '/');
      if (!imp.startsWith('.')) imp = `./${imp}`;
      const text = readFileSync(p, 'utf8');
      return { contents: p.endsWith('.json') ? jsonModule(JSON.parse(text), imp) : i18nTransform(text, imp), loader: 'js', resolveDir: dirname(p) };
    });
  },
};

const out = await build({
  entryPoints: [join(here, 'src/app.js')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'eof', charset: 'utf8',
  loader: { '.jpg': 'dataurl' }, plugins: [i18nPlugin],
});
const js = tidy(out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'));
const css = readFileSync(join(here, 'src/style.css'), 'utf8');
// GLB 압축(meshopt). 위치·UV는 float로 두어 노드 변환이 바뀌지 않게 한다 (애니메이션이 원점 기준). -kv: 화면 판의 UV를 지우지 않게
const raw = join(here, '../blender/out/ddpcr_bench.glb'), packed = join(here, '../blender/out/ddpcr_bench_pack.glb');
execFileSync(process.execPath, [join(here, 'node_modules/gltfpack/cli.js'), '-i', raw, '-o', packed, '-cc', '-kn', '-km', '-ke', '-kv', '-vpf', '-vtf'], { stdio: 'inherit' });
const glb = readFileSync(packed).toString('base64');
// 오픈소스 고지: 묶어 넣은 three.js·meshoptimizer decoder의 MIT 저작권 고지와 허락 문구 전문을 footer의 고지 창에 넣는다 (MIT 조건)
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const notices = readFileSync(join(here, '../THIRD_PARTY_NOTICES.txt'), 'utf8');
if (!notices.includes('three.js authors') || !notices.includes('Arseny Kapoulkine')) throw new Error('THIRD_PARTY_NOTICES.txt에 three.js·meshoptimizer 고지가 없습니다');
const html = tidy(readFileSync(join(here, 'src/index.html'), 'utf8'))
  .replace('<!--__NOTICES__-->', () => esc(notices.trim()))
  .replace('/*__CSS__*/', () => css)
  .replace('/*__GLB__*/', () => glb)
  .replace('/*__HDR__*/', () => readFileSync(join(here, 'src/assets/env.hdr')).toString('base64'))
  .replace('/*__JS__*/', () => js);
mkdirSync(join(here, 'dist'), { recursive: true });
writeFileSync(join(here, 'dist/index.html'), html);
console.log('dist/index.html', (html.length / 1024 / 1024).toFixed(2), 'MB');

// claude.ai 아티팩트용: 게시할 때 doctype/head/body 뼈대를 붙여 주므로 빼고 내보낸다
const art = html
  .replace(/<!doctype html>\s*/i, '')
  .replace(/<html[^>]*>\s*/i, '').replace(/<\/html>\s*$/i, '')
  .replace(/<head>\s*/i, '').replace(/<\/head>\s*/i, '')
  .replace(/<meta charset="utf-8">\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '')
  .replace(/<body>\s*/i, '').replace(/<\/body>\s*/i, '');
writeFileSync(join(here, 'dist/artifact.html'), art);
console.log('dist/artifact.html', (art.length / 1024 / 1024).toFixed(2), 'MB');
