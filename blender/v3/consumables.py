# ---------------------------------------------------------------- 소모품 (v3): 실제 크기 + 연구실 사진 질감
# 노드 이름·원점·AN_*·HS_*는 CONTRACT.md 그대로. 처음 자리(작업대 앞줄)는 v2와 같다 (가스켓만 1 cm 오른쪽: 카트리지와 겹쳐서).
#
# 치수 근거 (mm)
#  - 96-well plate: 바닥 127.76 × 85.48 (ANSI/SLAS 1-2004 §4.1.1), well 간격 9.00, A1 중심 = 왼쪽 14.38·위 11.24 (같은 규격)
#    Bio-Rad ddPCR 96-Well Plate(12001925) 제품 설명서(검색 요약, _work/research/docs_sealer-cycler-plastics.json):
#    well 깊이 19.39, 입구 지름 5.60, 전체 높이 20.68(미확인 표기). skirt 아래 끝 = 윗면 − 7.5 (사진 1082: plate holder 몸체 윗면과 top 판 사이 틈)
#  - DG8 카트리지: well 간격 9 (8채널 피펫으로 넣음, DG 설명서 Rev C Table 1.2), 줄 간격 7.3·외곽 82.6 × 23.3 (설명서 p14 그림·사진 1055를 9 mm 간격으로 잼),
#    컵 높이 약 9 (사진 1058), 액체: 시료 20 µL·오일 70 µL·droplet 40 µL (DG 설명서)
#  - DG8 가스켓 115.8 × 23.1, 구멍 Ø2.0 × 24, 고리 구멍 Ø3.0 간격 85.4 × 14.2 (사진 1052, 구멍 간격 9 mm로 잼). 두께 1.0은 추정
#  - DG8 카트리지 홀더 95 × 59 (가운데 53), 높이 약 20 (사진 1046 바로 위·1048 비스듬히; 인쇄된 1·8 표시 = 63 mm로 축척,
#    Droplets/Sample/Oil 줄 표시 간격 66 px = 카트리지 줄 간격 7.3 mm로 다시 확인. 높이는 DG 설명서 p14 빈 홀더 사진 비율로도 20–23)
#    바닥은 양끝 발만 닿고 가운데 38 mm가 4 mm 들림 (DG 설명서 p14 빈 홀더 사진, 사진 1048)
#  - PX1 plate support block 118 × 77.5 × 46, 구멍 Ø8.0 (사진 1079 위·1075 정면, 구멍 간격 9 mm로 잼)
#  - PX1 sealing frame: PX1 설명서 그림 5·8E 비율로 추정 (131.5 × 89 × 22, 판 두께 1), 윗 테 6 mm는 사진 1079 아래 가장자리에
#    일부 찍힌 연구실 frame에서 비율로 잼 — 확인 필요
#  - Reader plate holder: top 131 × 91 × 3, 구멍 Ø5.3 (사진 1080, 구멍 간격 9 mm), 몸체 129 × 89.9 × 19.5 (사진 1083),
#    아래 받침 160 × 90 × 12.6 (r 15, 확인 필요), 양끝 블록·걸쇠 홈·핀 구멍 (사진 1082·1084·1080·1146·1130, 공식 분해 그림 — 자세한 근거는 _cs_plateholder),
#    모서리 기둥 25.5 (사진 1082 정면·1084 옆, top 길이 131 mm로 축척), release tab·걸쇠 (사진 1080·1084·1130, 공식 분해 그림)
#    Reader 칸(reader.py AN_rd_holder, 바닥 반지름 113.6 mm, 칸 중심보다 30 mm 앞)에 넣으면 받침 앞 모서리 끝이 칸 중심에서 103.5 mm (벽까지 약 10 mm)
import sys as _sys

CS_ASSEMBLED = "--cons-assembled" in _sys.argv   # 사진 비교 렌더 전용: plate holder top을 base에 덮고 블록을 작업대에 둔다

WELLS96 = [(-0.0495 + i * 0.009, 0.0315 - j * 0.009) for i in range(12) for j in range(8)]   # A1 = (-X, +Y)

# 실습 때 페이지가 두는 자리 (site/src/sim.js STAGE). 비교 렌더(--cons-assembled)에서만 이 자리에 두어 겹침도 확인한다.
_CS_STAGE = {"CART_HOLDER": (-0.96, -0.33), "CARTRIDGE": (-0.83, -0.335), "GASKET": (-0.72, -0.335), "PLATE96": (-0.60, -0.335),
             "PX1_BLOCK": (-0.205, -0.335), "FOIL": (-0.07, -0.345), "PX1_FRAME": (0.075, -0.345), "PH_BASE": (0.36, -0.34), "PH_TOP": (0.53, -0.36)}


def _cs_root(name, home):
    if CS_ASSEMBLED:
        x, y = _CS_STAGE[name]
        return empty(name, (x, y, 0.0))
    return empty(name, home)

CS = dict(
    PH=0.02068,              # plate 전체 높이 (well 입구 윗면)
    PDT=0.02068 - 0.0006,    # plate deck 윗면 (well 테두리가 0.6 mm 솟음)
    PDB=0.02068 - 0.0018,    # deck 아랫면
    PSK=0.02068 - 0.0075,    # skirt 아래 끝
    HH=0.020,                # DG8 홀더 높이
    HL=0.0475, HW=0.0295, HWM=0.0266, HXM=0.026,   # 홀더 반길이·끝 반폭·가운데 반폭·가운데 구간 반길이
    CZ=0.0100,               # 홀더 안 카트리지 바닥 높이 (남색 판 윗면)
    CT=0.0020, CTOP=0.0110,  # 카트리지 바닥판 두께, 컵 윗면
    ROWY=0.0073,             # 카트리지 줄 간격
    BH=0.046,                # PX1 블록 높이
    PHB=0.0195, PHT=0.0270,  # plate holder base 몸체 윗면, top 판 아랫면
    PIN_X0=0.0395, PIN_Z0=0.0185, PIN_TILT=21.0,   # 홀더 고리 핀 뿌리(홈 안)와 기울기(°) — 사진 1049
    GT=0.0010,               # 가스켓 두께 (추정)
)


