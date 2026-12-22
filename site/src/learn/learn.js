// A–Z 학습 자료 · 논문 화면. 장 데이터(sec_*.js)와 출처(sources.json, papers.json)를 받아 그린다.
import SOURCES from './sources.json';
import PAPERS from './papers.json';
import { SECTIONS } from './sections.js';
import { FIGS } from './figs.js';
import { LANG } from '../i18n.js';
import QUIZ from './quiz.json';
import { clopperPearson } from '../binom.js';

// 렌더 그림(blender/v3/render_hq.py)을 장의 소제목 뒤에 넣는다: 장 id → [[소제목 id, 그림 키, 설명]] (소제목 글자는 영문판에서 바뀌므로 id로 찾는다)
const FIG_AT = {
  principle: [['flow', 'hero_bench', '장비 순서: Droplet Generator → PX1 → T100 → Droplet Reader → PC(QX Manager)']],
  // 키를 배열로 주면 두 장을 나란히 (장비 모습 + 조작 장면)
  workflow: [
    ['dg', ['hero_dg', 'step_dg_open'], ['QX200 Droplet Generator', '뚜껑을 열고 gasket을 건 카트리지 홀더를 자리에 넣은 모습']],
    ['transfer', 'step_droplets', 'droplet이 만들어진 뒤의 카트리지: 위 줄(Droplets)에 droplet이 모인다'],
    ['px1', ['hero_px1', 'step_px1_open'], ['PX1 PCR Plate Sealer', '드로어에 plate support block · plate · pierceable foil을 올린 모습 (이 호일에는 sealing frame을 쓰지 않음)']],
    ['t100', ['hero_t100', 'step_t100_open'], ['T100 Thermal Cycler', '뚜껑을 열고 봉합한 plate를 블록에 올린 모습']],
    ['reader', ['hero_reader', 'step_reader_open'], ['QX200 Droplet Reader', '문을 열고 plate holder(base + top)를 넣은 모습']],
  ],
  pipetting: [['overview', 'tools_pipettes', '작업대 피펫: 8채널 0.5–10 µL, 8채널 10–100 µL, 단일 2–20 µL, 단일 20–200 µL와 팁 상자(20 µL 필터 팁, 200 µL 팁)'], ['dg8', 'step_cartridge', '카트리지 가운데 줄(Sample)에 시료, 아래 줄(Oil)에 오일을 넣은 모습']],
};
// 계산기를 장 소제목 뒤에 넣는다 (장 파일을 고치지 않고): 장 id → [[소제목 id, 계산기 id]]
const CALC_AT = { mastermix: [['layout', 'layout']] };
const figOf = (key) => (LANG === 'en' && FIGS[`${key}_en`]) || FIGS[key]; // 글자를 넣은 그림은 영문판이 따로 있다
const fig1 = (key, cap) => (figOf(key) ? `<figure class="li"><img src="${figOf(key)}" alt="${cap.replace(/"/g, '')}" loading="lazy"><figcaption>${cap}</figcaption></figure>` : '');
const figBlock = (key, cap) => {
  if (!Array.isArray(key)) return fig1(key, cap);
  const f = key.map((k, i) => fig1(k, cap[i])).filter(Boolean);
  return f.length > 1 ? `<div class="fig2">${f.join('')}</div>` : f.join('');
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 숫자 범위(20–300), 하이픈 낱말(8-strip, Bio-Rad), 가운뎃점(A·B)이 줄 끝에서 끊기지 않게 word joiner
// 긴 문단의 끝 두세 낱말을 줄바꿈 없는 공백으로 묶어 마지막 줄에 한두 낱말만 남지 않게 한다 (태그 안 공백은 건드리지 않음)
const tailJoin = (h) => {
  if (h.replace(/<[^>]+>/g, '').length < 12) return h;
  const sp = []; let inTag = false;
  for (let i = 0; i < h.length; i++) { const c = h[i]; if (c === '<') inTag = true; else if (c === '>') inTag = false; else if (c === ' ' && !inTag) sp.push(i); }
  const text = (a) => h.slice(a).replace(/<[^>]+>|⁠/g, '');
  for (const k of [2, 1]) {
    if (sp.length < k) continue;
    if (text(sp.length > k ? sp[sp.length - k - 1] + 1 : 0).length > (k === 2 ? 22 : 16)) continue;
    let out = h; for (const i of sp.slice(-k)) out = out.slice(0, i) + ' ' + out.slice(i + 1);
    return out;
  }
  return h;
};
const fmtT = (s) => tailJoin(fmt(s));
const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(\d)–(?=\d)/g, '$1–⁠').replace(/([A-Za-z0-9])-(?=[A-Za-z0-9])/g, '$1-⁠').replace(/([^\s])·(?=[^\s])/g, '$1⁠·⁠').replace(/([가-힣A-Za-z0-9])\((?=[^()]{1,8}\))/g, '$1⁠(').replace(/(\([^\s()]{1,8}\))(?=[가-힣])/g, '$1⁠').replace(/([A-Za-z0-9%)µ])(<\/b>)?(?=[가-힣])/g, '$1$2⁠').replace(/([A-Za-z0-9µ])\/(?=[A-Za-z0-9µ])/g, '$1/⁠');
const PBY = Object.fromEntries(PAPERS.map((p) => [p.key, p]));

