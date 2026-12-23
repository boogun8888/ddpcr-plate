import * as THREE from 'three';
import { World, B } from './scene3d.js';
import { Sim } from './sim.js';
import { QS } from './qs.js';
import { STATIONS, PARTS, STATION_PARTS, SUPERMIX, TROUBLE } from './content.js';
import { drawLearn, drawPapers, LEARN_IDS } from './learn/learn.js';
import { LANG, setLang, translateStatic } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);

// 영문판: index.html에 적힌 글자를 바꾸고, 머리의 언어 단추를 단다
translateStatic();
{
  const lb = $('[data-lang]');
  if (lb) {
    lb.textContent = LANG === 'ko' ? 'EN' : '한국어';
    lb.lang = LANG === 'ko' ? 'en' : 'ko';
    lb.setAttribute('aria-label', LANG === 'ko' ? 'English' : 'View in Korean');
    lb.onclick = () => setLang(LANG === 'ko' ? 'en' : 'ko');
  }
}
// footer의 오픈소스 고지 창 (내용은 build.mjs가 THIRD_PARTY_NOTICES.txt에서 넣는다)
{
  const dlg = $('#notices');
  const open = $('[data-notices]');
  if (dlg && open) {
    const close = () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')); // dialog를 모르는 브라우저도 닫히게
    open.onclick = () => (dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''));
    $('[data-notices-close]', dlg).onclick = close;
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); }); // 바깥을 누르면 닫기
  }
}
const T = (x, y, z) => new THREE.Vector3(x, y, z);

// 화면 비율이 좁으면 카메라를 뒤로 물린다 (기준 비율 1.55)
function camFor(id) {
  const [p, t] = CAM[id];
  return [p.clone(), t.clone()]; // 비율 보정은 World.flyTo에서
}

const CAM = {
  overview: [T(-0.02, 1.5, 2.8), T(0.0, 0.04, 0.02)],   // 작업대 전체 (왼쪽 피펫 자리부터 PC까지)
  prep: [T(-0.95, 0.62, 0.98), T(-1.12, 0.06, 0.08)],   // 피펫·팁·시약 통 자리
  dg: [T(-0.70, 0.46, 0.74), T(-0.79, 0.05, 0.08)],
  px1: [T(-0.28, 0.44, 0.82), T(-0.39, 0.11, 0.06)],
  t100: [T(0.14, 0.5, 0.8), T(0.0, 0.12, 0.04)],
  reader: [T(0.62, 0.64, 1.1), T(0.58, 0.12, 0.06)],
  analysis: [T(0.92, 0.5, 0.82), T(1.16, 0.25, -0.08)],
};
const STATION_NODE = { dg: 'DG', px1: 'PX1', t100: 'T100', reader: 'READER', analysis: 'PC' };
const SUMMARY = {
  overview: '시료 준비부터 결과 분석까지 장비 4대를 차례로 씁니다. 장비 이름표나 위의 단계를 누르세요.',
  prep: '반응마다 22 µL(20 µL 조성 × 1.1)를 만들어 그중 20 µL를 카트리지에 넣습니다. 여러 개는 master mix를 반응 수 + 10%로 만듭니다.',
  dg: '카트리지에 시료 20 µL와 오일 70 µL를 넣으면 위 줄에 droplet이 모입니다. 그중 40 µL를 plate로 옮깁니다. 한 번에 8개.',
  px1: 'droplet을 옮긴 plate에 호일을 180 °C · 5초로 붙여 PCR 중 증발을 막습니다.',
  t100: '변성 → annealing/extension을 한 묶음으로 40회 반복합니다. ramp rate 2 °C/s, 뚜껑 105 °C, 부피 40 µL.',
  reader: 'well마다 droplet을 한 줄로 흘려 형광을 읽고, 양성·음성 droplet 수를 셉니다.',
  analysis: '양성 droplet 비율로 농도(copies/µL)를 계산합니다. 1D로 threshold를, 2D로 두 채널 관계를 봅니다. 자동 분석이 안 된 well(Status CHECK)은 대조 well을 보고 직접 판정합니다.',
};

let world, sim, qs;
let station = 'overview';
let mode = 'learn';
let curPart = null;
const markers = {};

