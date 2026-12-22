# 모델 ↔ 웹 페이지 규약 (v3)

모델 파일(`blender/v3/*.py`)과 웹 코드(`site/src/scene3d.js`, `sim.js`, `app.js`)가 함께 쓰는 이름과 위치 규칙.
여기 있는 이름을 바꾸거나 지우면 페이지의 부품 설명·실습이 깨진다. 새로 만들 때도 이 이름을 그대로 쓴다.

## 좌표
- Blender: Z 위, 장비 정면 = −Y, 단위 m. three.js: Y 위, 정면 = +Z. 변환 `B(x,y,z) = (x, z, −y)`.
- 장비 원점은 바닥 가운데(정면 쪽이 −Y). 작업대 위 위치(월드, 바닥 z=0):
  DG (−0.80, 0.02) · PX1 (−0.40, 0.03) · T100 (0.0, 0.03) · READER (0.60, 0.03) · PC (1.15, 0.24 부근)
- 실제 크기로 만든다. 공식 치수(W×D×H): Droplet Generator 28×36×13 cm, Droplet Reader 66×52×29 cm, T100 26×47×23 cm(공식 자료), PX1는 조사 자료 기준.
  장비 크기를 바꿔도 위 원점 자리는 유지하되, 옆 장비와 겹치면 원점 x를 조정하고 `sim.js` 카메라를 확인한다.

## 루트 노드 (이름 고정)
| 노드 | 무엇 | 부품 id |
|---|---|---|
| `DG` | Droplet Generator 본체 | dg_body |
| `PX1` | PX1 PCR Plate Sealer | px1_body |
| `T100` | T100 Thermal Cycler | t100_body |
| `READER` | QX200 Droplet Reader | rd_body |
| `PC` | PC (모니터·키보드) | pc |

## 클릭 부품 (메시/노드 이름 → 부품 id, `scene3d.js` PARTMAP)
- DG: `DG_button`, `DG_button_arrows` → dg_button · `DG_lid_mesh` → dg_lid · `DG_led_power|holder|run`, `DG_icons` → dg_leds · `DG_seat`, `DG_seat_plate`, `DG_pin0`, `DG_pin1` → dg_bay
- PX1: `PX1_screen`, `PX1_bezel` → px1_screen · `PX1_drawer`(피벗), `PX1_drawer_front`, `PX1_hot` → px1_drawer · `PX1_led`
- T100: `T100_handle` · `T100_lid`(피벗), `T100_lid_mesh`, `T100_heater` → t100_lid · `T100_block`, `T100_block_top` → t100_block · `T100_screen`, `T100_bezel` → t100_screen · `T100_usb`
- Reader: `RD_button`, `RD_button_arrows` → rd_button · `RD_door`(피벗) → rd_door · `RD_led_power|bottle|plate|run`, `RD_icons` → rd_leds · `RD_seat`, `RD_bay_floor`, `RD_needle_head` → rd_holder · `RD_carboy`, `RD_carboy_cap`, `RD_bottle`, `RD_tube_mesh` → rd_back
- 소모품: `CART_HOLDER`(+`HOLDER_L`, `HOLDER_R` 반쪽, x로 ±4.5 mm 벌어짐) · `CARTRIDGE`(+`CART_s1..8`, `CART_o1..8`, `CART_d1..8` 액체) · `GASKET` · `PLATE96`(+ well 채움 InstancedMesh는 페이지가 만듦) · `FOIL` · `PX1_BLOCK` · `PX1_FRAME` · `PH_BASE` · `PH_TOP`(+`PH_TAB0`, `PH_TAB1`, 아래로 4 mm) · `PC_monitor`, `PC_screen`
- 상태등 메시는 재질 이름이 `led_`로 시작해야 페이지가 빛나게 바꾼다 (`led()` 함수 사용).
- 화면 메시(`PX1_screen`, `T100_screen`, `PC_screen`)는 UV 0–1 평면, 재질은 build.py가 `screen_<이름>`으로 바꾼다.
- 재질 이름이 `label_ icons_ honeycomb hot_warning arrows holder_labels block96 t100block plateholderTop screen_ led_ gasket foil photo_`로 시작하면 페이지가 겹침 방지(polygonOffset) 처리한다.

## 피벗 (움직이는 부품, 빈 객체)
| 피벗 | 부모 | 움직임 | 열린 상태 |
|---|---|---|---|
| `DG_lid` | DG | 뒤로 미끄러짐 | `AN_dg_lid_open` 위치로 |
| `PX1_drawer` | PX1 | 앞으로 나옴 | `AN_px1_drawer_open` 위치로 |
| `T100_lid` | T100 | X축 회전(뒤쪽 경첩) | 노드 속성 `open_deg`(기본 72°)만큼 위로 |
| `RD_door` | READER | 뒤로 밀려 들어감 | `AN_rd_door_open` 위치로 |