const TAGS = {
  principle: '원리', accuracy: '정확도', guidelines: '보고 지침', 'probe-vs-evagreen': 'Probe vs EvaGreen', 'threshold-rain': 'threshold·rain',
  'controls-lod': '대조군·검출한계', 'template-digestion': '주형·제한효소', inhibitors: '저해물질', 'ddpcr-vs-qpcr': 'ddPCR vs qPCR',
  multiplex: '멀티플렉스', 'microbiology-application': '미생물 적용', rna: 'RNA', cnv: '복제수(CNV)', 'droplet-volume': 'droplet 부피',
};

// ── 출처 번호 매기기 (장마다 새로)
function citer() {
  const order = [];
  const idx = new Map();
  const at = new Map();
  return {
    mark(cites) {
      if (!cites || !cites.length) return '';
      const nums = [];
      const locs = {};
      for (const c of cites) {
        const [key, loc] = String(c).split('@');
        if (!idx.has(key)) { idx.set(key, order.length + 1); order.push(key); at.set(key, new Set()); }
        if (loc) at.get(key).add(loc.trim());
        nums.push(idx.get(key));
        if (loc) (locs[idx.get(key)] ||= []).push(loc.trim());
      }
      const u = [...new Set(nums)].sort((a, b) => a - b);
      return `<sup class="cite">${u.map((n) => `<a href="javascript:void 0" data-ref="${n}" title="${esc((locs[n] || []).join(', '))}">${n}</a>`).join(',')}</sup>`;
    },
    list() {
      if (!order.length) return '';
      return `<h3 class="refs-h">출처</h3><ol class="refs">${order.map((k, i) => {
        const la = [...at.get(k)]; const locs = la.slice(0, -3).concat(la.slice(-3).join(',\u00a0')).join(', ').replace(/(\d)-(?=\d)/g, '$1-\u2060');
        if (k.startsWith('paper:')) {
          const p = PBY[k.slice(6)];
          if (!p) return `<li id="ref-${i + 1}">${esc(k)}</li>`;
          return `<li id="ref-${i + 1}"><span class="rk paper">논문</span>${esc(p.short)} (${p.year}) ${esc(p.title)}${locs ? `&nbsp;<i>·&nbsp;${esc(locs)}</i>` : ''}
            <span class="rl"><a href="#papers/${p.key}">요약 보기</a>${p.doi_url ? ` <a href="${esc(p.doi_url)}" target="_blank" rel="noopener">DOI ↗</a>` : ''}${p.pmc_url ? ` <a href="${esc(p.pmc_url)}" target="_blank" rel="noopener">PMC 전문 ↗</a>` : ''}</span></li>`;
        }
        const s = SOURCES[k];
        if (!s) return `<li id="ref-${i + 1}">${esc(k)}${locs ? ` · ${esc(locs)}` : ''}</li>`;
        const kind = { manufacturer: '제조사', lab: '국문 자료', core: '공용시설', paper: '논문', vendor: '업체' }[s.kind] || '';
        return `<li id="ref-${i + 1}"><span class="rk ${s.kind}">${kind}</span>${esc(s.title)}${locs ? `&nbsp;<i>·&nbsp;${esc(locs)}</i>` : ''}
          ${s.url ? `<span class="rl"><a href="${esc(s.url)}" target="_blank" rel="noopener">열기 ↗</a></span>` : ''}${s.note ? `<span class="rn">${esc(s.note)}</span>` : ''}</li>`;
      }).join('')}</ol>`;
    },
  };
}