// ── 알림: 글 길이에 맞춰 오래 보이고(초당 약 7자), 마우스를 올리면 멈춘다. 지난 알림은 기록에 남는다
const ALOG = [];
function alert(kind, title, text, ref) {
  const box = $('#toast');
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.dataset.kind = kind;
  el.innerHTML = `<b>${title}</b><span>${text || ''}</span>${ref ? `<em>${ref}</em>` : ''}<button class="tx" aria-label="알림 닫기">✕</button><div class="tbar"><i></i></div>`;
  box.prepend(el);
  while (box.children.length > 3) box.lastChild.remove();
  ALOG.unshift({ kind, title, text, ref });
  ALOG.length = Math.min(ALOG.length, 30);
  drawAlog();
  const len = (title + (text || '')).length;
  const total = Math.min(40000, Math.max(kind === 'error' ? 9000 : 6000, len * 140));
  let left = total, t0 = performance.now(), paused = false, raf = 0;
  const bar = el.querySelector('.tbar i');
  const gone = () => { cancelAnimationFrame(raf); el.classList.add('out'); setTimeout(() => el.remove(), 600); };
  const tick = () => {
    if (!el.isConnected) return;
    if (!paused) { const now = performance.now(); left -= now - t0; t0 = now; }
    bar.style.transform = `scaleX(${Math.max(0, left / total)})`;
    if (left <= 0) return gone();
    raf = requestAnimationFrame(tick);
  };
  el.onmouseenter = () => { paused = true; };
  el.onmouseleave = () => { paused = false; t0 = performance.now(); };
  el.querySelector('.tx').onclick = (e) => { e.stopPropagation(); gone(); };
  raf = requestAnimationFrame(tick);
}
// 다음 단계로 넘어가면 앞 단계의 오답·힌트 알림은 치운다 (기록에는 남음)
function clearAlerts() { $('#toast').querySelectorAll('.toast').forEach((el) => { if (el.dataset.kind === 'error' || el.dataset.kind === 'hint') el.remove(); }); }
function drawAlog() {
  const b = $('[data-alog]');
  if (b) b.textContent = `지난 알림 ${ALOG.length}`;
  const box = $('.alog');
  if (!box || box.hidden) return;
  box.innerHTML = `<h4>지난 알림 (최근 것이 위)</h4>${ALOG.length ? `<ol>${ALOG.map((a) => `<li><b>${a.title}</b>${a.text || ''}${a.ref ? ` <em>${a.ref}</em>` : ''}</li>`).join('')}</ol>` : '<p class="fine">아직 없어요.</p>'}`;
}

// ── 실습을 하던 중에 다른 곳으로 가면 진행이 처음으로 돌아가므로 먼저 묻는다
function simBusy() { return mode === 'sim' && sim?.st && sim.i > 0 && sim.i < sim.steps.length; }
function ask(msg, yes, yesLabel = '이동') {
  document.querySelector('.ask')?.remove();
  const el = document.createElement('div');
  el.className = 'ask';
  el.innerHTML = `<div class="ask-b" role="alertdialog" aria-modal="true"><p>${msg}</p><div class="row"><button class="btn" data-n>계속 하기</button><button class="btn primary" data-y>${yesLabel}</button></div></div>`;
  document.body.appendChild(el);
  el.querySelector('[data-n]').onclick = () => el.remove();
  el.querySelector('[data-y]').onclick = () => { el.remove(); yes(); };
  el.onclick = (e) => { if (e.target === el) el.remove(); };
  el.querySelector('[data-n]').focus();
}
function guard(fn) {
  if (!simBusy()) return fn();
  ask(`직접 해보기를 ${sim.i + 1}/${sim.steps.length}단계까지 했어요. 이동하면 이 장비 실습은 처음부터 다시 해야 합니다.`, fn);
}

// ── 반짝이는 동그라미 (클릭할 곳)
let ringNode = null;
function ring(node, label = '') { ringNode = node; const r = $('#ring'); r.classList.toggle('show', !!node); r.dataset.label = node ? label : ''; }
// 동그라미 안쪽(가운데에서 반지름 약 34 px, 휴대폰 40 px)을 누르면 대상 부품을 누른 것으로 본다
function ringHit(cx, cy) {
  if (!ringNode) return false;
  const rc = $('#ring').getBoundingClientRect();
  if (!rc.width) return false;
  const R = matchMedia('(pointer: coarse)').matches ? 40 : 34;
  return Math.hypot(cx - (rc.left + rc.width / 2), cy - (rc.top + rc.height / 2)) <= R;
}

// ── 상단 단계 탭
function drawTabs() {
  $('.tabs').innerHTML = STATIONS.map((s) => `<button class="${s.id === station ? 'on' : ''}" data-st="${s.id}">${s.no ? `<i>${s.no}</i>` : ''}${s.short}</button>`).join('');
  $('.tabs').querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => guard(() => goStation(b.dataset.st))));
  $('.mode').querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
}

let userMoved = false; // 사용자가 직접 돌려 봤으면 창 크기가 바뀌어도 시점을 건드리지 않는다
function goStation(id, keepMode = false) {
  station = id;
  userMoved = false;
  curPart = null;
  try { history.replaceState(null, '', `#${id}`); } catch { /* 일부 보기 화면에서는 주소를 못 바꿈 */ }
  const v3 = document.querySelector('.views [data-view="3d"]'); if (v3) v3.setAttribute('href', `#${id}`); // 학습 자료에서 돌아오면 같은 단계로
  if (!keepMode && (id === 'overview')) mode = 'learn';
  world.flyTo(...camFor(id));
  sim.stop();
  drawTabs();
  drawMarkers();
  drawPanel();
  drawBelow();
  if (mode === 'sim' && ['dg', 'px1', 't100', 'reader'].includes(id)) sim.start(id);
  else sim.prepareFor(id === 'overview' || id === 'prep' ? 'dg' : id);
}

