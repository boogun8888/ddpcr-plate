# -*- coding: utf-8 -*-
"""선택한 사진 몇 장을 크게 모아 본다.  py tools/pick_sheet.py out.jpg 1024 1043 1094 1130 [--crop 1024:x0,y0,x1,y1]"""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
out = ROOT / "_work" / "sheets" / sys.argv[1]
ids, crops = [], {}
for a in sys.argv[2:]:
    if ":" in a:
        k, v = a.split(":")
        crops[k] = tuple(float(x) for x in v.split(","))
        ids.append(k)
    else:
        ids.append(a)
tile = 1000
cols = 2 if len(ids) > 1 else 1
rows = (len(ids) + cols - 1) // cols
S = Image.new("RGB", (cols * tile, rows * tile), (25, 25, 25))
font = ImageFont.truetype("C:/Windows/Fonts/malgunbd.ttf", 34)
for i, k in enumerate(ids):
    im = Image.open(ROOT / "_work" / "jpg" / f"IMG_{k}.jpg").convert("RGB")
    if k in crops:  # 비율(0~1) 좌표로 자르기
        x0, y0, x1, y1 = crops[k]
        im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    im.thumbnail((tile - 6, tile - 6))
    x, y = (i % cols) * tile, (i // cols) * tile
    S.paste(im, (x + (tile - im.width) // 2, y + (tile - im.height) // 2))
    d = ImageDraw.Draw(S)
    d.rectangle([x + 4, y + 4, x + 110, y + 50], fill=(255, 220, 0))
    d.text((x + 12, y + 6), k, fill=(0, 0, 0), font=font)
S.save(out, quality=85)
print(out)
