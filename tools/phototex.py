# -*- coding: utf-8 -*-
"""사진의 평평한 면을 펴서(호모그래피) 조명을 고르게 한 뒤 모델 텍스처로 저장한다.

설정: blender/phototex.json  [{name, photo, pairs:[[px,py,u,v],...≥4], bounds:[umin,vmin,umax,vmax], px_per_m, delight, masks}]
  - photo: _work/jpg/IMG_<photo>.jpg (긴 변 2000px) 또는 refs 경로
  - pairs: 사진 픽셀 (px,py) ↔ 모델 평면 좌표 (u,v) [m]. u는 오른쪽, v는 위쪽.
  - bounds: 텍스처가 덮는 모델 평면 범위
  - delight: 조명 평탄화 강도 (0~1), sigma_m: 조명 추정 흐림 반경 [m]
결과: blender/tex/photo_<name>.jpg, blender/tex/photo_<name>.json(bounds, 평균색)
사용: py tools/phototex.py [name ...]
"""
import json, sys, pathlib
import numpy as np
import cv2

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = json.loads((ROOT / "blender" / "phototex.json").read_text(encoding="utf-8"))
for _f in sorted((ROOT / "blender" / "phototex").glob("*.json")):   # 장비별 설정 (여러 사람이 나눠 고칠 수 있게)
    SPEC += json.loads(_f.read_text(encoding="utf-8"))
OUT = ROOT / "blender" / "tex"
only = set(sys.argv[1:])


def load(photo):
    p = ROOT / "_work" / "jpg" / f"IMG_{photo}.jpg"
    if not p.exists():
        p = ROOT / photo
    im = cv2.imdecode(np.fromfile(str(p), np.uint8), cv2.IMREAD_COLOR)
    return im


for s in SPEC:
    if only and s["name"] not in only:
        continue
    im = load(s["photo"])
    umin, vmin, umax, vmax = s["bounds"]
    k = s.get("px_per_m", 2000)
    W, H = int((umax - umin) * k), int((vmax - vmin) * k)
    src = np.float32([[a, b] for a, b, _, _ in s["pairs"]])
    dst = np.float32([[(u - umin) * k, (vmax - v) * k] for _, _, u, v in s["pairs"]])
    Hm, _ = cv2.findHomography(src, dst, 0)
    out = cv2.warpPerspective(im, Hm, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    # 가로 방향 구간별 늘이기: uwarp = [[사진 u, 모델 u], ...] (사진끼리 위치가 조금 안 맞을 때 한쪽을 맞춤)
    if s.get("uwarp"):
        kn = np.array(s["uwarp"], np.float64)
        um = umin + (np.arange(W) + 0.5) / k
        up = np.interp(um, kn[:, 1], kn[:, 0])
        mapx = np.tile(((up - umin) * k - 0.5).astype(np.float32), (H, 1))
        mapy = np.repeat(np.arange(H, dtype=np.float32)[:, None], W, 1)
        out = cv2.remap(out, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    # 조명 평탄화: 큰 반경으로 흐린 밝기를 나눠 넓은 그늘·밝은 반사만 걷어 낸다 (글자·무늬는 남음)
    d = s.get("delight", 0.85)
    if d > 0:
        f = out.astype(np.float32) + 1.0
        lum = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        sig = max(3.0, s.get("sigma_m", 0.06) * k)
        low = cv2.GaussianBlur(lum, (0, 0), sig)
        target = np.median(lum)
        gain = (target / low) ** d
        f = f * gain[..., None]
        out = np.clip(f, 0, 255).astype(np.uint8)
    # 로고·상표 글자 지우기: masks = [[umin,vmin,umax,vmax], ...] (모델 좌표). 주변 색으로 메운다.
    if s.get("masks"):
        mk = np.zeros((H, W), np.uint8)
        for m0, n0, m1, n1 in s["masks"]:
            x0, x1 = int((m0 - umin) * k), int((m1 - umin) * k)
            y0, y1 = int((vmax - n1) * k), int((vmax - n0) * k)
            mk[max(0, y0):y1, max(0, x0):x1] = 255
        out = cv2.inpaint(out, mk, 9, cv2.INPAINT_TELEA)
        out = cv2.GaussianBlur(out, (0, 0), 1.2) * (mk[..., None] > 0) + out * (mk[..., None] == 0)
        out = out.astype(np.uint8)
    # 테두리의 어두운 배경(작업대·벽)을 몸체 색으로 메운다: bg_fill = {"lum_max": 110, "band_px": 90}
    if s.get("bg_fill"):
        bf = s["bg_fill"]
        g = cv2.cvtColor(out, cv2.COLOR_BGR2GRAY)
        band = np.zeros((H, W), np.uint8)
        b_ = bf.get("band_px", 80)
        for side in bf.get("sides", ["left", "bottom"]):
            if side == "left": band[:, :b_] = 1
            if side == "right": band[:, -b_:] = 1
            if side == "bottom": band[-b_:, :] = 1
            if side == "top": band[:b_, :] = 1
        mk = ((g < bf.get("lum_max", 110)) & (band > 0)).astype(np.uint8) * 255
        mk = cv2.dilate(mk, np.ones((7, 7), np.uint8))
        out = cv2.inpaint(out, mk, 15, cv2.INPAINT_TELEA)
    # 몸체 윤곽 밖(배경·위에 놓인 종이 등)을 메운다: keep_poly = [[u,v], ...] (모델 좌표)
    if s.get("keep_poly"):
        poly = np.int32([[(u - umin) * k, (vmax - v) * k] for u, v in s["keep_poly"]])
        inside = np.zeros((H, W), np.uint8)
        cv2.fillPoly(inside, [poly], 255)
        mk = cv2.bitwise_not(inside)
        small = cv2.resize(out, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        smk = cv2.resize(mk, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST)
        fill = cv2.resize(cv2.inpaint(small, smk, 9, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
        out = np.where(mk[..., None] > 0, fill, out).astype(np.uint8)
    # 원 칠하기: paint_circles = [[u, v, r, [R,G,B]], ...] (예: 몸체 구멍 자리를 테두리 색으로)
    for u, v, r, rgb in s.get("paint_circles", []):
        cv2.circle(out, (int((u - umin) * k), int((vmax - v) * k)), int(r * k), tuple(int(c) for c in rgb[::-1]), -1, cv2.LINE_AA)
    for u0, v0, u1, v1, rgb in s.get("paint_rects", []):
        cv2.rectangle(out, (int((u0 - umin) * k), int((vmax - v1) * k)), (int((u1 - umin) * k), int((vmax - v0) * k)), tuple(int(c) for c in rgb[::-1]), -1)
    if s.get("gain"):
        out = np.clip(out.astype(np.float32) * s["gain"], 0, 255).astype(np.uint8)
    cv2.imencode(".jpg", out, [cv2.IMWRITE_JPEG_QUALITY, 88])[1].tofile(str(OUT / f"photo_{s['name']}.jpg"))
    c = out[H // 4: 3 * H // 4, W // 4: 3 * W // 4].reshape(-1, 3).mean(0)[::-1]
    meta = {"bounds": s["bounds"], "mean_rgb": [int(x) for x in c], "size": [W, H]}
    (OUT / f"photo_{s['name']}.json").write_text(json.dumps(meta), encoding="utf-8")
    print(s["name"], W, H, meta["mean_rgb"])