function setMode(m) {
  mode = m;
  goStation(station, true);
}

// ── 번호 표시
function drawMarkers() {
  const box = $('#markers');
  box.innerHTML = '';
  for (const k in markers) delete markers[k];
  if (mode === 'sim' && station !== 'overview' && station !== 'prep') return;
  if (station === 'overview' || station === 'prep') {
    stKey = '';
    const list = STATIONS.filter((x) => STATION_NODE[x.id]);
    // 이름표를 위로 올렸을 때 장비까지 잇는 선 (이름표보다 먼저 넣어 이름표 밑에 깔리게)
    const stems = list.map(() => {
      const st = document.createElement('span');
      st.className = 'mk-stem';
      box.appendChild(st);
      return st;
    });
    list.forEach((s, i) => {
      const el = document.createElement('button');
      el.className = 'mk station';
      el.innerHTML = `<i>${s.no}</i>${s.tag}`;
      el.onclick = () => guard(() => goStation(s.id));
      box.appendChild(el);
      const n = world.N(STATION_NODE[s.id]);
      const box3 = new THREE.Box3().setFromObject(n);
      const top = world.worldCenter(n);
      const foot = new THREE.Vector3(top.x, box3.max.y, top.z);
      top.y += s.id === 'analysis' ? 0.25 : s.id === 'reader' ? 0.2 : 0.16;
      markers['st_' + s.id] = { el, pos: top, foot, stem: stems[i], station: true };
    });
    return;
  }
  (STATION_PARTS[station] || []).forEach((pid, i) => {
    const HS_FALLBACK = { tips20: ['HS_tips', 'TIPRACK_20'], tips200: ['TIPRACK_200'], tip_waste: ['TIP_WASTE'], reservoir: ['RESERVOIR'] };
    const hs = world.N('HS_' + pid) || (HS_FALLBACK[pid] || []).map((n) => world.N(n)).find(Boolean);
    if (!hs) return;
    const el = document.createElement('button');
    el.className = `mk ${pid === curPart ? 'on' : ''}`;
    el.textContent = i + 1;
    el.title = PARTS[pid].name;
    el.onclick = () => showPart(pid);
    box.appendChild(el);
    markers[pid] = { el, node: hs };
  });
}

// ── 전체 보기 이름표 배치
// 이름표끼리 겹치거나, 이름표가 다른 장비 윗면을 가리거나, 화면 밖으로 나가면 그 이름표를 위로 한 줄씩 올린다.
// 올린 이름표는 장비 윗면까지 선을 긋는다. 겹치지 않으면 모두 제자리(줄 0)라 넓은 화면은 그대로다.
// 자리 후보(줄 0 제자리, 1–4 위로, 위에 자리가 없을 때 -1 한 줄 아래)의 조합을 차례로 따지되,
// 지금까지 찾은 가장 좋은 배치보다 비용이 커지면 그 가지는 더 보지 않는다.
// 화면이 멈춰 있으면(이름표 자리가 그대로면) 다시 따지지 않는다.
const ST_ROWS = [0, 1, 2, 3, 4, -1], ST_GAP = 6, ST_EDGE = 6;
let stKey = '';
addEventListener('resize', () => { for (const m of Object.values(markers)) m.w = 0; });
// 보임·숨김이 바뀔 때만 스타일을 쓴다 (매 프레임 같은 값을 다시 써서 브라우저가 다시 계산하지 않게)
const setDisplay = (el, on) => { const d = on ? '' : 'none'; if (el.style.display !== d) el.style.display = d; };
const fit = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
// 선분 s가 사각형 a를 지나는가 (Liang–Barsky 자르기)
function segHits(a, s) {
  if (!s) return false;
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0;
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, s.x0 - (a.x - 2)], [dx, a.r + 2 - s.x0], [-dy, s.y0 - a.y], [dy, a.b - s.y0]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t0 < t1;
}