// ── 블록 그리기
function block(b, C, ctx) {
  switch (b.type) {
    case 'h': return `<h3 class="lh" id="h-${esc(b.id || '')}">${fmt(b.text)}</h3>`;
    case 'p': return `<p>${fmtT(b.text)}${C.mark(b.cite)}</p>`;
    case 'list': {
      const tag = b.ordered ? 'ol' : 'ul';
      const ls = `<${tag} class="ll">${b.items.map((it) => `<li>${fmtT(typeof it === 'string' ? it : it.text)}${C.mark(it.cite)}</li>`).join('')}</${tag}>`;
      // print: 이 목록만 한 쪽으로 인쇄하는 버튼을 붙인다
      return b.print ? `<div class="printable">${b.title ? `<div class="pt-h">${fmt(b.title)}</div>` : ''}<button class="btn small noprint" data-print>이 체크리스트만 인쇄</button>${ls}</div>` : ls;
    }
    case 'course': return `<div class="course"><div class="course-h">${fmt(b.title)}</div><ol>${b.items.map((it) => `<li><a href="${esc(it.href)}"><b>${esc(it.min)}분</b>${fmt(it.title)}</a><span>${fmtT(it.text)}</span></li>`).join('')}</ol>${b.note ? `<p class="tn">${fmtT(b.note)}</p>` : ''}</div>`;
    case 'steps': return `<ol class="lsteps">${b.items.map((it) => `<li><b>${fmtT(it.title)}</b><span>${fmtT(it.text)}${C.mark(it.cite)}</span></li>`).join('')}</ol>`;
    case 'table': return `<figure class="lt">${b.caption ? `<figcaption>${fmtT(b.caption)}${C.mark(b.cite)}</figcaption>` : ''}<div class="tw"><table>
      <thead><tr>${b.head.map((h) => `<th${String(h).length <= 10 ? ' class="nw"' : ''}>${fmt(h)}</th>`).join('')}</tr></thead>
      <tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td${String(c).length <= 10 ? ' class="nw"' : ''}>${String(c).length > 10 ? fmtT(c) : fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${b.note ? `<p class="tn">${fmtT(b.note)}${b.caption ? '' : C.mark(b.cite)}</p>` : (!b.caption ? C.mark(b.cite) : '')}</figure>`;
    case 'callout': {
      const lab = { tip: '팁', warn: '주의', why: '왜?', lab: '자료 비교' }[b.kind] || '';
      return `<div class="co ${b.kind}"><div class="co-k">${lab}</div><div>${b.title ? `<b>${fmtT(b.title)}</b>` : ''}<p>${fmtT(b.text)}${C.mark(b.cite)}</p></div></div>`;
    }
    case 'decision': return `<div class="dec"><div class="dec-q">${fmtT(b.question)}</div><div class="dec-o">${b.options.map((o) => `
      <div class="dec-c"><div class="dec-l">${fmtT(o.label)}</div><div class="dec-w"><span>이럴 때</span>${fmtT(o.when)}</div><div class="dec-t"><span>이렇게</span>${fmtT(o.then)}${C.mark(o.cite)}</div></div>`).join('')}</div></div>`;
    case 'formula': return `<div class="fx"><div class="fx-e">${esc(b.expr)}</div>${b.vars ? `<dl>${b.vars.map((v) => `<dt>${esc(v.sym)}</dt><dd>${fmtT(v.text)}</dd>`).join('')}</dl>` : ''}${b.example ? `<p class="fx-x">${fmtT(b.example)}</p>` : ''}${C.mark(b.cite)}</div>`;
    case 'calc': ctx.calcs.push(b.id); return `<div class="calc" data-calc="${esc(b.id)}"></div>`;
    case 'img': return figBlock(b.key, b.caption || '');
    case 'figure3d': return `<button class="go3d" data-go3d="${esc(b.station)}"><span>3D</span>${fmt(b.text || '3D 실습에서 직접 해 보기')}</button>`;
    case 'papers': {
      const ps = PAPERS.filter((p) => (p.supports || []).some((t) => b.tags.includes(t)));
      if (!ps.length) return '';
      return `<div class="pmini">${b.text ? `<p>${fmt(b.text)}</p>` : ''}${ps.map((p) => `<a class="pm" href="#papers/${p.key}"><b>${esc(p.short)} ${p.year}</b><span>${esc(p.title)}</span></a>`).join('')}</div>`;
    }
    default: return '';
  }
}

