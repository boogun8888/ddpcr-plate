// 피펫 조작 (모델 규약: blender/v3/CONTRACT.md "피펫·팁")
// <P>_plunger·<P>_ejector 피벗, <P>_tips, <P>_display(부피 창), AN_<P>_tip(1번 채널 팁 끝)
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

export class Pipette {
  constructor(world, name, { min, max, step }) {
    this.w = world;
    this.name = name;
    this.node = world.N(name);
    this.plunger = world.N(`${name}_plunger`);
    this.ejector = world.N(`${name}_ejector`);
    this.tipsNode = world.N(`${name}_tips`);
    this.display = world.N(`${name}_display`);
    this.tipA = world.N(`AN_${name}_tip`);
    this.range = { min, max, step };
    this.vol = max;
    this.hasTips = false;
    this.loaded = 0;
    if (this.tipsNode) this.tipsNode.visible = false;
    this._canvas();
  }

  get ok() { return !!(this.node && this.tipA); }

  _canvas() {
    const mesh = this.display?.isMesh ? this.display : this.display?.getObjectByProperty('isMesh', true);
    if (!mesh) return;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 96;
    this.cx = c.getContext('2d');
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.flipY = false;
    mesh.material = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false });
    this._draw();
  }

  _draw() {
    if (!this.cx) return;
    const g = this.cx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // 사진(IMG_1064·1068): 검은 바퀴에 흰 숫자, 소수 자리 위에 흰 막대 (100 µL 이상: 100.0, 20 µL: 20.00)
    g.fillStyle = '#141516'; g.fillRect(0, 0, 256, 96);
    // 숫자 4개를 위에서 아래로 쌓는다 (예: 100 µL 피펫 70 µL → 0 7 0 0, 마지막 자리는 0.1 µL)
    const scale = this.range.max >= 100 ? 10 : 100;
    const digits = String(Math.round(this.vol * scale)).padStart(4, '0').slice(-4);
    g.fillStyle = '#f2f2ee'; g.font = 'bold 60px Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [...digits].forEach((d, i) => {
      g.setTransform(0, 1, 1, 0, (i + 0.5) * 64, 48);   // 창의 위쪽 = 캔버스 왼쪽, 창의 오른쪽 = 캔버스 아래
      g.fillText(d, 0, 4);
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillRect((scale === 10 ? 3 : 2) * 64 - 3, 20, 5, 56);   // 소수점 자리의 흰 막대
    this.tex.needsUpdate = true;
  }

  setVolume(v) {
    const { min, max, step } = this.range;
    this.vol = Math.min(max, Math.max(min, Math.round(v / step) * step));
    this._draw();
    return this.vol;
  }

  // 모델 바깥 기준(w.root) 좌표로 바꾼 월드 위치
  rootPoint(obj) {
    const p = new THREE.Vector3();
    (obj.isVector3 ? p.copy(obj) : obj.getWorldPosition(p));
    return this.w.root.worldToLocal(p);
  }

  // 팁 끝을 target(노드 또는 w.root 좌표)에 오게 옮긴다. tilt = 앞으로 기울임(도), 8채널은 열 방향(x)이 그대로
  // 다시 시작하면 진행 중인 동작을 멈춘다 (gen이 바뀌면 다음 단계에서 그만둠)
  cancel() { this.gen = (this.gen || 0) + 1; }
  async _c(g, promise) {
    await promise;
    if (g !== (this.gen || 0)) throw new Error('cancelled');
  }

  // 팁 끝(1번 채널)을 target에 오게 옮긴다. tilt = 세운 상태에서 기울인 각(도), yaw = 세로축 회전(도)
  async tipTo(target, { tilt = 0, yaw = 0, ms = 900, arc = 0.06, lift = 0 } = {}) {
    const P = target.isVector3 ? target.clone() : this.rootPoint(target);
    P.y += lift;
    const q = new THREE.Quaternion().setFromAxisAngle(UP, THREE.MathUtils.degToRad(yaw))
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-tilt)));
    const a = this.tipA.position.clone().applyQuaternion(q);
    await this.w.moveTo(this.node, this.w.root, P.sub(a), ms, arc, q);
  }

  _stopMM(stop) {
    const u = (k, d) => this.plunger?.userData[k] ?? this.node.userData[k] ?? d;
    return stop === 2 ? u('stop2_mm', 16) : u('stop1_mm', 12);
  }

  async press(stop, ms = 500) {
    if (!this.plunger) return;
    const home = this.w.H(this.plunger.name);
    await this.w.tween(this.plunger, { pos: home.clone().addScaledVector(UP, -this._stopMM(stop) / 1000) }, ms);
  }

  async pressMM(mm, ms = 500) {
    if (!this.plunger) return;
    await this.w.tween(this.plunger, { pos: this.w.H(this.plunger.name).addScaledVector(UP, -mm / 1000) }, ms);
  }

  async release(ms = 900) {
    if (this.plunger) await this.w.tween(this.plunger, { pos: this.w.H(this.plunger.name) }, ms);
  }

  // rackTarget: 집을 팁 끝 자리(노드 또는 w.root 좌표), picked: 팁 상자에서 숨길 팁 메시(집은 팁), sp: 동작 시간 배율
  async attachTips(rackTarget, picked = null, sp = 1) {
    const g = this.gen || 0;
    await this._c(g, this.tipTo(rackTarget, { lift: 0.06, ms: 900 * sp }));
    await this._c(g, this.tipTo(rackTarget, { ms: 400 * sp, arc: 0 }));
    this.hasTips = true;
    if (this.tipsNode) this.tipsNode.visible = true;
    if (picked) picked.visible = false;
    await this._c(g, this.tipTo(rackTarget, { lift: 0.08, ms: 500 * sp, arc: 0 }));
  }

  // 팁 버리기: 폐팁통 위로 가서 팁 빼기 버튼
  async eject(binTarget, sp = 1) {
    const g = this.gen || 0;
    if (binTarget) await this._c(g, this.tipTo(binTarget, { lift: 0.07, ms: 700 * sp }));
    if (this.ejector) {
      const h = this.w.H(this.ejector.name);
      const mm = this.ejector.userData.eject_mm ?? this.node.userData.eject_mm ?? 8;
      await this._c(g, this.w.tween(this.ejector, { pos: h.clone().addScaledVector(UP, -mm / 1000) }, 250));
      this.w.tween(this.ejector, { pos: h }, 300);
    }
    this.hasTips = false;
    this.loaded = 0;
    if (this.tipsNode) this.tipsNode.visible = false;
  }

  // 전진 피펫팅으로 빨아들이기: 첫째 멈춤까지 누른 채 담그고 천천히 놓는다
  // up = 담그기 전 팁 끝을 둘 높이(병처럼 깊은 용기는 입구 위로), sp = 동작 시간 배율(1보다 작으면 빠르게)
  async aspirate(target, { tilt = 0, yaw = 0, releaseMs = 900, up = 0.03, sp = 1 } = {}) {
    const g = this.gen || 0;
    await this._c(g, this.tipTo(target, { tilt, yaw, lift: up, ms: 800 * sp }));
    await this._c(g, this.press(1, 350 * sp));
    await this._c(g, this.tipTo(target, { tilt, yaw, ms: 400 * sp, arc: 0 }));
    await this._c(g, this.release(releaseMs * sp));
    this.loaded = this.vol;
    await this._c(g, this.tipTo(target, { tilt, yaw, lift: up, ms: 400 * sp, arc: 0 }));
  }

  // 내보내기: 벽에 대고 첫째 멈춤(pressMs 동안) → 둘째 멈춤으로 마저 → 꺼낸 뒤 놓기
  async dispense(target, { tilt = 0, yaw = 0, pressMs = 600, sp = 1 } = {}) {
    const g = this.gen || 0;
    await this._c(g, this.tipTo(target, { tilt, yaw, lift: 0.03, ms: 800 * sp }));
    await this._c(g, this.tipTo(target, { tilt, yaw, ms: 400 * sp, arc: 0 }));
    await this._c(g, this.press(1, pressMs * sp));
    await this._c(g, this.press(2, 400 * sp));
    this.loaded = 0;
    await this._c(g, this.tipTo(target, { tilt, yaw, lift: 0.04, ms: 500 * sp, arc: 0 }));
    await this._c(g, this.release(500 * sp));
  }

  // DG8 시료 칸: 벽을 따라 약 15°로 내려 바닥 가장자리에서 천천히, 절반쯤부터 팁을 올리며 첫째 멈춤까지만 (DG 설명서 Rev C 2.2)
  async loadSample(target, { tilt = 15, ms = 2600, sp = 1 } = {}) {
    const g = this.gen || 0;
    await this._c(g, this.tipTo(target, { tilt, lift: 0.03, ms: 800 * sp }));
    await this._c(g, this.tipTo(target, { tilt, ms: 500 * sp, arc: 0 }));
    const s1 = this._stopMM(1);
    await this._c(g, this.pressMM(s1 * 0.5, ms * 0.45));
    await this._c(g, Promise.all([this.pressMM(s1, ms * 0.55), this.tipTo(target, { tilt, lift: 0.006, ms: ms * 0.55, arc: 0 })]));
    this.loaded = 0;
    await this._c(g, this.tipTo(target, { tilt, lift: 0.04, ms: 500 * sp, arc: 0 }));
    await this._c(g, this.release(500 * sp));
  }

  async goHome(ms = 1000) {
    const h = this.w.home.get(this.node);
    if (!h) return;
    await this.w.moveTo(this.node, h.parent, h.pos, ms, 0.06, h.quat);
  }
}