function layoutStations(list, W, H) {
  const n = list.length;
  // 이름표 i를 후보 자리 c에 놓았을 때의 사각형과 그때 그릴 선(이름표 아래 → 장비 윗면 점).
  // 잘리지 않게 화면 안으로 밀어 넣는다 (장비가 화면에서 많이 벗어난 이름표는 updateMarkers에서 이미 숨겼다).
  const R = list.map((L) => {
    const x = fit(L.x - L.w / 2, ST_EDGE, W - ST_EDGE - L.w);
    const y0 = fit(L.y - L.h / 2, ST_EDGE, H - ST_EDGE - L.h);
    return ST_ROWS.map((k) => {
      const y = y0 - k * (L.h + ST_GAP), b = y + L.h;
      const stem = k > 0 && L.fy > b ? { x0: fit(L.fx, x + 14, x + L.w - 14), y0: b, x1: L.fx, y1: L.fy } : null;
      return { x, y, r: x + L.w, b, k, stem };
    });
  });
  const key = W + ',' + H + '|' + list.map((L) => [L.x, L.y, L.fx, L.fy, L.w, L.h].map(Math.round).join(',')).join('|');
  if (key !== stKey || list.some((L) => L.m.slot === undefined)) {
    stKey = key;
    const hit = (a, b) => a.x < b.r + 3 && b.x < a.r + 3 && a.y < b.b + 3 && b.y < a.b + 3;
    // 비용: 화면 밖으로 나감 2000(겹치더라도 보이는 편이 낫다), 겹침 1000, 다른 이름표의 선을 가림 100,
    // 한 줄 올릴 때마다 10, 한 줄 내림 300(장비를 가리므로 위에 자리가 없을 때만),
    // 지난 프레임과 자리가 달라지면 4 (화면을 돌릴 때 이름표가 자꾸 뛰지 않게)
    const self = (i, c) => {
      const a = R[i][c];
      return (a.k > 0 ? a.k * 10 : a.k < 0 ? 300 : 0) + (a.y < ST_EDGE || a.b > H - ST_EDGE ? 2000 : 0)
        + (list[i].m.slot !== undefined && list[i].m.slot !== c ? 4 : 0);
    };
    const all = [...ST_ROWS.keys()];
    const order = list.map((L) => { const p = L.m.slot ?? 0; return [p, ...all.filter((c) => c !== p)]; });
    const slots = new Array(n).fill(0);
    let best = null, bestCost = Infinity;
    const dfs = (i, cost) => {
      if (cost >= bestCost) return;
      if (i === n) { bestCost = cost; best = slots.slice(); return; }
      for (const c of order[i]) {
        const a = R[i][c];
        let s = cost + self(i, c);
        for (let j = 0; j < i && s < bestCost; j++) {
          const b = R[j][slots[j]];
          if (hit(a, b)) s += 1000;
          if (segHits(a, b.stem)) s += 100;
          if (segHits(b, a.stem)) s += 100;
        }
        slots[i] = c;
        dfs(i + 1, s);
      }
    };
    dfs(0, 0);
    list.forEach((L, i) => { L.m.slot = best[i]; });
  }
  list.forEach((L, i) => {
    const m = L.m, a = R[i][m.slot], s = a.stem;
    m.el.style.transform = `translate(${a.x}px, ${a.y}px)`;
    // 위로 올린 이름표만 장비 윗면 점까지 선을 긋는다 (이름표를 옆으로 밀었으면 선이 기운다)
    setDisplay(m.stem, !!s);
    if (s) {
      const dx = s.x1 - s.x0, dy = s.y1 - s.y0;
      m.stem.style.height = `${Math.hypot(dx, dy)}px`;
      m.stem.style.transform = `translate(${s.x0 - 1}px, ${s.y0}px) rotate(${-Math.atan2(dx, dy)}rad)`;
      // 장비 윗면 점이 화면 밖이면 끝의 점은 그리지 않는다
      m.stem.classList.toggle('nodot', s.x1 < 0 || s.x1 > W || s.y1 > H);
    }
  });
}

function updateMarkers() {
  const v = new THREE.Vector3();
  const st = [];
  const W = world.vw, H = world.vh;
  for (const m of Object.values(markers)) {
    if (m.station) {
      const p = world.project(v.copy(m.pos)), f = world.project(v.copy(m.foot));
      // 장비가 화면에서 많이 벗어나면 이름표를 숨긴다 (가장자리에 조각만 걸쳐 보이지 않게)
      const off = p.behind || p.x < -60 || p.x > W + 60 || p.y < -40 || p.y > H + 40;
      setDisplay(m.el, !off);
      if (off) { setDisplay(m.stem, false); continue; }
      if (!m.w) { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; }
      st.push({ m, x: p.x, y: p.y, fx: f.x, fy: f.y, w: m.w, h: m.h });
      continue;
    }
    if (m.node) m.node.getWorldPosition(v); else v.copy(m.pos);
    const p = world.project(v);
    m.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    m.el.style.display = p.behind ? 'none' : '';
  }
  if (st.length) layoutStations(st, W, H);
  if (ringNode) {
    const c = ringNode.name.startsWith('HS_') ? ringNode.getWorldPosition(v) : world.worldCenter(ringNode);
    const p = world.project(c);
    $('#ring').style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
  }
  ghostToasts();
}
// 알림이 반짝이는 동그라미를 가리면 그 알림을 흐리게 하고 누르면 아래로 통과시킨다 (휴대폰에서 화면이 좁을 때)
function ghostToasts() {
  const ts = $('#toast').children;
  if (!ts.length) return;
  const r = ringNode ? $('#ring').getBoundingClientRect() : null;
  for (const el of ts) {
    let hit = false;
    if (r && r.width) {
      const t = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2 + 12;
      const dx = Math.max(t.left - cx, 0, cx - t.right), dy = Math.max(t.top - cy, 0, cy - t.bottom);
      hit = dx * dx + dy * dy < R * R;
    }
    el.classList.toggle('ghost', hit);
  }
}