// ── 계산기
const CALCS = {
  mastermix(el, sec) {
    const R = (sec.recipes || []).filter(Boolean);
    if (!R.length) { el.innerHTML = '<p class="tn">계산기 자료 준비 중</p>'; return; }
    el.innerHTML = `<div class="calc-h">반응액 계산기</div>
      <div class="calc-f">
        <label>반응액 종류<select data-k="r">${R.map((r, i) => `<option value="${i}">${esc(r.name)}</option>`).join('')}</select></label>
        <label>반응 수 (시료 + 대조군)<input data-k="n" type="number" min="1" max="96" value="8"></label>
        <label>여유분 %<input data-k="x" type="number" min="0" max="50" value="10"></label>
        <label>반응당 주형 부피 (µL)<input data-k="t" type="number" min="0" step="0.1" value="2"></label>
      </div><div class="calc-o"></div>`;
    const draw = () => {
      const r = R[+el.querySelector('[data-k=r]').value];
      const nRaw = +el.querySelector('[data-k=n]').value;
      if (!Number.isInteger(nRaw) || nRaw < 1 || nRaw > 96) { el.querySelector('.calc-o').innerHTML = '<p class="warn">반응 수는 1–96 사이의 정수로 넣으세요.</p>'; return; }
      const n = nRaw;
      const xRaw = +el.querySelector('[data-k=x]').value;
      if (!(xRaw >= 0 && xRaw <= 50)) { el.querySelector('.calc-o').innerHTML = '<p class="warn">여유분은 0–50 % 사이로 넣으세요.</p>'; return; }
      const x = xRaw / 100;
      const tRaw = el.querySelector('[data-k=t]').value, xStr = el.querySelector('[data-k=x]').value;
      if (xStr === '') { el.querySelector('.calc-o').innerHTML = '<p class="warn">여유분 %를 넣으세요 (없으면 0).</p>'; return; }
      if (tRaw === '' || !(+tRaw >= 0)) { el.querySelector('.calc-o').innerHTML = '<p class="warn">주형 부피는 0 이상으로 넣으세요 (주형 없이 만들면 0).</p>'; return; }
      const tv = +tRaw;
      const total = r.total_ul;
      const fixed = r.components.filter((c) => typeof c.ul === 'number').reduce((a, c) => a + c.ul, 0);
      const water = +(total - fixed - tv).toFixed(2);
      const k = n * (1 + x);
      const rows = r.components.map((c) => {
        const per = c.ul === 'template' ? tv : c.ul === 'water' ? water : c.ul;
        const inMix = c.ul !== 'template';
        return `<tr${inMix ? '' : ' class="tmpl"'}><td>${fmtT(c.name)}</td><td>${esc(c.stock || '')}</td><td>${esc(c.final || '')}</td><td>${per.toFixed(2)}</td><td>${inMix ? +(per * k).toFixed(2) : '각 well에 따로'}</td></tr>`;
      }).join('');
      const mixPer = +(total - tv).toFixed(2);
      el.querySelector('.calc-o').innerHTML = water < 0
        ? `<p class="warn">주형 부피가 너무 많아요. 반응 ${total} µL 안에 들어가지 않습니다 (최대 ${(total - fixed).toFixed(1)} µL).</p>`
        : `<div class="tw"><table><thead><tr><th>성분</th><th>원액</th><th>최종 농도</th><th>반응당 µL</th><th>${n}개 + 여유 ${+(x * 100).toFixed(2)}% (µL)</th></tr></thead><tbody>${rows}
          <tr class="sum"><td>합계</td><td></td><td></td><td>${total.toFixed(1)}</td><td>${+(mixPer * k).toFixed(2)} (주형 제외)</td></tr></tbody></table></div>
          <p class="calc-say">각 칸에 반응액 <b>${mixPer.toFixed(1)} µL</b> + 주형 <b>${tv.toFixed(1)} µL</b> = ${total} µL를 만들고, 그중 <b>${r.load_ul} µL</b>를 카트리지 시료 칸에 넣습니다.</p>
          <p class="tn">시료 칸은 주형, <b>NTC 칸은 주형 대신 같은 부피의&nbsp;물</b>을&nbsp;넣습니다.</p>
          ${r.note ? `<p class="tn">${fmtT(r.note)}</p>` : ''}
          ${(r.cite || []).length ? `<p class="tn">이 조성의 출처: ${r.cite.map((c) => { const [k, loc] = String(c).split('@'); const t = k.startsWith('paper:') ? (PBY[k.slice(6)]?.short || k) : (SOURCES[k]?.title || k); return esc(t) + (loc ? ` (${esc(loc)})` : ''); }).join(' · ')}</p>` : ''}`;
    };
    el.addEventListener('input', draw);
    draw();
  },
  layout(el) {
    el.innerHTML = `<div class="calc-h">배치 도우미: 시료 → 카트리지 → plate 열</div>
      <div class="calc-f">
        <label style="grid-column: span 2">시료 이름 (한 줄에 하나)<textarea data-k="s" rows="5">${['시료 1', '시료 2', '시료 3', '시료 4', '시료 5'].join(String.fromCharCode(10))}</textarea></label>
        <label>반복 수<select data-k="r"><option>1</option><option selected>2</option><option>3</option></select></label>
        <label>NTC 수<input data-k="n" type="number" min="0" max="8" value="1"></label>
        <label>양성 대조 수<input data-k="p" type="number" min="0" max="8" value="1"></label>
      </div><div class="calc-o"></div>`;
    const draw = () => {
      const names = el.querySelector('[data-k=s]').value.split(String.fromCharCode(10)).map((x) => x.trim()).filter(Boolean);
      const r = +el.querySelector('[data-k=r]').value;
      const nS = el.querySelector('[data-k=n]').value, pS = el.querySelector('[data-k=p]').value;
      const n = Number(nS), pc = Number(pS);
      const okCnt = (str, v) => str !== '' && Number.isInteger(v) && v >= 0 && v <= 8;
      if (!okCnt(nS, n) || !okCnt(pS, pc)) { el.querySelector('.calc-o').innerHTML = '<p class="warn">NTC 수와 양성 대조 수는 각각 0–8 사이의 정수로 넣으세요.</p>'; return; }
      const wells = [];
      names.forEach((nm) => { for (let k = 1; k <= r; k++) wells.push({ t: 's', label: r > 1 ? `${nm} (${k})` : nm }); });
      for (let k = 1; k <= pc; k++) wells.push({ t: 'p', label: `양성 대조 ${pc > 1 ? k : ''}`.trim() });
      for (let k = 1; k <= n; k++) wells.push({ t: 'n', label: `NTC ${n > 1 ? k : ''}`.trim() });
      if (!wells.length) { el.querySelector('.calc-o').innerHTML = '<p class="warn">시료나 대조군을 하나 이상 넣으세요.</p>'; return; }
      const carts = Math.ceil(wells.length / 8);
      if (carts > 12) { el.querySelector('.calc-o').innerHTML = `<p class="warn">반응이 ${wells.length}개라 96-well plate 한 장(카트리지 12개)을 넘어요.</p>`; return; }
      while (wells.length < carts * 8) wells.push({ t: 'b', label: '1x buffer control' });
      const R = 'ABCDEFGH';
      let html = `<p class="calc-say">반응 <b>${wells.filter((x) => x.t !== 'b').length}개</b> → 카트리지 <b>${carts}개</b>, plate <b>${carts}열</b>. 빈 칸 ${wells.filter((x) => x.t === 'b').length}개는 1x buffer control로 채웁니다. 반응액 계산기의 반응 수 칸에 넣을 값: <b>${wells.filter((x) => x.t !== 'b').length}</b></p><div class="lay">`;
      for (let c = 0; c < carts; c++) {
        html += `<div class="lay-c"><div class="lay-h">카트리지 ${c + 1} → plate ${c + 1}열</div>${wells.slice(c * 8, c * 8 + 8).map((x, i) => `<div class="lay-w ${x.t}"><i>${i + 1}·${R[i]}${c + 1}</i>${esc(x.label)}</div>`).join('')}</div>`;
      }
      el.querySelector('.calc-o').innerHTML = html + '</div><p class="tn">카트리지 칸 번호 1–8은 8채널 피펫으로 옮길 때 plate의 A–H행이 됩니다. 칸에 무엇을 넣었는지 실험 노트에 같은 표로&nbsp;적어&nbsp;두세요.</p>';
    };
    el.addEventListener('input', draw);
    draw();
  },
  conc(el, sec) {
    const V = sec.droplet_nl || 0.85;
    el.innerHTML = `<div class="calc-h">농도 계산기 (Poisson)</div>
      <div class="calc-f">
        <label>양성 droplet 수<input data-k="p" type="number" min="0" step="1" value="1200"></label>
        <label>전체(인정된) droplet 수<input data-k="n" type="number" min="1" step="1" value="15000"></label>
        <label>droplet 부피 (nL)<input data-k="v" type="number" min="0.1" step="0.001" value="${V}"></label>
        <label>주형을 섞어 만든 총부피 (µL)<input data-k="rv" type="number" min="1" step="1" value="22"></label>
        <label>그중 주형 부피 (µL)<input data-k="tv" type="number" min="0.1" step="0.1" value="2"></label>
        <label>주형을 미리 희석한 배수<input data-k="df" type="number" min="1" step="1" value="1"></label>
      </div><div class="calc-o"></div>`;
    const draw = () => {
      const raw = (k) => el.querySelector(`[data-k=${k}]`).value;
      const g = (k) => Number(raw(k));
      const p = g('p'), n = g('n'), v = g('v') / 1000, rv = g('rv'), tv = g('tv'), df = g('df');
      const out = el.querySelector('.calc-o');
      const bad = (msg) => { out.innerHTML = `<p class="warn">${msg}</p>`; };
      if (['p', 'n', 'v', 'rv', 'tv', 'df'].some((k) => raw(k) === '' || !Number.isFinite(g(k)))) return bad('빈칸 없이 숫자를 넣으세요.');
      if (!Number.isInteger(p) || !Number.isInteger(n)) return bad('droplet 수는 정수로 넣으세요.');
      if (n < 1 || p < 0 || p > n) return bad('양성 수는 0 이상, 전체 수 이하여야 합니다.');
      if (n > 1e7) return bad('전체 droplet 수는 10,000,000개 이하로 넣으세요.');
      if (!(v > 0)) return bad('droplet 부피는 0보다 커야 합니다.');
      if (!(tv > 0) || tv > rv) return bad('주형 부피는 0보다 크고 총부피 이하여야 합니다.');
      if (!(df >= 1)) return bad('희석 배수는 1 이상입니다(희석하지 않았으면 1).');
      if (p === n) return bad('모든 droplet이 양성이면 농도를 계산할 수 없어요(포화). 주형을 희석해 다시 합니다.');
      const f = p / n, lam = -Math.log(1 - f);
      const [pl, pu] = clopperPearson(p, n);                 // 양성 비율의 정확 이항 95% 구간
      const lo = -Math.log(1 - pl), hi = -Math.log(1 - pu);
      const c = lam / v, cl = lo / v, ch = hi / v;            // copies/µL 반응액
      const tmpl = (x) => (x * rv) / tv;                      // copies/µL 넣은 주형
      const fx = (x) => (x >= 100 ? x.toFixed(0) : x >= 1 ? x.toFixed(1) : x.toFixed(3));
      out.innerHTML = `<div class="tw"><table><tbody>
        <tr><td>양성 비율 p</td><td>${(f * 100).toFixed(2)} %</td></tr>
        <tr><td>droplet당 평균 복제수 λ = −ln(1&nbsp;−&nbsp;p)</td><td>${lam.toFixed(4)}</td></tr>
        <tr><td>반응액 농도</td><td><b>${fx(c)}</b> copies/µL (95% 범위 ${fx(cl)}–${fx(ch)})</td></tr>
        <tr><td>넣은 주형 농도 (× ${rv} ÷ ${tv})</td><td><b>${fx(tmpl(c))}</b> copies/µL (95% 범위 ${fx(tmpl(cl))}–${fx(tmpl(ch))})</td></tr>
        ${df > 1 ? `<tr><td>희석 전 시료 농도 (× ${df})</td><td><b>${fx(tmpl(c) * df)}</b> copies/µL (95% 범위 ${fx(tmpl(cl) * df)}–${fx(tmpl(ch) * df)})</td></tr>` : ''}
        </tbody></table></div>
        ${p === 0 ? '<p class="calc-say">양성 droplet이 없어도 농도가 0이라고 확정할 수는 없습니다. 이 droplet 수로는 위 범위의 위쪽 값까지 있을 수 있습니다.</p>' : ''}
        <p class="tn">95% 범위는 양성 비율의 정확 이항 구간(Clopper–Pearson)을 λ = −ln(1 − p)로 바꾼 값으로, droplet 수에서 오는 오차만 넣었습니다. 피펫·추출 오차는 반복 실험으로 따로 봅니다.</p>`;
    };
    el.addEventListener('input', draw);
    draw();
  },
};


