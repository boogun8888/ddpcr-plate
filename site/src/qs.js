// 분석 소프트웨어 흉내 화면: Configure Plate → Run → Analysis(1D·2D·농도·Status·판정 연습) + 문제 상황 예시
// 화면 순서와 이름은 QX Manager 2.4 설명서(10000107223 Ver L)를 따르고, 결과표의 Status·Status Reason 열은 QX Manager 결과 파일 형식을 따랐다.
// 결과 숫자는 연습용으로 만든 값이다.
import { SUPERMIX } from './content.js';
import { clopperPearson } from './binom.js';

const DROPLET_UL = 0.00085; // 농도 계산에 쓴 droplet 부피 (µL) = 0.85 nL, 연습용 가정
const ROWS = 'ABCDEFGH';
const MIN_DROPLETS = 10000; // 이보다 적으면 Status CHECK (Status Reason "Droplet Count < 10000")
const CP = new Map(); // 같은 (양성 수, droplet 수)의 구간은 다시 계산하지 않는다
const cp95 = (k, n) => { const key = k + '/' + n; if (!CP.has(key)) CP.set(key, clopperPearson(k, n)); return CP.get(key); };

// 재현 가능한 난수
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// 형광 세기 모형 (연습용으로 만든 값). EvaGreen은 이중가닥 DNA에 붙는 염료라 음성 droplet도 Probe보다 밝다
const LOOK = {
  probe: { neg: 1150, nsd: 110, pos: 8300, psd: 380, ymax: 12000 },
  eva: { neg: 6000, nsd: 260, pos: 15000, psd: 1100, ymax: 20000 },
};

// show: 이 예시를 고르면 바로 보여 줄 well (sample 번호, 'ntc', 'pos')
export const SCENARIOS = {
  normal: { name: '정상 (대조 포함)', note: '양성 대조는 두 무리가 뚜렷합니다. 이 연습에서는 무리가 하나뿐인 NTC와 표적이 없는 시료가 자동 분석에 실패해(Status CHECK) 농도 칸이 비어 있습니다. 양성 대조 well에서 정한 threshold를 모든 well에 적용한 뒤 판정하세요.', show: 'pos' },
  rain: { name: 'Rain (양성 아래로 퍼짐)', note: 'template 양이 많거나 target 접근성이 나쁠 때. DNA는 최대 66 ng, 처음엔 5–10 ng 권장. threshold는 음성 무리 바로 위에 둡니다.', ref: 'TS 3-20' },
  ntc: { name: 'NTC에 양성', note: 'NTC에 시료와 같은 세기의 양성 droplet이 있으면 오염을 의심합니다. 후드에서 준비, 소모품 재사용 금지, NTC 먼저 넣기.', ref: 'TS 3-1', show: 'ntc' },
  saturation: { name: '포화 (거의 다 양성)', note: '초기 template가 너무 많음. 음성 droplet이 거의 없으면 농도를 내지 않거나(No Call) 정밀도가 크게 떨어집니다. 희석해서 다시. NTC의 음성 droplet까지 밝으면 template가 아니라 probe 문제를 의심합니다.', ref: 'TS 3-16, Bio-Rad 응용 가이드 3장 p.49·10장 p.114', show: 3 },
  lid: { name: 'PCR 뚜껑을 연 채 돌림', note: 'droplet 수가 크게 줄어듭니다(TS 사례 C1000: well당 약 600개 미만). 10,000개에 못 미치면 Status CHECK입니다. 뚜껑을 닫고 다시.', ref: 'TS 3-6' },
  famvic: { name: '음성 아래에 띠가 하나 더 (dye set)', note: '예전 QuantaSoft 때의 TS 사례: run 때 dye set을 FAM/VIC로 골라 읽었더니 1D에서 음성 아래에 띠가 하나 더 생겼고, FAM/HEX로 다시 실험했습니다. 그 assay의 probe 색은 TS에 없어 원인은 확인 필요입니다. QX Manager에는 run 때 dye set을 고르는 단계가 없어서, 이 연습에서는 예시로만 봅니다.', ref: 'TS 3-9, QuantaSoft 설명서 3.2', probeOnly: true },
  poorsep: { name: '양성·음성 분리가 나쁨', note: '온도 조건, probe 과다, primer/probe 상호작용, probe 분해. gradient PCR로 최적화.', ref: 'TS 3-18' },
  bimodal: { name: '한 well에 cluster가 예상보다 많음 (bimodal)', note: 'droplet 생성 불량, reader 압력 변화, baseline shift. 새 카트리지로 다시, 충분히 섞기. TS는 reader Flush도 들지만, 하기 전에 장비 담당자에게 확인.', ref: 'TS 3-23', show: 2 },
  inhib: { name: 'PCR 억제 (시료 속 억제물질)', note: '시료 well의 양성이 아래로 처지고 중간 droplet이 늘어납니다. 같은 판의 양성 대조는 정상입니다. 정제하거나 희석하고, 주형 부피를 줄여 다시(제조사 예: 5 µL → 2 µL).', ref: 'Bio-Rad 응용 가이드 5장 p.82 그림 5.17, TS 3-20', show: 0 },
  dimer: { name: 'EvaGreen primer-dimer', note: '양성보다 세기가 낮은 무리가 NTC에도 보입니다. 자동 threshold가 이 무리를 양성으로 세면 NTC가 양성처럼 나옵니다. threshold를 primer-dimer 무리 위에 두면(양성 대조에서 정한 값 적용) primer를 다시 설계하지 않아도 정량됩니다.', ref: 'Bio-Rad 응용 가이드 2장 p.44 그림 2.36', evaOnly: true, show: 'ntc' },
};