// ── 오른쪽 패널
function partCard(pid) {
  const p = PARTS[pid];
  const idx = (STATION_PARTS[p.st] || []).indexOf(pid);
  const table = p.table ? `<table class="tbl">${p.table.map((r, i) => `<tr>${r.map((c) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</table>` : '';
  const care = p.care ? `<h4>관리 · 주의</h4><ul>${p.care.map((c) => `<li>${c}</li>`).join('')}</ul>` : '';
  const errs = p.errors ? `<h4>이럴 땐</h4>${p.errors.map(([a, b]) => `<div class="err"><div class="q">${a}</div><div class="a">→ ${b}</div></div>`).join('')}` : '';
  return `<button class="back" data-back>← ${STATIONS.find((s) => s.id === p.st)?.name || ''} 부품 목록</button>
    <div class="pc-h">${idx >= 0 ? `<span class="num">${idx + 1}</span>` : ''}<h3>${p.name}</h3></div>
    <p class="what">${p.what}</p>${table}${care}${errs}<div class="src">출처: ${p.src}</div>`;
}

function prepPanel() {
  const s = sim.state;
  const n = s.prepN || 8;
  const sm = SUPERMIX[s.supermix];
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  const k = n * 1.1; // 반응 수 + 10%
  // 3장 표 1·4와 같은 방식: 20 µL 조성 × 1.1 = 반응마다 22 µL. supermix·primer·probe는 master mix로, DNA와 물은 tube마다
  const rows = sm.rows.map(([name, v, fin], i) => {
    const per = v == null ? null : v * 1.1;
    const tube = i === sm.rows.length - 1; // 마지막 줄 = DNA + 물
    return `<tr><td>${name}${fin ? `<br><small>${fin}</small>` : ''}</td><td>${v == null ? '가변' : f2(v)}</td><td>${per == null ? '가변' : f2(per)}</td><td>${tube ? 'tube마다' : per == null ? '가변' : f2(per * k)}</td></tr>`;
  }).join('');
  const fixed = sm.rows.reduce((a, r) => a + (r[1] || 0), 0);
  return `<h3 class="st-h"><i>1</i>시료 준비</h3>
    <p class="what">${SUMMARY.prep}</p>
    <label class="fld">Supermix <select data-sm>${Object.entries(SUPERMIX).map(([key, v]) => `<option value="${key}" ${key === s.supermix ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
    <p class="fine">supermix는 실험에 따라 고릅니다. probe 없이 primer만 쓰면 EvaGreen, probe 실험에서 UNG로 예전 산물 오염을 막으려면 Supermix for Probes(dUTP\u00a0포함), 드문 표적을 찾거나 산물을 회수하려면\u00a0No\u00a0dUTP를\u00a0고릅니다.</p>
    <label class="fld">반응 수 (대조 포함) <input type="number" min="1" max="96" value="${n}" data-n></label>
    <table class="tbl"><tr><th>성분</th><th>20 µL 조성</th><th>반응당 22 µL</th><th>${n}개 + 10% µL</th></tr>${rows}
      <tr class="sum"><td>합계</td><td>20</td><td>22</td><td></td></tr></table>
    <p class="fine">20 µL 조성에 1.1을 곱해 반응마다 22 µL를 만들고, 그중 20 µL를 카트리지에 넣습니다(제조사 권장 22–25 µL). master\u00a0mix는 반응 수에 10%를 더해 만들고, DNA와 물은 tube마다 넣습니다. DNA 부피를 모든 tube에서 같게 정했다면 물은 master\u00a0mix에 함께 넣어도 됩니다(3장\u00a0표\u00a04). NTC tube에는 DNA 대신 같은 부피의 물을 넣습니다. ${fixed < 20 ? 'primer는 원액 농도에 따라 부피가 달라집니다. ' : 'primer와 probe를 0.5 µL씩 넣으면 최종 농도는 원액의 1/40입니다(예: 10\u00a0µM이면 250\u00a0nM). '}자세한 계산은 A–Z 학습 3장 계산기로 합니다. <em>Bio-Rad 응용 가이드 2장 p.17, 10장 p.115</em></p>
    <p class="fine">다음 단계 실습은 8-strip 예제로 진행합니다: 1번 NTC, 2번 양성 대조, 3–6번 시료 4개, 남는 튜브는 buffer control. supermix 선택은 오일 종류, PCR 조건, 분석 설정으로 이어집니다.</p>
    <h4>체크</h4><ul class="check">
      <li>template을 뺀 나머지를 먼저 섞어 나눠 담고, template은 마지막에 넣습니다. <em>QG 2-1-(3)</em></li>
      <li>사람 genomic DNA를 자르지 않고 넣으면 반응당 66 ng 이하. 더 넣으려면 증폭 부위를 자르지 않는 제한효소로 처리합니다. 공용시설 SOP 표의 "주형 330 ng 이하"는 그 SOP의 상한이고 확인 필요입니다(3장 표 2). <em>QG 2-1-(2), 공용시설 SOP p.3</em></li>
      <li>처음 해 보는 target이면 DNA 5–10 ng으로 시작합니다. <em>TS 3-20</em></li>
      <li>완성한 반응액은 부피의 90%로 10번 피펫팅하거나 15초 vortex합니다(제조사). TS는 5회 이상 또는 vortex. 카트리지 안에서 섞지 않습니다. <em>Bio-Rad 응용 가이드 10장 p.116, TS 3-4</em></li>
      <li>amplicon이 없는 PCR 후드에서 준비하고, NTC를 먼저 넣습니다. <em>TS 3-1</em></li>
      <li>양성 대조(표적이 확실히 든 시료)를 같은 판에 넣습니다. 자동 분석이 안 될 때 threshold를 정하는 기준이 됩니다. <em>dMIQE 2020</em></li>
    </ul>
    <button class="btn primary wide" data-go>다음: 2 Droplet 생성 →</button>`;
}

function stationPanel() {
  const st = STATIONS.find((s) => s.id === station);
  if (station === 'overview') {
    return `<h3 class="st-h">전체 흐름</h3><p class="what">${SUMMARY.overview}</p>
      <ol class="flow">${STATIONS.filter((s) => s.no).map((s) => `<li data-st="${s.id}"><i>${s.no}</i><div><b>${s.name}</b><span>${SUMMARY[s.id]}</span></div></li>`).join('')}</ol>
      <p class="fine">용량·온도·시간 같은 절차 수치는 Bio-Rad 설명서와 국문 퀵가이드(QG)·troubleshooting(TS)에서 가져왔습니다. 분석 화면의 droplet 수와 농도는 연습용으로 만든 값입니다.</p>`;
  }
  const list = (STATION_PARTS[station] || []).map((pid, i) => `<li data-p="${pid}"><i>${i + 1}</i>${PARTS[pid].name}</li>`).join('');
  const canSim = ['dg', 'px1', 't100', 'reader'].includes(station);
  return `<h3 class="st-h"><i>${st.no}</i>${st.name}</h3><div class="dev">${st.device || ''}</div>
    <p class="what">${SUMMARY[station]}</p>
    ${station === 'analysis' ? '<button class="btn primary wide" data-qs>분석 화면 열기</button>' : ''}
    ${canSim ? '<button class="btn primary wide" data-sim>직접 해보기 시작</button>' : ''}
    <h4>부품 (번호를 누르세요)</h4><ol class="plist">${list}</ol>
    ${station === 't100' ? tableT100() : ''}`;
}

function tableT100() {
  return Object.values(SUPERMIX).map((sm) => `<details class="pcr"><summary>${sm.name}</summary><table class="tbl"><tr><th>단계</th><th>°C</th><th>시간</th><th>cycle</th></tr>${sm.pcr.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table><p class="fine">cycle 40인 두 단계는 한 묶음으로 40회 반복합니다.</p></details>`).join('');
}

function drawPanel() {
  const el = $('#panel');
  el.classList.toggle('simmode', mode === 'sim');
  if (station === 'prep') {
    el.innerHTML = prepPanel();
    el.querySelector('[data-sm]').onchange = (e) => { sim.state.supermix = e.target.value; drawPanel(); };
    el.querySelector('[data-n]').oninput = (e) => { sim.state.prepN = Math.max(1, Math.min(96, +e.target.value || 1)); const pos = e.target.selectionStart; drawPanel(); const i = $('[data-n]'); i.focus(); try { i.setSelectionRange(pos, pos); } catch {} };
    el.querySelector('[data-go]').onclick = () => goStation('dg');
    return;
  }
  if (mode === 'sim' && ['dg', 'px1', 't100', 'reader'].includes(station)) {
    el.innerHTML = `<div class="sim-head"><h3 class="st-h"><i>${STATIONS.find((s) => s.id === station).no}</i>${STATIONS.find((s) => s.id === station).name} · 직접 해보기</h3></div><div id="simbox"></div>`;
    sim.panel = $('#simbox');
    if (sim.st === station) sim._render();
    return;
  }
  el.innerHTML = curPart ? partCard(curPart) : stationPanel();
  el.querySelector('[data-back]')?.addEventListener('click', () => { curPart = null; drawMarkers(); drawPanel(); });
  el.querySelectorAll('[data-p]').forEach((li) => (li.onclick = () => showPart(li.dataset.p)));
  el.querySelectorAll('.flow [data-st]').forEach((li) => (li.onclick = () => guard(() => goStation(li.dataset.st))));
  el.querySelector('[data-sim]')?.addEventListener('click', () => setMode('sim'));
  el.querySelector('[data-qs]')?.addEventListener('click', () => openQS('analyze'));
}

// 안쪽 부품을 고르면 그 장비의 문·뚜껑·드로어를 열어 보여 준다
const REVEAL = { dg_bay: 'dg', dg_lid: 'dg', rd_holder: 'rd', rd_door: 'rd', t100_block: 't100', t100_lid: 't100', t100_handle: 't100', px1_drawer: 'px1', px1_heater: 'px1' };
function reveal(which) {
  const w = world;
  // 실습(sim.js)과 같은 기준점: 모델의 AN_* 열린 자리, 닫힌 자리는 처음 위치(H)
  w.tween(w.N('DG_lid'), { pos: which === 'dg' ? w.A('AN_dg_lid_open', B(0, 0.075, 0.038)) : w.H('DG_lid') }, 1000);
  w.tween(w.N('RD_door'), { pos: which === 'rd' ? w.A('AN_rd_door_open', B(0.172, -0.072, 0.087)) : w.H('RD_door') }, 1000);
  w.tween(w.N('T100_lid'), { quat: new THREE.Quaternion().setFromAxisAngle(T(1, 0, 0), which === 't100' ? -THREE.MathUtils.degToRad(w.N('T100_lid').userData.open_deg ?? 72) : 0) }, 1000);
  w.tween(w.N('PX1_drawer'), { pos: which === 'px1' ? w.A('AN_px1_drawer_open', w.H('PX1_drawer').add(T(0, 0, 0.19))) : w.H('PX1_drawer') }, 1000);
}

function showPart(pid) {
  const p = PARTS[pid];
  if (!p) return;
  if (p.st !== station && STATION_PARTS[p.st]?.includes(pid)) { station = p.st; world.flyTo(...camFor(station)); drawBelow(); }
  if (mode === 'sim' || sim.st) { mode = 'learn'; sim.stop(); sim.prepareFor(station === 'overview' || station === 'prep' ? 'dg' : station); }
  drawTabs();
  reveal(REVEAL[pid] || null);
  curPart = pid;
  drawMarkers();
  drawPanel();
  const hs = world.N('HS_' + pid);
  if (hs) {
    const v = hs.getWorldPosition(new THREE.Vector3());
    const cam = world.camera.position.clone().sub(world.controls.target).setLength(Math.min(0.55, world.camera.position.distanceTo(world.controls.target)));
    world.flyTo(v.clone().add(cam), v, 800);
  }
  if (window.innerWidth < 900) $('.panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── 아래: 부품 칩, 문제 해결
function drawBelow() {
  const parts = STATION_PARTS[station] || [];
  $('#chips').innerHTML = parts.length ? `<h2>이 단계 부품</h2><div class="chips">${parts.map((p, i) => `<button data-p="${p}"><i>${i + 1}</i>${PARTS[p].name}</button>`).join('')}</div>` : '';
  $('#chips').querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => guard(() => { showPart(b.dataset.p); window.scrollTo({ top: 0, behavior: 'smooth' }); })));
  const groups = STATIONS.filter((s) => s.no).map((s) => {
    const items = TROUBLE.filter((t) => t.st === s.id);
    if (!items.length) return '';
    return `<div class="tg ${s.id === station ? 'cur' : ''}"><h3><i>${s.no}</i>${s.name}</h3>${items.map((t) => `<div class="ti"><div class="q">${t.t}</div><div class="a">${t.s}</div><em>${t.n}</em></div>`).join('')}</div>`;
  }).join('');
  $('#trouble').innerHTML = `<h2>문제 해결 <small>troubleshooting guide 요약</small></h2><div class="tgrid">${groups}</div>`;
}

function openQS(m) {
  qs.open(m);
}

async function main() {
  world = new World($('#three'));
  await world.load(window.__GLB__);
  $('.loading').remove();
  const ui = { ring, alert, clearAlerts, ask, openQS, goStation: (id, keep) => { if (keep) mode = 'sim'; goStation(id, keep); }, mirror: null, resetQS: () => qs?.reset() };
  sim = new Sim(world, $('#panel'), ui);
  qs = new QS($('#qs'), sim, ui);
  // PC 화면: 간단한 QX Manager 그림
  const pc = world.screen('PC_screen', 800, 460);
  const c = pc.ctx;
  c.fillStyle = '#e9edf2'; c.fillRect(0, 0, 800, 460);
  c.fillStyle = '#1e9e55'; c.fillRect(0, 0, 120, 460);
  c.fillStyle = '#fff'; c.font = '600 22px Arial';
  ['Plate', 'Run', 'Analysis'].forEach((t, i) => c.fillText(t, 22, 80 + i * 70));
  c.fillStyle = '#1d2125'; c.font = '600 26px Arial'; c.fillText('QX Manager', 150, 50);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 12; k++) { c.fillStyle = k === 0 ? '#8ec9f0' : '#fff'; c.fillRect(150 + k * 52, 80 + r * 44, 46, 38); }
  pc.tex.needsUpdate = true;
  pc.onClick = () => { if (mode === 'sim' && sim.st === 'reader') sim.pick('pc'); else openQS(sim.state.read || station === 'analysis' ? 'analyze' : 'run'); return true; };

  window.__app = { world, sim, qs };
  // 실습 중에는 반짝이는 동그라미 안쪽을 누르면 대상 부품을 누른 것으로 본다 (작은 부품·고리 모양 손잡이)
  world.preHit = (cx, cy) => mode === 'sim' && sim.st && ringHit(cx, cy) && sim.ringClick();
  world.onPick = (part, node, hit) => {
    if (!part) return;
    if (mode === 'sim' && sim.st) return sim.pick(part, hit);
    if (part === 'pc') return openQS(sim.state.read || station === 'analysis' ? 'analyze' : 'run');
    showPart(part);
  };
  world.onFrame.push(updateMarkers);
  world.controls.addEventListener('start', () => { userMoved = true; });
  let rz = 0;
  new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (!userMoved && !curPart) world.flyTo(...camFor(station), 400); }, 250); }).observe($('#three'));
  $('.mode').querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { if (b.dataset.mode !== mode) guard(() => setMode(b.dataset.mode)); }));
  $('[data-alog]').onclick = () => { const a = $('.alog'); a.hidden = !a.hidden; drawAlog(); };
  $('[data-reset-view]').onclick = () => world.flyTo(...camFor(station));
  // 화질 단추: 높음 → 보통 → 낮음 (휴대폰은 보통으로 시작). 고른 값은 기억한다
  const QN = { high: '높음', mid: '보통', low: '낮음' };
  let q0 = null;
  try { q0 = localStorage.getItem('ddpcr-quality'); } catch { /* 저장 못 하는 보기 화면 */ }
  const setQ = (q) => { world.setQuality(q); $('[data-quality]').textContent = `화질: ${QN[q]}`; try { localStorage.setItem('ddpcr-quality', q); } catch { /* 무시 */ } };
  setQ(QN[q0] ? q0 : world.useAO ? 'high' : 'mid');
  $('[data-quality]').onclick = () => setQ({ high: 'mid', mid: 'low', low: 'high' }[world.quality]);
  const start = location.hash.slice(1);
  if (!/^(learn|papers)/.test(start)) goStation(STATIONS.some((s) => s.id === start) ? start : 'overview');
  else { station = 'overview'; drawTabs(); drawPanel(); drawBelow(); }
  window.addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    const back = docClosed; docClosed = false;
    if (!STATIONS.some((s) => s.id === h)) return;
    if (back && h === station) return; // 학습 자료에서 3D로 돌아옴: 하던 단계를 그대로 둔다
    goStation(h);
  });
}

