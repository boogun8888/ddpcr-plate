# -*- coding: utf-8 -*-
"""렌더용 공개(CC0) 자료를 페이지·Blender에 맞는 크기로 줄인다.
- 조명 HDRI: Poly Haven studio_small_08 (CC0, https://polyhaven.com/a/studio_small_08) → site/src/assets/env.hdr (512×256)
- 작업대 질감: ambientCG Plastic011 (CC0, https://ambientcg.com/a/Plastic011) → blender/tex/bench_{color,normal,rough}.jpg (512)
- 금속 질감: ambientCG Metal011 (CC0) → blender/tex/metal_{color,normal,rough}.jpg (512)
사용: py tools/prep_render_assets.py
"""
import pathlib
import numpy as np
import cv2

ROOT = pathlib.Path(__file__).resolve().parents[1]
A = ROOT / "_work" / "refs" / "assets"


def rd(p, flag=cv2.IMREAD_COLOR):
    return cv2.imdecode(np.fromfile(str(p), np.uint8), flag)


def wr(p, im, ext=".jpg", q=88):
    p.parent.mkdir(parents=True, exist_ok=True)
    cv2.imencode(ext, im, [cv2.IMWRITE_JPEG_QUALITY, q] if ext == ".jpg" else [])[1].tofile(str(p))
    print(p.relative_to(ROOT), p.stat().st_size // 1024, "KB")


hdr = cv2.imread(str(A / "hdri" / "studio_small_08_1k.hdr"), cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR)
hdr = cv2.resize(hdr, (512, 256), interpolation=cv2.INTER_AREA)
wr(ROOT / "site" / "src" / "assets" / "env.hdr", hdr, ".hdr")

for src, dst in (("tex_benchtop_dark_Plastic011/Plastic011", "bench"), ("tex_aluminium_brushed_Metal011/Metal011", "metal")):
    for a, b in (("Color", "color"), ("NormalGL", "normal"), ("Roughness", "rough")):
        im = rd(A / f"{src}_1K-JPG_{a}.jpg")
        wr(ROOT / "blender" / "tex" / f"{dst}_{b}.jpg", cv2.resize(im, (512, 512), interpolation=cv2.INTER_AREA))
