# ddPCR plate 양식 · QX200 3D 실습 설명서

Bio-Rad QX200 ddPCR 장비를 처음 쓰는 사람이 순서를 익히고, 실험하는 날 plate 배치를 빠르게 적어 인쇄하려고 만든 웹 도구 두 가지입니다.

[English](#english)

## 바로 열기

- plate 양식 도구: https://boogun8888.github.io/ddpcr-plate/plate/
- 3D 실습 설명서: https://boogun8888.github.io/ddpcr-plate/site/dist/
- 영문판은 화면 위의 EN 단추를 누르거나 주소 끝에 `?lang=en`을 붙입니다.

## plate 양식 도구 (`plate/index.html`)

- 96-well plate를 칸마다 적고 A4 가로로 인쇄합니다. 드래그로 여러 칸을 골라 시료 이름과 번호를 한 번에 채웁니다.
- 채운 well 수에 맞춰 마스터믹스 양을 계산합니다.
- QX Manager에서 불러올 plate CSV를 만듭니다 (형식: QX Manager User Guide 10000107223 Ver L, 85–88쪽).
- 양식은 연 브라우저에만 저장됩니다. 다른 컴퓨터로 옮길 때는 ‘파일로 저장’과 ‘파일 열기’를 씁니다.
- 시료 이름에는 환자 이름처럼 사람을 알아볼 수 있는 정보를 넣지 마세요.
- 빌드 없이 파일 하나로 열립니다.

## 3D 실습 설명서 (`site/`)

- Droplet Generator → PX1 → T100 → Droplet Reader 순서로 장비를 3D로 돌려 보며 부품 설명을 보고, 실제 순서대로 조작해 봅니다.
- 페이지 만들기: `site` 폴더에서 `npm install` 다음 `node build.mjs` → `site/dist/index.html`
- 영문 사전은 `site/src/i18n/en.json`입니다. 한국어 문장을 고친 뒤에는 `node site/i18n-extract.mjs`로 번역이 빠진 문장을 확인합니다.
- 장비 모델(`blender/out/ddpcr_bench.glb`)은 저장소에 넣지 않았습니다. Blender로 `blender/v3/build.py`를 실행해 만듭니다 (방법: `blender/v3/RECIPE.md`).

## 올리지 않은 것

연구실에서 찍은 원본 사진·영상, 참고한 PDF, 작업 중간 자료, 측정 데이터는 이 저장소에 없습니다.

## 알림

- Bio-Rad와 관계없는 개인 학습 자료입니다. Bio-Rad가 만들거나 검토하거나 승인한 자료가 아닙니다.
- Bio-Rad, ddPCR, Droplet Digital, QX200, QX Manager, PX1, DG8, T100 같은 Bio-Rad 제품 이름은 Bio-Rad Laboratories, Inc.의 상표입니다. EvaGreen, TaqMan, Eppendorf 같은 그 밖의 제품 이름은 각 회사의 상표입니다. 이 자료는 장비와 시약, 기술을 가리키려고 이름만 씁니다.
- 3D 모델은 공개된 치수와 직접 찍은 사진으로 만든 근사 모형이라, 실제 장비와 치수나 내부 구조가 다를 수 있습니다. 회사 로고는 넣지 않았습니다.
- 내용은 있는 그대로 제공하며 정확성을 보증하지 않습니다. 장비는 제조사 설명서와 소속 기관의 안내에 따라 사용하세요.
- 3D 설명서에 묶어 넣은 three.js와 meshoptimizer decoder는 MIT 라이선스입니다. 고지 전문은 [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt)와 페이지 아래의 ‘오픈소스 고지’에 있습니다.

---

## English

Two web tools for people new to the Bio-Rad QX200 ddPCR system: a 3D practice manual that walks through the workflow, and a plate layout tool for writing down and printing the plate on the day of the run.

### Open

- Plate layout tool: https://boogun8888.github.io/ddpcr-plate/plate/?lang=en
- 3D practice manual: https://boogun8888.github.io/ddpcr-plate/site/dist/?lang=en
- Both pages have a language button at the top (EN / 한국어).

### Plate layout tool (`plate/index.html`)

- Fill in a 96-well plate and print it on A4 landscape. Drag across wells to name several samples at once.
- Calculates the master mix for the number of filled wells.
- Exports a plate CSV for QX Manager (format: QX Manager User Guide 10000107223 Ver L, pp. 85–88).
- Layouts are saved only in the browser you use. To move one to another computer, save it to a file and open that file.
- Do not enter information that identifies a person, such as patient names, in sample names.
- A single file, no build step.

### 3D practice manual (`site/`)

- Rotate the instruments in 3D (Droplet Generator → PX1 → T100 → Droplet Reader), read about each part, and practice the steps in order.
- Build: in `site`, run `npm install`, then `node build.mjs` → `site/dist/index.html`
- The English dictionary is `site/src/i18n/en.json`. After editing Korean text, run `node site/i18n-extract.mjs` to list strings that still need translating.
- The instrument model (`blender/out/ddpcr_bench.glb`) is not in the repository. Build it by running `blender/v3/build.py` in Blender (see `blender/v3/RECIPE.md`).

### Notice

- This is an independent learning resource. It is not made, reviewed or endorsed by Bio-Rad Laboratories, and it is not affiliated with Bio-Rad.
- Bio-Rad, ddPCR, Droplet Digital, QX200, QX Manager, PX1, DG8, T100 and other Bio-Rad product names are trademarks of Bio-Rad Laboratories, Inc. Other product names, such as EvaGreen, TaqMan and Eppendorf, are trademarks of their respective owners. They are used here only to identify the instruments, reagents and technologies discussed.
- The 3D models are approximations built from published dimensions and our own photos, so sizes and internal structure may differ from the real instruments. Company logos are not reproduced.
- The content is provided as is, without any warranty of accuracy. Always follow the manufacturer's manuals and your institution's instructions when using the equipment.
- The 3D manual bundles three.js and the meshoptimizer decoder, both under the MIT License. Their full notices are in [`THIRD_PARTY_NOTICES.txt`](THIRD_PARTY_NOTICES.txt) and under ‘Open-source notices’ at the bottom of the page.