// ── 머리글 실제 높이 → CSS 변수 --hdr (화면 폭에 따라 한 줄·두 줄이 바뀐다)
const hdr = document.querySelector('header.top');
const setHdr = () => document.documentElement.style.setProperty('--hdr', `${Math.round(hdr.getBoundingClientRect().height)}px`);
setHdr();
new ResizeObserver(setHdr).observe(hdr);

// ── 학습 자료·논문 보기 (3D를 불러오기 전에도 동작)
let docClosed = false;
function setViewTabs(v) { document.querySelectorAll('.views [data-view]').forEach((a) => a.classList.toggle('on', a.dataset.view === v)); }
function routeDoc() {
  const h = decodeURIComponent(location.hash.slice(1));
  const doc = $('#doc');
  const m = h.match(/^(learn|papers)(?:\/([^?]*))?/);
  if (!m) {
    if (!doc.hidden) { doc.hidden = true; docClosed = true; document.body.classList.remove('doc-mode'); window.dispatchEvent(new Event('resize')); }
    setViewTabs('3d');
    return false;
  }
  doc.hidden = false;
  document.body.classList.add('doc-mode');
  if (m[1] === 'learn') { const [sid, hid] = (m[2] || '').split('/'); drawLearn(doc, LEARN_IDS.includes(sid) ? sid : LEARN_IDS[0], { go3d: (st) => { location.hash = `#${st}`; }, h: hid }); setViewTabs('learn'); }
  else { drawPapers(doc, m[2] || null); setViewTabs('papers'); }
  if (!m[2] || m[1] === 'learn') window.scrollTo(0, 0);
  return true;
}
window.addEventListener('hashchange', routeDoc);
routeDoc();

main().catch((e) => {
  console.error(e);
  const l = $('.loading');
  if (l) l.textContent = '3D를 불러오지 못했어요. 브라우저가 WebGL을 지원하는지 확인하세요.';
});
