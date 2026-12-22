# -*- coding: utf-8 -*-
"""T100 전용 글자·그림 텍스처 (blender/v3/t100.py가 씀).  실행: py tools\\t100_textures.py

- blender/tex/label_t100_v3.png : 경사면 라벨 'T100™ Thermal Cycler'. 사진 1089·1092처럼 'T100'은 굵고 검게, ™는 작은 위첨자,
  'Thermal Cycler'는 보통 굵기. 모델명 글자만 쓰고 Bio-Rad 로고는 넣지 않는다 (로고 자리는 logo_badge).
  글자 놓는 자리는 예전 label_t100.png와 같다 (1024 × 256, 글자 줄 py 48–134) → 모델의 라벨 판 크기·위치를 그대로 쓴다.
- blender/tex/hot_t100.png : 가열 패드 고온 경고. 사진 1096·영상 1109 f_05처럼 검은 패드 위 흰 삼각형 테두리 + 흰 열 표시(물결 3개 + 밑줄).
  바탕은 투명 (패드의 검은색이 비쳐 보이게).
"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
TEX = ROOT / "blender" / "tex"
FONTS = pathlib.Path("C:/Windows/Fonts")


def label():
    W, H = 1024, 256
    S = 4                                                # 크게 그린 뒤 줄여서 가장자리를 부드럽게
    im = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    bold = ImageFont.truetype(str(FONTS / "arialbd.ttf"), 104 * S)
    reg = ImageFont.truetype(str(FONTS / "arial.ttf"), 92 * S)
    tm = ImageFont.truetype(str(FONTS / "arial.ttf"), 34 * S)
    base = 128 * S                                       # 글자 밑줄 (예전 그림과 같은 높이)
    x = 14 * S
    k = (26, 26, 28, 255)                                # 'T100': 진한 검정 (사진 1089 #1E1E20 부근)
    g = (40, 40, 43, 255)                                # 'Thermal Cycler': 'T100'보다 조금 옅게
    d.text((x, base), "T100", font=bold, fill=k, anchor="ls")
    x += d.textlength("T100", font=bold) + 4 * S
    d.text((x, base - 62 * S), "TM", font=tm, fill=k, anchor="ls")
    x += d.textlength("TM", font=tm) + 26 * S
    d.text((x, base), "Thermal Cycler", font=reg, fill=g, anchor="ls", stroke_width=2 * S, stroke_fill=g)   # 획을 조금 굵게: 페이지 거리에서 흐려지지 않게
    x += d.textlength("Thermal Cycler", font=reg) + 2 * S
    if x > (W - 12) * S:                                 # 폭을 넘으면 줄인다
        raise SystemExit(f"label too wide: {x / S:.0f} px")
    im = im.resize((W, H), Image.LANCZOS)
    im.save(TEX / "label_t100_v3.png")
    print("label_t100_v3.png", im.getbbox())


def hot():
    W = 256
    S = 4
    im = Image.new("RGBA", (W * S, W * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    wht = (240, 240, 236, 255)
    # 삼각형 테두리 (꼭짓점이 위, 굵은 흰 선, 모서리 둥글게)
    top, left, right = (128 * S, 22 * S), (14 * S, 222 * S), (242 * S, 222 * S)
    lw = 17 * S
    d.line([top, right, left, top], fill=wht, width=lw, joint="curve")
    for p in (top, left, right):
        d.ellipse([p[0] - lw // 2, p[1] - lw // 2, p[0] + lw // 2, p[1] + lw // 2], fill=wht)
    # 열 표시: 물결 3개 + 밑줄
    import math
    for cx in (98, 128, 158):
        pts = []
        for i in range(41):
            t = i / 40
            y = 120 + 62 * t
            x = cx + 7 * math.sin(t * 2 * math.pi * 1.25)
            pts.append((x * S, y * S))
        d.line(pts, fill=wht, width=7 * S, joint="curve")
    d.line([(80 * S, 192 * S), (176 * S, 192 * S)], fill=wht, width=8 * S)
    im = im.resize((W, W), Image.LANCZOS)
    im.save(TEX / "hot_t100.png")
    print("hot_t100.png", im.getbbox())


if __name__ == "__main__":
    label()
    hot()
