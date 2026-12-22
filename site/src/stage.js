// 3D 화면 배경: 스튜디오처럼 바닥과 벽이 둥글게 이어지는 면, 작업대 다리, 바닥 그림자
// 페이지에서만 그린다 (GLB·학습 그림에는 없음). world.root 밖이라 클릭·강조 대상이 아니다.
import * as THREE from 'three';

export const FLOOR = -0.9; // 작업대 윗면(y = 0)에서 바닥까지. 보기 좋게 잡은 높이
const TOP = { x0: -1.45, x1: 1.48, z0: -0.44, z1: 0.42, bottom: -0.035 }; // blender/v3/bench.py BENCH_top과 같은 크기

// 바닥 → 둥근 모서리 → 벽 → 둥근 모서리 → 천장. 카메라가 어디로 돌아도 이 안에 있다
// (기준점은 원점에서 2.5 m 안, 거리는 12 m까지: scene3d.js)
const R0 = 13, RC = 5, WALL = 10;
// 밝기: 작업대 둘레가 가장 밝고 멀어질수록 어두워진다 (s = 바닥 한가운데서 면을 따라 잰 길이, m)
const STOPS = [
  [0, '#f4f3ef'], [2.5, '#efeeea'], [5, '#e3e3df'], [8, '#d8d8d4'],
  [12, '#cdcec9'], [21, '#c7c9c4'], [48, '#bfc1bc'],
];

// 평평한 곳은 밝기가 바뀌는 자리(STOPS)에만 점을 두고, 둥근 곳만 촘촘하게
function profile() {
  const pts = [];
  const y1 = FLOOR + RC;
  const arc = (n, fn) => { for (let i = 0; i < n; i++) pts.push(fn(((i / n) * Math.PI) / 2)); };
  for (const r of [0, 1.2, 2.5, 3.7, 5, 6.5, 8, 10, 12]) pts.push(new THREE.Vector2(r, FLOOR));
  arc(16, (a) => new THREE.Vector2(R0 + RC * Math.sin(a), y1 - RC * Math.cos(a)));
  pts.push(new THREE.Vector2(R0 + RC, y1));
  arc(12, (a) => new THREE.Vector2(R0 + RC * Math.cos(a), WALL + RC * Math.sin(a)));
  pts.push(new THREE.Vector2(R0, WALL + RC), new THREE.Vector2(0, WALL + RC));
  return pts;
}

function colorAt(s) {
  const c = new THREE.Color();
  for (let i = 1; i < STOPS.length; i++) {
    const [s1, c1] = STOPS[i];
    if (s <= s1 || i === STOPS.length - 1) {
      const [s0, c0] = STOPS[i - 1];
      return c.lerpColors(new THREE.Color(c0), new THREE.Color(c1), Math.min(1, Math.max(0, (s - s0) / (s1 - s0))));
    }
  }
  return c;
}