def _cs_gk(s):
    """홀더에 건 가스켓의 가운데 면 모양. s = 가운데에서 잰 길이(펴진 가스켓의 |x|) → (x, z, 기울기).
    카트리지 컵 윗면(z 0)에 얹혀 있다가 컵이 끝나는 36 mm부터 홀더 끝 띠(1 mm 낮음)로 내려앉고,
    46 mm(홀더 끝 홈)에서 반지름 4 mm로 45° 꺾여 끝이 아래로 늘어진다 (DG 설명서 p16 가스켓 건 사진의 늘어진 끝)."""
    S0, S1, S2, SAG, R, TH = 0.036, 0.039, 0.046, 0.0010, 0.004, math.radians(45)
    if s <= S0:
        return s, 0.0, 0.0
    if s <= S1:
        u = (s - S0) / (S1 - S0)
        return s, -SAG * (3 * u * u - 2 * u ** 3), math.atan(SAG * (6 * u - 6 * u * u) / (S1 - S0))
    if s <= S2:
        return s, -SAG, 0.0
    La = R * TH
    if s <= S2 + La:
        p = (s - S2) / R
        return S2 + R * math.sin(p), -SAG - R * (1 - math.cos(p)), p
    q = s - S2 - La
    return S2 + R * math.sin(TH) + q * math.cos(TH), -SAG - R * (1 - math.cos(TH)) - q * math.sin(TH), TH


