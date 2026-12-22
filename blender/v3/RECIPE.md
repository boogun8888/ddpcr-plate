# 실물처럼 만드는 방법 (v3) — Reader에서 검증한 순서

목표: 실제 크기(공식 치수) + 연구실 사진과 같은 비율·색·질감. 장난감·애니메이션 느낌을 없앤다.

## 1. 치수부터
- 공식 치수(설명서·사양표)를 먼저 정한다. `_work/research/docs_*.json`, `_work/refs/docs/*.pdf|txt`에 있다.
  - Droplet Generator 279 × 356 × 127 mm (설명서 Sec 3.1) · Reader 660 × 521 × 292 mm (설명서 사양표) · T100 260 × 470 × 230 mm (Bio-Rad 사양) · PX1는 Bio-Rad 설명서에 치수 없음(판매처 표기 제각각) → 사진 비율로 잰다
  - 소모품: SBS 96-well 판 127.76 × 85.48 mm(ANSI/SLAS), ddPCR 96-well plate well 깊이 19.39 mm·입구 5.60 mm, Research plus 8채널 300 µL 길이 238 mm, 단일 1000 µL 242 mm
- 공식 깊이에 앞으로 튀어나온 부분(문·손잡이)이 들어가 있는지 사진으로 확인한다 (Reader는 문이 2 cm 튀어나와 몸체 깊이 48 cm).

## 2. 사진에서 재기
- `py tools\grid.py <사진번호> [x0 y0 x1 y1] [간격]` → `_work/sheets/grid_<번호>.jpg`에 픽셀 격자. 모서리·부품 위치를 픽셀로 읽고 공식 폭으로 m/px를 정한다.
- 위에서 찍은 사진은 평면 배치(x, y)에, 정면 사진은 높이(z)와 앞면 부품 위치에 쓴다. 두 사진이 안 맞으면 기본 보기(앞 위쪽)에서 잘 보이는 쪽을 따른다.
- 영상 프레임(`_work/frames/IMG_<번호>/`)으로 움직이는 부품이 어떻게 열리는지 확인한다.

## 3. 모양
- 몸체는 `loft(name, [(z, 윤곽점들), ...])`: 높이마다 윤곽을 조금씩 줄여 아래·위 둥근 모서리, 기울어진 옆면을 만든다 (예: `reader.py`의 `rd_outline`·`rd_inset`).
- 구멍·홈은 `boolean(obj, cutter)`, 돌린 모양(컵·문·버튼)은 `lathe(name, [(r, z), ...], cx, cy)`.
- 마지막에 `bevel(obj, 0.0025, 3, 40)` + `smooth(obj, 40)`로 사출 성형품처럼 모서리를 살짝 굴린다. (`molded()`는 작은 부품에만)

## 4. 사진 텍스처 (가장 효과가 큼)
- 설정은 장비별 파일 `blender/phototex/<장비>.json` (리스트). 항목: name, photo, pairs(사진 px ↔ 모델 좌표 4점 이상), bounds, px_per_m, delight(0.4–0.9), sigma_m, masks, keep_poly, bg_fill, paint_circles, paint_rects, uwarp, gain. 설명은 `tools/phototex.py` 머리말.
- `py tools\phototex.py <name>` → `blender/tex/photo_<name>.jpg/.json`. 결과 그림을 꼭 열어 본다.
- **Bio-Rad 로고와 상표 글자(예: QX200™ ...)는 masks로 지운다.** 그 자리에 `logo_badge()`(글자 없는 초록 판, 2026-12-22부터)와 `M["lbl.."]` 라벨 그림을 붙인다 (프로젝트 규칙).
- 장비 담당자 이름·연락처가 적힌 카드·종이는 masks로 지운다.
- 모델에서 `photo_faces(obj, "<name>", "front"|"top"|"left"|"right"|"back", normal_min=0.35, rough=0.6, region=..., keep=...)`.
  - 한 면은 가장 많이 바라보는 방향의 사진만 받는다(exclusive). region(u, v)·keep(면 중심)으로 사진이 맞지 않는 곳을 뺀다.
  - 사진이 안 덮는 면의 색은 사진 평균색보다 조금 어둡게 (Reader 몸체 `#CFC7B6`) 하면 경계가 덜 보인다.
- 상태등(LED)·화면은 사진 위에 메시로 따로 둔다 (페이지가 켜고 끄고 그린다). 사진 속 등 위치에 맞춘다.

## 5. 확인
- 사진과 같은 방향의 샷을 모듈에 정의: `SHOTS_<모듈> = {"<이름>": ("<모듈>", 바라볼점(월드), 거리, 올려본각, 옆각, 렌즈mm)}` (아이폰 기본 렌즈 ≈ 26 mm).
- `blender.exe -b --factory-startup --python blender\v3\build.py -- --only <모듈> --render <샷...>` → `_work/renders/<샷>.png`, `blender/out/preview_<모듈>.glb`
- `py tools\compare.py cmp_<모듈>.jpg <샷>:<사진번호> ...` → `_work/sheets/cmp_<모듈>.jpg`를 열어 비교하고 고친다.
- EEVEE 미리보기는 실제 페이지보다 밝고 하얗게 나온다. 색은 사진 텍스처 기준으로 판단한다.

## 6. 지킬 것
- `CONTRACT.md`의 노드 이름·피벗·HS_·AN_ 이름을 그대로 쓴다. 위치가 바뀌면 AN_ 기준점을 새 위치로 옮긴다 (페이지 숫자는 안 고쳐도 됨).
- `common.py`·`build.py`·다른 장비 파일은 고치지 않는다. 필요한 도구는 자기 모듈 안에 만든다.
- 사실(치수·수치)은 지어내지 않는다. 모르는 치수는 사진 비율로 재고, 어디서 왔는지 주석에 적는다.