// ── 찾기: 모든 장의 글자를 소제목 단위로 모아 둔다
let INDEX = null;
function textOf(b) {
  const out = [];
  const walk = (o) => {
    if (typeof o === 'string') out.push(o);
    else if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!['cite', 'type', 'id', 'key', 'answer'].includes(k)) walk(v);
  };
  walk(b);
  return out.join(' ').replace(/\*\*/g, '').split(String.fromCharCode(160)).join(' ');
}
function searchIndex() {
  if (INDEX) return INDEX;
  INDEX = [];
  for (const sec of SECTIONS) {
    let head = sec.title, hi = -1, buf = [];
    const push = () => { if (buf.length) INDEX.push({ sec, head, hi, text: buf.join(' ').split(String.fromCharCode(0x2060)).join('').split(String.fromCharCode(160)).join(' ') }); buf = []; };
    sec.blocks.forEach((b) => { if (b.type === 'h') { push(); head = b.text; hi += 1; } else buf.push(textOf(b)); });
    push();
  }
  return INDEX;
}
function drawSearch(root, q) {
  const box = root.querySelector('.srch-r');
  if (!q || q.trim().length < 2) { box.innerHTML = ''; return; }
  const k = q.trim().toLowerCase().split(String.fromCharCode(160)).join(' ').split(String.fromCharCode(0x2060)).join('');
  const hits = searchIndex().filter((e) => e.text.toLowerCase().includes(k) || e.head.toLowerCase().includes(k)).slice(0, 30);
  box.innerHTML = hits.length ? hits.map((e) => {
    const i = e.text.toLowerCase().indexOf(k);
    const snip = i < 0 ? e.text.slice(0, 80) : e.text.slice(Math.max(0, i - 30), i + 60);
    const j = snip.toLowerCase().indexOf(k);
    const shown = j < 0 ? esc(snip) : `${esc(snip.slice(0, j))}<mark>${esc(snip.slice(j, j + k.length))}</mark>${esc(snip.slice(j + k.length))}`;
    return `<a href="#learn/${e.sec.id}" data-hi="${e.hi}"><b>${e.sec.no}장 · ${esc(e.head)}</b><span>${shown}</span></a>`;
  }).join('') : '<p class="tn">찾은 곳이 없어요.</p>';
  box.querySelectorAll('[data-hi]').forEach((a) => (a.onclick = () => { PENDING_H = +a.dataset.hi; }));
}
let PENDING_H = null;

