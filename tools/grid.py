# -*- coding: utf-8 -*-
"""사진(2000px 변환본)에 좌표 격자를 그려 모서리 좌표를 읽는다.  py tools/grid.py 1105 [x0 y0 x1 y1] [step]"""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
pid = sys.argv[1]
im = Image.open(ROOT / "_work" / "jpg" / f"IMG_{pid}.jpg").convert("RGB")
box = tuple(int(v) for v in sys.argv[2:6]) if len(sys.argv) >= 6 else (0, 0, im.width, im.height)
step = int(sys.argv[6]) if len(sys.argv) >= 7 else 100
im = im.crop(box)
dr = ImageDraw.Draw(im)
f = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 22)
for x in range((box[0] // step + 1) * step, box[2], step):
    dr.line([(x - box[0], 0), (x - box[0], im.height)], fill=(255, 0, 80), width=1)
    dr.text((x - box[0] + 3, 3), str(x), fill=(255, 0, 80), font=f)
for y in range((box[1] // step + 1) * step, box[3], step):
    dr.line([(0, y - box[1]), (im.width, y - box[1])], fill=(0, 160, 255), width=1)
    dr.text((3, y - box[1] + 3), str(y), fill=(0, 160, 255), font=f)
out = ROOT / "_work" / "sheets" / f"grid_{pid}.jpg"
im.save(out, quality=85)
print(out, im.size)