def add_lathe(bm, prof, cx, cy, seg=20):
    """(반지름, 높이) 단면을 z축으로 돌린 얇은 면 (v2와 같은 도구, 다른 모듈이 쓸 수 있어 남겨 둠)."""
    rings = []
    for r, z in prof:
        rings.append([bm.verts.new((cx + r * math.cos(2 * math.pi * k / seg), cy + r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            k2 = (k + 1) % seg
            bm.faces.new((a[k], a[k2], b[k2], b[k]))


def holes(bm_or_none, pts, r, z0, z1, seg=20):
    bm = bmesh.new()
    for x, y in pts:
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=z1 - z0, matrix=Matrix.Translation((x, y, (z0 + z1) / 2)))
    return from_bm(bm, "cut")


def _cs_lathe_bm(bm, prof, cx, cy, seg=16, z_rot=0.0):
    """닫힌 (r, z) 단면을 돌려 bm에 더한다 (r=0 점은 축 위 한 점). 여러 개를 한 메시로 모을 때."""
    n = len(prof)
    axis = {i: bm.verts.new((cx, cy, z)) for i, (r, z) in enumerate(prof) if r < 1e-7}
    rings = []
    for k in range(seg):
        a = z_rot + 2 * math.pi * k / seg
        ca, sa = math.cos(a), math.sin(a)
        rings.append([axis[i] if i in axis else bm.verts.new((cx + r * ca, cy + r * sa, z)) for i, (r, z) in enumerate(prof)])
    for k in range(seg):
        A, Bq = rings[k], rings[(k + 1) % seg]
        for i in range(n):
            j = (i + 1) % n
            if i in axis and j in axis:
                continue
            vs = []
            for v in (A[i], A[j], Bq[j], Bq[i]):
                if v not in vs:
                    vs.append(v)
            bm.faces.new(vs)


def _cs_lathes(name, items, m=None, seg=16):
    """items = [(prof, cx, cy), ...] 를 한 메시로."""
    bm = bmesh.new()
    for prof, cx, cy in items:
        _cs_lathe_bm(bm, prof, cx, cy, seg)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def _cs_merge(name, parts, parent=None):
    """여러 메시 객체를 재질을 지키며 한 메시로 합친다 (그리기 횟수 줄이기)."""
    bm = bmesh.new()
    mats = []
    for o in parts:
        me = o.data
        mw = o.matrix_basis.copy()
        idx = []
        first = next((m for m in me.materials if m is not None), None)
        for m in me.materials:
            m = m or first                    # 불리언 자르개에서 온 빈 재질 칸은 첫 재질로
            if m is None:
                idx.append(0)
                continue
            names = [x.name for x in mats]
            if m.name not in names:
                mats.append(m)
            idx.append([x.name for x in mats].index(m.name))
        vs = [bm.verts.new(mw @ v.co) for v in me.vertices]
        for p in me.polygons:
            try:
                f = bm.faces.new([vs[i] for i in p.vertices])
            except ValueError:
                continue
            f.material_index = idx[p.material_index] if idx else 0
        bpy.data.objects.remove(o, do_unlink=True)
    bm.normal_update()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    return link(bpy.data.objects.new(name, me), parent)


def _cs_tri(o):
    """불리언이 만든 큰 다각형(구멍 수십 개 둘레)을 삼각형으로 나눈다 (내보낼 때·음영 깨짐 방지)."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    big = [f for f in bm.faces if len(f.verts) > 4]
    if big:
        bmesh.ops.triangulate(bm, faces=big, quad_method="BEAUTY", ngon_method="BEAUTY")
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()
    return o


def _cs_corner_cut(x, y, size):
    """(x, y) 모서리를 45°로 깎을 자르개."""
    c = box("cut", -size, size, -size, size, -0.1, 0.1)
    c.data.transform(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.pi / 4, 4, "Z"))
    return c


def _cs_mats():
    M["csHolder"] = mat("csHolderWhite", "#E9E8E0", 0.42)          # 홀더 흰 플라스틱 (사진 1048 옆면 #E8E9E0)
    M["csNavy"] = mat("csNavyPlate", "#26314A", 0.35, 0.5)          # 홀더 안 남색 판
    M["csRubber"] = mat("rubberOrange", "#C9461E", 0.85)            # 가스켓 (사진 1052 #EA7041; 미리보기가 밝게 나와 짙게)
    # 카트리지 투명 PC: 공용 'clearPlastic'(alpha 0.32)을 그대로 쓴다. 페이지(scene3d.js)가 이 이름만 보고
    # 맑은 플라스틱 보정(roughness 0.12, 반사 1.2, 양면)을 해 준다. 예전 cartClear(alpha 0.07)는 페이지에서 거의 안 보였다.
    M["csClear"] = M["clear"]
    # plate도 공용 'plastic96'을 쓴다: 페이지가 이 이름만 보고 양면·opacity 0.42·맑은 반사로 고쳐 준다 (예전 'plateClear'는 한쪽 면만 그려짐)
    M["csPlate"] = M["plate"]
    M["csBlock"] = mat("blockAnod", "#C8C7C0", 0.5, 0.25)           # PX1 블록 (밝은 회색 아노다이징, 사진 1077)
    M["csBlockHole"] = mat("blockHole", "#45443F", 0.7, 0.2)
    M["csSteel"] = mat("csSteel", "#A9ACAE", 0.34, 0.9)             # frame·latch (브러시드 스테인리스, 사진 1079 아래·1080 걸쇠·1084 스프링 판)
    M["csBlack"] = mat("phBaseBlack", "#18181B", 0.55, 0.15)        # plate holder base (검은 아노다이징)
    M["csTab"] = mat("phTabBlack", "#232428", 0.8)                  # release tab (사진 1080 윗면 #3E3F46은 거친 무늬 반사 포함, 옆면은 더 검음)


# ---------------------------------------------------------------- DG8 카트리지 홀더
def _cs_holder():
    HH, HL, HW, HWM, HXM, CZ = CS["HH"], CS["HL"], CS["HW"], CS["HWM"], CS["HXM"], CS["CZ"]
    hr = _cs_root("CART_HOLDER", (-0.88, -0.33, 0))
    anchor("holder_cart", (0, 0, CZ), hr)                       # 카트리지 바닥이 남색 판 위
    anchor("holder_gasket", (0, 0, CZ + CS["CTOP"]), hr)        # 가스켓 가운데 아랫면 = 컵 윗면 (z는 _cs_gasket이 늘어진 끝 높이만큼 내림)
    body = prism("cs_hbody", rrect(-HL, HL, -HW, HW, 0.004, 8), 0.0, HH, M["csHolder"])
    for sy in (-1, 1):                                          # 가운데(누르는 곳)는 양옆이 2.9 mm 들어감 (사진 1046)
        y0 = sy * HWM
        boolean(body, prism("cut", rrect(-HXM, HXM, min(y0, sy * 0.05), max(y0, sy * 0.05), 0.002, 4), -0.01, 0.1))
    # 카트리지 자리: 윗면 창(±34 × ±11.6), 끝 컵 자리 반원, 안쪽 아래로 넓은 자리(카트리지 판이 끝 띠 밑으로 들어감)
    boolean(body, prism("cut", rrect(-0.034, 0.034, -0.0116, 0.0116, 0.0015, 4), CZ - 0.0016, 0.1))
    ends = []
    for sx in (-1, 1):
        for y, r in ((CS["ROWY"], 0.0042), (0.0, 0.0031), (-CS["ROWY"], 0.0042)):
            ends.append((sx * 0.0315, y, r))
    bm = bmesh.new()
    for x, y, r in ends:
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r, radius2=r, depth=0.1, matrix=Matrix.Translation((x, y, CZ + 0.05)))
    boolean(body, from_bm(bm, "cut"))
    boolean(body, box("cut", -0.0385, 0.0458, -0.0122, 0.0122, CZ - 0.0016, CZ + CS["CT"] + 0.0007))
    # 누르는 곳 창 (사진 1046: 창 양옆 들어간 자리, 깊이 6 mm)
    for sy in (-1, 1):
        boolean(body, prism("cut", rrect(-0.016, 0.016, min(sy * 0.0128, sy * 0.0238), max(sy * 0.0128, sy * 0.0238), 0.0025, 4), HH - 0.006, 0.1))
    # 바닥: 양끝만 발처럼 닿고 가운데 38 mm는 4 mm 들려 있음 (공식 빈 홀더 사진 DG manual p14, 사진 1048 앞쪽 긴 옆면 아래)
    boolean(body, box("cut", -0.019, 0.019, -0.1, 0.1, -0.01, 0.004))
    # 양끝 가스켓 고리 홈 (사진 1046·1048: 끝 띠 가운데가 1.5 mm 들어가고 고리 핀 2개가 홈 안에 누움)
    for sx in (-1, 1):
        x0, x1 = sorted((sx * 0.0460, sx * 0.06))
        boolean(body, box("cut", x0, x1, -0.0115, 0.0115, -0.01, 0.1))
        x0, x1 = sorted((sx * 0.0395, sx * 0.06))
        for py in (-0.0070, 0.0070):
            boolean(body, box("cut", x0, x1, py - 0.0021, py + 0.0021, HH - 0.0032, 0.1))
    # 반쪽으로 나눔 (가운데를 누르면 x로 ±4.5 mm 벌어짐 — 페이지가 HOLDER_L/R을 움직임)
    right = body.copy()
    right.data = body.data.copy()
    link(right)
    boolean(body, box("cut", -0.0002, 0.1, -0.1, 0.1, -0.1, 0.1))
    boolean(right, box("cut", -0.1, 0.0002, -0.1, 0.1, -0.1, 0.1))
    body.name, right.name = "HOLDER_L", "HOLDER_R"
    body.data.name, right.data.name = "HOLDER_L", "HOLDER_R"
    for h in (body, right):
        bevel(h, 0.0006, 2, 40)
        smooth(h, 40)
        photo_faces(h, "cons_holder_top", "top", normal_min=0.8, rough=0.42, keep=lambda c: c.z > CZ + 0.003)
        h.parent = hr
    # 고리 핀: 홈 바닥에서 시작해 바깥·위로 비스듬히 솟은 둥근 핀. 끝이 윗면보다 약 3 mm 높고 홀더 끝 밖으로 1.3 mm 나옴
    #   (사진 1049: 두 끝 모두 핀이 윗면 위로 솟고 끝 모서리 밖으로 삐져나옴. DG 설명서 p16 가스켓 건 사진: 핀이 가스켓 구멍을 뚫고 위로 나옴)
    for sx, half in ((-1, body), (1, right)):
        pins = []
        for py in (-0.0070, 0.0070):
            bm = bmesh.new()
            prof = [(0.0, 0.0), (0.00125, 0.0003), (0.0013, 0.0082), (0.0008, 0.0097), (0.0, 0.0100)]
            _cs_lathe_bm(bm, prof, 0, 0, 14)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
            pin = from_bm(bm, f"HOLDER_pin{'LR'[sx > 0]}{0 if py < 0 else 1}", M["csHolder"])
            rot = Matrix.Rotation(math.radians(90 - CS["PIN_TILT"]) * sx, 4, "Y")    # +Z 축 → 바깥(±X)으로 눕히고 위로 21°
            pin.data.transform(Matrix.Translation((sx * CS["PIN_X0"], py, CS["PIN_Z0"])) @ rot)
            smooth(pin, 50)
            pins.append(pin)
        pm = _cs_merge(f"HOLDER_pins_{'LR'[sx > 0]}", pins, half)
        smooth(pm, 50)
    # 남색 판(가운데 금속판): 사진에서 낮은 면 축척으로 편 질감을 입힘
    nv = prism("HOLDER_plate", rrect(-0.0350, 0.0350, -0.0114, 0.0114, 0.0012, 4), CZ - 0.0015, CZ, M["csNavy"])
    bevel(nv, 0.0003, 1, 40)
    photo_faces(nv, "cons_holder_navy", "top", normal_min=0.8, rough=0.35, keep=lambda c: c.z > CZ - 0.0003)
    nv.parent = hr
    # 로고 자리: 사진에서 지운 곳에 단순 배지
    logo_badge("HOLDER_badge", 0.019, (0.0335, 0.0207, HH + 0.0002), (1, 0, 0), (0, 1, 0), right)
    hotspot("holder", (0, 0, 0.03), hr)
    return hr


# ---------------------------------------------------------------- DG8 카트리지
def _cs_cartridge():
    CT, TOP, RY = CS["CT"], CS["CTOP"], CS["ROWY"]
    cr = _cs_root("CARTRIDGE", (-0.74, -0.335, 0))      # 원점 = 바닥, x 0 = well 8개의 가운데 (홀더 가운데에 옴)
    # 바닥판: 1번 쪽(-X)은 짧고 가운데가 1.7 mm 튀어나옴, 8번 쪽(+X)은 긴 손잡이(설명서 p14 그림, 사진 1055)
    base = prism("cs_cbase", rrect(-0.0360, 0.0449, -0.01165, 0.01165, 0.0010, 4), 0.0, CT, M["csClear"])
    boolean(base, prism("cut", rrect(-0.0377, -0.0355, -0.0080, 0.0065, 0.0006, 3), 0.0, CT), "UNION")
    boolean(base, _cs_corner_cut(-0.0360, 0.01165, 0.0018))                      # 방향 표시: 왼쪽 위 모서리
    bevel(base, 0.0003, 1, 40)
    # 컵 24개: 바깥 원통 + 안쪽 깔때기(바닥 가운데 작은 구멍) — 사진 1054·1057
    cups = []
    for key, y, ro, ri, zf, rh in (("d", RY, 0.0040, 0.0032, 0.0050, 0.0006), ("s", 0.0, 0.0029, 0.0021, 0.0055, 0.0005),
                                   ("o", -RY, 0.0040, 0.0032, 0.0050, 0.0006)):
        prof = [(ro, CT), (ro, TOP - 0.0004), (ro - 0.0003, TOP), (ri + 0.0002, TOP), (ri, TOP - 0.0003), (ri, zf), (rh, CT + 0.0007), (rh, CT)]
        for i in range(8):
            cups.append((prof, -0.0315 + 0.009 * i, y))
    cw = _cs_lathes("cs_cups", cups, M["csClear"], seg=16)
    body = _cs_merge("CART_body", [base, cw], cr)
    smooth(body, 45)
    # 액체 (페이지가 보이기·높이를 바꿈): 원점 = 깔때기 바닥, 높이(z) 줄이면 바닥 쪽으로 줄어듦
    for key, y, ri, zf, rh, vol, m in (("s", 0.0, 0.0021, 0.0055, 0.0005, 20, M["sample"]), ("o", -RY, 0.0032, 0.0050, 0.0006, 70, M["oil"]),
                                       ("d", RY, 0.0032, 0.0050, 0.0006, 40, M["drop"])):
        zb = CT + 0.0007
        hf = zf - zb
        vcone = math.pi * hf / 3 * (ri * ri + ri * rh + rh * rh)
        v = vol * 1e-9
        if v <= vcone:                       # 깔때기 안에서 끝남: 이분법
            lo, hi = 0.0, hf
            for _ in range(40):
                mid = (lo + hi) / 2
                rm = rh + (ri - rh) * mid / hf
                (lo, hi) = (mid, hi) if math.pi * mid / 3 * (rm * rm + rm * rh + rh * rh) < v else (lo, mid)
            lvl, rl = lo, rh + (ri - rh) * lo / hf
            prof = [(0.0, 0.0), (rh - 0.0001, 0.0), (rl - 0.0001, lvl), (0.0, lvl)]
        else:
            lvl = hf + (v - vcone) / (math.pi * ri * ri)
            prof = [(0.0, 0.0), (rh - 0.0001, 0.0), (ri - 0.0001, hf), (ri - 0.0001, lvl), (0.0, lvl)]
        for i in range(8):
            o = lathe(f"CART_{key}{i + 1}", prof, 0, 0, 12, m)
            smooth(o, 60)
            o.location = (-0.0315 + 0.009 * i, y, zb)
            o.parent = cr
            if CS_ASSEMBLED:
                o.hide_render = True
    hotspot("cartridge", (0, 0, 0.02), cr)
    return cr


# ---------------------------------------------------------------- DG8 가스켓
def _cs_gasket():
    # 홀더에 건 모양으로 굳혀 둔다 (양끝 고리 구멍이 핀에 걸리고 끝이 홀더 끝 밖으로 늘어짐).
    # 원점 = 늘어진 끝의 가장 낮은 곳 → 작업대에 두면 끝이 바닥에 닿고 가운데가 살짝 떠 있는 고무 띠 모양,
    # 홀더에 걸면(AN_holder_gasket) 가운데 아랫면이 컵 윗면에 닿는다.
    T = CS["GT"]
    gr = _cs_root("GASKET", (-0.63, -0.335, 0))
    g = prism("GASKET_sheet", rrect(-0.0579, 0.0579, -0.01155, 0.01155, 0.0012, 4), 0.0, T, M["csRubber"])
    pts = [(-0.0315 + 0.009 * i, y) for y in (CS["ROWY"], 0.0, -CS["ROWY"]) for i in range(8)]
    bevel(g, 0.0002, 1, 40)
    boolean(g, holes(None, pts, 0.0010, -0.01, 0.01, seg=10))
    boolean(g, holes(None, [(sx * 0.0427, sy * 0.0071) for sx in (-1, 1) for sy in (-1, 1)], 0.0015, -0.01, 0.01, seg=12))
    # 꺾이는 곳을 매끈하게 휘도록 길이 방향으로 잘라 둔다 (고리 구멍 41–44 mm는 피함)
    bm = bmesh.new()
    bm.from_mesh(g.data)
    for x in (0.0362, 0.0370, 0.0378, 0.0386, 0.0465, 0.0470, 0.0476, 0.0482, 0.0488, 0.0494, 0.0505, 0.0520, 0.0540, 0.0560):
        for sx in (-1, 1):
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-7,
                                   plane_co=(sx * x, 0, 0), plane_no=(1, 0, 0))
    bm.to_mesh(g.data)
    bm.free()
    _cs_tri(g)
    me = g.data
    flat = [v.co.copy() for v in me.vertices]            # 펴진 모양 (작업대 위에 놓인 가스켓, 바닥 z 0)
    for v in me.vertices:
        x, y, z = v.co
        sg = 1.0 if x >= 0 else -1.0
        X, Zc, th = _cs_gk(abs(x))
        t = z - T / 2
        v.co = (sg * (X + t * math.sin(th)), y, T / 2 + Zc + t * math.cos(th))
    D = -min(v.co.z for v in me.vertices)
    for v in me.vertices:
        v.co.z += D
    me.update()
    smooth(g, 40)
    # 모양 키(glTF morph target) 'flat': 기본은 홀더에 건 모양, weight 1이면 작업대 위에 평평하게 놓인 모양.
    #   페이지가 쓰지 않으면 아무 변화 없음. 쓰려면 작업대 위일 때 GASKET_sheet의 morphTargetInfluences[dict['flat']] = 1,
    #   홀더에 걸 때(AN_holder_gasket) 0 으로 바꾼다.
    g.shape_key_add(name="Basis", from_mix=False)
    sk = g.shape_key_add(name="flat", from_mix=False)
    for d, co in zip(sk.data, flat):
        d.co = co
    sk.value = 0.0
    g.parent = gr
    an = bpy.data.objects.get("AN_holder_gasket")
    if an:
        an.location.z = CS["CZ"] + CS["CTOP"] - D           # 가운데 아랫면(원점 위 D)이 컵 윗면에
    CS["GD"] = D
    hotspot("gasket", (0, 0, D + T + 0.003), gr)
    return gr


# ---------------------------------------------------------------- 96-well plate (semi-skirted)
def _cs_plate():
    PH, DT, DB, SK = CS["PH"], CS["PDT"], CS["PDB"], CS["PSK"]
    pr = _cs_root("PLATE96", (-0.40, -0.335, 0))
    anchor("plate_foil", (0, 0, PH), pr)
    X, Y = 0.12776 / 2, 0.08548 / 2
    fr = prism("PLATE_frame", rrect(-X, X, -Y, Y, 0.0025, 6), SK, DT, M["csPlate"])
    boolean(fr, prism("cut", rrect(-X + 0.0010, X - 0.0010, -Y + 0.0010, Y - 0.0010, 0.0016, 6), SK - 0.01, DB))
    boolean(fr, _cs_corner_cut(-X, Y, 0.0032))                               # A1 모서리 (방향 표시)
    bevel(fr, 0.0003, 1, 40)
    boolean(fr, holes(None, WELLS96, 0.0029, DB - 0.001, DT + 0.001, seg=12))
    _cs_tri(fr)
    smooth(fr, 35)
    # well: 바깥 원뿔 + 안쪽 (깊이 19.39, 입구 Ø5.60)
    zi = PH - 0.01939
    prof = [(0.0, 0.0), (0.00135, 0.0003), (0.0030, 0.0133), (0.00305, DB), (0.00335, DT + 0.0001), (0.00325, PH),
            (0.0028, PH), (0.0026, 0.0133), (0.00175, 0.0048), (0.0, zi)]
    wells = _cs_lathes("PLATE_wells", [(prof, x, y) for x, y in WELLS96], M["csPlate"], seg=12)
    smooth(wells, 60)
    for o in (fr, wells):
        o.parent = pr
    hotspot("plate", (0, 0, 0.03), pr)
    return pr


# ---------------------------------------------------------------- pierceable foil
def _cs_foil():
    fo = _cs_root("FOIL", (-0.26, -0.335, 0))
    fs = prism("FOIL_sheet", rrect(-0.0629, 0.0629, -0.04175, 0.04175, 0.0020, 4), 0.0, 0.00015, M["foilTex"])
    uv = fs.data.uv_layers.new(name="UVMap")
    for poly in fs.data.polygons:
        for li in poly.loop_indices:
            co = fs.data.vertices[fs.data.loops[li].vertex_index].co
            uv.data[li].uv = ((co.x + 0.06388) / 0.12776, (co.y + 0.04274) / 0.08548)
    fs.parent = fo
    hotspot("foil", (0, 0, 0.01), fo)
    return fo


# ---------------------------------------------------------------- PX1 plate support block
def _cs_block():
    BH = CS["BH"]
    br = _cs_root("PX1_BLOCK", (-0.40, -0.06, 0.054))      # 처음 자리: v2처럼 PX1 드로어 안
    blk = prism("PX1_BLOCK_body", rrect(-0.0590, 0.0590, -0.03875, 0.03875, 0.0050, 8), 0.0, BH, M["csBlock"])
    bevel(blk, 0.0006, 1, 40)
    prof = [(0.0, BH - 0.0215), (0.0040, BH - 0.0145), (0.0040, BH + 0.005), (0.0, BH + 0.005)]   # 원뿔 바닥 (사진 1079), plate well 끝보다 깊게
    boolean(blk, _cs_lathes("cut", [(prof, x, y) for x, y in WELLS96], None, seg=16))
    _cs_tri(blk)
    smooth(blk, 35)
    # 구멍 안쪽은 조금 어둡게 (사진 1079: 구멍 속 그늘)
    _cs_fix_slots(blk)
    me = blk.data
    me.materials.append(M["csBlockHole"])
    hole = len(me.materials) - 1
    for p in me.polygons:       # 구멍 벽·바닥 (바깥 옆면·윗면 제외)
        if BH - 0.022 < p.center.z < BH - 0.0007 and p.normal.z > -0.5 and abs(p.center.x) < 0.0545 and abs(p.center.y) < 0.0356:
            p.material_index = hole
    blk.parent = br
    hotspot("block", (0, 0, 0.05), br)
    return br


# ---------------------------------------------------------------- PX1 sealing frame (스테인리스 열린 틀)
def _cs_frame():
    FH = 0.022
    sr = _cs_root("PX1_FRAME", (-0.12, -0.335, 0))
    fm = prism("PX1_FRAME_body", rrect(-0.06575, 0.06575, -0.0446, 0.0446, 0.0025, 6), 0.0, FH, M["csSteel"])
    boolean(fm, prism("cut", rrect(-0.06475, 0.06475, -0.0436, 0.0436, 0.0016, 6), -0.01, FH - 0.0008))   # 벽 1 mm
    # 윗 테 6 mm: 사진 1079 아래 가장자리에 찍힌 연구실 frame(서랍 안, 일부만 보임)에서 테 폭 / 보이는 변 길이 ≈ 0.077
    #   → 짧은 변(89)이면 6.9, 긴 변이면 10 mm. 설명서 그림 5는 약 5 mm. 그 사이 값 (확인 필요)
    boolean(fm, prism("cut", rrect(-0.05975, 0.05975, -0.0385, 0.0385, 0.0015, 6), -0.01, 0.1))
    bevel(fm, 0.0003, 1, 40)
    smooth(fm, 30)
    fm.parent = sr
    hotspot("frame", (0, -0.046, 0.024), sr)
    return sr


# ---------------------------------------------------------------- Reader plate holder (base + top)
def _cs_plateholder():
    PHB, PHT = CS["PHB"], CS["PHT"]
    hb = _cs_root("PH_BASE", (0.40, -0.33, 0))
    anchor("ph_plate", (0, 0, PHB - CS["PSK"]), hb)    # plate skirt가 몸체 윗면에 얹힘
    anchor("ph_top", (0, 0, PHT), hb)                  # top 판 아랫면 = plate 윗면
    # 아래 받침(plinth): 160 × 90, 모서리 r 15 (확인 필요 — 자로 재면 끝남).
    #   사진마다 다르게 나온다. 작업대 위 사진: 1082 정면(top 앞 모서리 1146 px = 131 mm, 원근 보정 → 약 154),
    #   1080 위(받침 끝이 top 끝보다 약 9 mm 더 나감 → 약 156), 1084 끝 정면(받침 곧은 옆면이 top 끝(±65.5)까지 오고 그 뒤로 둥글게 닫힘).
    #   Reader 칸 안 사진: 1146(well 간격 9 mm로 축척, 받침이 더 낮은 것 보정 → 약 162), 1130(약 167, 칸의 검은 부분이 섞였을 수 있음).
    #   공식 분해 그림(Reader 설명서 p14 Fig. 2)은 받침/top 비 1.3이지만 그림이라 비율만 참고. 그 가운데 값 160을 쓴다.
    #   폭 90: 사진 1084(top 폭 91과 거의 같음). 모서리 r 15: 1084·1082에서 둥근 끝이 보이는 깊이(약 15–18 mm)와 1146(약 12).
    b = prism("PH_BASE_body", rrect(-0.0800, 0.0800, -0.0450, 0.0450, 0.015, 10), 0.0, 0.0126, M["csBlack"])
    # 몸체 129 × 89.9 (사진 1083: 몸체 앞면 1141 px, top 131 mm = 1166 px)
    boolean(b, prism("cut", rrect(-0.0645, 0.0645, -0.04495, 0.04495, 0.0030, 6), 0.0, PHB), "UNION")
    # 끝 블록: 몸체 양끝에서 5.5 mm 더 나온 낮은 턱 (앞뒤로는 7 mm 들어감). 사진 1082(앞 기둥 뒤로 한 칸 더 나온 검은 블록),
    #   1084(끝에서 보면 몸체 끝이 폭 전체를 막고 가운데만 걸쇠 홈), 공식 분해 그림(받침 위 양끝 블록)
    #   끝에서 본 사진 1084: 끝 블록 양옆(폭 약 8 mm)은 top 판 바로 밑(약 25 mm)까지 솟고, 가운데는 몸체 높이, 그 사이에 걸쇠 홈.
    #   plate(±63.9 × ±42.7)와 겹치지 않게 솟은 부분은 몸체 끝(±64.5) 바깥에만 둔다.
    for sx in (-1, 1):
        x0, x1 = sorted((sx * 0.0600, sx * 0.0700))
        boolean(b, prism("cut", rrect(x0, x1, -0.0410, 0.0410, 0.0030, 4), 0.0, PHB), "UNION")
        x0, x1 = sorted((sx * 0.0645, sx * 0.0700))
        for sy in (-1, 1):
            y0, y1 = sorted((sy * 0.0330, sy * 0.0410))
            boolean(b, prism("cut", rrect(x0, x1, y0, y1, 0.0012, 3), 0.0, 0.0250), "UNION")
    for sx in (-1, 1):                                  # 모서리 기둥 (top이 얹히는 곳, plate 바깥쪽 얇은 벽)
        for sy in (-1, 1):
            x0, x1 = sorted((sx * 0.0565, sx * 0.0645))
            y0, y1 = sorted((sy * 0.0430, sy * 0.04495))
            boolean(b, box("cut", x0, x1, y0, y1, PHB - 0.001, 0.0255), "UNION")
    for sy in (-1, 1):                                  # 앞·뒤 긴 홈 (사진 1082·1083, 공식 분해 그림)
        y0, y1 = sorted((sy * 0.0430, sy * 0.050))
        boolean(b, box("cut", -0.055, 0.055, y0, y1, 0.0050, 0.0115))
    # 끝 블록 가운데 걸쇠 홈 (사진 1084: y 약 −11.7…+10.5, 받침 윗면까지; 1146: 홈 바닥에 둥근 구멍).
    #   +쪽은 2 mm 더 넓혀 내려 고정한 tab 쐐기 아랫면이 끝 블록에 묻히지 않게 함
    for sx in (-1, 1):
        x0, x1 = sorted((sx * 0.0655, sx * 0.09))
        boolean(b, box("cut", x0, x1, -0.0105, 0.0125, 0.0126, 0.05))
    bevel(b, 0.0007, 1, 40)
    boolean(b, holes(None, WELLS96, 0.0036, 0.0058, 0.03, seg=10))   # well이 들어가는 구멍 (plate well 끝 6.3 mm보다 깊게)
    # 양끝 귀의 둥근 구멍 (걸쇠 홈 바닥): 사진 1146에서 중심 ±72 mm(foil 높이 축척) → 귀가 8 mm 낮은 것 보정 ±74, 뒤로 3 mm, 지름 약 7
    boolean(b, holes(None, [(-0.074, 0.003), (0.074, 0.003)], 0.0035, 0.006, 0.02, seg=20))
    _cs_tri(b)
    smooth(b, 35)
    b.parent = hb
    # 번호 표시: top을 덮어도 가려지지 않는 몸체 앞면 긴 홈 바로 앞 (예전 (0, 0, 0.030)은 덮은 top 윗면 속에 묻혔음)
    hotspot("plateholder", (0, -0.0485, 0.0085), hb)

    ht = _cs_root("PH_TOP", (0.58, -0.33, 0))
    TT = 0.0030
    t = prism("PH_TOP_body", rrect(-0.0655, 0.0655, -0.0455, 0.0455, 0.0030, 6), 0.0, TT, M["csSteel"])
    bevel(t, 0.0004, 1, 40)
    boolean(t, holes(None, WELLS96, 0.00265, -0.01, 0.01, seg=12))
    _cs_tri(t)
    smooth(t, 30)
    photo_faces(t, "cons_phtop", "top", normal_min=0.8, rough=0.36, keep=lambda c: c.z > TT - 0.0002)
    pm = bpy.data.materials.get("photo_cons_phtop")
    if pm:   # 금속성을 낮춰야 인쇄된 A–H·1–12가 사진처럼 검게 보인다 (0.55에서는 반사에 묻혀 회색)
        pm.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 0.2
    t.parent = ht
    # 양끝 스프링 걸쇠 (스테인리스 띠, 사진 1080: 폭 7.2 mm(y −8.3…−1.1), top 끝에서 12 mm 나옴)
    #   → 끝에서 아래로 꺾여 tab 밑에서 안쪽으로 접힌 납작한 스프링 판 두 겹 (사진 1084: 폭 약 20 mm, top 윗면에서 8.5–12 mm 아래)
    #   판은 받침 끝 블록의 걸쇠 홈 위에 걸린다
    parts = []
    ZS = TT - 0.0120                                     # 스프링 판 아랫면 (top 윗면에서 12 mm 아래)
    for sx in (-1, 1):
        x0, x1 = sorted((sx * 0.0620, sx * 0.0775))
        parts.append(box("cs_l", x0, x1, -0.0083, -0.0011, TT, TT + 0.0008, M["csSteel"]))
        x0, x1 = sorted((sx * 0.0762, sx * 0.0775))
        parts.append(box("cs_l", x0, x1, -0.0083, -0.0011, ZS, TT + 0.0008, M["csSteel"]))
        for z0 in (ZS, ZS + 0.0016):                     # 두 겹
            x0, x1 = sorted((sx * 0.0665, sx * 0.0775))
            parts.append(box("cs_l", x0, x1, -0.0085, 0.0075, z0, z0 + 0.0007, M["csSteel"]))
    la = _cs_merge("PH_TOP_latch", parts, ht)
    smooth(la, 30)
    # release tab (검은 손잡이): 처음 상태 = 위(Up). 페이지가 4 mm 내려 고정
    #   아랫면은 쐐기 (사진 1084: 걸쇠 쪽(y −1.5)이 낮고 반대쪽(y +25)이 약 5 mm 높음)
    for k, sx in enumerate((-1, 1)):
        x0, x1 = sorted((sx * 0.0665, sx * 0.0790))
        # 윗면: 내려 고정했을 때 top 윗면보다 약 3 mm 위 (사진 1082 정면에서 잰 값) → 처음(Up) 상태는 4 mm 더 위
        prof = [(-0.0015, -0.0060), (0.0253, -0.0012), (0.0253, TT + 0.0070), (-0.0015, TT + 0.0070)]
        bm = bmesh.new()
        vs = [[bm.verts.new((x, y, z)) for y, z in prof] for x in (x0, x1)]
        bm.faces.new(vs[0][::-1])
        bm.faces.new(vs[1])
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((vs[0][i], vs[0][j], vs[1][j], vs[1][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        tab = from_bm(bm, f"PH_TAB{k}", M["csTab"])
        bevel(tab, 0.0008, 2, 40)
        smooth(tab, 40)
        tab.parent = ht
        if CS_ASSEMBLED:
            tab.location.z -= 0.004
    hotspot("plateholder_top", (0, 0, 0.012), ht)
    if CS_ASSEMBLED:
        ht.parent = hb
        ht.location = (0, 0, PHT)
    return hb, ht


def _cs_fix_slots(o):
    """불리언이 남긴 빈 재질 칸(None)을 없애고 그 면은 첫 재질로 (glTF 기본 회색 방지)."""
    me = o.data
    mats = list(me.materials)
    if None not in mats:
        return 0
    keep = [m for m in mats if m is not None]
    if not keep:
        return 0
    remap = [keep.index(m) if m is not None else 0 for m in mats]
    idx = [remap[p.material_index] if p.material_index < len(remap) else 0 for p in me.polygons]
    me.materials.clear()
    for m in keep:
        me.materials.append(m)
    me.polygons.foreach_set("material_index", idx)
    me.update()
    return 1


def build_consumables():
    _cs_mats()
    roots = [_cs_holder(), _cs_cartridge(), _cs_gasket(), _cs_plate(), _cs_foil(), _cs_block(), _cs_frame()]
    roots += list(_cs_plateholder())
    fixed, tris, per = 0, 0, {}
    for r in roots:
        for o in [r] + list(r.children_recursive):
            if o.type == "MESH":
                fixed += _cs_fix_slots(o)
                n = sum(len(p.vertices) - 2 for p in o.data.polygons)
                tris += n
                per[r.name] = per.get(r.name, 0) + n
    print(f"CONSUMABLES slots fixed {fixed}, triangles {tris}", per)
    if "--cons-loaded" in _sys.argv:          # 확인 렌더 전용: 기준점(AN_*)에 끼워 맞춘 모습 (페이지 실습 상태)
        N = bpy.data.objects
        for child, parent, an in (("CARTRIDGE", "CART_HOLDER", "holder_cart"), ("GASKET", "CART_HOLDER", "holder_gasket"),
                                  ("PLATE96", "PH_BASE", "ph_plate"), ("FOIL", "PLATE96", "plate_foil"), ("PH_TOP", "PH_BASE", "ph_top")):
            N[child].parent = N[parent]
            N[child].location = N["AN_" + an].location.copy()
        for o in N["CARTRIDGE"].children:
            o.hide_render = False
        if "AN_rd_holder" in N and "READER" in N:   # --only reader consumables 일 때: Reader 칸에 넣고 문을 연 모습
            N["PH_BASE"].parent = N["READER"]
            N["PH_BASE"].location = N["AN_rd_holder"].location.copy()
            if "RD_door" in N and "AN_rd_door_open" in N:
                N["RD_door"].location = N["AN_rd_door_open"].location.copy()


# 사진과 같은 방향의 샷 (blender\v3\build.py -- --only consumables --render ... --cons-assembled)
# (모듈, 바라볼 점(월드), 거리, 올려본 각, 옆각, 렌즈 mm)
SHOTS_consumables = {
    "cs_holder_top": ("consumables", (-0.955, -0.3074, 0.020), 0.158, 89.5, -90, 26),   # 사진 1046 (위에서, 사진 위 = +X)
    "cs_holder_34": ("consumables", (-0.96, -0.33, 0.008), 0.175, 52, -32, 26),                  # 사진 1048
    "cs_cart": ("consumables", (-0.83, -0.335, 0.006), 0.125, 40, 0, 26),                        # 사진 1058
    "cs_gasket": ("consumables", (-0.72, -0.335, 0.001), 0.16, 89.5, -90, 26),                  # 사진 1052
    "cs_block_front": ("consumables", (-0.205, -0.335, 0.052), 0.19, 15, 0, 30),                # 사진 1075 (블록을 작업대에 둔 비교 모드)
    "cs_block_top": ("consumables", (-0.205, -0.335, 0.046), 0.20, 89.5, 90, 26),               # 사진 1079
    "cs_ph_top": ("consumables", (0.36, -0.3122, 0.030), 0.20, 89.5, 90, 26),                   # 사진 1080 (조립 비교 모드)
    "cs_ph_front": ("consumables", (0.364, -0.34, 0.045), 0.17, 7, 0, 26),                      # 사진 1082 (조립 비교 모드)
    "cs_plate_34": ("consumables", (-0.60, -0.335, 0.012), 0.30, 30, -25, 35),                 # 확인용 (사진 없음): plate
    "cs_frame_34": ("consumables", (0.0, -0.345, 0.012), 0.40, 35, 20, 35),                    # 확인용: 호일·sealing frame
    "cs_chk_holder": ("consumables", (-0.88, -0.33, 0.016), 0.24, 38, -22, 35),                # 확인용 (--cons-loaded): 카트리지·가스켓 끼움
    "cs_chk_hend": ("consumables", (-0.995, -0.33, 0.010), 0.13, 30, -60, 35),                 # 확인용 (--cons-assembled): 홀더 1번 끝
    "cs_chk_ph": ("consumables", (0.40, -0.33, 0.020), 0.32, 22, 28, 35),                      # 확인용 (--cons-loaded): plate·호일·top 덮음
    "cs_chk_hook": ("consumables", (-0.925, -0.33, 0.018), 0.12, 22, -62, 35),                 # 확인용 (--cons-loaded): 가스켓 고리 구멍이 핀에 걸린 끝
    "cs_chk_gasket": ("consumables", (-0.63, -0.335, 0.004), 0.20, 18, -30, 35),               # 확인용 (기본 배치): 작업대 위 가스켓
    "cs_chk_latch": ("consumables", (0.455, -0.33, 0.018), 0.30, 12, 80, 85),                 # 확인용 (--cons-loaded): top 걸쇠·스프링 판·tab (사진 1084 방향)
    "cs_chk_bay": ("consumables", (0.784, -0.08, 0.13), 0.55, 58, 8, 35),                      # 확인용 (--only reader consumables --cons-loaded)
    "cs_rd_1130": ("consumables", (0.784, -0.082, 0.12), 0.40, 76, 0, 26),                     # 사진 1130 (--only reader consumables --cons-loaded): Reader 칸 안 plate holder
}
