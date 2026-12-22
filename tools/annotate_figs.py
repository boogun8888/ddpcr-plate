# -*- coding: utf-8 -*-
"""카트리지 그림 두 장에 줄 이름(Sample·Oil·Droplets)을 직접 붙인다.

원본 렌더: _work/renders/hq_raw/<이름>.jpg (blender/v3/render_hq.py가 이 두 장은 여기에 쓴다)
결과: site/src/learn/img/<이름>.jpg
좌표는 c_cartridge 카메라(1400×875) 기준. 카메라나 카트리지 모양을 바꾸면 ROWS·DROPLET_BAND를 다시 맞춘다.
사용: py tools/annotate_figs.py
"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / "_work" / "renders" / "hq_raw"
OUT = ROOT / "site" / "src" / "learn" / "img"
FONT = "C:/Windows/Fonts/malgunbd.ttf"
FONT_R = "C:/Windows/Fonts/malgun.ttf"
S = 2  # 2배로 그린 뒤 줄여서 선을 부드럽게

# 각 줄의 오른쪽 끝(8번) well 가장자리 점과 라벨 세로 위치
ROWS = {
    "Droplets": {"well": (960, 386), "label_y": 286},
    "Sample": {"well": (952, 437), "label_y": 420},
    "Oil": {"well": (945, 487), "label_y": 540},
}
# Droplets 줄을 감싸는 띠 (왼쪽 위·오른쪽 위·오른쪽 아래·왼쪽 아래)
DROPLET_BAND = [(432, 293), (992, 365), (992, 408), (432, 336)]

ORANGE = (255, 138, 0)
GRAY = (60, 63, 68)

SHOTS = {
    "step_cartridge": {
        "Droplets": (("Droplets 줄", "droplet이 모인다"), GRAY),
        "Sample": (("Sample 줄", "시료를 넣는다"), (38, 110, 190)),
        "Oil": (("Oil 줄", "오일을 넣는다"), (150, 112, 14)),
    },
    "step_droplets": {
        "Droplets": (("Droplets 줄", "여기서 빨아들인다"), (226, 112, 0)),
        "Sample": (("Sample 줄", ""), GRAY),
        "Oil": (("Oil 줄", ""), GRAY),
    },
}
# 영문판 그림 (<이름>_en.jpg). 사이트가 영어일 때 이 그림을 쓴다
SHOTS_EN = {
    "step_cartridge": {
        "Droplets": (("Droplets row", "droplets collect"), GRAY),
        "Sample": (("Sample row", "load the sample"), (38, 110, 190)),
        "Oil": (("Oil row", "load the oil"), (150, 112, 14)),
    },
    "step_droplets": {
        "Droplets": (("Droplets row", "draw up here"), (226, 112, 0)),
        "Sample": (("Sample row", ""), GRAY),
        "Oil": (("Oil row", ""), GRAY),
    },
}


def draw(name, spec, suffix=""):
    im = Image.open(RAW / f"{name}.jpg").convert("RGB")
    W, H = im.size
    big = im.resize((W * S, H * S), Image.LANCZOS)
    d = ImageDraw.Draw(big, "RGBA")
    f = ImageFont.truetype(FONT, 36 * S)
    fs = ImageFont.truetype(FONT_R, 28 * S)
    x0 = 1108
    if name == "step_droplets":
        band = [(x * S, y * S) for x, y in DROPLET_BAND]
        d.polygon(band, fill=ORANGE + (40,))
        d.line(band + [band[0]], fill=ORANGE + (255,), width=4 * S, joint="curve")
    for row, ((title, sub), col) in spec.items():
        wx, wy = ROWS[row]["well"]
        ly = ROWS[row]["label_y"]
        tw = max(d.textlength(title, font=f), d.textlength(sub, font=fs) if sub else 0) / S
        hh = 44 if sub else 29
        bx0, by0, bx1, by1 = x0, ly - hh, x0 + tw + 30, ly + hh
        assert bx1 <= W - 6, (name, row, bx1)
        # 선: 흰 테두리 + 색 선, well 쪽 끝에 점
        pts = [(wx * S, wy * S), ((bx0 - 2) * S, ly * S)]
        d.line(pts, fill=(255, 255, 255, 230), width=7 * S)
        d.line(pts, fill=col + (255,), width=3 * S)
        r = 7 * S
        d.ellipse([wx * S - r, wy * S - r, wx * S + r, wy * S + r], fill=col + (255,), outline=(255, 255, 255, 255), width=2 * S)
        d.rounded_rectangle([bx0 * S, by0 * S, bx1 * S, by1 * S], radius=10 * S, fill=col + (242,), outline=(255, 255, 255, 200), width=2 * S)
        if sub:
            d.text(((bx0 + 15) * S, (ly - 17) * S), title, font=f, fill=(255, 255, 255), anchor="lm")
            d.text(((bx0 + 15) * S, (ly + 22) * S), sub, font=fs, fill=(255, 255, 255, 235), anchor="lm")
        else:
            d.text(((bx0 + 15) * S, ly * S), title, font=f, fill=(255, 255, 255), anchor="lm")
    big.resize((W, H), Image.LANCZOS).save(OUT / f"{name}{suffix}.jpg", quality=90, optimize=True)
    print("wrote", OUT / f"{name}{suffix}.jpg")


for n, sp in SHOTS.items():
    draw(n, sp)
for n, sp in SHOTS_EN.items():
    draw(n, sp, "_en")