// ── 화면
// 화면보다 넓은 표 위에 '옆으로 밀어 보기' 안내를 붙인다 (휴대폰)
function markWide(root) {
  root.querySelectorAll('.tw').forEach((w) => {
    const wide = w.scrollWidth > w.clientWidth + 4;
    const prev = w.previousElementSibling?.classList.contains('swipe') ? w.previousElementSibling : null;
    if (wide && !prev) w.insertAdjacentHTML('beforebegin', '<div class="swipe" style="display:block">← 표를 옆으로 밀어 보세요 →</div>');
    if (!wide && prev) prev.remove();
  });
}
let wideT = 0;
window.addEventListener('resize', () => { clearTimeout(wideT); wideT = setTimeout(() => { const d = document.querySelector('#doc'); if (d && !d.hidden) markWide(d); }, 200); });

export function drawLearn(root, sid, opts = {}) {
  const sec = SECTIONS.find((s) => s.id === sid) || SECTIONS[0];
  const C = citer();
  const ctx = { calcs: [] };
  const figAt = FIG_AT[sec.id] || [];
  const body = sec.blocks.map((b) => {
    let h = block(b, C, ctx);
    if (b.type === 'h') for (const [hid, key, cap] of figAt) if (b.id === hid) h += figBlock(key, cap);
    if (b.type === 'h') for (const [hid, id] of CALC_AT[sec.id] || []) if (b.id === hid) { ctx.calcs.push(id); h += `<div class="calc" data-calc="${id}"></div>`; }
    return h;
  }).join('');
  const heads = sec.blocks.filter((b) => b.type === 'h');
  root.innerHTML = `<div class="doc-grid">
    <nav class="toc">
      <div class="toc-h">ddPCR A–Z</div>
      <input class="srch" type="search" placeholder="찾기 (예: 70 µL, rain, NTC)" aria-label="학습 자료에서 찾기"><div class="srch-r"></div>
      <ol>${SECTIONS.map((s) => `<li class="${s.id === sec.id ? 'on' : ''}"><a href="#learn/${s.id}"><i>${s.no}</i>${esc(s.title)}</a>
        ${s.id === sec.id && heads.length ? `<ul>${heads.map((h, i) => `<li><a href="javascript:void 0" data-h="${i}">${fmtT(h.text)}</a></li>`).join('')}</ul>` : ''}</li>`).join('')}
        <li><a href="#papers"><i>📄</i>논문 ${PAPERS.length}편</a></li></ol>
    </nav>
    <article class="lsec">
      <div class="lsec-no">${sec.no}장</div><h2>${esc(sec.title)}</h2>${sec.lead ? `<p class="lead">${fmtT(sec.lead)}</p>` : ''}
      ${heads.length ? `<details class="mtoc"><summary>이 장의 소제목 ${heads.length}개</summary><ol>${heads.map((h, i) => `<li><a href="javascript:void 0" data-h="${i}">${fmtT(h.text)}</a></li>`).join('')}${(QUIZ[sec.id] || []).length ? '<li><a href="javascript:void 0" data-hq>확인 문제</a></li>' : ''}</ol></details>` : ''}
      ${body}
      ${(QUIZ[sec.id] || []).length ? `<h3 class="lh" id="h-quiz">확인 문제</h3><div class="quiz">${QUIZ[sec.id].map((q, i) => `
        <div class="qz" data-qz="${i}"><div class="qz-q"><b>Q${i + 1}.</b> ${fmtT(q.q)}</div>
        <div class="qz-o">${q.options.map((o, j) => `<button data-o="${j}">${fmt(o)}</button>`).join('')}</div>
        <div class="qz-m" hidden><b>틀렸어요.</b> 다른 보기를 골라 보세요. <button data-show>정답·해설 보기</button></div>
        <div class="qz-a" hidden><span class="qz-r"></span> ${fmtT(q.explain)}${C.mark(q.cite)}</div></div>`).join('')}</div>` : ''}
      ${C.list()}
      <div class="fab"><button data-totoc>소제목</button><button data-totop>맨 위</button></div>
      <div class="lnav">${(() => { const i = SECTIONS.indexOf(sec); return `${i > 0 ? `<a href="#learn/${SECTIONS[i - 1].id}">← ${esc(SECTIONS[i - 1].title)}</a>` : '<span></span>'}${i < SECTIONS.length - 1 ? `<a href="#learn/${SECTIONS[i + 1].id}">${esc(SECTIONS[i + 1].title)} →</a>` : `<a href="#papers">논문 ${PAPERS.length}편 →</a>`}`; })()}</div>
    </article></div>`;
  // 퀴즈: 틀리면 해설을 숨기고 다시 고르게 한다. 해설은 맞히거나 '정답·해설 보기'를 눌러야 열린다
  root.querySelectorAll('.qz').forEach((box) => {
    const q = QUIZ[sec.id][+box.dataset.qz];
    const a = box.querySelector('.qz-a'), m = box.querySelector('.qz-m');
    const reveal = (ok) => {
      box.querySelectorAll('[data-o]').forEach((x) => x.classList.toggle('right', +x.dataset.o === q.answer));
      m.hidden = true; a.hidden = false;
      a.querySelector('.qz-r').textContent = ok ? '맞아요.' : '정답은 초록 보기예요.';
      a.classList.toggle('ok', ok);
    };
    box.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      if (!a.hidden) return; // 이미 정답을 봤으면 그대로
      if (+b.dataset.o === q.answer) return reveal(!box.querySelector('.wrong'));
      b.classList.add('wrong');
      m.hidden = false;
    }));
    m.querySelector('[data-show]').onclick = () => reveal(false);
  });
  ctx.calcs.forEach((id) => root.querySelectorAll(`[data-calc="${id}"]`).forEach((el) => CALCS[id]?.(el, sec)));
  root.querySelectorAll('[data-ref]').forEach((a) => (a.onclick = () => root.querySelector(`#ref-${a.dataset.ref}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })));
  const hs = root.querySelectorAll('.lh');
  root.querySelectorAll('[data-h]').forEach((a) => (a.onclick = () => hs[+a.dataset.h]?.scrollIntoView({ behavior: 'smooth', block: 'start' })));
  root.querySelector('[data-hq]')?.addEventListener('click', () => root.querySelector('#h-quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  root.querySelector('[data-totop]').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  root.querySelector('[data-totoc]').onclick = () => { const d = root.querySelector('.mtoc'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } else window.scrollTo({ top: 0, behavior: 'smooth' }); };
  markWide(root);
  root.querySelectorAll('[data-go3d]').forEach((b) => (b.onclick = () => opts.go3d?.(b.dataset.go3d)));
  const sIn = root.querySelector('.srch');
  sIn.oninput = () => drawSearch(root, sIn.value);
  if (PENDING_H !== null) { const h = hs[PENDING_H]; PENDING_H = null; if (h) setTimeout(() => h.scrollIntoView({ block: 'start' }), 30); }
  else if (opts.h) { const h = root.querySelector(`#h-${CSS.escape(opts.h)}`); if (h) setTimeout(() => h.scrollIntoView({ block: 'start' }), 30); }
  // 체크리스트만 인쇄: 나머지는 인쇄할 때 숨긴다
  root.querySelectorAll('[data-print]').forEach((b) => (b.onclick = () => {
    const pb = document.createElement('div');
    pb.id = 'printbox'; pb.innerHTML = b.closest('.printable').outerHTML;
    document.body.appendChild(pb); document.body.classList.add('print-one');
    const done = () => { pb.remove(); document.body.classList.remove('print-one'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); }
  }));
}

function paperCard(p, open) {
  const row = (k, v) => (v && v !== 'not reported' ? `<tr><th>${k}</th><td>${fmt(v)}</td></tr>` : '');
  return `<article class="pc ${open ? 'open' : ''}" id="p-${p.key}">
    <header data-open="${p.key}"><div class="pc-m"><b>${esc(p.short)} ${p.year}</b> · ${esc(p.journal || '')}${p.verified ? '<span class="ok">검증됨</span>' : '<span class="chk">검증 전</span>'}</div>
      <h3>${esc(p.title)}</h3>
      <div class="pc-t">${(p.supports || []).map((t) => `<span>${esc(TAGS[t] || t)}</span>`).join('')}</div>
      <div class="pc-l">${p.doi_url ? `<a href="${esc(p.doi_url)}" target="_blank" rel="noopener">DOI ↗</a>` : ''}${p.pubmed_url ? `<a href="${esc(p.pubmed_url)}" target="_blank" rel="noopener">PubMed ↗</a>` : ''}${p.pmc_url ? `<a href="${esc(p.pmc_url)}" target="_blank" rel="noopener">PMC 전문 ↗</a>` : ''}</div>
    </header>
    ${open ? `<div class="pc-b">
      ${p.ko_summary ? `<p class="lead">${fmtT(p.ko_summary)}</p>` : ''}
      <h4>목적</h4><p>${fmtT(p.aim)}</p>
      <h4>재료와 방법</h4><div class="tw"><table class="kv"><tbody>
        ${row('장비', p.platform)}${row('시료', p.sample_type)}${row('화학', p.chemistry)}${row('반응 부피', p.reaction_volume)}${row('주형', p.template_input)}${row('제한효소', p.digestion)}${row('droplet 생성', p.droplet_generation)}
      </tbody></table></div>
      ${p.reaction_setup?.length ? `<h4>반응액 조성</h4><div class="tw"><table><thead><tr><th>성분</th><th>양·최종 농도</th></tr></thead><tbody>${p.reaction_setup.map((r) => `<tr><td>${esc(r.component)}</td><td>${esc(r.amount)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${p.cycling?.length ? `<h4>PCR 조건</h4><div class="tw"><table><thead><tr><th>단계</th><th>°C</th><th>시간</th><th>반복</th><th>ramp</th></tr></thead><tbody>${p.cycling.map((c) => `<tr><td>${esc(c.step)}</td><td>${esc(c.temp_c)}</td><td>${esc(c.time)}</td><td>${esc(c.cycles || '')}</td><td>${esc(c.ramp || '')}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <h4>읽기·분석</h4><div class="tw"><table class="kv"><tbody>${row('읽기·분석', p.reading_and_analysis)}${row('threshold', p.threshold_method)}${row('droplet 기준', p.droplet_acceptance)}${row('대조군', p.controls)}</tbody></table></div>
      ${p.key_results?.length ? `<h4>주요 결과</h4><div class="tw"><table><thead><tr><th>결과</th><th>값</th><th>위치</th></tr></thead><tbody>${p.key_results.map((r) => `<tr><td>${esc(r.result)}</td><td>${esc(r.value)}</td><td>${esc(r.locator || '')}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${p.lessons_for_users?.length ? `<h4>실험에 주는 교훈</h4><ul class="ll">${p.lessons_for_users.map((l) => `<li>${fmtT(l)}</li>`).join('')}</ul>` : ''}
      ${p.check_note ? `<p class="tn">${fmt(p.check_note)}</p>` : ''}
    </div>` : ''}
  </article>`;
}

export function drawPapers(root, key) {
  const tag = (location.hash.match(/tag=([\w-]+)/) || [])[1];
  const list = PAPERS.filter((p) => !tag || (p.supports || []).includes(tag));
  const used = [...new Set(PAPERS.flatMap((p) => p.supports || []))];
  root.innerHTML = `<div class="doc-grid">
    <nav class="toc"><div class="toc-h">ddPCR A–Z</div><ol>${SECTIONS.map((s) => `<li><a href="#learn/${s.id}"><i>${s.no}</i>${esc(s.title)}</a></li>`).join('')}<li class="on"><a href="#papers"><i>📄</i>논문 ${PAPERS.length}편</a></li></ol></nav>
    <article class="lsec">
      <div class="lsec-no">참고 논문</div><h2>ddPCR 논문 ${PAPERS.length}편: 방법과 결과</h2>
      <p class="lead">각 논문의 재료와 방법(반응액·PCR 조건·분석 기준)과 주요 결과를 정리했습니다. 카드를 누르면 펼쳐지고, 링크로 원문에 바로 갈 수 있습니다.</p>
      <div class="ptags"><a href="#papers" class="${tag ? '' : 'on'}">전체</a>${used.map((t) => `<a href="#papers?tag=${t}" class="${t === tag ? 'on' : ''}">${esc(TAGS[t] || t)}</a>`).join('')}</div>
      <div class="plist">${list.map((p) => paperCard(p, p.key === key)).join('')}</div>
    </article></div>`;
  root.querySelectorAll('[data-open]').forEach((h) => (h.onclick = (e) => {
    if (e.target.closest('a')) return;
    const k = h.dataset.open;
    location.hash = k === key ? '#papers' : `#papers/${k}`;
  }));
  if (key) root.querySelector(`#p-${key}`)?.scrollIntoView({ block: 'start' });
}

export const LEARN_IDS = SECTIONS.map((s) => s.id);
