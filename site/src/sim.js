// "직접 해보기": 단계마다 클릭할 대상, 애니메이션, 실수했을 때 경고
import * as THREE from 'three';
import { B } from './scene3d.js';
import { PARTS, SUPERMIX } from './content.js';
import { Pipette } from './pipette.js';

const T = (x, y, z) => new THREE.Vector3(x, y, z); // three 로컬 좌표
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 부품 id → 강조할 노드 이름
const TARGET_NODE = {
  holder: 'CART_HOLDER', cartridge: 'CARTRIDGE', gasket: 'GASKET', plate: 'PLATE96', foil: 'FOIL', block: 'PX1_BLOCK',
  frame: 'PX1_FRAME', plateholder: 'PH_BASE', plateholder_top: 'PH_TOP', dg_button: 'DG_button', dg_bay: 'DG_seat',
  px1_screen: 'PX1_screen', px1_drawer: 'PX1_drawer_front', t100_handle: 'T100_handle', t100_screen: 'T100_screen',
  rd_button: 'RD_button', rd_holder: 'RD_seat', rd_power: 'HS_rd_power', pc: 'PC_monitor',
  tips200: 'TIPRACK_200', tips20: 'TIPRACK_20', reservoir: 'RESERVOIR', tip_waste: 'TIP_WASTE', strip8: 'STRIP8', oil_vial: 'OIL_VIAL',
};

// 동그라미를 둘 자리가 부품 가운데와 다를 때 (고리 모양 손잡이는 가운데가 빈 공간이라 모델의 기준점 HS_*에 둔다)
const RING_NODE = { t100_handle: 'HS_t100_handle' };

// 작업대 앞쪽 자리 (Blender 월드 좌표)
const STAGE = {
  // PX1 드로어가 나오는 자리(x -0.52~-0.28)는 비워 둔다
  CART_HOLDER: [-0.96, -0.33], CARTRIDGE: [-0.83, -0.335], GASKET: [-0.72, -0.335], PLATE96: [-0.60, -0.335],
  PX1_BLOCK: [-0.205, -0.335], FOIL: [-0.07, -0.345], PX1_FRAME: [0.075, -0.345], PH_BASE: [0.36, -0.34], PH_TOP: [0.53, -0.36],
};
// 실링한 plate를 꺼내 두는 자리 = 호일이 있던 자리 (호일은 plate에 붙어 감). PX1 블록 자리와 겹치지 않는다
const SEALED_SPOT = [-0.07, -0.345];
// Reader로 가져온 plate 자리: PX1_FRAME(x 0.009~0.141)과 PH_BASE(x 0.28~0.44) 사이 빈 곳 (plate 폭 127.8 mm)
const READ_SPOT = [0.2105, -0.335];
// droplet을 빨아들일 때 피펫 기울기(세운 상태에서 기운 각, 도). DG 설명서는 팁과 카트리지 바닥 사이를 30–45°(세운 상태에서 45–60°)로 두지만,
// 모델 칸이 좁아 팁이 벽을 지나지 않는 36°까지만 기울인다. 단계 안내문에 "애니메이션의 피펫은 이보다 세워져 보인다"고 적어 두었다
const TILT_DROP = 36;

export class Sim {
  constructor(world, panel, ui) {
    this.w = world;
    this.panel = panel;
    this.ui = ui; // { ring(vec|null), alert(kind,title,text,ref), openQS(mode), goStation(id) }
    this.st = null;
    this.steps = [];
    this.i = 0;
    this.busy = false;
    this.token = 0; // 단계를 다시 시작하거나 다른 장비로 가면 바뀐다 (지난 타이머 무효화)
    this.state = {
      supermix: 'probe', samples: 4, column: 1,
      wells: { s: Array(8).fill(null), o: Array(8).fill(false) },
      made: false, cols: [], sealed: false, pcr: false, read: false,
      px1: { screen: 'start', set: 165, time: 3.0, temp: 24, entry: null, buf: '', drawer: false, sealing: 0 },
      t100: { screen: 'home', ramp: null, lid: null, vol: null, goto: null, name: '', saved: false, cycle: 0, running: false },
    };
    this._setupFills();
    this._setupScreens();
    this._drawPX1();
    this._drawT100();
    world.onFrame.push((now) => this._frame(now));
  }