// 바닥 그림자는 따로 판을 띄우지 않고 이 면의 바닥 부분에 바로 곱한다
// (겹친 판이 없어야 화질 '높음'의 구석 그늘(GTAO)과 어긋나 판 둘레가 밝은 사각형으로 보이지 않는다)
function dome(sh) {
  const pts = profile();
  const SEG = 128;
  const acc = [0];
  for (let j = 1; j < pts.length; j++) acc.push(acc[j - 1] + pts[j].distanceTo(pts[j - 1]));
  const ring = acc.map(colorAt);
  // 점 순서를 뒤집어 안쪽이 앞면이 되게 한다 (GTAO는 앞면만 그려 바닥 깊이를 읽는다)
  pts.reverse();
  ring.reverse();
  const geo = new THREE.LatheGeometry(pts, SEG);
  const col = new Float32Array(geo.attributes.position.count * 3);
  for (let i = 0; i <= SEG; i++) for (let j = 0; j < pts.length; j++) ring[j].toArray(col, (i * pts.length + j) * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uShadow = { value: sh.tex };
    s.uniforms.uRect = { value: sh.rect };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vStageWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStageWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vStageWp;\nuniform sampler2D uShadow;\nuniform vec4 uRect;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 sUv = (vStageWp.xz - uRect.xy) / uRect.zw;
        if (vStageWp.y < ${(FLOOR + 0.01).toFixed(3)} && sUv.x > 0.0 && sUv.x < 1.0 && sUv.y > 0.0 && sUv.y < 1.0) diffuseColor.rgb *= 1.0 - texture2D(uShadow, sUv).a;`);
  };
  const m = new THREE.Mesh(geo, mat);
  m.name = 'STAGE_dome';
  m.renderOrder = -1;
  return m;
}

// 다리 자리 (x, z 가운데). 50 mm 각관, 윗면 가장자리에서 30 mm 안쪽
const L = 0.05, IN = 0.03;
const LEG_X = [TOP.x0 + IN, (TOP.x0 + TOP.x1) / 2 - L / 2, TOP.x1 - IN - L];
const LEG_Z = [TOP.z0 + IN, TOP.z1 - IN - L];

function frame() {
  const g = new THREE.Group();
  g.name = 'STAGE_frame';
  const steel = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.35 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.85 });
  const box = (x0, x1, y0, y1, z0, z1) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), steel);
    b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    g.add(b);
  };
  const yTop = TOP.bottom, yFoot = FLOOR + 0.025;
  const footGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.025, 20);
  for (const x of LEG_X) for (const z of LEG_Z) {
    box(x, x + L, yFoot, yTop, z, z + L);
    const f = new THREE.Mesh(footGeo, rubber);
    f.position.set(x + L / 2, FLOOR + 0.0125, z + L / 2);
    g.add(f);
  }
  // 윗면 바로 밑 테두리
  const ay = yTop - 0.07;
  const [xa, xb] = [LEG_X[0], LEG_X[2] + L];
  box(xa, xb, ay, yTop, LEG_Z[1], LEG_Z[1] + L);
  box(xa, xb, ay, yTop, LEG_Z[0], LEG_Z[0] + L);
  for (const x of LEG_X) box(x, x + L, ay, yTop, LEG_Z[0] + L, LEG_Z[1]);
  // 아래 가로대: 앞뒤 다리를 잇는 것과 뒤쪽 긴 것
  const sy = FLOOR + 0.13;
  for (const x of LEG_X) box(x + 0.006, x + L - 0.006, sy, sy + 0.04, LEG_Z[0] + L, LEG_Z[1]);
  box(xa + L, xb - L, sy, sy + 0.04, LEG_Z[0] + 0.006, LEG_Z[0] + L - 0.006);
  return g;
}

// 바닥 그림자: 작업대 아래로 넓게 번지는 그늘 + 다리 끝의 진한 점
function shadow() {
  const M = 0.75; // 작업대 둘레 여백 (m)
  const SX = TOP.x1 - TOP.x0 + 2 * M, SZ = TOP.z1 - TOP.z0 + 2 * M;
  const ppm = 220, W = Math.round(SX * ppm), H = Math.round(SZ * ppm);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const X = (x) => (x - (TOP.x0 - M)) * ppm, Z = (z) => (z - (TOP.z0 - M)) * ppm;
  const OFF = W + 4000; // 모양은 화면 밖에 그리고 흐린 그림자만 옮겨 온다
  const blurred = (alpha, blurM, draw) => {
    g.save();
    g.shadowColor = `rgba(0,0,0,${alpha})`;
    g.shadowBlur = blurM * ppm;
    g.shadowOffsetX = OFF;
    g.translate(-OFF, 0);
    g.fillStyle = '#000';
    draw();
    g.restore();
  };
  // 빛이 오른쪽 앞 위에서 오므로 그늘은 왼쪽 뒤로 조금 밀린다
  blurred(0.34, 0.42, () => g.fillRect(X(TOP.x0 + 0.05), Z(TOP.z0 - 0.02), (TOP.x1 - TOP.x0 - 0.16) * ppm, (TOP.z1 - TOP.z0 - 0.08) * ppm));
  blurred(0.22, 0.12, () => g.fillRect(X(TOP.x0 + 0.1), Z(TOP.z0 + 0.06), (TOP.x1 - TOP.x0 - 0.2) * ppm, (TOP.z1 - TOP.z0 - 0.14) * ppm));
  for (const x of LEG_X) for (const z of LEG_Z) {
    blurred(0.55, 0.05, () => { g.beginPath(); g.arc(X(x + L / 2), Z(z + L / 2), 0.035 * ppm, 0, Math.PI * 2); g.fill(); });
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.flipY = false; // 캔버스 위쪽 = 뒤(-z) = uv 0
  // 바닥에서 이 사각형(x0, z0, 너비, 깊이) 안에만 그림자를 곱한다
  return { tex, rect: new THREE.Vector4(TOP.x0 - M, TOP.z0 - M, SX, SZ) };
}

export function addStage(scene) {
  const g = new THREE.Group();
  g.name = 'STAGE';
  g.add(dome(shadow()), frame());
  scene.add(g);
  return g;
}
