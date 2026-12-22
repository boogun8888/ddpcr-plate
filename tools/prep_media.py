# -*- coding: utf-8 -*-
"""원본 HEIC/MOV를 작업용 JPG와 콘택트 시트로 바꾼다. 원본은 건드리지 않는다.

출력
  _work/jpg/IMG_xxxx.jpg        긴 변 2000px
  _work/thumb/IMG_xxxx.jpg      긴 변 520px
  _work/frames/IMG_xxxx/f_NN.jpg  영상 프레임(약 1초 간격)
  _work/sheets/photos_NN.jpg    사진 12장씩 (번호 표시)
  _work/sheets/video_IMG_xxxx.jpg  영상 프레임 시트
"""
import pathlib, subprocess, json
from PIL import Image, ImageOps, ImageDraw, ImageFont
import pillow_heif

pillow_heif.register_heif_opener()
ROOT = pathlib.Path(__file__).resolve().parents[1]
W = ROOT / "_work"
for d in ("jpg", "thumb", "frames", "sheets"):
    (W / d).mkdir(parents=True, exist_ok=True)

try:
    FONT = ImageFont.truetype("C:/Windows/Fonts/malgunbd.ttf", 28)
except Exception:
    FONT = ImageFont.load_default()


def fit(im, n):
    im = im.copy()
    im.thumbnail((n, n), Image.LANCZOS)
    return im


meta = {}
photos = sorted(p for p in ROOT.glob("IMG_*.HEIC"))
for p in photos:
    out = W / "jpg" / (p.stem + ".jpg")
    th = W / "thumb" / (p.stem + ".jpg")
    if not out.exists() or not th.exists():
        im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        fit(im, 2000).save(out, quality=88)
        fit(im, 520).save(th, quality=85)
    with Image.open(out) as im:
        meta[p.stem] = im.size


def sheet(paths, labels, dst, cols=4, tile=520):
    rows = (len(paths) + cols - 1) // cols
    S = Image.new("RGB", (cols * tile, rows * tile), (30, 30, 30))
    for i, (pp, lab) in enumerate(zip(paths, labels)):
        im = fit(Image.open(pp).convert("RGB"), tile - 8)
        x, y = (i % cols) * tile, (i // cols) * tile
        S.paste(im, (x + (tile - im.width) // 2, y + (tile - im.height) // 2))
        d = ImageDraw.Draw(S)
        d.rectangle([x + 4, y + 4, x + 4 + 14 * len(lab) + 16, y + 40], fill=(255, 220, 0))
        d.text((x + 10, y + 6), lab, fill=(0, 0, 0), font=FONT)
    S.save(dst, quality=82)


thumbs = [W / "thumb" / (p.stem + ".jpg") for p in photos]
for k in range(0, len(thumbs), 12):
    chunk = thumbs[k:k + 12]
    sheet(chunk, [c.stem.replace("IMG_", "") for c in chunk], W / "sheets" / f"photos_{k // 12 + 1:02d}.jpg")

for v in sorted(ROOT.glob("IMG_*.MOV")):
    fd = W / "frames" / v.stem
    fd.mkdir(exist_ok=True)
    if not any(fd.glob("f_*.jpg")):
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(v), "-vf", "fps=1,scale='if(gt(iw,ih),1280,-2)':'if(gt(iw,ih),-2,1280)'",
                        "-q:v", "3", str(fd / "f_%02d.jpg")], check=True)
    fr = sorted(fd.glob("f_*.jpg"))
    sheet(fr, [f"{v.stem[4:]}-{i + 1}s" for i in range(len(fr))], W / "sheets" / f"video_{v.stem}.jpg", cols=4, tile=480)

(W / "photo_sizes.json").write_text(json.dumps(meta, indent=0), encoding="utf-8")
print("photos", len(photos), "sheets", len(list((W / "sheets").glob("*.jpg"))))