  // ── 준비: plate의 droplet 채움(인스턴스), 카트리지 액체 숨김
  _setupFills() {
    const w = this.w;
    // well 안쪽 모양(consumables.py: 바닥 1.3 mm, 4.8 mm에서 반지름 1.75, 13.3 mm에서 2.6)을 0.15 mm 안으로 따라
    // 바닥에서 7.5 mm까지 채움 ≈ 40 µL (옮기는 droplet 양)
    const geo = new THREE.LatheGeometry([[0, 0.0015], [0.0009, 0.0031], [0.0016, 0.0048], [0.0019, 0.0075], [0, 0.0075]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, emissive: 0x2a2a2a });
    this.plateFill = new THREE.InstancedMesh(geo, mat, 96);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) {
      m.makeTranslation(-0.0495 + i * 0.009, 0, -(0.0315 - j * 0.009));
      m.scale(T(1, 0.0001, 1));
      this.plateFill.setMatrixAt(i * 8 + j, m);
    }
    w.N('PLATE96').add(this.plateFill);
    for (const k of ['s', 'o', 'd']) for (let i = 1; i <= 8; i++) { const o = w.N(`CART_${k}${i}`); o.visible = false; o.scale.y = 1; }
  }

  setColumn(col, on) {
    const m = new THREE.Matrix4();
    for (let j = 0; j < 8; j++) {
      m.makeTranslation(-0.0495 + (col - 1) * 0.009, 0, -(0.0315 - j * 0.009));
      m.scale(T(1, on ? 1 : 0.0001, 1));
      this.plateFill.setMatrixAt((col - 1) * 8 + j, m);
    }
    this.plateFill.instanceMatrix.needsUpdate = true;
  }

  // ── 상태 바로잡기: 단계를 건너뛰어 들어와도 앞 단계 결과를 갖춰 둔다
  _stageAll() {
    const w = this.w;
    w.resetAll();
    for (const [n, [x, y]] of Object.entries(STAGE)) w.place(w.N(n), w.root, B(x, y, 0));
    for (const k of ['s', 'o', 'd']) for (let i = 1; i <= 8; i++) { const o = w.N(`CART_${k}${i}`); o.visible = false; o.scale.y = 1; }
    for (let c = 1; c <= 12; c++) this.setColumn(c, false);
    for (const L of Object.keys(w.leds)) w.setLed(L, 'off');
    w.setLed('DG_led_power', 'green');
    w.setLed('PX1_led', 'green');
    this._gasketFlat(true);
    for (const pp of Object.values(this.pips || {})) { pp.hasTips = false; pp.loaded = 0; } // resetAll이 끼운 팁을 숨김
    this._tipUse = {};   // 팁 상자에서 집은 팁 수 → 다시 채움
    w.root.traverse((o) => { if (/^TIPRACK_(20|200)_tips_/.test(o.name)) o.visible = true; });
    const ro = w.N('RESERVOIR_oil');   // 시약 통은 비어 있다가 오일을 부으면 보인다
    if (ro) ro.visible = false;
    this._stripLook();
    const p = this.state.px1;
    Object.assign(p, { screen: 'start', temp: 24, entry: null, buf: '', drawer: false, sealing: 0 });
    Object.assign(this.state.t100, { screen: 'home', cycle: 0, running: false, ramp: null, lid: null, vol: null, goto: null, name: '', saved: false });
  }

  prepareFor(st) {
    const s = this.state, w = this.w;
    this._stageAll();
    const done = ['dg', 'px1', 't100', 'reader', 'analysis'];
    const idx = done.indexOf(st);
    if (idx >= 1) { // droplet이 담긴 plate
      if (!s.cols.length) s.cols = [s.column];
      s.cols.forEach((c) => this.setColumn(c, true));
      w.N('CARTRIDGE').visible = false;
      w.N('GASKET').visible = false;
      for (let i = 1; i <= 8; i++) { const m = w.N(`STRIP8_mix${i}`); if (m) m.visible = false; } // 8-strip은 이미 썼다
    }
    s.sealed = idx >= 2; // PX1으로 다시 오면 이번 실행에서 실링해야 넘어간다
    s.pcr = idx >= 3;
    this._foilLook(s.sealed);
    if (idx >= 2) { // 실링됨: 꺼낸 plate 자리에 (PX1 블록과 겹치지 않게)
      w.place(w.N('FOIL'), w.N('PLATE96'), w.A('AN_plate_foil', B(0, 0, 0.02068)));
      w.place(w.N('PLATE96'), w.root, B(...SEALED_SPOT, 0));
    }
  }

  // ── 단계 시작
  start(st) {
    this.token++;
    this._q = Promise.resolve();
    for (const pp of Object.values(this.pips || {})) pp.cancel();
    this.st = st;
    this.i = 0;
    this.busy = false;
    this.prepareFor(st);
    if (st === 'dg') { // 새 카트리지: 시료 배치를 비운다
      this.state.wells = { s: Array(8).fill(null), o: Array(8).fill(false) };
    }
    if (st === 'reader') { this.state.read = false; this.state.needPrime = false; this.ui.resetQS?.(); }
    const make = { dg: () => this._dgSteps(), px1: () => this._px1Steps(), t100: () => this._t100Steps(), reader: () => this._readerSteps() }[st];
    this.steps = make ? make() : [];
    this._drawPX1(); this._drawT100();
    this._go(0);
  }

  stop() {
    this.token++;
    this._q = Promise.resolve();
    for (const pp of Object.values(this.pips || {})) pp.cancel();
    this.st = null;
    this.w.clearHighlight();
    this.ui.ring(null);
  }

  _go(i) {
    this.i = i;
    const step = this.steps[i];
    this.w.clearHighlight();
    this.ui.ring(null);
    if (i > 0) this.ui.clearAlerts?.();
    if (!step) return this._render();
    if (step.cam) this.w.flyTo(step.cam[0], step.cam[1], 900);
    if (step.target) {
      const node = this.w.N(TARGET_NODE[step.target] || step.target);
      if (node) {
        if (!node.name.startsWith('HS_')) this.w.highlight([node]);
        this.ui.ring(this.w.N(RING_NODE[step.target]) || node, PARTS[step.target]?.name || '');
      }
    }
    this._render();
    if (step.auto) this._run(step);
  }

  async _run(step) {
    const tok = this.token, idx = this.i;
    this.busy = true;
    this._render();
    try { await step.run?.(); } finally { if (tok === this.token) this.busy = false; }
    if (tok !== this.token || idx !== this.i) return; // 그사이 다른 장비로 갔거나 다시 시작함
    this._go(idx + 1);
  }

  // 3D에서 무언가를 눌렀을 때 (부품 id, 맞은 지점)
  pick(part, hit) {
    const step = this.steps[this.i];
    if (!step || this.busy) return;
    const hitObj = hit?.object;
    // 대상 위에 다른 소모품이 얹혀 있어도(예: gasket이 덮인 홀더) 대상의 자식이면 맞은 것으로 본다
    const tn = step.target && this.w.N(TARGET_NODE[step.target] || step.target);
    let inTarget = false;
    if (tn && tn.name === 'HS_rd_power') { // 전원 스위치는 뒷면: 본체 뒤쪽을 눌렀을 때만
      const R = this.w.N('READER');
      if (hit && this.w.partOf(hitObj)?.part === 'rd_body') inTarget = R.worldToLocal(hit.point.clone()).z < -0.17;
    } else for (let o = hitObj; o && tn; o = o.parent) if (o === tn) { inTarget = true; break; }
    if (step.target && (part === step.target || inTarget)) {
      // 화면 조작 단계는 화면의 버튼을 눌러야 넘어간다
      if (step.ui === 'qs') return this.ui.openQS('run');
      if (step.wait) return this.ui.alert('hint', '화면의 버튼을 누르세요', '3D 화면의 버튼이나 오른쪽 확대 화면을 직접 누르면 됩니다.');
      return this._run(step);
    }
    if (step.wrong && step.wrong[part]) {
      const [title, text, ref] = step.wrong[part];
      return this.ui.alert('error', title, text, ref);
    }
    if (part && step.target) {
      const want = PARTS[step.target]?.name || '표시된 곳';
      this.ui.alert('hint', '지금은 다른 곳을 누를 차례예요', `반짝이는 「${want}」을(를) 눌러 보세요.`);
    }
  }

  // 반짝이는 동그라미 안쪽을 눌렀을 때: 3D 부품을 누르는 단계면 맞게 누른 것으로 본다 (화면 버튼 단계는 화면을 직접 눌러야 함)
  ringClick() {
    const step = this.steps[this.i];
    if (!step || this.busy || !step.target || step.wait) return false;
    if (step.ui && step.ui !== 'qs') return false;
    if (step.ui === 'qs') { this.ui.openQS('run'); return true; }
    this._run(step);
    return true;
  }

  // UI 단계에서 완료를 알릴 때
  done(expect = this.i) { const step = this.steps[this.i]; if (step && !this.busy && expect === this.i) this._run(step); }

  // ───────────────────────────────── 2. Droplet 생성
  _dgSteps() {
    const w = this.w, s = this.state;
    const DG = w.N('DG');
    const H = w.N('CART_HOLDER');
    const camBench = [T(-0.78, 0.34, 0.78), T(-0.80, 0.02, 0.3)];
    const camCart = [T(-0.82, 0.24, 0.52), T(-0.86, 0.0, 0.32)];
    const camDG = [T(-0.72, 0.42, 0.7), T(-0.80, 0.05, 0.1)];
    s.wells = { s: Array(8).fill(null), o: Array(8).fill(false) };
    // 8-strip: 미리 만든 반응액 (1번 NTC, 2번 양성 대조, 다음 시료, 남은 튜브는 학생이 채움)
    s.strip = Array.from({ length: 8 }, (_, i) => (i === 0 ? 'ntc' : i === 1 ? 'pos' : i <= 1 + s.samples ? 'sample' : null));
    this._stripLook();
    const camStrip = [T(-1.0, 0.33, 0.47), T(-1.09, 0.02, 0.33)];
    s.made = false;
    const halves = async (open) => {
      await Promise.all([
        w.tween(w.N('HOLDER_L'), { pos: T(open ? -0.0045 : 0, 0, 0) }, 350),
        w.tween(w.N('HOLDER_R'), { pos: T(open ? 0.0045 : 0, 0, 0) }, 350),
      ]);
    };
    const lid = (open) => w.tween(w.N('DG_lid'), { pos: open ? w.A('AN_dg_lid_open', B(0, 0.075, 0.038)) : w.H('DG_lid') }, 1400);
    const noGasket = ['gasket 없이 넣으면 안 돼요', 'gasket이 없거나 덜 걸리면 홀더등이 주황으로 깜빡이고 생성되지 않습니다. 먼저 gasket을 양쪽 hook에 거세요.', 'QG 2-2-(5) 표'];
    const steps = [
      { text: '카트리지 홀더 가운데를 눌러 벌리세요.', hint: '홀더 가운데를 누르면 양쪽이 벌어집니다.', target: 'holder', cam: camBench, run: () => halves(true) },
      { text: '카트리지를 오른쪽부터 홀더에 넣으세요.', target: 'cartridge', cam: camBench, run: () => w.moveTo(w.N('CARTRIDGE'), H, w.A('AN_holder_cart', B(0, 0, 0.0095)), 900, 0.05) },
      { text: '홀더 양끝을 밀어 카트리지와 맞물리게 하세요.', target: 'holder', run: () => halves(false) },
      { text: '8-strip의 반응액을 1번 튜브부터 가운데 줄(Sample)에 20 µL씩 넣으세요.', hint: '반응액은 8-strip에 미리 만들어 둡니다. 오늘은 1번 NTC, 2번 양성 대조, 3–6번 시료 4개입니다. 빈 튜브를 채운 뒤, 칸마다 새 20 µL 필터 팁으로 1번 튜브는 1번 칸, 2번 튜브는 2번 칸에 넣습니다(DG 설명서 Rev C 2.2).', cam: camStrip, ui: 'wells_s' },
      { text: '시약 통의 오일을 아래 줄(Oil) 8칸에 70 µL씩 한 번에 넣으세요.', hint: '시료를 모두 넣은 뒤에 오일을 넣습니다. 8채널 피펫의 1번 채널이 1번 칸에 오게 맞춥니다(DG 설명서 Rev C 2.2).', cam: camCart, ui: 'wells_o' },
      { text: 'gasket을 홀더 왼쪽 hook에 걸고, 오른쪽으로 당겨 오른쪽 hook에도 거세요.', hint: '용액이 튀지 않게 조심합니다.', target: 'gasket', cam: camBench, wrong: { dg_button: noGasket },
        run: () => { this._gasketFlat(false); return w.moveTo(w.N('GASKET'), H, w.A('AN_holder_gasket', B(0, 0, 0.023)), 900, 0.05); } },
      { text: 'Droplet Generator의 문 버튼을 눌러 여세요.', target: 'dg_button', cam: camDG, run: () => lid(true) },
      { text: '홀더를 홀더 자리에 넣으세요.', target: 'holder', cam: camDG,
        run: async () => { await w.moveTo(H, DG, w.A('AN_dg_holder', B(0, -0.085, 0.0392)), 1300, 0.12); w.setLed('DG_led_holder', 'green'); } },
      { text: '버튼을 눌러 문을 닫으세요. 닫히면 생성이 시작됩니다.', target: 'dg_button',
        run: async () => {
          const live = this._live();
          await lid(false);
          if (!live()) return;
          w.setLed('DG_led_run', 'greenBlink');
          this.ui.alert('info', 'Droplet 만드는 중', '진행등이 초록으로 깜빡이는 동안에는 문을 열지 않습니다. 실제로는 8칸에 약 2분 걸리고, 연습은 4초로 줄였습니다.', 'DG 설명서 Rev C 1.2');
          await wait(4000);
          if (!live()) return;
          for (let i = 1; i <= 8; i++) { w.N(`CART_s${i}`).visible = false; w.N(`CART_o${i}`).scale.y = 0.18; w.N(`CART_d${i}`).visible = true; }
          s.made = true;
          w.setLed('DG_led_run', 'green');
        } },
      { text: '진행등이 초록으로 켜졌습니다(완료). 버튼을 눌러 문을 여세요.', target: 'dg_button', run: () => lid(true) },
      { text: '홀더를 꺼내세요.', target: 'holder',
        run: async () => { w.setLed('DG_led_holder', 'off'); w.setLed('DG_led_run', 'off'); await w.moveTo(H, w.root, B(...STAGE.CART_HOLDER, 0), 1300, 0.12); } },
      { text: 'gasket을 천천히 벗겨 버리세요.', target: 'gasket', cam: camCart,
        run: async () => { const live = this._live(); await w.moveTo(w.N('GASKET'), w.root, B(-0.98, -0.2, 0.0), 800, 0.08); if (live()) w.N('GASKET').visible = false; } },
      { text: '위 줄(Droplets)에서 40 µL씩 96-well plate로 옮기세요.', hint: '옮기는 방법을 고른 뒤, plate에서 넣을 열을 누르세요. 실제로는 팁을 카트리지 바닥과 30–45°로 눕힙니다. 3D 모델의 칸이 좁아 애니메이션의 피펫은 이보다 세워져 보입니다. 옮기는 동안과 실링 전에는 plate를 덮어 둡니다.', cam: [T(-0.66, 0.3, 0.66), T(-0.68, 0.0, 0.32)], ui: 'transfer' },
      { text: '다 쓴 카트리지는 버리세요(재사용 금지).', hint: '버리기 전에 위 줄에 droplet이 많이 남지 않았는지 봅니다.', target: 'cartridge', cam: camBench,
        run: async () => { const live = this._live(); await w.moveTo(w.N('CARTRIDGE'), w.root, B(-0.98, -0.2, 0.0), 700, 0.08); if (live()) w.N('CARTRIDGE').visible = false; } },
    ];
    return this._withPipettes(steps);
  }

  // ── 피펫 단계 (피펫 모델이 있을 때만): 부피 맞추기 → 팁 → 시료 20 µL / 오일 70 µL / droplet 40 µL
  //   Bio-Rad DG 설명서 Rev C 표 1.2·2.2–2.3: 시료는 20 µL 피펫 + 20 µL 필터 팁, 오일은 시약 통에서 8채널, droplet은 200 µL 팁
  _pips() {
    const w = this.w;
    if (!w.N('PIPETTE_1CH_20') || !w.N('PIPETTE_8CH_100')) return null;
    if (!this.pips) {
      this.pips = {
        // 8채널 10–100 µL: 오일 70 µL(시약 통 → Oil 8칸), droplet 40 µL(위 줄 → plate)
        p8: new Pipette(w, 'PIPETTE_8CH_100', { min: 10, max: 100, step: 0.1 }),
        // 단일 2–20 µL: 시료 20 µL를 칸마다 새 20 µL 필터 팁으로
        p20: new Pipette(w, 'PIPETTE_1CH_20', { min: 2, max: 20, step: 0.02 }),
      };
      // 실습에서 쓰지 않는 8채널 0.5–10 µL와 단일 20–200 µL도 표시창 숫자만 그린다
      if (w.N('PIPETTE_8CH_10')) this.p10 = new Pipette(w, 'PIPETTE_8CH_10', { min: 0.5, max: 10, step: 0.01 });
      if (w.N('PIPETTE_1CH_200')) this.p200 = new Pipette(w, 'PIPETTE_1CH_200', { min: 20, max: 200, step: 0.2 });
    }
    for (const k in this.pips) { const pp = this.pips[k]; pp.hasTips = false; pp.loaded = 0; if (pp.tipsNode) pp.tipsNode.visible = false; pp.setVolume(pp.range.max); }
    return this.pips.p8.ok && this.pips.p20.ok ? this.pips : null;
  }

  _withPipettes(steps) {
    const P = this._pips();
    if (!P) return steps;
    const camPip = [T(-1.02, 0.5, 0.62), T(-1.2, 0.12, 0.0)];
    const camLoad = [T(-0.93, 0.36, 0.42), T(-1.04, 0.02, 0.3)];
    const at = (i) => steps.findIndex((q) => q.ui === i);
    // 다른 팁 상자를 눌렀을 때 (누른 상자 → 알림)
    const WRONG = {
      tips20: ['다른 팁 상자예요', '8채널 피펫에는 노란 걸쇠의 200 µL 팁을 끼웁니다. 20 µL 필터 팁은 시료를 넣는 단일 2–20 µL용입니다.', 'DG 설명서 Rev C 표 1.2'],
      tips200: ['다른 팁 상자예요', '시료에는 20 µL 필터 팁을 끼웁니다. Bio-Rad는 시료에 200 µL 팁을 쓰지 말라고 합니다.', 'DG 설명서 Rev C 2.2'],
    };
    const tipStep = (pk, part, text, note = '') => {
      const other = part === 'tips200' ? 'tips20' : 'tips200';
      return { text, hint: `팁은 한 번만 씁니다. 피펫을 팁 상자에 수직으로 눌러 끼웁니다.${note ? ' ' + note : ''}`, target: part, cam: camPip,
        wrong: { [other]: WRONG[other] },
        run: () => { const t = pk === 'p20' ? this._tipPick20() : this._tipPick('TIPRACK_200'); return P[pk].attachTips(t.at, t.node); } };
    };
    // 시료: 단일 2–20 µL → 20 µL, 20 µL 필터 팁 (2번 칸부터는 넣는 동작 안에서 새 팁을 끼운다)
    steps.splice(at('wells_s'), 0,
      { text: '단일 피펫(2–20 µL)의 부피를 20 µL로 맞추세요.', hint: '부피 링을 돌려 맞춥니다. 큰 값에서 작은 값 쪽으로 돌려 맞추면 더 정확합니다(Eppendorf 설명서 4.1).', cam: camPip, ui: 'pipvol', pip: 'p20', vol: 20 },
      tipStep('p20', 'tips20', '20 µL 필터 팁 상자에서 단일 피펫에 팁 하나를 끼우세요.', 'Bio-Rad는 시료에 20 µL 필터 팁만 쓰고 200 µL 팁은 쓰지 말라고 합니다(DG 설명서 Rev C 2.2).'));
    // 오일: 병 → 시약 통(8칸이면 700 µL), 8채널 10–100 µL → 70 µL, 200 µL 팁 8개, 8칸 한 번에
    steps.splice(at('wells_o'), 0,
      { text: '오일을 골라 시약 통에 부으세요.', hint: '쓰는 supermix에 맞는 오일을 고릅니다(QG 표 1.2). 카트리지 8칸이면 700 µL를 붓습니다(DG 설명서 Rev C 표 2.1).', cam: camLoad, ui: 'oilpick' },
      { text: '8채널 피펫(10–100 µL)의 부피를 70 µL로 맞추세요.', hint: 'Bio-Rad 표는 오일에 8채널 200 µL 피펫을 적습니다. 70 µL는 10–100 µL 범위 안이라, 이 실습은 같은 8채널 하나로 오일과 droplet을 옮깁니다.', cam: camPip, ui: 'pipvol', pip: 'p8', vol: 70 },
      tipStep('p8', 'tips200', '200 µL 팁 상자(노란 걸쇠)에서 8채널 피펫에 팁 8개를 끼우세요.'));
    // 오일을 넣는 동안 시약 통과 카트리지가 같이 보이게
    steps[at('wells_o')].cam = camLoad;
    // droplet 옮기기: 같은 8채널, 40 µL, 새 200 µL 팁
    steps.splice(at('transfer'), 0,
      { text: '8채널 피펫의 부피를 40 µL로 맞추세요.', hint: 'droplet은 카트리지 위 줄에서 40 µL씩 plate로 옮깁니다(DG 설명서 Rev C 2.3). Bio-Rad 표는 droplet에 50 µL 피펫을 적습니다. 40 µL는 이 피펫의 범위 안입니다.', cam: camPip, ui: 'pipvol', pip: 'p8', vol: 40 },
      tipStep('p8', 'tips200', '200 µL 팁 상자에서 8채널 피펫에 새 팁 8개를 끼우세요.', '제조사 설명서는 droplet을 입구가 넓거나 좁지 않은 보통 200 µL 팁으로 옮기라고 합니다.'));
    return steps;
  }

  // 지금 실행이 아직 살아 있는지 (다시 시작·다른 장비로 가면 false): await 뒤에서 상태를 바꾸기 전에 확인
  _live() { const t = this.token; return () => t === this.token; }

  // 호일 겉모습: 실링 전에는 평평한 은박, 실링 뒤에는 well 눌림 무늬 (모델 텍스처)
  _foilLook(sealed) {
    this.w.N('FOIL')?.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.userData.mats) {
        const pressed = o.material.clone(); pressed.roughness = 0.38;
        const flat = o.material.clone(); flat.map = null; flat.normalMap = null; flat.bumpMap = null; flat.roughness = 0.3; flat.color.setHex(0xd9dcdf);
        o.userData.mats = { pressed, flat };
      }
      o.material = sealed ? o.userData.mats.pressed : o.userData.mats.flat;
    });
  }

  // gasket 모양: 작업대 위에서는 평평하게(모델 morph target 'flat' = 1), 홀더에 걸면 건 모양(0)
  _gasketFlat(on) {
    this.w.N('GASKET')?.traverse((o) => { const d = o.morphTargetDictionary; if (d && 'flat' in d) o.morphTargetInfluences[d.flat] = on ? 1 : 0; });
  }

  // 팁 상자에서 다음 팁 자리 (w.root 좌표)와 숨길 팁 메시. 두 상자 모두 1번 열 → 2번 열 8개씩 (모델 pipettes.py _tiprack take)
  _tipPick(rack) {
    const w = this.w;
    this._tipUse = this._tipUse || {};
    const k = (this._tipUse[rack] = (this._tipUse[rack] ?? -1) + 1);
    const n = 2, i = k % n;
    const a = w.N(`AN_${rack}_tip`), b = w.N(`AN_${rack}_tip2`);
    const at = (o) => w.root.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
    const node = w.N(`${rack}_tips_c${i + 1}`) || null;
    if (!a || !b) return { at: a, node };
    const pa = at(a);
    return { at: pa.clone().add(at(b).sub(pa).multiplyScalar(i)), node };
  }

  // 20 µL 필터 팁: 1번 열 A → H 하나씩 (모델 TIPRACK_20_tips_s1–s8, 기준점 AN_TIPRACK_20_tip·_tip8)
  _tipPick20() {
    const w = this.w;
    this._tipUse = this._tipUse || {};
    const k = (this._tipUse.TIPRACK_20 = (this._tipUse.TIPRACK_20 ?? -1) + 1) % 8;
    const a = w.N('AN_TIPRACK_20_tip'), b = w.N('AN_TIPRACK_20_tip8');
    const at = (o) => w.root.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
    const node = w.N(`TIPRACK_20_tips_s${k + 1}`) || null;
    if (!a || !b) return { at: a, node };
    const pa = at(a);
    return { at: pa.clone().add(at(b).sub(pa).multiplyScalar(k / 7)), node };
  }

  // 시약 통에서 8채널 1번 채널 팁 끝을 맞출 자리 (w.root 좌표, 8개가 통 가운데에 오게)
  _resDip() {
    const a = this.w.N('AN_reservoir_dip8');
    return a ? this.w.root.worldToLocal(a.getWorldPosition(new THREE.Vector3())) : null;
  }

  // 오일 병을 시약 통 위로 들어 기울여 붓고 제자리에 둔다 (시약 통의 오일이 차오름)
  async _pourOil() {
    const w = this.w, V = w.N('OIL_VIAL'), R = w.N('RESERVOIR'), ro = w.N('RESERVOIR_oil'), vo = w.N('OIL_VIAL_oil');
    if (!V || !R) { if (ro) ro.visible = true; return; }
    const live = this._live();
    const home = w.home.get(V);
    const r = w.root.worldToLocal(R.getWorldPosition(new THREE.Vector3()));
    const up = r.clone().add(T(0.05, 0.06, 0));   // 병 바닥 자리: 기울이면 입구가 통 가운데 위에 온다
    await w.moveTo(V, w.root, up, 900, 0.05);
    if (!live()) return;
    await w.tween(V, { pos: up, quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(105)) }, 600);
    if (!live()) return;
    if (ro) { ro.visible = true; ro.scale.set(1, 0.05, 1); await w.tween(ro, { scale: T(1, 1, 1) }, 900); }
    if (!live()) return;
    if (vo) vo.scale.y = 0.9;
    await w.tween(V, { pos: up, quat: new THREE.Quaternion() }, 500);
    if (!live()) return;
    await w.moveTo(V, home.parent, home.pos, 900, 0.05, home.quat);
  }

  // 카트리지 well / plate 열의 위치 (w.root 좌표). 액체 메시의 상자 중심 위, 바닥 가까이
  _wellPoint(name, up = 0.003, toWall = 0) {
    const o = this.w.N(name);
    const b = new THREE.Box3().setFromObject(o);
    const c = b.getCenter(new THREE.Vector3());
    c.y = b.min.y + up;
    c.z += toWall; // 벽과 바닥이 만나는 쪽으로
    return this.w.root.worldToLocal(c);
  }

  _plateColPoint(col, toWall = 0) {
    const pl = this.w.N('PLATE96');
    const v = pl.localToWorld(new THREE.Vector3(-0.0495 + (col - 1) * 0.009 - toWall, 0.006, -0.0315)); // A행 칸, 바닥 가까이, 옆벽 쪽 (SBS 9 mm 간격)
    return this.w.root.worldToLocal(v);
  }

  _queue(fn) {
    const tok = this.token;
    const live = () => tok === this.token;
    this._q = (this._q || Promise.resolve()).then(() => (live() ? fn(live) : null)).catch((e) => { if (e?.message !== 'cancelled') console.warn(e); });
    return this._q;
  }

  _bin() { return this.w.N('AN_tip_waste'); }

  _uiPipVol(box, step) {
    const P = this.pips, pp = P?.[step.pip], myStep = this.i, tok = this.token;
    if (!pp) return this.done(myStep);
    const big = pp.range.max >= 100;
    const deltas = pp.range.max >= 300 ? [-100, -10, -1, 1, 10, 100] : big ? [-10, -1, 1, 10] : [-1, -0.1, 0.1, 1];
    const unit = big ? 1 : 0.1; // 끌기 막대의 한 칸
    let last = 0;
    const draw = () => {
      box.innerHTML = `<div class="pipvol"><div class="pv-d">${pp.vol.toFixed(big ? 1 : 2)}<small>µL</small></div>
        <label class="pv-r-l">부피 링 돌리기 (끌어서 대강 맞추고 단추로 끝 맞춤)<br><input class="pv-r" type="range" min="${pp.range.min}" max="${pp.range.max}" step="${unit}" value="${pp.vol}" aria-label="피펫 부피"></label>
        <div class="pv-b">${deltas.map((d) => `<button class="btn small" data-d="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`).join('')}</div>
        <div class="pv-t">목표 ${step.vol} µL · 범위 ${pp.range.min}–${pp.range.max} µL</div>
        <button class="btn primary" data-ok>이 부피로 확인</button></div>`;
      box.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { last = +b.dataset.d; pp.setVolume(pp.vol + last); draw(); }));
      const r = box.querySelector('.pv-r');
      r.oninput = () => { const v = +r.value; last = v - pp.vol; pp.setVolume(v); box.querySelector('.pv-d').firstChild.textContent = pp.vol.toFixed(big ? 1 : 2); };
      r.onchange = () => draw();
      box.querySelector('[data-ok]').onclick = () => {
        if (tok !== this.token || myStep !== this.i) return;
        if (Math.abs(pp.vol - step.vol) > 1e-6) return this.ui.alert('error', '부피가 달라요', `지금 ${pp.vol.toFixed(2)} µL입니다. ${step.vol} µL로 맞추세요.`);
        if (last > 0) this.ui.alert('hint', '맞췄어요', '다음에는 큰 값에서 작은 값 쪽으로 돌려 맞춰 보세요. 그쪽이 더 정확합니다.', 'Eppendorf 설명서 4.1');
        this.done(myStep);
      };
    };
    draw();
  }

  _uiOilPick(box) {
    const s = this.state, myStep = this.i;
    box.innerHTML = `<div class="mini-title">어떤 오일을 시약 통에 부을까요?</div><div class="choice">
      <button class="btn" data-oil="probe">Droplet generation oil for Probes</button>
      <button class="btn" data-oil="evagreen">Droplet generation oil for EvaGreen</button></div>`;
    box.querySelectorAll('[data-oil]').forEach((b) => (b.onclick = async () => {
      const want = s.supermix === 'evagreen' ? 'evagreen' : 'probe';
      if (b.dataset.oil !== want) return this.ui.alert('error', '오일 종류가 맞지 않아요', `${SUPERMIX[s.supermix].name}에는 「Droplet generation oil for ${want === 'probe' ? 'Probes' : 'EvaGreen'}」를 씁니다.`, 'QG 표 1.2');
      if (this.busy) return;
      const live = this._live();
      this.busy = true;
      box.innerHTML = '<div class="sim-tap">시약 통에 오일을 붓는 중… (8칸이면 700 µL)</div>';
      try { await this._pourOil(); } catch (e) { if (e?.message !== 'cancelled') console.warn(e); }
      if (!live()) return;
      this.busy = false;
      this.done(myStep);
    }));
  }

  // ───────────────────────────────── 3. 실링
  _px1Steps() {
    const w = this.w, s = this.state, p = s.px1;
    const DR = w.N('PX1_drawer');
    const cam = [T(-0.30, 0.42, 0.78), T(-0.40, 0.1, 0.12)];
    const camTray = [T(-0.385, 0.55, 0.46), T(-0.42, 0.06, 0.2)];   // 약 62° 내려다봄: 블록·뜨거움 표시가 앞판에 가리지 않게
    const camFoil = [T(-0.22, 0.56, 0.74), T(-0.25, 0.03, 0.27)];   // 열린 드로어와 작업대의 호일이 함께 보이게
    const drawer = (open) => { p.drawer = open; return w.tween(DR, { pos: open ? w.A('AN_px1_drawer_open', w.H('PX1_drawer').add(T(0, 0, 0.19))) : w.H('PX1_drawer') }, 1300); };
    this._px1Drawer = drawer;
    const tray = w.A('AN_px1_block', B(0, -0.1135, 0.05));
    const frameNo = ['pierceable foil 위에는 frame을 올리지 않아요', '제조사 설명서는 호일을 덮은 plate 위에 sealing frame을 올리지 말라고 합니다. frame은 다른 seal용입니다. (국문 퀵가이드는 frame을 덮으라고 적혀 있어 제조사와 다릅니다.)', 'DG 설명서 Rev C 2.3, QG 3-1-(4)'];
    return [
      { text: '시작 화면을 확인하고 OK를 누르세요.', hint: '켜면 "Remove plate support block" 안내가 뜹니다. 드로어 안에 블록이나 frame이 남아 있으면 ▲로 열어 꺼낸 뒤 OK를 누릅니다(블록이 뜨거울 수 있음). 지금은 비어 있어요.', target: 'px1_screen', cam, ui: 'px1', wait: () => p.screen === 'home' },
      { text: '온도를 180 °C로 맞추세요.', hint: '화면의 온도 칸 → 숫자 입력 → OK', ui: 'px1', target: 'px1_screen', wait: () => p.set === 180 && p.screen === 'home' },
      { text: '시간을 5.0초로 맞추세요.', hint: '제조사 설명서는 5초입니다. 국문 퀵가이드는 5–7초로 적혀 있습니다.', ui: 'px1', target: 'px1_screen', wait: () => Math.abs(p.time - 5) < 1e-6 && p.screen === 'home' },
      { text: '▲(열기/닫기)를 눌러 드로어를 여세요.', ui: 'px1', target: 'px1_screen', wait: () => p.drawer },
      { text: 'plate support block을 드로어에 놓으세요(96-well 면이 위로).', target: 'block', cam: camTray, run: () => w.moveTo(w.N('PX1_BLOCK'), DR, tray, 1100, 0.1) },
      { text: 'droplet이 담긴 plate를 블록 위에 올리세요(A1이 왼쪽 위).', target: 'plate', run: () => w.moveTo(w.N('PLATE96'), DR, w.A('AN_px1_plate', B(0, -0.1135, 0.0805)), 1200, 0.1) },
      { text: 'pierceable foil을 plate 위에 맞춰 올리세요.', hint: '봉투의 노란 표시가 있는 면이 실링 면입니다.', target: 'foil', cam: camFoil, wrong: { frame: frameNo }, run: () => w.moveTo(w.N('FOIL'), w.N('PLATE96'), w.A('AN_plate_foil', B(0, 0, 0.02068)), 1000, 0.08) },
      { text: '화면의 Seal을 누르세요.', hint: '드로어가 저절로 들어가 실링한 뒤 다시 나옵니다. pierceable foil에는 sealing frame을 쓰지 않습니다(제조사 설명서).', ui: 'px1', target: 'px1_screen', seal: true, wrong: { frame: frameNo }, wait: () => s.sealed },
      { text: '실링된 plate를 꺼내세요.', hint: '호일 위에 well 테두리 자국이 고르게 났는지 확인합니다. 실링 후 30분 안에 PCR을 시작합니다. 바로 못 하면 4 °C에서 4시간까지.', target: 'plate', cam, run: () => w.moveTo(w.N('PLATE96'), w.root, B(...SEALED_SPOT, 0), 1200, 0.1) },
      { text: 'plate support block도 꺼내 두세요.', hint: '뜨거운 블록을 장비 안에 두고 닫지 않습니다. 식을 때까지 조심해서 다룹니다.', target: 'block', run: () => w.moveTo(w.N('PX1_BLOCK'), w.root, B(...STAGE.PX1_BLOCK, 0), 1100, 0.1) },
      { text: '▲를 눌러 빈 드로어를 닫으세요.', ui: 'px1', target: 'px1_screen', wait: () => !p.drawer },
    ];
  }

  // ───────────────────────────────── 4. PCR
  _t100Steps() {
    const w = this.w, s = this.state, t = s.t100;
    const lidQ = (open) => new THREE.Quaternion().setFromAxisAngle(T(1, 0, 0), open ? -THREE.MathUtils.degToRad(w.N('T100_lid').userData.open_deg ?? 72) : 0);
    const lid = (open) => w.tween(w.N('T100_lid'), { quat: lidQ(open) }, 1300);
    const cam = [T(0.14, 0.5, 0.78), T(0.0, 0.12, 0.05)];
    const camOpen = [T(0.16, 0.6, 0.98), T(0.0, 0.2, 0.02)]; // 뚜껑이 열린 동안: 열린 손잡이와 블록이 함께 보이게
    w.place(w.N('PLATE96'), w.root, B(...SEALED_SPOT, 0));
    Object.assign(t, { ramp: null, lid: null, vol: null, goto: null, name: '', saved: false });
    return [
      { text: '초록 손잡이를 들어 뚜껑을 여세요.', target: 't100_handle', cam, run: () => lid(true) },
      { text: '실링된 plate를 블록에 놓으세요(A1이 왼쪽 위).', target: 'plate', cam: camOpen, run: () => w.moveTo(w.N('PLATE96'), w.N('T100'), w.A('AN_t100_plate', B(0, 0.008, 0.1375)), 1300, 0.12) },
      { text: '뚜껑을 끝까지 눌러 단단히 닫으세요.', hint: '뚜껑이 덜 닫힌 채 돌리면 결과가 나빠집니다(TS 3-5).', target: 't100_handle', cam: camOpen, run: () => lid(false) },
      { text: 'New Protocol에 조건을 넣고 저장하세요: 시료 부피, 뚜껑 온도, ramp rate, 반복 횟수, 이름.', hint: '칸을 눌러 값을 바꾸고 Save로 저장합니다(T100 설명서 2장). 이름은 8자까지입니다. 실제 T100은 ramp rate를 온도 단계마다 따로 넣고, GOTO 단계에는 돌아갈 단계 번호와 반복 횟수를 넣습니다. 연습은 한 번에 넣습니다.', ui: 't100proto', target: 't100_screen', cam, wait: () => this._t100Ready() },
      { text: '화면의 Run을 누르고, 시료 부피 확인 창에서 OK를 누르세요.', hint: 'T100은 Run을 누르면 run과 시료 부피를 확인하는 창을 띄웁니다. 부피가 맞으면 OK, 고칠 때는 Volume을 누릅니다(T100 설명서 p.13). 실제 PCR은 표의 단계 시간을 더하면 1시간이 넘습니다(40 cycle × 1분 30초만 60분). 여기에 온도를 바꾸는 시간이 더해집니다. 연습은 몇 초로 줄였습니다.', ui: 't100proto', target: 't100_screen', wait: () => t.cycle >= 40 && !t.running },
      { text: 'PCR이 끝났습니다. 손잡이를 들어 뚜껑을 여세요.', hint: '끝나면 바로 읽습니다. 오래 두면 probe가 분해될 수 있어요(TS 3-3).', target: 't100_handle', cam, run: () => lid(true) },
      { text: 'plate를 꺼내 Droplet Reader로 가져갑니다.', target: 'plate', cam: camOpen, run: async () => { await w.moveTo(w.N('PLATE96'), w.root, B(...READ_SPOT, 0), 1300, 0.12); s.pcr = true; } },
      { text: '뚜껑을 닫으세요.', target: 't100_handle', cam: camOpen, run: () => lid(false) },
    ];
  }

  // ───────────────────────────────── 5. Droplet 읽기
  _readerSteps() {
    const w = this.w, s = this.state;
    const R = w.N('READER');
    const PB = w.N('PH_BASE');
    const door = (open) => w.tween(w.N('RD_door'), { pos: open ? w.A('AN_rd_door_open', B(0.172, -0.072, 0.087)) : w.H('RD_door') }, 1500);
    const cam = [T(0.62, 0.62, 1.05), T(0.58, 0.12, 0.08)];
    const camFront = [T(0.5, 0.36, 0.86), T(0.48, 0.02, 0.33)];
    const camBay = [T(0.74, 0.48, 0.66), T(0.77, 0.08, 0.2)];
    const camLoad = [T(0.6, 0.56, 0.98), T(0.6, 0.06, 0.12)]; // 작업대의 plate holder와 열린 칸이 함께 보이게
    w.place(w.N('PLATE96'), w.root, B(...READ_SPOT, 0));
    ['RD_led_power', 'RD_led_bottle', 'RD_led_plate', 'RD_led_run'].forEach((n) => w.setLed(n, 'off'));
    return [
      { text: '본체 뒤쪽 전원 스위치를 켜세요.', hint: '스위치는 뒷면에 있습니다. 본체 뒤쪽을 누르세요.', target: 'rd_power', cam: [T(0.2, 0.7, -0.9), T(0.5, 0.1, 0)],
        run: () => { w.setLed('RD_led_power', 'green'); w.setLed('RD_led_bottle', 'amberBlink'); w.flyTo(cam[0], cam[1], 900); } },
      { text: '병 상태등이 주황으로 깜빡입니다. 무엇을 해야 할까요?', hint: '병 상태: reader oil 8%, 폐액 40%', ui: 'bottle' },
      { text: '30분 예열합니다.', hint: '전원을 켠 뒤 30분 예열하고 나서 PC와 QX Manager를 켭니다(QG 4-1-(3)). 판독기는 켜 둔 채로 둡니다. PCR이 끝나기 전에 미리 켜 두면 기다리지 않습니다. 연습에서는 바로 넘어갑니다.', ui: 'warm' },
      { text: 'PC를 켜고 QX Manager를 실행하세요.', target: 'pc', cam: [T(0.95, 0.5, 0.8), T(1.15, 0.24, -0.08)],
        run: () => { s.qsOn = true; this.ui.alert('ok', 'QX Manager가 켜졌어요', '판독기가 켜져 있어야 Add Plate가 켜지고, run할 plate에 정보를 넣거나 template을 불러올 수 있습니다. plate holder를 넣은 뒤 Add Plate로 판을 등록하고 설정합니다.', 'QX Manager 설명서 p.31, pp.53–55'); } },
      { text: '실링된 plate를 plate holder base에 놓으세요(A1 방향).', hint: '상하·좌우가 바뀌면 장착되지 않습니다.', target: 'plate', cam: camFront, run: () => w.moveTo(w.N('PLATE96'), PB, w.A('AN_ph_plate', B(0, 0, 0.006)), 1100, 0.08) },
      { text: 'plate holder top을 덮으세요.', target: 'plateholder_top', run: () => w.moveTo(w.N('PH_TOP'), PB, w.A('AN_ph_top', B(0, 0, 0.0235)), 1000, 0.08) },
      { text: '양쪽 release tab을 아래로 눌러 고정하세요(Down).', hint: 'plate holder top이 기울지 않고 수평으로 덮였는지 확인합니다.', target: 'plateholder_top',
        run: async () => { await Promise.all([0, 1].map((k) => w.tween(w.N(`PH_TAB${k}`), { pos: T(0, -0.004, 0) }, 300))); } },
      { text: '문 버튼을 눌러 문을 여세요.', target: 'rd_button', cam: camBay, run: () => door(true) },
      { text: 'plate holder를 넣으세요.', hint: 'release tab 두 개가 모두 내려갔는지 확인합니다.', target: 'plateholder', cam: camLoad,
        run: async () => { await w.moveTo(PB, R, w.A('AN_rd_holder', B(0.172, -0.272, 0.077)), 1500, 0.16); w.setLed('RD_led_plate', 'green'); } },
      { text: '버튼을 눌러 문을 닫고, 상태등 3개(전원 · 병 · plate)가 켜졌는지 확인하세요.', target: 'rd_button', cam: camBay, run: () => door(false) },
      { text: 'QX Manager에서 판을 설정하고 Start Run으로 읽으세요.', hint: 'PC 화면을 누르거나 아래 버튼으로 엽니다. 실제 판독은 96-well plate 한 장에 약 2.5시간 걸리고, 연습은 well당 0.5초로 줄였습니다(Bio-Rad 사양표). 판독이 끝나면 문을 열어 plate holder를 꺼내고 plate를 치웁니다.', target: 'pc', ui: 'qs', cam: [T(0.95, 0.5, 0.8), T(1.15, 0.24, -0.08)], wait: () => s.read },
    ];
  }

  // QX Manager 연습 창에서 읽기를 시작/끝냈을 때 (Reader 실습 중일 때만 장비에 반영)
  readerRun(on) {
    if (this.st !== 'reader') return;
    this.w.setLed('RD_led_run', on ? 'greenBlink' : 'green');
    if (!on) { this.state.read = true; this._checkWait(); }
  }

  // ───────────────────────────────── PX1·T100 화면 (캔버스)
  _setupScreens() {
    this.px1 = this.w.screen('PX1_screen', 640, 420);
    this.t100 = this.w.screen('T100_screen', 640, 480);
    this.px1.onClick = (x, y) => this._px1Click(x, y);
    this.t100.onClick = (x, y) => this._t100Click(x, y);
    this.px1Btns = [];
    this.t100Btns = [];
  }

  _btn(list, ctx, x, y, w, h, label, id, { fill = '#3d63c9', color = '#fff', size = 28, disabled = false } = {}) {
    ctx.fillStyle = disabled ? '#5b6475' : fill;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = disabled ? '#aab' : color;
    ctx.font = `600 ${size}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    if (!disabled) list.push({ x, y, w, h, id });
  }

  _drawPX1() {
    const S = this.px1, c = S.ctx, p = this.state.px1, W = S.w, H = S.h;
    this.px1Btns = [];
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1d3d'); g.addColorStop(1, '#1f3f7a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    if (p.screen === 'start') {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; c.font = '600 30px Arial'; c.textAlign = 'center';
      c.fillText('Remove plate support block.', W / 2, 140);
      c.fillStyle = '#ff4b4b'; c.font = '26px Arial'; c.fillText('Caution: block may be hot.', W / 2, 185);
      this._btn(this.px1Btns, c, 150, 270, 150, 70, '▲', 'eject', { fill: '#cfd6e2', color: '#111' });
      this._btn(this.px1Btns, c, 350, 270, 150, 70, 'OK', 'ok');
    } else if (p.screen === 'home') {
      const ready = Math.abs(p.temp - p.set) < 1;
      c.fillStyle = ready ? '#2f9e44' : '#d9480f'; c.fillRect(24, 24, 240, 40);
      c.fillStyle = '#fff'; c.font = '600 22px Arial'; c.fillText(ready ? 'Status: Ready' : 'Status: Heating', 34, 52);
      c.fillStyle = '#e8eefc'; c.fillRect(24, 64, 240, 150);
      c.fillStyle = '#0b1f4d'; c.font = '700 64px Arial'; c.textAlign = 'center'; c.fillText(`${Math.round(p.temp)}°C`, 144, 165);
      c.textAlign = 'left'; c.fillStyle = '#cfe0ff'; c.font = '20px Arial'; c.fillText('Protocol: None', 30, 240);
      this._btn(this.px1Btns, c, 290, 40, 150, 58, `${p.set}°C`, 'temp', { fill: '#e9efff', color: '#0b1f4d' });
      c.fillStyle = '#cfe0ff'; c.font = '20px Arial'; c.fillText('Set Temperature', 292, 112);
      this._btn(this.px1Btns, c, 290, 140, 150, 58, `${p.time.toFixed(1)} sec`, 'time', { fill: '#e9efff', color: '#0b1f4d' });
      c.fillStyle = '#cfe0ff'; c.fillText('Set Time', 292, 232);
      this._btn(this.px1Btns, c, 466, 40, 150, 160, p.sealing ? '…' : 'Seal', 'seal', { fill: '#43b02a', size: 34, disabled: !ready || p.sealing > 0 });
      this._btn(this.px1Btns, c, 24, 300, 240, 56, 'Set Auto Shutdown', 'noop', { size: 20 });
      this._btn(this.px1Btns, c, 290, 300, 150, 56, 'Protocols', 'noop', { size: 22 });
      this._btn(this.px1Btns, c, 466, 300, 150, 56, '▲', 'eject', { fill: '#cfd6e2', color: '#111' });
      if (p.sealing) {
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#fff'; c.font = '700 40px Arial'; c.textAlign = 'center';
        c.fillText(p.sealing > 1 ? `Sealing… ${Math.ceil(p.sealing - 1)}` : 'Done', W / 2, H / 2);
      }
    } else if (p.screen === 'pad') {
      const lab = p.entry === 'temp' ? 'Seal temperature (100–190 °C)' : 'Seal time (0.5–10.0 seconds)';
      c.fillStyle = '#fff'; c.font = '22px Arial'; c.fillText(lab, 300, 50);
      c.fillStyle = '#fff'; c.fillRect(300, 70, 310, 60);
      c.fillStyle = '#111'; c.font = '700 36px Arial'; c.fillText(p.buf || ' ', 316, 113);
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];
      keys.forEach((k, i) => this._btn(this.px1Btns, c, 24 + (i % 3) * 86, 30 + Math.floor(i / 3) * 90, 76, 76, k, 'k' + k, { fill: '#e9efff', color: '#0b1f4d', size: 30 }));
      this._btn(this.px1Btns, c, 300, 300, 140, 70, 'OK', 'padok');
      this._btn(this.px1Btns, c, 470, 300, 140, 70, 'Cancel', 'padcancel', { fill: '#7a8599' });
    }
    S.tex.needsUpdate = true;
    this.ui.mirror?.('px1', S.canvas);
  }

  _px1Click(x, y) {
    const b = this.px1Btns.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
    if (this.st !== 'px1') return false; // 실습 중이 아니면 화면 클릭은 부품 설명으로
    if (!b) return true;
    const p = this.state.px1, step = this.steps[this.i];
    if (b.id === 'ok') p.screen = 'home';
    else if (b.id === 'temp' || b.id === 'time') { p.entry = b.id; p.buf = ''; p.screen = 'pad'; }
    else if (b.id.startsWith('k')) { const k = b.id.slice(1); p.buf = k === '⌫' ? p.buf.slice(0, -1) : (p.buf + k).slice(0, 5); }
    else if (b.id === 'padcancel') p.screen = 'home';
    else if (b.id === 'padok') {
      const v = parseFloat(p.buf);
      if (p.entry === 'temp') {
        if (v >= 100 && v <= 190) { p.set = Math.round(v); if (p.set !== 180) this.ui.alert('hint', 'QX200은 180 °C', `${p.set} °C로 바뀌었어요. ddPCR plate는 180 °C로 실링합니다(QG 3-1-(2)).`); }
        else this.ui.alert('hint', '범위를 벗어났어요', '100–190 °C 사이로 입력하세요.');
      } else if (v >= 0.5 && v <= 10) { p.time = v; if (Math.abs(v - 5) > 1e-6) this.ui.alert('hint', '5초로 맞추세요', `${v.toFixed(1)}초로 바뀌었어요. 제조사 설명서는 5초입니다. 퀵가이드는 5–7초로 적혀 있습니다.`); }
      else this.ui.alert('hint', '범위를 벗어났어요', '0.5–10초 사이로 입력하세요.');
      p.screen = 'home';
    } else if (b.id === 'eject') {
      if (p.screen === 'start') p.screen = 'home';
      if (step && step.ui === 'px1' && (this.i === 3 || this.i === this.steps.length - 1)) this._px1Drawer?.(!p.drawer);
      else this.ui.alert('hint', '아직 드로어를 열 차례가 아니에요', step?.text || '');
    } else if (b.id === 'seal') {
      if (!(step && step.seal)) {
        const msg = !this.state.sealed ? '드로어에 block → plate → 호일을 먼저 올리세요.' : '이미 실링했어요.';
        this.ui.alert('error', '아직 Seal을 누를 수 없어요', msg, 'QG 3-1-(3)~(5)');
      } else if (p.set !== 180 || Math.abs(p.time - 5) > 1e-6) {
        this.ui.alert('error', '실링 조건이 맞지 않아요', `지금 ${p.set} °C · ${p.time.toFixed(1)}초입니다. QX200 plate는 180 °C · 5초로 실링합니다(제조사). 국문 퀵가이드는 5–7초로 적혀 있습니다.`, 'DG 설명서 Rev C 2.3, QG 3-1-(2)');
      } else this._seal();
    }
    this._drawPX1();
    this._checkWait();
    return true;
  }

  async _seal() {
    const p = this.state.px1, w = this.w, tok = this.token;
    const live = () => tok === this.token; // 다시 시작하면 지난 카운트다운은 상태를 건드리지 않는다
    p.sealing = 1 + p.time;
    this.busy = true;
    await this._px1Drawer(false);
    if (!live()) return;
    const t0 = performance.now();
    while (performance.now() - t0 < p.time * 1000) {
      p.sealing = 1 + p.time - (performance.now() - t0) / 1000; this._drawPX1();
      await wait(120);
      if (!live()) return;
    }
    p.sealing = 1; this._drawPX1();
    this._foilLook(true);
    this.state.sealed = true;
    await this._px1Drawer(true);
    if (!live()) return;
    p.sealing = 0;
    this.busy = false;
    this._drawPX1();
    this._checkWait();
  }

  _drawT100() {
    const S = this.t100, c = S.ctx, t = this.state.t100, W = S.w, H = S.h;
    this.t100Btns = [];
    c.fillStyle = '#eef2f4'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1e9e55'; c.fillRect(0, 0, W, 50);
    c.fillStyle = '#fff'; c.font = '600 24px Arial'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(t.running ? 'Running: ddPCR' : 'Protocol: ddPCR', 18, 26);
    const sm = SUPERMIX[this.state.supermix];
    const rows = sm.pcr;
    const x0 = 20, y0 = 70, cw = (W - 40) / rows.length;
    rows.forEach((r, i) => {
      const x = x0 + i * cw;
      const temp = parseFloat(r[1]);
      const yy = y0 + 230 - (temp / 100) * 190;
      c.strokeStyle = '#1b5e20'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x + 6, yy); c.lineTo(x + cw - 6, yy); c.stroke();
      c.fillStyle = '#1d2125'; c.font = '700 22px Arial'; c.textAlign = 'center';
      c.fillText(`${r[1]}°C`, x + cw / 2, yy - 16);
      c.font = '18px Arial'; c.fillText(r[2], x + cw / 2, yy + 20);
    });
    // 변성 → annealing/extension을 한 묶음으로 40회
    const rep = rows.map((r, i) => (r[3] > 1 ? i : -1)).filter((i) => i >= 0);
    if (rep.length) {
      const a = x0 + rep[0] * cw + 6, b = x0 + (rep[rep.length - 1] + 1) * cw - 6;
      c.strokeStyle = '#5c677d'; c.lineWidth = 2; c.beginPath(); c.moveTo(a, 300); c.lineTo(a, 308); c.lineTo(b, 308); c.lineTo(b, 300); c.stroke();
      c.fillStyle = '#5c677d'; c.font = '600 17px Arial'; c.textAlign = 'center'; c.fillText(`이 묶음을 ${rows[rep[0]][3]}회 반복`, (a + b) / 2, 324);
    }
    c.fillStyle = '#1d2125'; c.font = '20px Arial'; c.textAlign = 'left';
    c.fillText(`Vol ${t.vol ?? '—'} µL   Lid ${t.lid ?? '—'} °C   Ramp ${t.ramp ? t.ramp + ' °C/s' : '기본값'}   GOTO X ${t.goto ?? '—'}${t.saved ? `   ${t.name}` : ''}`, 20, 336);
    if (t.running || t.cycle >= 40) {
      c.fillStyle = '#dfe7ea'; c.fillRect(20, 360, W - 40, 26);
      c.fillStyle = '#1e9e55'; c.fillRect(20, 360, (W - 40) * Math.min(1, t.cycle / 40), 26);
      c.fillStyle = '#1d2125'; c.font = '600 20px Arial';
      c.fillText(t.cycle >= 40 && !t.running ? '완료 · 4 °C 유지' : `Cycle ${t.cycle}/40`, 24, 410);
    } else if (t.confirm) {
      // T100 설명서 p.13: Run을 누르면 장비가 run과 시료 부피를 확인한다 → OK로 시작, Volume으로 부피 고치기
      c.fillStyle = 'rgba(20,28,36,0.55)'; c.fillRect(0, 0, W, H);
      const bx = 60, by = 90, bw = W - 120, bh = H - 160;
      c.fillStyle = '#fff'; c.fillRect(bx, by, bw, bh);
      c.fillStyle = '#1d2125'; c.font = '600 24px Arial'; c.textAlign = 'center';
      c.fillText('Run ddPCR?', W / 2, by + 50);
      c.font = '22px Arial'; c.fillText(`Sample volume: ${t.vol ?? '—'} µL`, W / 2, by + 100);
      this._btn(this.t100Btns, c, bx + 30, by + bh - 90, 150, 62, 'Volume', 'vol', { fill: '#cfd6e2', color: '#111', size: 24 });
      this._btn(this.t100Btns, c, bx + bw - 180, by + bh - 90, 150, 62, 'OK', 'ok', { fill: '#1e9e55' });
    } else {
      this._btn(this.t100Btns, c, W - 170, 400, 150, 62, 'Run', 'run', { fill: '#1e9e55', disabled: !this._t100Ready() });
    }
    S.tex.needsUpdate = true;
    this.ui.mirror?.('t100', S.canvas);
  }

  _t100Click(x, y) {
    const b = this.t100Btns.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
    if (this.st !== 't100') return false;
    const t = this.state.t100;
    if (b && b.id === 'run') {
      if (this.i < 4) { this.ui.alert('error', '먼저 뚜껑을 단단히 닫고 조건을 확인하세요', '뚜껑이 덜 닫힌 채 돌리면 결과가 나빠집니다.', 'TS 3-5'); return true; }
      t.confirm = true; this._drawT100();
    } else if (b && b.id === 'vol') { t.confirm = false; this._drawT100(); this.ui.alert('hint', '부피는 조건 칸에서 고쳐요', '시료 부피를 고친 뒤 다시 Run을 누르세요.'); }
    else if (b && b.id === 'ok') { t.confirm = false; this._pcrRun(); }
    return true;
  }

  async _pcrRun() {
    const t = this.state.t100;
    if (t.running) return;
    if (this.i < 4) { this.ui.alert('error', '먼저 뚜껑을 단단히 닫고 조건을 확인하세요', '뚜껑이 덜 닫힌 채 돌리면 결과가 나빠집니다.', 'TS 3-5'); return; }
    const tok = this.token;
    t.running = true; t.cycle = 0;
    this._render();
    for (let k = 1; k <= 40; k++) { if (tok !== this.token) { t.running = false; return; } t.cycle = k; this._drawT100(); await wait(110); }
    t.running = false;
    this._drawT100();
    this._checkWait();
  }

  // T100 New Protocol 입력 연습: 값이 맞지 않으면 이유를 알려 준다
  setT100(k, v) {
    const t = this.state.t100;
    t[k] = v;
    if (k !== 'name') t.saved = false;
    const why = {
      vol: v !== 40 && ['시료 부피는 40 µL', 'plate well에 담긴 droplet 40 µL 기준입니다. 국문 퀵가이드 표와 supermix 설명서가 40 µL로 적었습니다.', 'QG 3-2-(1)'],
      lid: v !== 105 && ['뚜껑 온도는 105 °C', 'supermix 설명서와 국문 퀵가이드가 105 °C로 적었습니다. T100의 기본 권장값도 105 °C입니다.', 'T100 설명서 p.11, QG 3-2-(1)'],
      ramp: v !== 2 && ['ramp rate는 2 °C/s', '퀵가이드와 EvaGreen supermix 설명서는 ramp rate를 2 °C/s로 설정합니다. 값을 넣지 않은 단계는 최대 4 °C/s로 돕니다.', 'QG 3-2-(1), EvaGreen insert Table 2, T100 설명서 p.6'],
      goto: v !== 39 && ['GOTO의 X는 추가 반복 수', 'X에 40을 넣으면 처음 1번 + 추가 40번 = 41 cycle이 됩니다. 40 cycle은 39를 넣습니다.', 'T100 설명서 p.10'],
    }[k];
    if (why) this.ui.alert('error', ...why);
    this._drawT100();
    this._checkWait();
    this._render();
  }
  setRamp(v) { this.setT100('ramp', v); }

  saveT100(name) {
    const t = this.state.t100;
    const nm = (name || '').trim();
    if (!/^[A-Za-z0-9_-]{1,8}$/.test(nm)) { this.ui.alert('error', '이름은 영문·숫자 8자까지', 'T100은 프로토콜 이름을 8자까지 받습니다. 예: DDPCR40', 'T100 설명서 p.12'); return; }
    t.name = nm.toUpperCase(); t.saved = true;
    this.ui.alert('ok', `${t.name}로 저장했습니다`, '기본 폴더는 MAIN입니다. 같은 이름으로 저장하면 원래 프로토콜을 덮어씁니다.', 'T100 설명서 p.12');
    this._drawT100();
    this._checkWait();
    this._render();
  }

  _t100Ready() { const t = this.state.t100; return t.vol === 40 && t.lid === 105 && t.ramp === 2 && t.goto === 39 && t.saved; }

  _checkWait() {
    const step = this.steps[this.i];
    if (step && step.wait && !this.busy && step.wait()) this._go(this.i + 1);
    else this._render();
  }

  _frame(now) {
    const p = this.state.px1;
    const dt = Math.min(0.5, (now - (this._lastF || now)) / 1000);
    this._lastF = now;
    if (this.st === 'px1' && p.screen !== 'start' && Math.abs(p.temp - p.set) > 0.2) {
      p.temp += Math.sign(p.set - p.temp) * Math.min(Math.abs(p.set - p.temp), 45 * dt); // 실제보다 빠르게 데움
      if (!this._lastPx || performance.now() - this._lastPx > 120) { this._lastPx = performance.now(); this._drawPX1(); }
    }
  }

  // ───────────────────────────────── 패널
  _render() {
    const el = this.panel;
    if (!this.st || !el || !el.isConnected) return;
    const step = this.steps[this.i];
    const n = this.steps.length;
    const s = this.state;
    if (!step) {
      const next = { dg: ['px1', '3 실링으로'], px1: ['t100', '4 PCR로'], t100: ['reader', '5 Droplet 읽기로'], reader: ['analysis', '6 결과 분석으로'] }[this.st];
      const tip = { dg: 'droplet이 담긴 plate는 바로 실링합니다.', px1: '실링 후 30분 안에 PCR을 시작합니다.', t100: 'PCR이 끝나면 바로 읽습니다.', reader: '읽은 결과를 분석해 봅니다.' }[this.st];
      el.innerHTML = `<div class="sim-done"><div class="big">✓ 이 단계를 끝냈어요</div><p>${tip}</p>
        <div class="row"><button class="btn primary" data-go="${next[0]}">${next[1]} →</button><button class="btn" data-restart>처음부터 다시</button></div></div>`;
      el.querySelector('[data-go]').onclick = () => this.ui.goStation(next[0], true);
      el.querySelector('[data-restart]').onclick = () => this.start(this.st);
      return;
    }
    const list = this.steps.map((q, k) => `<li class="${k < this.i ? 'ok' : k === this.i ? 'now' : ''}">${q.text}</li>`).join('');
    el.innerHTML = `
      <div class="sim-progress"><span style="width:${(this.i / n) * 100}%"></span></div>
      <div class="sim-count">${this.i + 1} / ${n}</div>
      <div class="sim-now">${step.text}</div>
      ${step.hint ? `<div class="sim-hint">${step.hint}</div>` : ''}
      ${step.target && !step.ui ? `<div class="sim-tap">${this.busy ? '진행 중…' : '반짝이는 곳을 3D 화면에서 누르세요'}</div>` : ''}
      <div class="sim-ui"></div>
      <details class="sim-list"><summary>전체 순서 보기</summary><ol>${list}</ol></details>
      <button class="btn small ghost" data-restart>처음부터 다시</button>`;
    el.querySelector('[data-restart]').onclick = () => (this.i > 0 && this.ui.ask ? this.ui.ask(`${this.i + 1}/${n}단계까지 했어요. 이 장비 실습을 처음부터 다시 할까요?`, () => this.start(this.st), '처음부터') : this.start(this.st));
    const box = el.querySelector('.sim-ui');
    if (step.ui === 'wells_s' || step.ui === 'wells_o') this._uiWells(box, step.ui);
    else if (step.ui === 'transfer') this._uiTransfer(box);
    else if (step.ui === 'pipvol') this._uiPipVol(box, step);
    else if (step.ui === 'oilpick') this._uiOilPick(box);
    else if (step.ui === 'px1') this._uiMirror(box, 'px1');
    else if (step.ui === 't100proto') this._uiT100(box);
    else if (step.ui === 'bottle') this._uiBottle(box);
    else if (step.ui === 'warm') { box.innerHTML = '<button class="btn primary" data-warm>30분 예열을 마쳤어요</button>'; box.querySelector('[data-warm]').onclick = () => this.done(); }
    else if (step.ui === 'qs') box.innerHTML = `<button class="btn primary" data-qs>QX Manager 화면 열기</button>`, box.querySelector('[data-qs]').onclick = () => this.ui.openQS('run');
  }

  _uiMirror(box, which) {
    const S = which === 'px1' ? this.px1 : this.t100;
    box.innerHTML = `<div class="mirror-cap">${which === 'px1' ? 'PX1' : 'T100'} 화면 (눌러서 조작)</div>`;
    const cv = document.createElement('canvas');
    cv.width = S.w; cv.height = S.h; cv.className = 'mirror';
    box.appendChild(cv);
    const paint = () => cv.getContext('2d').drawImage(S.canvas, 0, 0);
    paint();
    this._mirrorPaint = paint;
    cv.onclick = (e) => {
      const r = cv.getBoundingClientRect();
      S.onClick((e.clientX - r.left) / r.width * S.w, (e.clientY - r.top) / r.height * S.h);
    };
    this.ui.mirror = (w2, canvas) => { if (w2 === which && this._mirrorPaint) this._mirrorPaint(); };
  }

  _uiT100(box) {
    const t = this.state.t100, sm = SUPERMIX[this.state.supermix];
    const rows = sm.pcr.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
    const ch = (k, opts) => `<div class="choice">${opts.map(([v, l]) => `<button class="btn small ${t[k] === v ? 'sel' : ''}" data-t="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const entry = this.i < 4 && !t.running && t.cycle < 40;
    box.innerHTML = `<div class="mini-title">${sm.name} 조건</div>
      <table class="tbl"><tr><th>단계</th><th>°C</th><th>시간</th><th>cycle</th></tr>${rows}</table>
      ${entry ? `<div class="mini-title">New Protocol 입력</div>
      <div class="t1-f"><span>Volume</span>${ch('vol', [[20, '20 µL'], [40, '40 µL']])}</div>
      <div class="t1-f"><span>Lid</span>${ch('lid', [[105, '105 °C'], [110, '110 °C']])}</div>
      <div class="t1-f"><span>Ramp rate</span>${ch('ramp', [[2, '2 °C/s'], [4, '기본값 그대로']])}</div>
      <div class="t1-f"><span>GOTO X</span>${ch('goto', [[39, '39'], [40, '40']])}</div>
      <div class="t1-f"><span>이름</span><div class="choice"><input class="t1-n" maxlength="8" placeholder="DDPCR40" value="${t.name}" aria-label="프로토콜 이름"><button class="btn small ${t.saved ? 'sel' : ''}" data-save>Save</button></div></div>
      <p class="fine">40 cycle은 GOTO X에 39를 넣습니다. X는 처음 한 번 뒤에 더 반복하는 횟수입니다(T100 설명서 p.10).</p>` : `<p class="fine">저장한 조건: Vol ${t.vol} µL · Lid ${t.lid} °C · Ramp ${t.ramp} °C/s · GOTO X ${t.goto} · ${t.name}</p>`}`;
    box.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => this.setT100(b.dataset.t, +b.dataset.v)));
    const save = box.querySelector('[data-save]');
    if (save) save.onclick = () => this.saveT100(box.querySelector('.t1-n').value || 'DDPCR40');
    const m = document.createElement('div');
    box.appendChild(m);
    this._uiMirror(m, 't100');
  }

  _uiBottle(box) {
    box.innerHTML = `<div class="choice col">
      <button class="btn" data-b="oil">reader oil을 채운다</button>
      <button class="btn" data-b="waste">폐액 병을 비운다</button>
      <button class="btn" data-b="ignore">그대로 시작한다</button></div>`;
    box.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.b;
      if (k === 'oil') {
        this.w.setLed('RD_led_bottle', 'green');
        this.ui.alert('ok', '맞아요', '오일이 10% 아래라 시작이 막혀 있었어요. 새 reader oil 병으로 바꿨으니 QX Manager의 Tools에서 Prime과 Flush를 합니다.', 'QG 4-1-(2), QX Manager 설명서 부록 B');
        this.state.needPrime = true;
        this.done();
      } else if (k === 'waste') this.ui.alert('hint', '폐액은 40%로 아직 여유가 있어요', '주황 깜빡임 기준은 오일 10% 미만 또는 폐액 90% 초과입니다. 지금은 오일이 부족합니다.', 'QG 4-1-(2) 표');
      else this.ui.alert('error', '시작할 수 없어요', '병 상태가 주황으로 깜빡이면 QX Manager의 Add Plate 단추가 꺼져 run을 시작할 수 없습니다. 초록이면 시작할 수 있습니다. 초록으로 깜빡일 때 몇 well까지 읽을 수 있는지는 설명서마다 기준이 달라 확인이 필요합니다.', 'QX Manager 설명서 p.32, QG 4-1-(2) 표');
    }));
  }

  _cartSVG(mode) {
    const s = this.state.wells;
    const cell = (k, i) => {
      const fill = k === 's' ? ({ sample: '#8ec9f0', ntc: '#f6c08f', pos: '#c7b3ef', buffer: '#c9d6df' }[s.s[i]] || '#fff') : k === 'o' ? (s.o[i] ? '#f3e7a6' : '#fff') : '#fff';
      const r = k === 'o' ? 15 : k === 's' ? 11 : 13;
      return `<circle class="well ${k}" data-k="${k}" data-i="${i}" cx="${40 + i * 40}" cy="${k === 'd' ? 26 : k === 's' ? 66 : 108}" r="${r}" fill="${fill}"/>`;
    };
    let g = '';
    for (const k of ['d', 's', 'o']) for (let i = 0; i < 8; i++) g += cell(k, i);
    return `<svg viewBox="0 0 360 132" class="cart">
      <rect x="10" y="4" width="340" height="124" rx="10" class="cart-bg"/>
      <text x="356" y="30" class="cart-lbl" text-anchor="end"></text>${g}</svg>
      <div class="cart-legend"><span>위: Droplets</span><span>가운데: Sample 20 µL</span><span>아래: Oil 70 µL</span></div>
      <div class="cart-key"><i style="background:#8ec9f0"></i>시료 <i style="background:#f6c08f"></i>NTC <i style="background:#c7b3ef"></i>양성 대조 <i style="background:#c9d6df"></i>buffer control</div>`;
  }

  // 8-strip 반응액 보이기: s.strip에 든 튜브만 액체가 보인다 (빨아들인 뒤에는 loadSample 쪽에서 숨김)
  _stripLook() {
    const st = this.state.strip;
    for (let i = 1; i <= 8; i++) {
      const m = this.w.N(`STRIP8_mix${i}`);
      if (!m) continue;
      m.visible = st ? !!st[i - 1] : true;
      m.scale.y = 1; m.position.copy(this.w.H(m.name));
    }
  }

  // 20 µL를 빨아들인 뒤 튜브에 남은 액 (튜브마다 20 µL보다 조금 넉넉히 만든다고 보고 액 높이를 줄여 보인다. 바닥 높이는 그대로)
  //   only: 그 튜브 하나만 (1–8), 없으면 8개 모두
  _stripDrawn(k = 0.4, only = null) {
    for (let i = 1; i <= 8; i++) {
      if (only && i !== only) continue;
      const m = this.w.N(`STRIP8_mix${i}`);
      if (!m) continue;
      m.scale.y = k; m.position.copy(this.w.H(m.name)); m.position.y += 0.00255 * (1 - k);
    }
  }

  _stripSVG() {
    const col = { sample: '#8ec9f0', ntc: '#f6c08f', pos: '#c7b3ef', buffer: '#c9d6df' };
    const g = this.state.strip.map((v, i) => {
      const x = 40 + i * 40;
      return `<path class="tube${v ? '' : ' empty'}" d="M${x - 10} 6 h20 v14 l-6 20 q-4 6 -8 0 l-6 -20 z" fill="${v ? col[v] : '#fff'}"/>
        <text x="${x}" y="56" class="tube-n">${i + 1}</text>`;
    }).join('');
    return `<div class="mini-title">8-strip (미리 만든 반응액)</div><svg viewBox="0 0 360 62" class="strip">${g}</svg>`;
  }

  _uiWells(box, mode) {
    const s = this.state, w = this.w, myStep = this.i;
    let oiling = false, loading = false;
    const draw = () => {
      const empty = s.strip.filter((v) => !v).length;
      const nS = s.wells.s.filter(Boolean).length;
      box.innerHTML = this._cartSVG(mode) + (mode === 'wells_s'
        ? this._stripSVG() + (empty
          ? `<div class="row"><span class="pill">NTC 1 · 양성 대조 1 · 시료 ${s.samples} · 빈 튜브 ${empty}</span>
            <button class="btn small" data-buffer>빈 튜브에 1X buffer control</button>
            <button class="btn small" data-water>빈 튜브에 증류수</button></div>`
          : loading ? `<div class="sim-tap">1번 튜브부터 한 칸씩 넣는 중… ${nS}/8 (칸마다 새 팁)</div>`
          : `<button class="btn primary" data-load ${nS ? 'disabled' : ''}>1번 튜브부터 한 칸씩 넣기 (칸마다 새 팁)</button>`)
        : oiling ? `<div class="sim-tap">시약 통에서 빨아들여 Oil 8칸에 넣는 중…</div>`
        : this.pips ? `<button class="btn primary" data-oilnow>시약 통에서 빨아들여 Oil 8칸에 한 번에 넣기</button>`
        : `<div class="mini-title">어떤 오일을 넣을까요?</div><div class="choice">
            <button class="btn" data-oil="probe">Droplet generation oil for Probes</button>
            <button class="btn" data-oil="evagreen">Droplet generation oil for EvaGreen</button></div>`);
      box.querySelectorAll('.well').forEach((c) => (c.onclick = () => clickWell(c.dataset.k, +c.dataset.i)));
      box.querySelector('[data-buffer]')?.addEventListener('click', () => fillRest('buffer'));
      box.querySelector('[data-water]')?.addEventListener('click', () => this.ui.alert('error', '빈 튜브에 증류수만 넣지 않아요', '시료가 없는 칸은 1X buffer control 20 µL로 채웁니다. 8칸 모두 액체가 있어야 합니다. TS는 2X buffer control이나 2X supermix에 물을 섞는 방법도 적었습니다.', 'DG 설명서 Rev C 2.2, TS 3-10'));
      box.querySelector('[data-load]')?.addEventListener('click', () => loadAll());
      box.querySelector('[data-oilnow]')?.addEventListener('click', () => oilAll());
      box.querySelectorAll('[data-oil]').forEach((b) => (b.onclick = () => {
        const want = s.supermix === 'evagreen' ? 'evagreen' : 'probe';
        if (b.dataset.oil !== want) return this.ui.alert('error', '오일 종류가 맞지 않아요', `${SUPERMIX[s.supermix].name}에는 「Droplet generation oil for ${want === 'probe' ? 'Probes' : 'EvaGreen'}」를 씁니다.`, 'QG 표 1.2');
        oilAll();
      }));
    };
    const fillWell = (k, i) => {
      const o = w.N(`CART_${k}${i + 1}`);
      o.visible = true; o.scale.y = 0.01;
      w.tween(o, { scale: T(1, 1, 1) }, 450);
    };
    const clickWell = (k, i) => {
      if (mode === 'wells_s') {
        if (k === 'o') return this.ui.alert('error', '오일은 아직이에요', '반드시 시료(Sample)를 먼저 넣고 오일을 넣습니다. 순서가 바뀌면 droplet이 제대로 생기지 않습니다.', 'Bio-Rad 응용 가이드 10장 p.115, TS 3-10');
        if (k === 'd') return this.ui.alert('hint', '위 줄은 비워 둡니다', '위 줄(Droplets)에는 생성된 droplet이 모입니다.');
        if (s.strip.some((v) => !v)) return this.ui.alert('hint', '빈 튜브부터 채워요', '8칸 모두 액체가 있어야 합니다. 시료가 없는 튜브를 아래 버튼으로 1X buffer control로 채우세요.', 'DG 설명서 Rev C 2.2, TS 3-10');
        return loadAll();
      } else {
        if (k !== 'o') return this.ui.alert('hint', '아래 줄(Oil)이에요', '오일은 아래 줄에 넣습니다. 아래 버튼을 누르면 8칸에 한 번에 넣습니다.');
        if (this.pips?.p8.hasTips) return oilAll();
      }
      draw();
    };
    const fillRest = (kind) => { s.strip.forEach((v, i) => { if (!v) s.strip[i] = kind; }); this._stripLook(); draw(); };
    // 단일 2–20 µL(20 µL): 1번 튜브 → 1번 칸, 2번 튜브 → 2번 칸 … 칸마다 새 20 µL 필터 팁 (DG 설명서 Rev C 2.2)
    //   첫 칸만 천천히, 나머지는 빠르게. 진행 중 다시 누르면 무시
    const loadAll = () => {
      if (loading || s.wells.s.some(Boolean) || s.strip.some((v) => !v)) return;
      loading = true;
      draw();
      this.ui.alert('info', '1번 칸 NTC부터 넣어요', 'TS는 오염을 줄이려고 NTC(주형 대신 물을 넣은 음성 대조)를 먼저 넣으라고 합니다. 칸마다 새 팁을 끼우고, 1번 튜브는 1번 칸, 2번 튜브는 2번 칸에 넣습니다.', 'TS 3-1');
      const P = this.pips;
      const put = (i) => { s.wells.s[i] = s.strip[i]; fillWell('s', i); };
      if (!P) { for (let i = 0; i < 8; i++) put(i); loading = false; draw(); setTimeout(() => this.done(myStep), 500); return; }
      this._queue(async (live) => {
        for (let i = 0; i < 8; i++) {
          const sp = i === 0 ? 1 : 0.25;
          if (!P.p20.hasTips) { const t = this._tipPick20(); await P.p20.attachTips(t.at, t.node, sp); if (!live()) return; }
          await P.p20.aspirate(this._wellPoint(`STRIP8_mix${i + 1}`, 0.0016), { releaseMs: 700, sp });
          if (!live()) return;
          this._stripDrawn(0.4, i + 1);
          // 15° 기울인 팁이 칸 벽을 지나지 않게 끝을 1 mm 옆으로
          await P.p20.loadSample(this._wellPoint(`CART_s${i + 1}`, 0.003, 0.001), { ms: i === 0 ? 2600 : 800, sp });
          if (!live()) return;
          put(i); draw();
          await P.p20.eject(this._bin(), sp);
          if (!live()) return;
        }
        loading = false;
        draw();
        await P.p20.goHome(700);
        if (live()) this.done(myStep);
      });
    };
    // 8채널 10–100 µL(70 µL): 시약 통에서 한 번에 빨아들여 Oil 8칸에 한 번에 (1번 채널 = 1번 칸)
    const oilAll = () => {
      if (s.wells.o.every(Boolean) || oiling) return;
      const P = this.pips, dip = this._resDip();
      if (P?.p8.hasTips && dip) {
        oiling = true;
        draw();
        this._queue(async (live) => {
          await P.p8.aspirate(dip, { releaseMs: 900 });
          if (!live()) return;
          await P.p8.dispense(this._wellPoint('CART_o1'), { pressMs: 900 });
          if (!live()) return;
          for (let i = 0; i < 8; i++) { s.wells.o[i] = true; fillWell('o', i); }
          oiling = false;
          draw();
          await P.p8.eject(this._bin());
          await P.p8.goHome(700);
          if (live()) this.done(myStep);
        });
        return;
      }
      for (let i = 0; i < 8; i++) { s.wells.o[i] = true; fillWell('o', i); } draw(); setTimeout(() => this.done(myStep), 500);
    };
    draw();
  }

  _uiTransfer(box) {
    const s = this.state, myStep = this.i;
    let tech = null;
    const draw = () => {
      let cols = '';
      for (let c = 1; c <= 12; c++) cols += `<button class="col ${s.cols.includes(c) ? 'on' : ''}" data-c="${c}">${c}</button>`;
      box.innerHTML = `<div class="mini-title">옮기는 방법</div><div class="choice col">
        <button class="btn ${tech === 'slow' ? 'sel' : ''}" data-t="slow">팁과 카트리지 바닥 사이를 30–45°로 두고 천천히 빨아들인 뒤, plate에 천천히 분주 (속도 조절 피펫이면 가장 느리게)</button>
        <button class="btn ${tech === 'fast' ? 'sel' : ''}" data-t="fast">팁을 세워 빠르게 빨아들이고 한 번에 분주</button></div>
        <div class="mini-title">넣을 열 (plate A–H)</div><div class="plate-cols">${cols}</div>`;
      box.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => {
        tech = b.dataset.t;
        if (tech === 'fast') this.ui.alert('error', 'droplet이 깨지거나 합쳐져요', '빠르게 옮기면 작은 droplet(깨짐)·큰 droplet(합쳐짐)이 생기고 reader가 막힐 수 있습니다.', 'TS 3-12·3-14·3-15');
        draw();
      }));
      box.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => {
        if (tech !== 'slow') return this.ui.alert('hint', '방법부터 골라요', '천천히 옮기는 방법을 먼저 고르세요.');
        if (s.cols.length && myStep === this._doneTransfer) return;
        this._doneTransfer = myStep;
        const c = +b.dataset.c;
        s.cols = [c]; s.column = c;
        draw();
        const P = this.pips;
        const finish = () => { for (let k = 1; k <= 12; k++) this.setColumn(k, k === c); for (let i = 1; i <= 8; i++) this.w.N(`CART_d${i}`).visible = false; };
        if (!P) { finish(); setTimeout(() => this.done(myStep), 500); return; }
        // 팁 끝: 위 줄 칸의 옆벽·바닥 모서리 / plate well 옆벽 쪽 바닥 가까이. plate에 내보낼 때는 8°
        const from = this._wellPoint('CART_d1', 0.002, 0.0025), to = this._plateColPoint(c, 0.0012);
        // TILT_DROP만큼 기울여 벽과 바닥이 만나는 곳에서 약 5초에 걸쳐 빨아들이고,
        // plate well 옆벽 바닥 가까이에서 약 5초에 걸쳐 내보낸다 (DG 설명서 Rev C 2.3, Applications Guide 10장)
        this._queue(async (live) => {
          await P.p8.aspirate(from, { tilt: TILT_DROP, releaseMs: 5000 });
          if (!live()) return;
          for (let i = 1; i <= 8; i++) this.w.N(`CART_d${i}`).visible = false;
          await P.p8.dispense(to, { yaw: -90, tilt: 8, pressMs: 5000 });
          if (!live()) return;
          finish();
          await P.p8.eject(this._bin());
          await P.p8.goHome(800);
          if (live()) this.done(myStep);
        });
      }));
    };
    this._doneTransfer = null;
    draw();
  }
}
