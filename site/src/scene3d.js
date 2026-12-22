// 3D 장면: 불러오기, 조명, 카메라 이동, 클릭, 애니메이션, 상태등, 화면(캔버스)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { addStage } from './stage.js';

// Blender 좌표(x, y, z; Z 위, 정면 -Y) → three 좌표(x, y, z; Y 위, 정면 +Z)
export const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);

const DECAL = /^(label_|icons_|honeycomb|hot_warning|arrows|holder_labels|block96|t100block|plateholderTop|screen_|led_|gasket|foil)/;

export const PARTMAP = {
  DG_button: 'dg_button', DG_button_arrows: 'dg_button', DG_lid_mesh: 'dg_lid',
  DG_led_power: 'dg_leds', DG_led_holder: 'dg_leds', DG_led_run: 'dg_leds', DG_icons: 'dg_leds',
  DG_seat: 'dg_bay', DG_seat_plate: 'dg_bay', DG_pin0: 'dg_bay', DG_pin1: 'dg_bay', DG: 'dg_body',
  CART_HOLDER: 'holder', CARTRIDGE: 'cartridge', GASKET: 'gasket', PLATE96: 'plate', FOIL: 'foil',
  PX1_BLOCK: 'block', PX1_FRAME: 'frame', PH_BASE: 'plateholder', PH_TOP: 'plateholder_top',
  PX1_screen: 'px1_screen', PX1_bezel: 'px1_screen', PX1_drawer: 'px1_drawer', PX1_hot: 'px1_drawer', PX1: 'px1_body',
  T100_handle: 't100_handle', T100_lid: 't100_lid', T100_block: 't100_block', T100_block_top: 't100_block',
  T100_screen: 't100_screen', T100_bezel: 't100_screen', T100_usb: 't100_usb', T100_lid_mesh: 't100_lid', T100_heater: 't100_lid', T100: 't100_body',
  RD_button: 'rd_button', RD_button_arrows: 'rd_button', RD_door: 'rd_door',
  RD_led_power: 'rd_leds', RD_led_bottle: 'rd_leds', RD_led_plate: 'rd_leds', RD_led_run: 'rd_leds', RD_icons: 'rd_leds',
  RD_seat: 'rd_holder', RD_bay_floor: 'rd_holder', RD_needle_head: 'rd_holder',
  RD_carboy: 'rd_back', RD_carboy_cap: 'rd_back', RD_bottle: 'rd_back', RD_tube_mesh: 'rd_back', READER: 'rd_body',
  PC: 'pc',
  PIPETTE_1CH_20: 'pipette_1ch_20', PIPETTE_1CH_200: 'pipette_1ch_200', OIL_VIAL: 'oil_vial', PIPETTE_8CH_100: 'pipette_8ch_100', STRIP8: 'strip8', PIPETTE_8CH_10: 'pipette_8ch_10', TIPRACK_20: 'tips20', TIPRACK_200: 'tips200', RESERVOIR: 'reservoir', TIP_WASTE: 'tip_waste',
};

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class World {
  constructor(el) {
    this.el = el;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // 플라스틱 색이 사진처럼 보이도록 색을 덜 비트는 톤 매핑
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.75;
    // 스튜디오 HDRI 조명 (Poly Haven studio_small_08, CC0). 없거나 실패하면 위의 RoomEnvironment
    try {
      if (window.__HDR__ && !window.__HDR__.startsWith('/*')) {
        const bin = Uint8Array.from(atob(window.__HDR__), (c) => c.charCodeAt(0));
        const d = new HDRLoader().setDataType(THREE.HalfFloatType).parse(bin.buffer);
        const tex = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type);
        Object.assign(tex, { colorSpace: THREE.LinearSRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, flipY: true, mapping: THREE.EquirectangularReflectionMapping });
        tex.needsUpdate = true;
        this.scene.environment = pm.fromEquirectangular(tex).texture;
        this.scene.environmentIntensity = 0.62;
        this.scene.environmentRotation.set(0, Math.PI * 0.35, 0);
        tex.dispose();
        this.hdri = true;
      }
    } catch (e) { console.warn('HDRI 실패', e); }
    // 배경: 위는 밝고 아래로 갈수록 살짝 어두운 스튜디오 벽
    const bg = document.createElement('canvas');
    bg.width = 4; bg.height = 256;
    const bx = bg.getContext('2d'), gr = bx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#f3f2ee'); gr.addColorStop(0.6, '#e3e4df'); gr.addColorStop(1, '#cfd1cb');
    bx.fillStyle = gr; bx.fillRect(0, 0, 4, 256);
    this.scene.background = new THREE.CanvasTexture(bg);
    this.scene.background.colorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.01, 60);
    this.camera.position.set(0.2, 1.05, 1.9);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.15;
    this.controls.maxDistance = 12;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.target.set(0.15, 0.06, 0.02);
    // 배경(stage.js) 밖으로 나가지 않게: 화면을 끌어 옮겨도 기준점은 작업대 근처에 둔다 (높이는 _tick에서)
    this.controls.maxTargetRadius = 2.5;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x444040, 0.35);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff3e4, 1.9);
    key.position.set(0.9, 2.6, 2.0);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.2, bottom: -1.2, near: 0.5, far: 6 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.015;
    key.shadow.radius = 6;
    key.shadow.blurSamples = 16;
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xe8f0ff, 0.45);
    fill.position.set(-2, 1.2, 1.0);
    this.scene.add(fill);
    addStage(this.scene);

    this.tweens = [];
    this.leds = {};
    this.screens = {};
    this.glow = [];
    this.byName = {};
    this.onPick = null;
    this.onFrame = [];
    this._down = null;
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => { this._down = [e.clientX, e.clientY]; });
    dom.addEventListener('pointerup', (e) => {
      if (!this._down) return;
      const d = Math.hypot(e.clientX - this._down[0], e.clientY - this._down[1]);
      this._down = null;
      if (d < 6) this._pick(e);
    });
    dom.addEventListener('pointermove', (e) => this._hover(e));
    // 후처리: 구석·접지 그늘(GTAO). 휴대폰처럼 약한 기기에서는 끈다
    this.useAO = !(matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820);
    if (this.useAO) {
      const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.gtao = new GTAOPass(this.scene, this.camera, 2, 2);
      this.gtao.updateGtaoMaterial({ radius: 0.06, distanceExponent: 1.5, thickness: 1.2, scale: 1.15, samples: 16 });
      this.gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      this.gtao.blendIntensity = 0.9;
      this.composer.addPass(this.gtao);
      this.composer.addPass(new OutputPass());
    }
    new ResizeObserver(() => this.resize()).observe(el);
    this.resize();
    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this._tick());
  }

  // 화질: high(구석 그늘 GTAO·그림자 4096·고해상도) / mid(그림자 2048) / low(그림자 끔, 해상도 1배)
  setQuality(q) {
    this.quality = q;
    const pr = q === 'high' ? Math.min(window.devicePixelRatio, 2) : q === 'mid' ? Math.min(window.devicePixelRatio, 1.5) : 1;
    this.renderer.setPixelRatio(pr);
    this.renderer.shadowMap.enabled = q !== 'low';
    const key = this.scene.children.find((o) => o.isDirectionalLight && o.castShadow);
    if (key) {
      const n = q === 'high' ? 4096 : 2048;
      if (key.shadow.mapSize.x !== n) { key.shadow.mapSize.set(n, n); key.shadow.map?.dispose(); key.shadow.map = null; }
    }
    this.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
    this.resize();
  }

  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    // 화면 크기를 기억해 둔다: project()가 매 프레임 여러 번 불리는데, 그때마다 읽으면 브라우저가 레이아웃을 다시 계산할 수 있다
    this.vw = w; this.vh = h;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    if (this.composer) { this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(w, h); }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  async load(b64) {
    const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const gltf = await new Promise((res, rej) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(bin.buffer, '', res, rej));
    this.root = gltf.scene;
    this.scene.add(this.root);
    this.root.traverse((o) => {
      if (o.name) this.byName[o.name] = o;
      if (!o.isMesh) return;
      const m = o.material;
      const isDecal = DECAL.test(m.name);
      o.castShadow = !m.transparent && !isDecal && !o.name.startsWith('BENCH');
      o.receiveShadow = !m.transparent;
      if (isDecal || m.transparent) {
        m.polygonOffset = true;
        m.polygonOffsetFactor = -2;
        m.polygonOffsetUnits = -4;
      }
      if (m.transparent) m.depthWrite = false;
      if (m.map) m.map.anisotropy = 8;
      if (m.name.startsWith('led_')) {
        o.material = m.clone();
        this.leds[o.name] = { mesh: o, state: 'off' };
      }
      if (m.name === 'gasket' || m.name === 'foil') m.side = THREE.DoubleSide;
      if (m.name === 'clearPlastic' || m.name === 'plastic96') { m.roughness = 0.12; m.envMapIntensity = 1.2; m.side = THREE.DoubleSide; }
      if (m.name === 'plastic96') { m.opacity = 0.42; m.color.setHex(0xe4edf2); }
      // 플라스틱 질감: 초록 뚜껑은 살짝 광택(클리어코트), 몸체는 은은한 반사
      if (/^(green|green2)$/.test(m.name)) o.material = this._physical(m, { clearcoat: 0.35, clearcoatRoughness: 0.3, roughness: 0.42 });
      if (/^(body|cream2|cream|white)$/.test(m.name)) { m.roughness = 0.5; m.envMapIntensity = 0.85; }
      if (m.name === 'honeycomb') { m.color.setHex(0xd9d4c6); m.roughness = 0.75; }
      if (m.name === 'bench') { m.roughness = 0.5; m.metalness = 0.0; m.color.setHex(0x232427); }
      if (/^screen_/.test(m.name) === false && m.name === 'silver') { m.roughness = 0.22; }
    });
    // 피펫에 끼운 팁(<피펫>_tips)은 처음엔 숨김: 처음 상태에 숨긴 채로 기억해야 되돌릴 때 다시 나타나지 않는다
    this.root.traverse((o) => { if (/^PIPETTE_.+_tips$/.test(o.name)) o.visible = false; });
    // 위치 기억 (처음 상태로 되돌리기용)
    this.home = new Map();
    this.root.traverse((o) => this.home.set(o, { parent: o.parent, pos: o.position.clone(), quat: o.quaternion.clone(), scale: o.scale.clone(), visible: o.visible }));
    return this;
  }

  _physical(m, opt) {
    if (!this._phys) this._phys = new Map();
    if (!this._phys.has(m)) {
      const p = new THREE.MeshPhysicalMaterial({ color: m.color, map: m.map, roughness: m.roughness, metalness: m.metalness, envMapIntensity: 0.9, ...opt });
      p.name = m.name;
      this._phys.set(m, p);
    }
    return this._phys.get(m);
  }

  N(name) { return this.byName[name]; }

  // 모델에 심어 둔 기준점(AN_*)의 위치(부모 기준). 모델이 바뀌어도 페이지 숫자를 안 고쳐도 되게 한다.
  A(name, fallback) {
    const o = this.byName[name];
    if (o) return o.position.clone();
    console.warn('기준점 없음', name);
    return fallback.clone();
  }

  // 처음 불러왔을 때의 위치
  H(name) { return this.home.get(this.byName[name]).pos.clone(); }

  resetAll() {
    for (const t of this.tweens) t.res(); // 기다리던 동작이 멈춰 버리지 않게 끝난 것으로 알린다
    this.tweens.length = 0;
    for (const [o, h] of this.home) {
      if (o.parent !== h.parent) h.parent.add(o);
      o.position.copy(h.pos); o.quaternion.copy(h.quat); o.scale.copy(h.scale); o.visible = h.visible;
    }
  }

  // ── 애니메이션
  tween(obj, { pos, quat, scale, arc = 0 }, ms = 700) {
    return new Promise((res) => {
      this.tweens = this.tweens.filter((t) => t.obj !== obj);
      this.tweens.push({ obj, p0: obj.position.clone(), q0: obj.quaternion.clone(), s0: obj.scale.clone(), pos, quat, scale, arc, t0: performance.now(), ms, res });
    });
  }

  // parent 좌표계 안의 local 위치로 옮긴다 (부모를 바꾸며 월드 위치는 유지한 채 출발)
  moveTo(obj, parent, local, ms = 900, arc = 0.06, quat = new THREE.Quaternion()) {
    parent.attach(obj);
    return this.tween(obj, { pos: local.clone(), quat, arc }, ms);
  }

  place(obj, parent, local) {
    parent.add(obj);
    obj.position.copy(local);
    obj.quaternion.identity();
  }

  flyTo(pos, target, ms = 1100) {
    // 화면이 좁으면(기준 비율 1.55보다) 그만큼 뒤로 물러난다
    const k = Math.max(1, 1.7 / Math.max(0.3, this.camera.aspect));
    pos = target.clone().add(pos.clone().sub(target).multiplyScalar(k));
    const c = this.camera, t = this.controls.target;
    const p0 = c.position.clone(), t0 = t.clone();
    const start = performance.now();
    if (this._flyRes) this._flyRes(); // 앞선 이동을 기다리던 쪽도 끝낸다
    return new Promise((res) => {
      this._flyRes = res;
      this._fly = (now) => {
        const k = ease(Math.min(1, (now - start) / ms));
        c.position.lerpVectors(p0, pos, k);
        t.lerpVectors(t0, target, k);
        if (k >= 1) { this._fly = null; this._flyRes = null; res(); }
      };
    });
  }

  // ── 상태등: off | green | greenBlink | amber | amberBlink
  setLed(name, state) { if (this.leds[name]) this.leds[name].state = state; }

  // ── 캔버스 화면
  screen(meshName, w, h) {
    const mesh = this.N(meshName);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const tex = new THREE.CanvasTexture(canvas);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    mesh.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const s = { mesh, canvas, ctx: canvas.getContext('2d'), tex, w, h, onClick: null };
    this.screens[meshName] = s;
    return s;
  }

  // ── 강조(클릭할 대상): 재질을 복제해 은은하게 깜빡이게
  highlight(objs) {
    this.clearHighlight();
    for (const root of objs) {
      if (!root) continue;
      root.traverse((o) => {
        if (!o.isMesh || o.material.transparent || !('emissive' in o.material)) return;
        const orig = o.material;
        o.material = orig.clone();
        this.glow.push({ mesh: o, orig });
      });
    }
  }

  clearHighlight() {
    for (const g of this.glow) g.mesh.material = g.orig;
    this.glow = [];
  }

  worldCenter(obj) {
    const box = new THREE.Box3().setFromObject(obj);
    return box.isEmpty() ? obj.getWorldPosition(new THREE.Vector3()) : box.getCenter(new THREE.Vector3());
  }

  project(v) {
    const p = v.clone().project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * this.vw, y: (-p.y * 0.5 + 0.5) * this.vh, behind: p.z > 1 };
  }

  _ray(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(v, this.camera);
    return ray.intersectObject(this.root, true).filter((h) => {
      for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
      return true;
    });
  }

  partOf(obj) {
    for (let o = obj; o; o = o.parent) if (PARTMAP[o.name]) return { part: PARTMAP[o.name], node: o };
    return null;
  }

  _pick(e) {
    if (this.preHit && this.preHit(e.clientX, e.clientY)) return; // 실습: 반짝이는 동그라미 안쪽
    const hits = this._ray(e);
    for (const h of hits) {
      const sc = this.screens[h.object.name];
      // 화면이 처리하지 않으면(false) 부품 설명으로 넘긴다
      if (sc && sc.onClick && h.uv && sc.onClick(h.uv.x * sc.w, h.uv.y * sc.h) !== false) return;
      const p = this.partOf(h.object);
      if (p) { this.onPick && this.onPick(p.part, p.node, h); return; }
      if (!h.object.name.startsWith('BENCH')) return;
    }
    this.onPick && this.onPick(null);
  }

  _hover(e) {
    if (this._hoverT && performance.now() - this._hoverT < 50) return;
    this._hoverT = performance.now();
    const hits = this._ray(e);
    let cur = 'grab';
    for (const h of hits) {
      if (this.screens[h.object.name]?.onClick || this.partOf(h.object)) { cur = 'pointer'; break; }
      if (!h.object.name.startsWith('BENCH')) break;
    }
    this.renderer.domElement.style.cursor = cur;
  }

  _tick() {
    const now = performance.now();
    if (this._fly) this._fly(now);
    for (const t of [...this.tweens]) {
      const k = ease(Math.min(1, (now - t.t0) / t.ms));
      if (t.pos) {
        t.obj.position.lerpVectors(t.p0, t.pos, k);
        if (t.arc) t.obj.position.y += Math.sin(Math.PI * k) * t.arc;
      }
      if (t.quat) t.obj.quaternion.slerpQuaternions(t.q0, t.quat, k);
      if (t.scale) t.obj.scale.lerpVectors(t.s0, t.scale, k);
      if (k >= 1) { this.tweens.splice(this.tweens.indexOf(t), 1); t.res(); }
    }
    const blink = Math.floor(now / 500) % 2 === 0;
    for (const L of Object.values(this.leds)) {
      const m = L.mesh.material, s = L.state;
      const on = s === 'green' || s === 'amber' || ((s === 'greenBlink' || s === 'amberBlink') && blink);
      const col = s.startsWith('amber') ? 0xff9a10 : 0x18e05a;
      m.toneMapped = false;
      m.emissive.setHex(on ? col : 0x000000);
      m.emissiveIntensity = on ? 1 : 0;
      m.color.setHex(on ? 0x061008 : 0x26302a);
    }
    const g = 0.5 + 0.5 * Math.sin(now / 260);
    for (const G of this.glow) {
      G.mesh.material.emissive.setRGB(0.15 * g, 0.55 * g, 0.3 * g);
      G.mesh.material.emissiveIntensity = 1;
    }
    for (const f of this.onFrame) f(now);
    this.controls.update();
    // 화면 끌기로 기준점이 너무 내려가거나 올라가면 카메라와 같이 되돌린다 (바닥 밑으로 들어가지 않게)
    const tg = this.controls.target, dy = Math.min(2, Math.max(-0.4, tg.y)) - tg.y;
    if (dy) { tg.y += dy; this.camera.position.y += dy; }
    if (this.composer && this.quality !== 'mid' && this.quality !== 'low') this.composer.render(); else this.renderer.render(this.scene, this.camera);
  }
}