닫힌 상태는 모델에 놓인 처음 위치다. 피벗 원점은 경첩/미끄럼 기준점에 둔다.

## 기준점 `AN_*` (빈 객체, 부모 좌표계 기준 위치를 페이지가 읽음)
| 기준점 | 부모 | 뜻 |
|---|---|---|
| `AN_dg_lid_open` | DG | 뚜껑이 열렸을 때 `DG_lid` 피벗 위치 |
| `AN_dg_holder` | DG | 홀더를 넣었을 때 `CART_HOLDER` 원점 위치 |
| `AN_holder_cart` | CART_HOLDER | 카트리지가 홀더에 들어갔을 때 `CARTRIDGE` 원점 |
| `AN_holder_gasket` | CART_HOLDER | 가스켓을 걸었을 때 `GASKET` 원점 |
| `AN_px1_drawer_open` | PX1 | 드로어가 나왔을 때 `PX1_drawer` 위치 |
| `AN_px1_block` | PX1_drawer | 드로어 위 `PX1_BLOCK` 원점 |
| `AN_px1_plate` | PX1_drawer | 블록 위 `PLATE96` 원점 |
| `AN_px1_frame` | PX1_drawer | plate 위 `PX1_FRAME` 원점 |
| `AN_plate_foil` | PLATE96 | 호일 `FOIL` 원점 |
| `AN_t100_plate` | T100 | 블록에 놓인 `PLATE96` 원점 |
| `AN_rd_door_open` | READER | 문이 열렸을 때 `RD_door` 위치 |
| `AN_rd_holder` | READER | 넣은 `PH_BASE` 원점 |
| `AN_ph_plate` | PH_BASE | plate holder base 위 `PLATE96` 원점 |
| `AN_ph_top` | PH_BASE | 덮은 `PH_TOP` 원점 |

기준점이 없으면 페이지는 예전 숫자를 쓰고 콘솔에 "기준점 없음"을 남긴다.
`anchor(name, loc, parent)` 함수로 만든다 (이름 앞에 `AN_`이 붙음). loc는 부모 기준 좌표.

## 클릭 지점 `HS_<부품 id>` (빈 객체)
번호 표시가 뜨는 자리. 부품 겉면 바로 바깥에 둔다. 현재 쓰는 id:
dg_lid dg_button dg_bay dg_leds dg_body · px1_screen px1_drawer px1_body · t100_handle t100_lid t100_block t100_screen t100_usb t100_body ·
rd_door rd_button rd_leds rd_holder rd_back rd_power rd_body · holder cartridge gasket plate foil block frame plateholder plateholder_top pc
`HS_rd_power`는 Reader 뒷면 전원 자리 (뒤쪽 local z < −0.17 클릭만 인정).
`HS_t100_handle`은 뚜껑 피벗 `T100_lid` 아래에 둔다(2026-12). 뚜껑이 열리면 함께 돌아가 열린 손잡이 앞을 가리키고, 페이지의 시연 고리도 이 점에 붙는다(sim.js `RING_NODE`).

## 원점 규칙 (소모품)
- `PLATE96`: 원점 = 바닥 가운데, A1이 −X·+Y (왼쪽 뒤). 높이 20.68 mm 위가 윗면(호일 자리, `AN_plate_foil`).
- `CARTRIDGE`: 원점 = 바닥 가운데, 길이 방향 X, 1번 칸이 −X.
- `CART_HOLDER`: 원점 = 바닥 가운데.
- `PH_BASE`: 원점 = 바닥 가운데.

## 사진 텍스처
- `tools/phototex.py` + `blender/phototex.json` → `blender/tex/photo_<이름>.jpg/.json`
- 모델에서 `photo_faces(obj, "<이름>", "front"|"top"|"left"|"right"|"back")` 로 그 방향 면에 입힌다.
- 사진이 덮는 면에는 그림(라벨·아이콘·배지)을 따로 붙이지 않는다. 단 상태등(LED)은 메시로 남긴다(켜고 끄기).