// 판정 연습의 선택지
const VERDICTS = [['conc', '농도로 보고'], ['zero', '검출 안 됨(0 copies)으로 보고'], ['redo', '보고하지 않고 다시 실험'], ['skip', '보고 대상 아님(빈 칸 채움)']];
const KIND_KO = { sample: '시료', ntc: 'NTC', pos: '양성 대조', buffer: 'buffer' };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class QS {
  constructor(root, sim, ui) {
    this.root = root; this.sim = sim; this.ui = ui;
    this.reset();
    root.innerHTML = `<div class="qs-win" role="dialog" aria-label="분석 연습 화면">
      <div class="qs-title"><b>QX Manager 연습</b><span>연습용 화면 · 순서와 이름은 QX Manager를 따름 · 실제 프로그램과 모양이 다름</span><button class="qs-x" aria-label="닫기">✕</button></div>
      <div class="qs-body"><nav class="qs-nav"></nav><section class="qs-main"></section><aside class="qs-side"></aside></div>
      <div class="qs-guide"></div></div>`;
    root.querySelector('.qs-x').onclick = () => this.close();
    root.addEventListener('click', (e) => { if (e.target === root) this.close(); });
  }

  // 새 plate를 읽을 때마다 처음 상태로
  reset() {
    this.gen = (this.gen || 0) + 1; // 판독·Prime 대기 중에 다시 시작하면 지난 작업은 상태를 쓰지 않는다
    this.tab = 'setup';
    this.flushed = false; this.primed = false;
    this.cfg = null; this.selected = [];
    this.running = false; this.runWells = null; this.done = false;
    this.scenario = 'normal'; this.well = 0; this.ch = 1; this.view = '1d';
    this.data = null;
    this.judged = {};
  }

  open(mode) {
    this.root.classList.add('open');
    // 분석 화면만 열면(Reader 실습 없이) 예시 plate로 보여 준다
    this.demo = mode === 'analyze' && !this.done;
    if (mode === 'analyze') { this.tab = 'analyze'; this._ensureData(); }
    else if (!this.done && this.tab === 'analyze') this.tab = 'setup';
    this.draw();
  }
  close() { this.root.classList.remove('open'); }

  get col() { return this.sim.state.column || 1; }
  get sm() { return this.cfg?.sm || this.sim.state.supermix; }
  get eva() { return this.sm === 'evagreen'; }
  get look() { return this.eva ? LOOK.eva : LOOK.probe; }
  get dye2() { return this.cfg?.dye2 || 'HEX'; } // Ch2 probe 색

  // 카트리지에 넣은 배치(NTC·양성 대조·시료·buffer)를 plate 열로 옮긴 것
  // 8칸을 다 채운 배치만 쓰고, 덜 채운 채 건너뛰면 예시 배치 하나를 통째로 쓴다 (NTC가 두 칸 생기지 않게)
  _plan() {
    const got = this.sim.state.wells.s;
    const def = ['ntc', 'pos', 'sample', 'sample', 'sample', 'sample', 'buffer', 'buffer'];
    const plan = got.every(Boolean) ? got : def;
    return ROWS.split('').map((r, i) => ({ id: `${r}${String(this.col).padStart(2, '0')}`, kind: plan[i], row: i }));
  }

  draw() {
    const nav = this.root.querySelector('.qs-nav');
    const tabs = [['setup', 'Configure Plate'], ['run', 'Run'], ['analyze', 'Analysis']];
    nav.innerHTML = tabs.map(([k, l]) => `<button class="${this.tab === k ? 'on' : ''}" data-tab="${k}" ${this.running ? 'disabled' : ''}>${l}</button>`).join('');
    nav.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.tab;
      if (this.running) return;
      if (k === 'run' && !this._configured().length) return this.say('먼저 Configure Plate에서 읽을 well을 고르고 Apply 하세요.', 'warn');
      if (k === 'analyze' && !this.done && !this.demo) return this.say('아직 읽은 데이터가 없어요. Run을 먼저 하세요.', 'warn');
      if (k === 'analyze') this._ensureData();
      this.tab = k; this.draw();
    }));
    const side = this.root.querySelector('.qs-side');
    side.innerHTML = `<div class="qs-side-t">System → Tools</div>
      <button data-prime class="${this.primed ? 'done' : ''}" ${this.running ? 'disabled' : ''}>Prime</button>
      <button data-flush class="${this.flushed ? 'done' : ''}" ${this.running ? 'disabled' : ''}>Flush</button>
      <p>Prime: reader oil을 새로 바꾼 뒤 capillary를 새 오일로 채움<br>Flush: 오일병·폐액병을 간 뒤 capillary를 씻어 냄. 실험 전마다 할지는 장비 담당자에게 확인</p>
      <p><b>판독기를 켜 두고 시작</b><br>QX Manager는 판독기를 켜고 USB로 연결한 뒤에 엽니다. 그래야 Add Plate가 켜지고 run할 plate에 정보를 넣거나 template을 불러올 수 있습니다. 이 연습은 QX Manager 2.4의 순서와 이름을 따릅니다.</p>`;
    side.querySelector('[data-flush]').onclick = () => this._maint('flush');
    side.querySelector('[data-prime]').onclick = () => this._maint('prime');
    ({ setup: () => this._setup(), run: () => this._run(), analyze: () => this._analyze() })[this.tab]();
  }

  // 마지막 줄에 한두 낱말만 남지 않게 끝 세 낱말을 붙여 쓴다
  say(text, kind = '') { const g = this.root.querySelector('.qs-guide'); g.className = `qs-guide ${kind}`; g.textContent = String(text).replace(/ (\S+) (\S+)$/, ' $1 $2'); }

  _configured() { return Object.keys(this.cfg?.wells || {}).sort((a, b) => a.localeCompare(b)); }

  async _maint(k) {
    if (this.running || this._maintBusy) return;
    this._maintBusy = true;
    const gen = this.gen;
    this.say(k === 'flush' ? 'Flush 중…' : 'Prime 중…');
    await new Promise((r) => setTimeout(r, 1200));
    this._maintBusy = false;
    if (gen !== this.gen) return;
    if (k === 'flush') this.flushed = true; else this.primed = true;
    this.say(k === 'flush' ? 'Flush 완료. 이제 Configure Plate에서 well을 설정하세요.' : 'Prime 완료.', 'ok');
    this.draw();
  }

  // ── Configure Plate: plate map + Well Information
  _setup() {
    const main = this.root.querySelector('.qs-main');
    const plan = this._plan();
    const eva = this.sim.state.supermix === 'evagreen';
    let grid = '<div class="pm"><div></div>';
    for (let c = 1; c <= 12; c++) grid += `<div class="pm-h">${c}</div>`;
    for (let r = 0; r < 8; r++) {
      grid += `<div class="pm-h">${ROWS[r]}</div>`;
      for (let c = 1; c <= 12; c++) {
        const id = `${ROWS[r]}${String(c).padStart(2, '0')}`;
        const has = c === this.col;
        const cf = this.cfg?.wells?.[id];
        const kind = has ? plan[r].kind : '';
        grid += `<button class="pm-w ${has ? 'has' : ''} ${this.selected.includes(id) ? 'sel' : ''} ${cf ? 'cf' : ''}" data-w="${id}" ${has ? '' : 'disabled'} title="${KIND_KO[kind] || ''}">${cf ? `<b>${esc(cf.name)}</b><i>${cf.ty1.replace('Ch1 ', '')}</i>` : has ? `<i>${KIND_KO[kind]}</i>` : ''}</button>`;
      }
    }
    grid += '</div>';
    main.innerHTML = `<div class="qs-bar"><span>Plate</span><button data-new>New</button><button data-selcol>${this.col}열 전체 선택</button><small>여러 칸은 Ctrl·Shift를 누른 채 고르기</small></div>${grid}
      <div class="we ${this.selected.length ? '' : 'dim'}">
        <div class="we-t">Well Information <small>${this.selected.length ? this.selected.join(', ') : 'well을 먼저 고르세요'}</small></div>
        <label>Supermix (Plate Information) <select id="qs-sm" data-f="sm">
          <option value="probe">ddPCR Supermix for Probes</option>
          <option value="nodutp">ddPCR Supermix for Probes (No dUTP)</option>
          <option value="evagreen">QX200 ddPCR EvaGreen Supermix</option></select></label>
        <label>Experiment Type <select id="qs-exp" data-f="exp"><option value="DQ">DQ (절대 정량)</option><option value="RED">RED (희귀 표적 검출)</option><option value="CNV">CNV (copy number)</option></select></label>
        <div class="two"><label>Sample Description <input id="qs-name" data-f="name" value="Sample"></label><label>Sample Type <select id="qs-ty1" data-f="ty1"><option>Unknown</option><option>NTC</option><option>Pos Ctrl</option><option>Neg Ctrl</option></select></label></div>
        <div class="two"><label>Target 1 <input id="qs-t1" data-f="t1" value="Target"></label><label>Signal Ch1 <select disabled><option>${eva ? 'EvaGreen' : 'FAM'}</option></select></label></div>
        ${eva ? '' : `<div class="two"><label>Target 2 <input id="qs-t2" data-f="t2" value="Ref"></label><label>Target Type <select id="qs-ty2" data-f="ty2"><option>Unknown</option><option>Reference</option></select></label></div>
        <label>Signal Ch2 <select id="qs-dye2" data-f="dye2"><option value="HEX">HEX</option><option value="VIC">VIC</option></select></label>`}
        <button class="apply" data-apply>Apply</button>
      </div>
      <p class="fine">연습용으로 줄인 화면입니다. 실제 QX Manager는 Add Plate로 판을 등록하고 Plate Configuration 창에서 well을 설정합니다. 모든 well이 처음에는 빠져 있어, 읽을 well을 Include Selected Wells로 넣고 저장합니다(QX Manager 설명서 pp.53–63). 분석 연습은 DQ(절대 정량)만 다루고, RED·CNV를 골라도 계산은 DQ와 같습니다.</p>`;
    main.querySelector('[data-f="sm"]').value = this.cfg?.sm || 'probe';
    if (main.querySelector('[data-f="dye2"]')) main.querySelector('[data-f="dye2"]').value = this.dye2;
    main.querySelectorAll('[data-w]').forEach((b) => (b.onclick = (e) => {
      const id = b.dataset.w;
      if (e.ctrlKey || e.shiftKey || e.metaKey) this.selected = this.selected.includes(id) ? this.selected.filter((x) => x !== id) : [...this.selected, id];
      else this.selected = [id];
      this._setup();
    }));
    main.querySelector('[data-new]').onclick = () => { this.cfg = { wells: {} }; this.selected = []; this.data = null; this.done = false; this.runWells = null; this.judged = {}; this.scenario = 'normal'; this.demo = false; this.say('새 판. 데이터가 있는 열을 고르고 Well Information을 채우세요. 새로 Run해야 분석할 수 있어요.'); this.draw(); };
    main.querySelector('[data-selcol]').onclick = () => { if (!this.cfg) this.cfg = { wells: {} }; this.selected = plan.map((u) => u.id); this._setup(); };
    main.querySelector('[data-apply]').onclick = () => {
      if (!this.selected.length) return this.say('well을 먼저 고르세요. 열 번호 버튼으로 8칸을 한 번에 고를 수 있어요.', 'warn');
      const f = (k) => main.querySelector(`[data-f="${k}"]`);
      const smv = f('sm').value, smReal = this.sim.state.supermix;
      if (smv !== smReal) return this.say(`TS 3-7: 실제로 쓴 supermix(${SUPERMIX[smReal].name})를 고르세요. 다르게 고르면 농도가 튀고 threshold가 어긋납니다.`, 'err');
      if (!this.cfg) this.cfg = { wells: {} };
      this.cfg.sm = smv;
      if (f('dye2')) this.cfg.dye2 = f('dye2').value;
      const base = f('name').value || 'Sample';
      this.selected.forEach((id) => {
        this.cfg.wells[id] = { name: base, exp: f('exp').value, t1: f('t1').value, t2: f('t2')?.value || '', ty1: f('ty1').value, ty2: f('ty2')?.value || '' };
      });
      this.data = null;
      this.say(`${this.selected.length}개 well 설정 완료. NTC 칸은 Sample Type을 NTC로, 양성 대조 칸은 Pos Ctrl로 바꿔 두면 좋아요. 다 되면 왼쪽 Run으로 가세요.`, 'ok');
      this.selected = [];
      this._setup();
    };
    if (this.sim.state.needPrime && !(this.primed && this.flushed)) this.say('reader oil을 새로 바꿨으니 오른쪽 Tools에서 Prime과 Flush를 먼저 하세요. 설명서는 새 오일병을 끼운 뒤 둘 다 한 번 이상 하라고 합니다.');
    else if (!this.flushed) this.say('참고: 국문 퀵가이드(예전 QuantaSoft 기준)는 실험 전마다 Flush를 하라고 적었고, QX Manager 설명서는 오일병·폐액병을 갈 때 하라고 적었습니다. 실험 전마다 할지는 장비 담당자에게 확인하세요.');
  }

  // ── Run
  _run() {
    const main = this.root.querySelector('.qs-main');
    const wells = this._configured();
    main.innerHTML = `<div class="run-d"><div class="we-t">Start Run <small>${wells.length}개 well: ${wells.join(', ')}</small></div>
      <label>Acquire Wells By <select id="qs-dir" data-dir><option>Column</option><option>Row</option></select></label>
      <p class="fine">실제 프로그램에서 읽는 순서는 Plate Information 탭에서 고르고, 기본은 Column입니다. Start Run을 누르면 장비 연결, 오일, 폐액을 먼저 점검합니다(Check for Run).</p>
      <button class="apply" data-start ${this.running ? 'disabled' : ''}>Start Run</button>
      <div class="run-p"><span></span></div><div class="run-w"></div></div>`;
    main.querySelector('[data-start]').onclick = async (ev) => {
      if (this.running) return;
      if (!wells.length) return this.say('읽을 well이 없어요. Configure Plate에서 well을 고르고 Apply 하세요.', 'warn');
      if (this.sim.state.needPrime && !(this.primed && this.flushed)) return this.say(`reader oil을 새로 바꿨으니 Tools에서 ${this.primed ? 'Flush를' : this.flushed ? 'Prime을' : 'Prime과 Flush를'} 먼저 하세요(QX Manager 설명서 부록 B).`, 'warn');
      if (this.sim.st === 'reader' && this.sim.i < this.sim.steps.length - 1) return this.say('Droplet Reader에 plate holder를 넣고 문을 닫은 뒤 시작하세요.', 'warn');
      ev.target.disabled = true;
      this.running = true; this.draw();
      this.sim.readerRun(true);
      const tok = this.sim.token, gen = this.gen;
      for (let k = 1; k <= wells.length; k++) {
        const bar = this.root.querySelector('.run-p span'), lab = this.root.querySelector('.run-w');
        if (lab) lab.textContent = `${wells[k - 1]} 읽는 중… (${k}/${wells.length}) · 실제로는 96-well 한 장에 약 2.5시간`;
        if (bar) bar.style.width = `${(k / wells.length) * 100}%`;
        await new Promise((r) => setTimeout(r, 550));
        if (gen !== this.gen) return; // 다시 시작함: reset()이 이미 처음 상태로 돌려 놓음
      }
      this.running = false;
      this.runWells = wells.slice();
      this.done = true; this.demo = false; this.data = null;
      this.scenario = 'normal';
      if (tok === this.sim.token) this.sim.readerRun(false);
      this.tab = 'analyze'; this._ensureData(); this.draw();
      this.say('Run이 끝났어요. 읽은 결과를 Analysis에서 봅니다.', 'ok');
    };
    this.say('Start Run을 누르세요.');
  }


  // ── 데이터 만들기 (연습용)
  _ensureData() {
    const plan = this._plan();
    const ids = this.done && this.runWells ? this.runWells : plan.map((p) => p.id);
    const key = JSON.stringify([this.scenario, ids, this.cfg, this.sm]);
    if (this.data && this.data.key === key) return;
    const r = rng(7 + Object.keys(SCENARIOS).indexOf(this.scenario) * 101);
    const sc = this.scenario, eva = this.eva, L = this.look;
    const conc = [420, 0, 135, 980]; // 시료 4개: 둘째 시료는 표적이 없는 시료(모두 음성)
    const sampleRows = plan.filter((q) => q.kind === 'sample').map((q) => q.row); // 시료 번호는 일부 well만 읽어도 plate 배치 기준
    const wells = ids.map((id) => {
      const p = plan.find((q) => q.id === id) || { kind: 'sample', row: ROWS.indexOf(id[0]) };
      const cf = this.cfg?.wells?.[id];
      const kind = p.kind; // 형광 데이터는 실제로 넣은 것으로 만든다. Sample Type은 표지일 뿐이라 잘못 지정해도 신호는 그대로
      const sIdx = kind === 'sample' ? Math.max(0, sampleRows.indexOf(p.row)) : -1;
      let c1 = kind === 'sample' ? conc[sIdx % conc.length] : kind === 'pos' ? 1650 : 0;
      const c2 = (kind === 'sample' || kind === 'pos') && !eva ? 900 : 0;
      let n = Math.round(15500 + gauss(r) * 1400);
      if (sc === 'saturation' && sIdx === 3) c1 = 7200;
      if (sc === 'lid') n = Math.round(380 + r() * 200);
      if (sc === 'ntc' && kind === 'ntc') c1 = 4;
      const inhib = sc === 'inhib' && kind === 'sample';
      const l1 = c1 * DROPLET_UL, l2 = c2 * DROPLET_UL;
      const a1 = new Float32Array(n), a2 = new Float32Array(n);
      // droplet마다 실제로 무엇이었는지: 0 음성, 1 양성 무리, 2 rain(양성인데 중간 세기). 채점 때 threshold가 무리를 제대로 가르는지 본다
      const f1 = new Uint8Array(n), f2 = new Uint8Array(n);
      const rainF = sc === 'rain' ? 0.14 : inhib ? 0.18 : 0.012;
      let neg1 = L.neg, pos1 = L.pos, sd1 = L.psd;
      if (sc === 'poorsep') { pos1 = eva ? 9000 : 3600; sd1 = eva ? 1600 : 900; }
      if (inhib) { pos1 = eva ? 11000 : 5600; sd1 = eva ? 1800 : 900; }
      for (let k = 0; k < n; k++) {
        const p1 = r() < 1 - Math.exp(-l1), p2 = r() < 1 - Math.exp(-l2);
        const nb = sc === 'bimodal' && sIdx === 2 && k % 2 ? neg1 + (eva ? 1500 : 1150) : neg1;
        if (p1) {
          const rain = r() < rainF;
          f1[k] = rain ? 2 : 1;
          a1[k] = rain ? neg1 + 650 + r() * (pos1 - neg1 - 1250) : pos1 - (p2 ? 350 : 0) + gauss(r) * sd1;
        } else a1[k] = nb + gauss(r) * L.nsd;
        f2[k] = p2 ? 1 : 0;
        if (!p1 && eva && sc === 'dimer' && kind !== 'buffer' && r() < 0.03) a1[k] = 7800 + gauss(r) * 300; // primer-dimer: 양성보다 낮은 무리
        if (!p1 && !eva && sc === 'famvic' && r() < 0.35) a1[k] = 520 + gauss(r) * 60;
        a2[k] = p2 ? 4700 - (p1 ? 250 : 0) + gauss(r) * 260 : 1500 + gauss(r) * 110;
      }
      const name = cf?.name || { sample: `Sample${sIdx + 1}`, ntc: 'NTC', pos: 'PC', buffer: 'Buffer' }[kind];
      const w = { id, name, kind, sIdx, a1, a2, f1, f2, n, true1: c1, thr: { 1: null, 2: null }, auto: { 1: false, 2: false }, manual: { 1: false, 2: false } };
      for (const ch of [1, 2]) { if (eva && ch === 2) continue; const t = this._autoThr(ch === 1 ? a1 : a2); w.auto[ch] = t != null; w.thr[ch] = t; }
      return w;
    });
    this.data = { key, wells };
    this.judged = {};
    if (this.well >= wells.length) this.well = 0;
  }

  // 자동 threshold (연습용 흉내): 세기 히스토그램을 두 무리로 나눌 수 있을 때만 그 사이에 긋는다.
  // 무리가 하나뿐(모두 음성·모두 양성)이거나 작은 무리가 너무 작으면 실패 → Status CHECK
  _autoThr(a) {
    const n = a.length;
    if (n < MIN_DROPLETS) return null; // QX Manager 설명서 p.137: 자동 threshold는 droplet 10,000개 이상일 때만
    let mn = Infinity, mx = -Infinity;
    for (const v of a) { if (v < mn) mn = v; if (v > mx) mx = v; }
    const B = 120, w = (mx - mn) / B || 1, h = new Array(B).fill(0);
    for (const v of a) h[Math.min(B - 1, Math.floor((v - mn) / w))]++;
    let sum = 0; for (let i = 0; i < B; i++) sum += i * h[i];
    let sB = 0, wB = 0, best = 0, cut = 0;
    for (let i = 0; i < B; i++) { wB += h[i]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += i * h[i]; const mB = sB / wB, mF = (sum - sB) / wF; const v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; cut = i; } }
    const t = mn + (cut + 1) * w;
    let n0 = 0, n1 = 0, s0 = 0, s1 = 0, q0 = 0, q1 = 0;
    for (const v of a) { if (v > t) { n1++; s1 += v; q1 += v * v; } else { n0++; s0 += v; q0 += v * v; } }
    if (Math.min(n0, n1) < Math.max(20, n * 0.005)) return null;
    const m0 = s0 / n0, m1 = s1 / n1, d0 = Math.sqrt(Math.max(0, q0 / n0 - m0 * m0)), d1 = Math.sqrt(Math.max(0, q1 / n1 - m1 * m1));
    if (m1 - m0 < 2.5 * (d0 + d1)) return null;
    return m0 + (m1 - m0) * 0.35;
  }

  // Status 값과 뜻은 QX Manager 설명서 표 30(p.119): Check = 자동 분석 실패 또는 droplet 10,000개 미만, Manual = 손으로 분석
  // Status Reason 문구는 QX Manager 결과 파일의 표기를 따랐다
  _status(w) {
    if (w.n < MIN_DROPLETS) return ['CHECK', `Droplet Count < ${MIN_DROPLETS}`];
    if ((this.eva ? [1] : [1, 2]).some((c) => w.thr[c] == null)) return ['CHECK', 'Automatic Analysis Unsuccessful']; // 필요한 채널에 threshold가 없으면 손으로 정한 채널이 있어도 CHECK
    if (w.manual[1] || w.manual[2]) return ['Manual', '손으로 정한 threshold'];
    if (!w.auto[1] || (!this.eva && !w.auto[2])) return ['CHECK', 'Automatic Analysis Unsuccessful'];
    return ['OK', ''];
  }

  // threshold t보다 밝은 droplet 수
  _count(a, n, t) {
    if (t == null) return null;
    let p = 0;
    for (let k = 0; k < n; k++) if (a[k] > t) p++;
    return p;
  }

  // 이 well의 threshold가 무리를 제대로 가르는지: 음성인데 양성으로 센 수(fp), 양성 무리인데 놓친 수(fn). rain은 어느 쪽이든 셈에서 뺀다
  _misfit(w, ch) {
    const t = w.thr[ch];
    if (t == null) return null;
    const a = ch === 1 ? w.a1 : w.a2, f = ch === 1 ? w.f1 : w.f2;
    let fp = 0, fn = 0, pos = 0, neg = 0;
    for (let k = 0; k < w.n; k++) {
      const on = a[k] > t;
      if (f[k] === 0) { neg++; if (on) fp++; }
      else if (f[k] === 1) { pos++; if (!on) fn++; }
    }
    return { fp, fn, pos, neg };
  }

  // threshold가 무리를 잘못 가르면 그 이유. strict: 일반 예시, loose: 무리가 원래 잘 안 갈리는 예시라 터무니없는 위치만 막는다
  _fitMsg(w, ch, loose, isPos) {
    const m = this._misfit(w, ch);
    if (!m) return null;
    const nm = this.eva ? '' : `Ch${ch} `, who = isPos ? `양성 대조(${w.id})의 ` : '';
    const fpMax = loose ? m.neg * 0.5 : 2, fnMax = loose ? m.pos * 0.9 : Math.max(5, m.pos * 0.03);
    if (m.fp > fpMax) return `${who}${nm}threshold가 음성 무리에 걸려 음성 droplet ${m.fp.toLocaleString()}개를 양성으로 셌어요. 양성 대조 well에서 threshold를 음성 무리 바로 위로 올리고 「모든 well에 적용」한 뒤 판정하세요.`;
    if (m.pos && m.fn > fnMax) return `${who}${nm}threshold가 양성 무리 안이나 위에 있어 양성 droplet ${m.fn.toLocaleString()}개를 놓쳤어요. 양성 대조 well에서 threshold를 음성 무리 바로 위로 내리고 「모든 well에 적용」한 뒤 판정하세요.`;
    return null;
  }

  _stats(w) {
    const t1 = w.thr[1], t2 = w.thr[2];
    let p1 = 0, p2 = 0;
    for (let k = 0; k < w.n; k++) { if (t1 != null && w.a1[k] > t1) p1++; if (t2 != null && w.a2[k] > t2) p2++; }
    const lam = (f) => (f <= 0 ? 0 : -Math.log(1 - f) / DROPLET_UL); // 양성 비율 → copies/µL (0은 +0으로 두어 "-0"이 찍히지 않게)
    const c = (p) => (p >= w.n ? Infinity : lam(p / w.n));
    // 95% 범위: 양성 비율의 정확 이항 구간(Clopper–Pearson)을 농도로 바꾼 값. 학습 장 계산기와 같은 식
    const ci = (p) => {
      if (p >= w.n) return [Infinity, Infinity];
      const [lo, hi] = cp95(p, w.n);
      return [lam(lo), lam(hi)];
    };
    return { p1: t1 == null ? null : p1, p2: t2 == null ? null : p2, c1: t1 == null ? null : c(p1), c2: t2 == null ? null : c(p2), ci1: t1 == null ? null : ci(p1) };
  }

  // 판정 연습의 정답과 이유. 판정 전에 _judgeGate가 threshold를 확인하므로, 여기서는 그 threshold로 실제로 센 값을 쓴다
  _truth(w) {
    const sc = this.scenario, eva = this.eva;
    const posW = this.data.wells.find((x) => x.kind === 'pos');
    const ntcW = this.data.wells.find((x) => x.kind === 'ntc');
    const s = this._stats(w);
    const chs = eva ? '' : ` (Ch1 ${s.p1 ?? 0}개, Ch2 ${s.p2 ?? 0}개)`;
    // 같은 assay의 NTC를 이 well의 threshold로 센 양성 수
    const ntcPos = ntcW && ntcW !== w && ntcW.n >= MIN_DROPLETS ? (this._count(ntcW.a1, ntcW.n, w.thr[1]) || 0) + (eva ? 0 : this._count(ntcW.a2, ntcW.n, w.thr[2]) || 0) : 0;
    if (w.kind === 'buffer') return ['skip', 'buffer control은 빈 칸을 채운 것이라 보고하지 않습니다. 자동 분석이 안 된 것(CHECK)⁠도 정상입니다.'];
    if (w.n < MIN_DROPLETS) return ['redo', `droplet이 ${w.n.toLocaleString()}개로 ${MIN_DROPLETS.toLocaleString()}개에 못 미칩니다(Status CHECK). 농도를 믿지 않고 원인을 찾아 다시 합니다.`];
    if (sc === 'famvic' && !eva) return ['redo', '음성 아래에 띠가 하나 더 생겼습니다. 예전 QuantaSoft 때의 TS 사례에서는 dye set을 probe 색에 맞춰 다시 실험했습니다(TS 3-9).'];
    if (w.kind === 'pos') return ['conc', '양성 대조는 두 무리가 뚜렷하게 나뉘어야 합니다. 여기서 정한 threshold를 같은 assay의 다른 well에 적용합니다. 대조값은 보고서에 대조로 적습니다.'];
    if (w.kind === 'ntc') {
      if (s.p1 > 0 || (!eva && s.p2 > 0)) return ['redo', `NTC를 양성 대조 threshold로 세면 양성 droplet이 있습니다${chs}. 오염을 의심하고 다시 합니다(TS 3-1).`];
      if (sc === 'dimer') return ['zero', 'NTC의 낮은 무리는 primer-dimer입니다. threshold를 그 무리 위에 두면(양성 대조에서 정한 값) 양성 0개라 NTC는 통과입니다.'];
      return ['zero', `양성 대조 threshold에서 ${eva ? '' : '두 채널 모두 '}양성 0개면 NTC는 통과입니다. 이 연습에서 CHECK가 뜬 것은 무리가 하나뿐이라서이고, 실험 실패와는 다릅니다.`];
    }
    if (ntcPos > 0) return ['redo', `같은 assay의 NTC를 이 threshold로 세면 양성 droplet이 ${ntcPos.toLocaleString()}개라 오염을 의심합니다. NTC가 통과하지 못하면 시료 값도 보고하지 않고 다시 합니다(TS 3-1).`];
    if (sc === 'saturation' && w.sIdx === 3) return ['redo', '음성 droplet이 거의 없어 농도가 권장 상한(5,000 copies/µL)을 넘고 정밀도가 크게 떨어집니다. NTC가 정상이면 template가 너무 많은 것이니 희석해서 다시 합니다(TS 3-16, Bio-Rad 응용 가이드 3장 p.49·10장 p.114).'];
    if (sc === 'bimodal' && w.sIdx === 2) return ['redo', '음성 무리가 두 띠로 갈라져 cluster가 예상보다 많습니다. 새 카트리지로 다시 합니다(TS 3-23).'];
    if (sc === 'poorsep') return ['redo', '양성·음성 분리가 나빠 threshold를 어디에 긋느냐에 따라 값이 바뀝니다. 조건을 최적화해 다시 합니다(TS 3-18).'];
    if (sc === 'inhib' && s.p1 === 0) return ['redo', '이 시료는 양성이 없어 처짐을 직접 볼 수 없습니다. 그런데 같은 방법으로 준비한 다른 시료가 모두 억제 모양이라, 표적이 있었어도 억제 때문에 못 잡았을 수 있습니다. "검출 안 됨"으로 쓰지 않고, 희석하거나 정제해 다시 합니다.'];
    if (sc === 'inhib') return ['redo', '양성 대조는 정상인데 시료만 양성이 처지면 억제를 의심합니다. 희석하거나 정제해 다시 합니다.'];
    if (s.p1 === 0) return ['zero', `양성 대조 threshold에서 ${eva ? 'EvaGreen' : 'FAM'} 양성 0개입니다. "검출 안 됨"으로 적고, 분석한 droplet 수와 신뢰상한을 함께 씁니다. 자동 분석 실패(CHECK, 농도 칸 빈칸)와 0 copies는 다릅니다.${posW ? '' : ' (이 판에는 양성 대조가 없어 threshold 근거가 약합니다.)'}`];
    if (sc === 'rain') return ['conc', 'rain이 있어도 두 무리가 보이면 threshold를 음성 무리 바로 위에 두고 보고합니다. rain이 많으면 PCR 조건을 점검합니다.'];
    return ['conc', 'Status OK, 두 무리가 뚜렷합니다. 양성 대조와 같은 threshold로 농도를 보고합니다.'];
  }

  // 판정 전에 확인: threshold가 없거나 양성 대조와 다른 threshold면 먼저 threshold를 맞추게 한다
  _judgeGate(w) {
    if (w.kind === 'buffer' || w.n < MIN_DROPLETS) return null;
    if (this.scenario === 'famvic' && !this.eva) return null;
    const W = this.data.wells, chs = this.eva ? [1] : [1, 2];
    const pos = W.find((x) => x.kind === 'pos' && x.n >= MIN_DROPLETS), ntc = W.find((x) => x.kind === 'ntc' && x.n >= MIN_DROPLETS);
    const poor = this.scenario === 'poorsep'; // 양성·음성 분리가 나쁜 예시: 터무니없는 위치만 막는다
    for (const ch of chs) {
      const nm = this.eva ? '' : `Ch${ch} `;
      const how = this.eva ? '' : ` 1D에서 Ch${ch}를 골라 적용하거나, 2D에서 적용하면 두 채널이 함께 적용됩니다.`;
      if (w.thr[ch] == null) return `아직 이 well의 ${nm}threshold가 없어요(농도 칸 "—"). threshold가 없어 계산하지 않은 것은 0 copies가 아닙니다. 양성 대조 well의 ${nm}threshold를 「모든 well에 적용」한 뒤 판정하세요.${how}`;
      const pt = pos?.thr[ch];
      if (pt != null && w !== pos && Math.abs(w.thr[ch] - pt) > 1) return `이 well의 ${nm}threshold가 양성 대조와 달라요. 같은 assay는 양성 대조에서 정한 threshold를 같이 씁니다. 「모든 well에 적용」을 누른 뒤 판정하세요.${how}`;
    }
    // 다른 well은 양성 대조의 threshold를 그대로 쓰므로, 양성 대조에서 무리를 제대로 갈랐는지 먼저 본다
    if (pos) for (const ch of chs) { const msg = this._fitMsg(pos, ch, poor, true); if (msg) return msg; }
    // 시료는 같은 assay의 NTC를 먼저 확인한다
    if (w.kind === 'sample' && ntc) for (const ch of chs) if (ntc.thr[ch] == null) return `NTC(${ntc.id})의 ${this.eva ? '' : `Ch${ch} `}threshold가 아직 없어요. 같은 assay의 NTC를 양성 대조 threshold로 먼저 확인한 뒤 시료를 판정하세요. 양성 대조 well에서 「모든 well에 적용」을 누르면 NTC에도 들어갑니다.`;
    // 억제 예시의 시료는 양성이 처지는 것이 배울 점이라 위치를 따지지 않는다
    if (w !== pos && !(this.scenario === 'inhib' && w.kind === 'sample')) for (const ch of chs) { const msg = this._fitMsg(w, ch, poor, false); if (msg) return msg; }
    return null;
  }

  // 양성 대조에서 정한 threshold를 모든 well에 적용
  _applyAll(ch, t) {
    for (const x of this.data.wells) { x.thr[ch] = t; x.manual[ch] = true; }
  }

  // ── 분석
  _analyze() {
    this._ensureData();
    const main = this.root.querySelector('.qs-main');
    const D = this.data, w = D.wells[this.well];
    const eva = this.eva;
    if (eva) { this.view = '1d'; this.ch = 1; }
    const opts = Object.entries(SCENARIOS).filter(([, v]) => !(eva && v.probeOnly) && !(!eva && v.evaOnly)).map(([k, v]) => `<option value="${k}" ${k === this.scenario ? 'selected' : ''}>${v.name}</option>`).join('');
    const wellBtns = D.wells.map((x, i) => { const [st] = this._status(x); const am = x.manual[1] || x.manual[2] ? 'M' : x.auto[1] ? 'A' : ''; return `<button class="${i === this.well ? 'on' : ''} ${st === 'CHECK' ? 'chk' : ''}" data-i="${i}" title="A = 자동 threshold, M = 손으로 정한 threshold">${x.id}${am ? `<b class="am">${am}</b>` : ''}<small>${KIND_KO[x.kind]}${st === 'CHECK' ? ' · CHECK' : ''}</small></button>`; }).join('');
    const f = (v) => (v == null ? '—' : v === Infinity ? '포화' : v.toFixed(v < 10 ? 2 : 0));
    const rows = D.wells.map((x, i) => {
      const s = this._stats(x), [st, why] = this._status(x);
      const ci = s.ci1 && s.c1 !== Infinity ? `${f(s.ci1[0])}–${f(s.ci1[1])}` : '—';
      return `<tr class="${i === this.well ? 'sel' : ''}" data-r="${i}"><td>${x.id}</td><td>${esc(x.name)}</td><td>${KIND_KO[x.kind]}</td><td class="${st === 'OK' ? 'okc' : st === 'Manual' ? 'man' : 'bad'}">${st}</td><td>${why || ''}</td><td>${f(s.c1)}</td>${eva ? '' : `<td>${f(s.c2)}</td>`}<td>${s.c1 == null || s.c1 === Infinity ? '—' : Math.round(s.c1 * 20).toLocaleString()}</td><td>${ci}</td><td>${s.p1 == null ? '—' : s.p1.toLocaleString()}</td><td>${x.n.toLocaleString()}</td></tr>`;
    }).join('');
    const sc = SCENARIOS[this.scenario];
    const [st, why] = this._status(w);
    const jd = this.judged[w.id];
    main.innerHTML = `<div class="an-top">
        <label>문제 상황 예시 <select id="qs-sc" data-sc>${opts}</select></label>
        ${eva ? '' : `<div class="seg"><button class="${this.view !== '2d' ? 'on' : ''}" data-v="1d">1D</button><button class="${this.view === '2d' ? 'on' : ''}" data-v="2d">2D</button></div>`}
        ${!eva && this.view !== '2d' ? `<div class="seg"><button class="${this.ch === 1 ? 'on' : ''}" data-ch="1">Ch1 FAM</button><button class="${this.ch === 2 ? 'on' : ''}" data-ch="2">Ch2 ${this.dye2}</button></div>` : ''}
      </div>
      ${this.demo ? '<div class="an-note">Reader 실습 없이 연 예시 plate입니다(1 NTC, 2 양성 대조, 3–6 시료, 7–8 buffer). 실습을 마치면 직접 설정한 well이 여기 나옵니다.</div>' : ''}
      <div class="an-note ${this.scenario === 'normal' ? '' : 'warn'}"><b>${sc.name}</b> ${sc.note} ${sc.ref ? `<em>${sc.ref}</em>` : ''}</div>
      <div class="an-wells">${wellBtns}</div>
      <div class="an-st ${st === 'CHECK' ? 'chk' : ''}"><b>${w.id} ${esc(w.name)}</b> · Status <b>${st}</b>${why ? ` · ${why}` : ''} · threshold ${w.thr[this.view === '2d' ? 1 : this.ch] == null ? '없음(자동 분석 실패)' : `${Math.round(w.thr[this.view === '2d' ? 1 : this.ch])}${w.manual[this.view === '2d' ? 1 : this.ch] ? ' (손으로)' : ' (자동)'}`}</div>
      <div class="plot-wrap"><canvas class="plot ${this.view === '2d' ? 'd2' : ''}" width="900" height="380"></canvas><div class="plot-tip">${this.view === '2d' ? '가로 Ch2, 세로 FAM. 분홍 선을 끌어 네 칸을 직접 나눠 보세요(가까운 선이 움직임).' : '그래프를 눌러 끌면 이 well의 threshold를 손으로 정합니다.'}</div></div>
      <div class="row an-act">
        <button class="btn small" data-applyall ${w.thr[this.view === '2d' ? 1 : this.ch] == null ? 'disabled' : ''}>이 well의 threshold를 모든 well에 적용</button>
        <button class="btn small" data-autoback>자동으로 되돌리기</button>
        <span class="fine">순서: 양성 대조 well에서 threshold 확인 → 모든 well에 적용${eva ? '' : '(Ch1·Ch2 모두)'} → 판정</span>
      </div>
      <div class="judge"><div class="mini-title">판정 연습: ${w.id} ${KIND_KO[w.kind]}를 어떻게 보고할까요?</div>
        <div class="choice">${VERDICTS.map(([k, l]) => `<button class="btn small ${jd && jd.pick === k ? (jd.ok ? 'sel' : 'no') : ''}" data-j="${k}">${l}</button>`).join('')}</div>
        ${jd ? `<p class="${jd.ok ? 'jok' : 'jno'}">${jd.msg}</p>` : ''}</div>
      <div class="tbl-wrap"><table class="tbl an-t"><tr><th>Well</th><th>Sample</th><th>종류</th><th>Status</th><th>Status Reason</th><th>${eva ? 'EvaGreen' : 'FAM'} copies/µL</th>${eva ? '' : `<th>${this.dye2} copies/µL</th>`}<th>copies/20 µL well</th><th>95% 범위</th><th>양성 droplet</th><th>Accepted droplets</th></tr>${rows}</table></div>
      <p class="fine">농도(copies/µL) = −ln(1 − 양성 수 ÷ 전체 수) ÷ droplet 부피(µL). 여기서는 droplet 부피 0.85 nL(0.00085 µL)로 계산했습니다. QX Manager 1.2 이하가 쓰던 값이고, 2.0은 0.795 nL을 쓰며 2.1부터는 둘 중 고릅니다. 0.795 nL로 계산하면 같은 데이터도 농도가 7–8% 높게 나옵니다(QX Manager 설명서 p.147). droplet 수와 농도는 연습용으로 만든 값입니다. 농도 칸의 "—"는 이 연습에서 threshold가 없어 농도를 계산하지 않은 well이고, 0은 threshold를 두고 센 양성이 0개라는 뜻입니다. 95% 범위는 양성 비율의 정확 이항 구간(Clopper–Pearson)을 농도로 바꾼 값으로, 학습 장 계산기와 같은 식입니다. 95% 범위는 연습용 근사이며, 양성 0개면 위쪽 값만 의미가 있습니다. Status·Status Reason·Accepted droplets는 QX Manager 결과 파일의 열 이름을 따랐습니다. well 버튼의 A는 자동, M은 손으로 정한 threshold입니다.</p>`;
    main.querySelector('[data-sc]').onchange = (e) => {
      this.scenario = e.target.value;
      this.data = null; this._ensureData();
      const show = SCENARIOS[this.scenario].show; // 이 예시가 생긴 well로 이동
      if (show !== undefined) {
        const k = this.data.wells.findIndex((x) => (show === 'ntc' || show === 'pos' ? x.kind === show : x.sIdx === show));
        if (k >= 0) this.well = k;
      }
      if (this.scenario === 'famvic' || this.scenario === 'ntc') { this.view = '1d'; this.ch = 1; }
      this._analyze();
    };
    main.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { this.well = +b.dataset.i; this._analyze(); }));
    main.querySelectorAll('[data-r]').forEach((tr) => (tr.onclick = () => { this.well = +tr.dataset.r; this._analyze(); }));
    main.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { this.view = b.dataset.v; this._analyze(); }));
    main.querySelectorAll('[data-ch]').forEach((b) => (b.onclick = () => { this.ch = +b.dataset.ch; this._analyze(); }));
    main.querySelector('[data-applyall]').onclick = () => {
      const chs = this.view === '2d' ? [1, 2] : [this.ch];
      chs.forEach((ch) => { if (w.thr[ch] != null) this._applyAll(ch, w.thr[ch]); });
      this.judged = {};
      this._analyze();
      const other = !eva && this.view !== '2d' ? ` Ch${3 - this.ch}도 같은 방법으로 적용하세요.` : '';
      this.say(w.kind === 'pos' ? `양성 대조에서 정한 threshold를 모든 well에 적용했어요. CHECK였던 well도 Manual이 되어 값이 나옵니다(droplet이 모자란 well은 그대로 CHECK).${other} well마다 판정해 보세요.` : '적용했어요. 보통은 양성 대조 well에서 정한 threshold를 기준으로 씁니다.', w.kind === 'pos' ? 'ok' : 'warn');
    };
    main.querySelector('[data-autoback]').onclick = () => {
      for (const x of D.wells) for (const ch of [1, 2]) { if (eva && ch === 2) continue; x.thr[ch] = this._autoThr(ch === 1 ? x.a1 : x.a2); x.manual[ch] = false; }
      this.judged = {};
      this._analyze();
    };
    main.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => {
      const pick = b.dataset.j;
      const pre = this._judgeGate(w);
      if (pre) { this.judged[w.id] = { pick, ok: false, tries: this.judged[w.id]?.tries || 0, msg: pre }; return this._analyze(); }
      const [want, msg] = this._truth(w);
      const ok = pick === want;
      const prev = this.judged[w.id];
      const tries = (prev?.tries || 0) + (ok ? 0 : 1);
      this.judged[w.id] = { pick, ok, tries, msg: ok ? `맞아요. ${msg}` : tries >= 2 ? `정답은 「${VERDICTS.find((v) => v[0] === want)[1]}」입니다. ${msg}` : '다시 생각해 보세요. Status, 대조 well, 그래프의 무리 수를 함께 보세요.' };
      this._analyze();
    }));
    const cv = main.querySelector('.plot');
    this.view === '2d' ? this._plot2d(cv, w) : this._plot1d(cv, w);
    if (!this._said) this.say('well을 바꿔 보고, 위의 「문제 상황 예시」에서 실패한 결과가 어떻게 보이는지 확인하세요.');
    this._said = false;
  }

  _axes(c, W, H, L, Bt, xl, yl, ymax, xmax) {
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#c9ced6'; c.lineWidth = 1;
    c.fillStyle = '#5c677d'; c.font = '13px Arial';
    const sy = ymax > 12000 ? 4000 : 2000;
    for (let v = 0; v <= ymax; v += sy) { const y = H - Bt - (v / ymax) * (H - Bt - 12); c.beginPath(); c.moveTo(L, y); c.lineTo(W - 10, y); c.stroke(); c.textAlign = 'right'; c.fillText(v, L - 6, y + 4); }
    if (xmax) for (let v = 0; v <= xmax; v += 2000) { const x = L + (v / xmax) * (W - L - 10); c.textAlign = 'center'; c.fillText(v, x, H - Bt + 16); }
    c.fillStyle = '#1d2125'; c.font = '600 14px Arial'; c.textAlign = 'center'; c.fillText(xl, (W + L) / 2, H - 6);
    c.save(); c.translate(16, (H - Bt) / 2); c.rotate(-Math.PI / 2); c.fillText(yl, 0, 0); c.restore();
  }

  _plot1d(cv, w) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, L = 62, Bt = 40;
    const ymax = this.ch === 1 ? this.look.ymax : 12000;
    const a = this.ch === 1 ? w.a1 : w.a2;
    const draw = () => {
      this._axes(c, W, H, L, Bt, 'Event Number', `Ch${this.ch} Amplitude`, ymax);
      const thr = w.thr[this.ch];
      const n = w.n;
      for (let k = 0; k < n; k++) {
        const x = L + (k / n) * (W - L - 10), y = H - Bt - (a[k] / ymax) * (H - Bt - 12);
        c.fillStyle = thr != null && a[k] > thr ? (this.ch === 1 ? '#2563eb' : '#16a34a') : '#9aa3ae';
        c.fillRect(x, y, n < 2000 ? 3 : 1.6, n < 2000 ? 3 : 1.6);
      }
      if (thr == null) {
        c.fillStyle = '#c27803'; c.font = '600 14px Arial'; c.textAlign = 'left'; c.fillText('자동 분석 실패: threshold 없음 (끌어서 정하거나 양성 대조 것을 적용)', L + 8, 24);
        return;
      }
      const ty = H - Bt - (thr / ymax) * (H - Bt - 12);
      c.strokeStyle = '#db2777'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, ty); c.lineTo(W - 10, ty); c.stroke();
      c.fillStyle = '#db2777'; c.font = '600 13px Arial'; c.textAlign = 'left'; c.fillText(`threshold ${Math.round(thr)}${w.manual[this.ch] ? ' (손으로)' : ' (자동)'}`, L + 6, ty - 6);
    };
    draw();
    let drag = false;
    const toV = (e) => { const rc = cv.getBoundingClientRect(); const y = ((e.clientY - rc.top) / rc.height) * H; return Math.max(300, Math.min(ymax - 300, ((H - Bt - y) / (H - Bt - 12)) * ymax)); };
    const set = (e) => { w.thr[this.ch] = toV(e); w.manual[this.ch] = true; draw(); };
    cv.onpointerdown = (e) => { drag = true; cv.setPointerCapture(e.pointerId); set(e); };
    cv.onpointermove = (e) => { if (drag) set(e); };
    cv.onpointerup = () => { if (drag) { drag = false; delete this.judged[w.id]; this._said = true; this._analyze(); this.say(this._status(w)[0] === 'Manual' ? '이 well의 threshold를 손으로 정했어요. Status가 Manual로 바뀝니다. 다른 well에도 쓰려면 「모든 well에 적용」을 누르세요.' : '이 well의 threshold를 손으로 정했어요. droplet이 10,000개 미만이라 이 연습에서는 Status가 CHECK로 남습니다.'); } };
  }

  _plot2d(cv, w) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, L = 62, Bt = 40, ymax = 12000, xmax = 8000;
    const X = (v) => L + (v / xmax) * (W - L - 10), Y = (v) => H - Bt - (v / ymax) * (H - Bt - 12);
    const draw = () => {
      this._axes(c, W, H, L, Bt, `Ch2 Amplitude (${this.dye2})`, 'Ch1 Amplitude (FAM)', ymax, xmax);
      const t1 = w.thr[1] ?? Infinity, t2 = w.thr[2] ?? Infinity;
      for (let k = 0; k < w.n; k++) {
        const p1 = w.a1[k] > t1, p2 = w.a2[k] > t2;
        c.fillStyle = p1 && p2 ? '#ea8c00' : p1 ? '#2563eb' : p2 ? '#16a34a' : '#9aa3ae';
        c.fillRect(X(w.a2[k]), Y(w.a1[k]), 1.8, 1.8);
      }
      c.strokeStyle = '#db2777'; c.lineWidth = 2; c.beginPath();
      if (w.thr[1] != null) { c.moveTo(L, Y(t1)); c.lineTo(W - 10, Y(t1)); }
      if (w.thr[2] != null) { c.moveTo(X(t2), 12); c.lineTo(X(t2), H - Bt); }
      c.stroke();
      const tx = w.thr[2] != null ? X(t2) : W / 2;
      c.font = '600 13px Arial'; c.textAlign = 'left';
      [['FAM+ Ch2−', '#2563eb', L + 8, 26], ['FAM+ Ch2+', '#ea8c00', tx + 8, 26], ['FAM− Ch2−', '#5c677d', L + 8, H - Bt - 8], ['FAM− Ch2+', '#16a34a', tx + 8, H - Bt - 8]]
        .forEach(([t, col, x, y]) => { c.fillStyle = col; c.fillText(t, x, y); });
    };
    draw();
    // 2D에서 직접 나누기: 누른 곳에서 가까운 선(가로 = FAM, 세로 = Ch2)을 끈다
    let drag = 0;
    const pos = (e) => { const rc = cv.getBoundingClientRect(); return [((e.clientX - rc.left) / rc.width) * W, ((e.clientY - rc.top) / rc.height) * H]; };
    const move = (e) => {
      const [x, y] = pos(e);
      if (drag === 1) { w.thr[1] = Math.max(300, Math.min(ymax - 300, ((H - Bt - y) / (H - Bt - 12)) * ymax)); w.manual[1] = true; }
      else { w.thr[2] = Math.max(300, Math.min(xmax - 300, ((x - L) / (W - L - 10)) * xmax)); w.manual[2] = true; }
      draw();
    };
    cv.onpointerdown = (e) => {
      const [x, y] = pos(e);
      if (w.thr[1] == null && w.thr[2] == null) { w.thr[2] = Math.max(300, Math.min(xmax - 300, ((x - L) / (W - L - 10)) * xmax)); w.manual[2] = true; drag = 1; }
      else if (w.thr[1] == null) drag = 1;
      else if (w.thr[2] == null) drag = 2;
      else { const dy = Math.abs(y - Y(w.thr[1])), dx = Math.abs(x - X(w.thr[2])); drag = dy <= dx ? 1 : 2; }
      cv.setPointerCapture(e.pointerId); move(e);
    };
    cv.onpointermove = (e) => { if (drag) move(e); };
    cv.onpointerup = () => { if (drag) { drag = 0; delete this.judged[w.id]; this._said = true; this._analyze(); this.say('2D에서 손으로 나눴어요. 다른 well에도 쓰려면 「모든 well에 적용」을 누르세요.'); } };
  }
}
