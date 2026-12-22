# -*- coding: utf-8 -*-
"""렌더와 사진을 나란히 붙여 본다.  py tools/compare.py out.jpg dg_front:1013 dg_45:1017 ..."""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
pairs = [a.split(":") for a in sys.argv[2:]]
T = 640
S = Image.new("RGB", (T * 2, T * len(pairs)), (25, 25, 25))
f = ImageFont.truetype("C:/Windows/Fonts/malgunbd.ttf", 26)
for k, (r, p) in enumerate(pairs):
    for j, path in enumerate((ROOT / "_work" / "renders" / f"{r}.png", ROOT / "_work" / "jpg" / f"IMG_{p}.jpg")):
        im = Image.open(path).convert("RGB")
        im.thumbnail((T - 6, T - 6))
        S.paste(im, (j * T + (T - im.width) // 2, k * T + (T - im.height) // 2))
        ImageDraw.Draw(S).text((j * T + 8, k * T + 6), r if j == 0 else p, fill=(255, 220, 0), font=f)
out = ROOT / "_work" / "sheets" / sys.argv[1]
S.save(out, quality=85)
print(out)