## 피펫·팁 (v3에서 추가, 모듈 `pipettes.py`)
작업대 왼쪽 끝(월드 x −1.44 ~ −1.00, y −0.40 ~ 0.40)이 피펫 자리다.
| 노드 | 무엇 |
|---|---|
| `PIPETTE_8CH_10` | Eppendorf Research plus 8채널 0.5–10 µL |
| `PIPETTE_1CH_20` | Eppendorf Research plus 단일 2–20 µL (시료 20 µL를 칸마다 새 20 µL 필터 팁으로, Bio-Rad DG 설명서 Rev C §2.2). `_tips`에 자식 `_tips_filter`(흰 필터) |
| `PIPETTE_1CH_200` | Eppendorf Research plus 단일 20–200 µL (실습에서는 쓰지 않음. 겉모습은 2–20 µL와 같고 부피 숫자만 다름) |
| `PIPETTE_8CH_100` | Eppendorf Research plus 8채널 10–100 µL (오일 70 µL를 시약 통에서, droplet 40 µL를 plate로. 사진 없음) |
| `PIPETTE_STAND` | 피펫 거치대 |
| `TIPRACK_20`, `TIPRACK_200` | 팁 상자 (8줄 × 12): 20 µL 필터 팁(시료), 200 µL 팁(오일, droplet 옮기기) |
| `TIPRACK_20_tips_s1` … `_s8` | 20 µL 상자 1번 열 A–H 팁 하나씩 (시료 8칸에서 하나씩 집음 → 페이지가 숨김). 각각 자식 `_filter` |
| `TIPRACK_200_tips_c1`, `_c2` | 200 µL 상자 1·2번 열 팁 8개씩 (c1 오일, c2 droplet 옮기기에서 집음 → 페이지가 숨김) |
| `AN_TIPRACK_20_tip`, `_tip8` | 20 µL 상자 1번 열 A, H 팁 끝 (페이지가 줄 간격을 여기서 구함) |
| `AN_TIPRACK_200_tip`, `_tip2` | 1번 열 A 팁 끝, 2번 열 A 팁 끝 (페이지가 열 간격을 여기서 구함) |
| `STRIP8` | 8-strip 튜브와 거치대 (반응액을 미리 만들어 둠) |
| `STRIP8_mix1` … `_mix8` | 튜브마다 반응액 (페이지가 빨아들이면 숨김) |
| `AN_STRIP8_asp` | 1번 튜브 바닥 가까이 (팁 끝을 맞출 곳. 다른 튜브는 페이지가 `STRIP8_mix<n>` 위치로 구함) |
각 피펫(루트 원점 = 팁 끝 높이가 아닌 몸통 아래 끝 가운데, 축은 +Z 위쪽)에 다음을 둔다:
- `<피펫>_plunger` 피벗: 누름 버튼. 축(-Z)으로 내려간다. 노드 속성 `stop1_mm`, `stop2_mm`(첫째·둘째 멈춤 깊이, mm)
- `<피펫>_ejector` 피벗: 팁 빼는 버튼, 노드 속성 `eject_mm`
- `<피펫>_tips` : 끼운 팁 메시 묶음 (페이지가 보이기/숨기기)
- `<피펫>_display` : 부피 표시 창 평면(UV 0–1, 재질 이름 `screen_<피펫>_display`) — 페이지가 숫자를 그린다
- `AN_<피펫>_tip` : 팁 끝(1번 채널) 위치, `AN_<피펫>_tipN` : 8번 채널 팁 끝 (8채널만)
- 부품 id: 피펫 전체 → `pipette_8ch_10` / `pipette_8ch_100` / `pipette_1ch_20` / `pipette_1ch_200`, 팁 상자 → `tips20`(20 µL 필터 팁, hotspot `HS_tips`) / `tips200`(200 µL), 8-strip → `strip8`
- `RESERVOIR` (bench.py): 오일 시약 통(오일을 부어 8채널로 70 µL씩, DG 설명서 Rev C §2.2), 월드 (−1.12, −0.31). `RESERVOIR_oil` 오일(페이지가 부을 때 보임). `AN_reservoir_dip` = 통 가운데 오일 속, `AN_reservoir_dip8` = 8채널 1번 채널 팁 끝 자리, 부품 id `reservoir`
- `OIL_VIAL` (bench.py): droplet generation oil 7 mL 병, 월드 (−1.015, −0.36). `OIL_VIAL_oil` 오일, `OIL_VIAL_label` 라벨(로고 없음). `AN_oilvial_dip` = 병 속 오일 자리(오일 면 약 8 mm 아래), 부품 id `oil_vial` (크기는 근사, 사진 없음)
- `TIP_WASTE` (bench.py): 폐팁통, 월드 (−1.12, −0.12). `AN_tip_waste` = 팁을 빼는 자리(통 위), 부품 id `tip_waste`
