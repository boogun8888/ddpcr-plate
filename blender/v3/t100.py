# ---------------------------------------------------------------- Bio-Rad T100 Thermal Cycler (v3)
# 크기 260 × 470 × 230 mm (W × D × H), 9 kg — Bio-Rad T100 Specifications Bulletin 6060 Rev A p.1
#   (_work/research/docs_sealer-cycler-plastics.json "T100 – dimensions and hardware specs").
# 화면 5.7" VGA 컬러 터치스크린(640×480 → 4:3), USB-A 1개 — 같은 사양표.
# 나머지 치수는 사진에서 잰 값 (공식 폭 260·깊이 470·높이 230 mm로 m/px를 정함):
#   옆모습 _work/refs/img/t100_thermal_cycler/t100_photo_side_profile_b.jpg (앞 px 152 → 뒤 px 847 = 470 mm, 바닥 py 500 → 뚜껑 윗면 py 148 = 230 mm)
#   정면 1089·1091, 위 1086, 3/4 1101·1104, 뚜껑 연 모습 1094·1096·1099, 뒷면 t100_photo_rear_a.jpg, 영상 1109(뚜껑 여닫기)
#   뚜껑 앞(입술·코·손잡이)·손가락 홈·앞 아랫면·받침은 PnP로 푼 1089·1091 카메라로 사진 픽셀을 되짚고(삼각측량),
#   렌더를 같은 카메라로 찍어 사진 열마다 초록 띠 위·아래 끝을 재며 맞췄다 (1091 렌즈 852–950 / 렌더 854–947, 받침 띠 1813–1845 / 1815–1842).
#   판매처 옆모습 b와 다른 곳(앞 아랫면이 뒤로 말려 들어감, 앞 받침이 앞 끝에서 37 mm 뒤, 입술이 y −0.111)은 연구실 사진을 따랐다.
# 좌표: 원점 = 바닥 가운데, 정면 −Y, Z 위 (CONTRACT.md).
T1 = dict(
    YF=-0.235, YR=0.235,          # 앞·뒤 끝 (공식 깊이 470)
    HW=0.130,                     # 위 껍데기 반폭 (공식 폭 260)
    HW_LO=0.123,                  # 아래 통풍 부분 반폭 (뒷면 사진: 아래 몸통 246 mm)
    HW_BASE=0.118,                # 초록 받침 반폭 (뒷면 사진 236 mm)
    Z_BASE=0.0144,                # 초록 받침 높이 (옆모습 py 478→500)
    Z_BOT=0.016,                  # 몸통 바닥
    Z_NOSE=0.0836,                # 앞 턱 위 = 화면 경사면이 시작하는 높이. 사진 1089를 경사면 좌표로 편 값(화면 유리 네 모서리 기준):
                                  #   앞 턱 모서리 v 0 → 뚜껑 입술 v 0.1617 (경사면 길이) → 0.198 − 0.1617·sin45 = 0.0836 (옆모습 b·c 0.075–0.085)
    SLOPE=45.0,                   # 화면 경사면 각도 (옆모습 b 44–45°, 옆모습 c 46°)
    # 화면: 유리(어두운 창) 115.8 × 86.9 mm = 5.7" 4:3 (Bio-Rad T100 사양 "5.7-inch VGA color touch screen"; front_b 켜진 화면이 창을 꽉 채움).
    #   이 크기로 사진 1089·1091·1101·1104 카메라를 PnP로 풀면 잔차 3–4 px, 받침·이음선·뚜껑 입술 높이도 맞는다 (136 mm로 두면 잔차 13–17 px, 받침이 2 cm 어긋남).
    #   경사면 아래 끝에서 v 0.0698이 유리 가운데.
    SCR_W=0.1158, SCR_H=0.0869, SCR_V=0.0698,
    # 화면 둘레 오목한 경사 테(사진 1089를 편 그림에서 잰 값): 바깥 u ±0.0726, v 0.0188–0.1222, 깊이 5 mm (1104 옆에서 본 테 벽)
    FR_U=0.0726, FR_V0=0.0188, FR_V1=0.1222, FR_D=0.005,
    SEAM_F=0.0415,                # 앞면 이음선(위 껍데기 아래 끝) 높이: USB 덮개 바로 아래. 1091 가운데 이음선 py 1662 → 앞면(y −0.235)에서 z 0.0415 (전에는 0.046 → 렌더 이음선이 24 px 높았음)
    HDL_W=0.093,                  # 초록 손잡이 반폭 (1091: 초록 초승달 186 mm = 뚜껑 입술 197 mm의 94 %, 1101: 손잡이 끝이 뚜껑 옆과 맞음)
    RC_F=0.050,                   # 앞쪽 세로 모서리 평면 반지름: 1091 카메라(잔차 3.6 px)로 보면 앞에서 본 몸체 폭이 35 mm일 때 양쪽 9 mm씩 넓게 나옴 → 50 mm
    Y_STEP=0.018,                 # 뚜껑 앞·뒤 덩어리 사이 옆 홈 y (옆모습 b 0.0185, c 0.028; 1101 카메라로 홈 경로를 사진 위에 그려 맞춤)
    # 뚜껑 앞 입술 (가운데): 사진 1091(입술 밑 초록 위 끝 py 852)과 1089(py 944)를 두 카메라로 삼각측량 → y −0.1296, z 0.2123.
    #   → 입술 아래 끝은 가운데 z 0.2123, 양 끝(|x| 0.10)에서 0.2005 (아치 11.8 mm), 입술 앞 끝은 가운데가 16 mm 앞으로 (1086 앞 곡선 14 mm와 삼각측량 17 mm 사이)
    LIP_D=0.016, ARCH=0.0118,
    # 손잡이 밑 손가락 홈(몸통 경사면 위 끝이 가운데에서 내려감): 1091에서 초록 렌즈 아래 끝이 가운데 py 948(x ±0.05에서 931, ±0.076에서 901),
    #   1089에서 어두운 띠 아래 끝이 가운데 py 1009 → 둘 다 손잡이 면 위 (y −0.110, z 0.188)에 맞음 → 가운데 11.5 mm 파임, 반폭 약 8 cm (포물선)
    #   (렌더를 사진 열마다 재며 맞춤: 1091 렌즈 아래 끝 렌더 947 / 사진 950)
    SCOOP_D=0.0115, SCOOP_W=0.088,
    Z_TOP=0.198,                  # 뚜껑 아래 몸통 윗면 (옆모습 뚜껑 옆 이음선 py 193–200)
    Z_HOOD=0.222,                 # 뚜껑 뒤 고정 덮개 윗면 (옆모습 py 160)
    Z_LID=0.230,                  # 뚜껑 윗면 = 전체 높이 230 (공식)
    Y_LF=-0.112, Y_LR=0.129,      # 뚜껑 앞(옆 끝)·뒤 (옆모습 b −0.100, c −0.118 → 경사면 위 끝 바로 뒤; 뒤 끝 옆모습 b px 690)
    Y_H=0.085, Z_H=0.200,         # 뚜껑 경첩 축 (열린 사진 1096: 패드 아래 끝 바로 밑 경첩 3개; 위 사진 1094에서 블록 중심 뒤 약 7 cm)
    OPEN=105,                     # 뚜껑 열림 각도 (영상 1109 f_05 + 사진 1096에서 잰 값: 패드 겉보기 비율로 약 105°, 90°를 넘겨야 혼자 서 있음 — 설명서 "lid stays open")
    Y_B=0.012, Z_BLK=0.177,       # 블록 중심 y, 블록 윗면 (1096·영상 f_05: 블록 앞 끝이 경사면 위 끝보다 약 9 cm 뒤·2 cm 아래)
    BLK_W=0.108, BLK_D=0.075,     # 블록 윗면 크기 (1094: 9 mm 간격 well 12×8 → 107.5 × 75 mm)
)
T1["TAN"] = math.tan(math.radians(T1["SLOPE"]))
T1["R_V"] = T1["Y_H"] - T1["Y_LF"] - 0.002            # 초록 손잡이 앞면 반지름 (경첩 축 중심, 가운데)
T1["Y_SLOPE_TOP"] = T1["YF"] + 0.0017 + (T1["Z_TOP"] - T1["Z_NOSE"]) / T1["TAN"]   # 경사면 위 끝 y (≈ −0.100)


def t1_smooth01(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def t1_lerp(a, b, t):
    return a + (b - a) * t


def t1_loft_y(name, sections, m=None):
    """[(y, [(x,z),...]), ...] 단면(앞→뒤)을 이어 닫힌 입체를 만든다. 단면 점 수는 같아야 한다."""
    bm = bmesh.new()
    rings = [[bm.verts.new((x, y, z)) for x, z in pts] for y, pts in sections]
    n = len(rings[0])
    bm.faces.new(rings[0])
    bm.faces.new(rings[-1][::-1])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def t1_ring(right):
    """오른쪽 반 단면 (아래 가운데 → 위 가운데)을 좌우 대칭으로 닫는다."""
    return right + [(-x, z) for x, z in reversed(right[1:-1])]


def t1_seam_z(y):
    """옆 이음선 높이 = 위 껍데기 어깨가 시작하는 높이 (옆모습: 앞 턱 z 0.062 → 뒤 z 0.173 직선)."""
    return 0.062 + 0.111 * min(1.0, max(0.0, (y + 0.233) / 0.473))


def t1_lid_top(y):
    """뚜껑 윗면 높이: 앞·뒤 두 덩어리 (옆모습 b·1101: 두 덩어리 사이 Y_STEP에서 2 mm 얕은 골), 뒤 끝은 둥글게.
    앞 코는 t1_nose_env가 x마다 따로 둥글게 깎는다."""
    P = T1
    u = (y - P["Y_LF"]) / (P["Y_LR"] - P["Y_LF"])
    zt = P["Z_LID"] - 0.0012 * (2 * u - 1) ** 2
    zt -= 0.0020 * math.exp(-((y - P["Y_STEP"]) / 0.022) ** 2)
    r = 0.008
    if y > P["Y_LR"] - r:
        d = min(1.0, (y - (P["Y_LR"] - r)) / r)
        zt = zt - 0.006 * (1 - math.sqrt(max(0.0, 1 - d * d)))
    return zt


def t1_front_top(y):
    """앞 덩어리 윗면 (가운데) 높이: 앞 끝 0.218에서 10 cm 뒤까지 완만하게 올라가 t1_lid_top에 닿는다 (y는 앞 끝을 휘기 전 좌표).
    1091(정면 낮게) 뚜껑 윗선 py 830 = 카메라에서 7.0° 위로 지나는 선 z = 0.168 + 0.127·(y + 0.531) 아래에 있어야 함
    (−0.12에서 0.220, −0.08에서 0.225, −0.06에서 0.228). 옆모습 b의 앞 덩어리 윗선(앞 0.216 → 5 cm 뒤 0.2275)과도 1–2 mm 안."""
    zt = t1_lid_top(y)
    d = y - T1["Y_LF"]
    if d >= 0.10:
        return zt
    return zt - (zt - 0.2180) * (1 - max(0.0, d) / 0.10) ** 2


def t1_nose_z(x, s, surf):
    """뚜껑 앞 코: 입술 아래 끝(t1_arch)에서 2 mm 선 뒤 사분 타원으로 둥글게 올라가 겉면 높이 surf에 닿는다. s = 입술 앞 끝에서 뒤로 잰 거리.
    가운데는 코 깊이 8 mm (낮은 코, 1091), 양옆은 45 mm (옆모습 b: 코 0.201→0.216, 5 cm 뒤 0.229)."""
    base = t1_arch(x) + 0.002
    A = 0.008 + 0.037 * min(1.0, (x / 0.11) ** 2)
    H = surf - base
    if s >= A or H <= 0:
        return surf
    u = max(0.0, s / A)
    return base + H * math.sqrt(max(0.0, 1 - (1 - u) ** 2))


def t1_lid_surf(x, y):
    """t1_lid_section이 만드는 뚜껑 겉면 높이 (어깨 초타원 + 윗면 볼록)."""
    P = T1
    zk, hwt, zv = t1_shoulder(y, lid=True)
    ax = abs(x)
    if ax <= hwt:
        return zv + 0.0018 * (1 - (ax / hwt) ** 2)
    p = t1_shoulder_p(y)
    a_, b_ = P["HW"] - hwt, zv - zk
    t = min(1.0, (ax - hwt) / a_)
    return zk + b_ * max(0.0, 1 - t ** p) ** (1 / p)


def t1_shoulder(y, lid=False):
    """위 껍데기 단면의 어깨 타원: 옆면(x=HW, z=zk)에서 윗면(x=hwt, z=zv)까지. 뚜껑 옆면도 같은 곡선을 이어 받는다
    (옆모습·1101: 몸통 어깨와 뚜껑 옆이 한 곡면). 뚜껑 뒤 고정 덮개는 윗면 0.222 (뒷면 사진: 위 모서리 둥글게)."""
    P = T1
    zk = t1_seam_z(y)
    if y > P["Y_LR"] - 0.0005 and not lid:
        hwt, zv = 0.094, P["Z_HOOD"]
        r = 0.018                                   # 뒤 위 모서리 (옆모습 반지름 약 18 mm)
        if y > P["YR"] - r:
            d = y - (P["YR"] - r)
            zv = P["Z_HOOD"] - (r - math.sqrt(max(0.0, r * r - d * d)))
    else:
        t = t1_smooth01((y + 0.11) / 0.07)
        hwt = t1_lerp(0.080, 0.086, t)              # 앞(화면 경사면 쪽)은 어깨가 더 크게 둥글다 → 정면에서 사다리꼴 (front_b: 260 → 216 mm)
        zv = t1_lid_top(min(max(y, P["Y_LF"]), P["Y_LR"]))
    zk = min(zk, zv - 0.03)
    return zk, hwt, zv


def t1_shoulder_p(y):
    """어깨 곡선 지수 (초타원): 뒤쪽 2 = 타원(뒷면 사진: 상자 모양, 위 모서리만 둥글게),
    앞쪽 1.35 = 이음선 위에서 바로 안쪽으로 기우는 쐐기 (1089·1091 카메라를 맞춘 렌더에서 화면 높이 옆선이 양쪽 13 mm씩 넓게 나와서)."""
    return t1_lerp(1.35, 2.0, t1_smooth01((y + 0.10) / 0.12))


def t1_shoulder_pts(y, hwt, zk, zv, z_from, z_to, n):
    """어깨 초타원 위 (x, z) 점 n+1개: z_from → z_to (z_to=zv면 윗면 가운데 쪽 끝까지)."""
    p = t1_shoulder_p(y)
    e = 2.0 / p
    a_, b_ = T1["HW"] - hwt, zv - zk
    t0 = math.asin(min(1.0, max(0.0, (z_from - zk) / b_)) ** (p / 2))
    t1_ = math.asin(min(1.0, max(0.0, (z_to - zk) / b_)) ** (p / 2))
    return [(hwt + a_ * math.cos(t) ** e, zk + b_ * math.sin(t) ** e) for t in (t0 + (t1_ - t0) * k / n for k in range(n + 1))]


def t1_vent_z(y):
    """통풍 단(그 아래 7 mm 안쪽, 비스듬한 홈) 높이: 옆모습의 S자 경계."""
    S = [(-0.25, 0.019), (-0.108, 0.0196), (-0.054, 0.0327), (0.0003, 0.0588), (0.068, 0.0914), (0.1356, 0.1175), (0.2337, 0.1306), (0.26, 0.131)]
    for (y0, z0), (y1, z1) in zip(S, S[1:]):
        if y0 <= y <= y1:
            return z0 + (z1 - z0) * (y - y0) / (y1 - y0)
    return S[-1][1]


def t1_bottom_z(y):
    P = T1
    zb = P["Z_BOT"]
    # 앞 아랫면은 치마처럼 받침 앞까지 z 0.0095로 내려온다: 1091 가운데 아랫면 아래 끝 py 1813 = (y −0.2305, z 0.0095),
    #   그 밑으로 받침 앞면(y −0.2245)만 6–7 mm 보임 (1091·1104·1101: 키 큰 아랫면 밑 일정한 가는 초록 띠).
    #   (판매처 옆모습 b는 앞 아래가 뒤로 말려 들어가 보이지만, 연구실 사진에 맞춤)
    #   치마는 둥근 앞 모서리까지 (y −0.213 → −0.201에서 원래 바닥으로): 1101에서 앞 모서리 밑에 초록이 안 보이고 옆에서부터 가는 띠로 보임.
    #   받침 위와 겹치는 부분은 받침 속에 묻혀 안 보인다.
    y_sk = P["YF"] + 0.022
    if y < y_sk + 0.012:
        t = t1_smooth01((y - y_sk) / 0.012)
        zb = t1_lerp(0.0095, P["Z_BOT"], t)
    if y > P["YR"] - 0.010:
        d = min(1.0, (y - (P["YR"] - 0.010)) / 0.010)
        zb = P["Z_BOT"] + 0.006 * (1 - math.sqrt(max(0.0, 1 - d * d)))
    return zb


def t1_body_params(y):
    zk, hwt, zv = t1_shoulder(y)
    return dict(zk=zk, hwt=hwt, zv=zv, zs=t1_vent_z(y), zb=t1_bottom_z(y))


def t1_body_section(y):
    P = T1
    q = t1_body_params(y)
    hw, hwlo = P["HW"], P["HW_LO"]
    zb, zk, hwt, zv = q["zb"], q["zk"], q["hwt"], q["zv"]
    zcut = zv if y > P["Y_LR"] - 0.0005 else P["Z_TOP"]       # 뚜껑 자리는 0.198에서 평평하게 (그 위는 뚜껑)
    rb = 0.008
    zs = min(max(q["zs"], zb + rb + 0.006), zk - 0.008)
    R = []
    R += [(hwlo * 0.92 * i / 4, zb) for i in range(5)]
    cx, cz = hwlo - rb, zb + rb
    x4 = R[-1][0]
    for k in range(1, 6):
        a = math.radians(-90 + 90 * k / 5)
        R.append((max(x4, cx + rb * math.cos(a)), cz + rb * math.sin(a)))
    for k in range(1, 4):
        R.append((hwlo, cz + (zs - 0.003 - cz) * k / 3))
    R.append((hwlo + (hw - hwlo) * 0.5, zs + 0.0005))     # 통풍 단 (계단)
    R.append((hw, zs + 0.004))
    for k in range(1, 5):
        R.append((hw, zs + 0.004 + (zk - zs - 0.004) * k / 4))
    R += t1_shoulder_pts(y, hwt, zk, zv, zk, zcut, 12)[1:]
    xe = R[-1][0]
    for k in range(1, 5):
        x = xe * (1 - k / 4)
        crown = 0.0015 * (1 - (x / xe) ** 2) if zcut == zv else 0.0
        R.append((x, zcut + crown))
    # 평면에서 앞뒤 세로 모서리 둥글리기 (앞 25 mm, 뒤 12 mm)
    d_end = min(y - P["YF"], P["YR"] - y)
    rc = P["RC_F"] if y < 0 else 0.012
    if d_end < rc:
        s = math.sqrt(max(0.0, 1 - ((rc - d_end) / rc) ** 2))
        s = max(s, 0.12)
        X0 = hw - rc
        R = [(X0 + (x - X0) * s if x > X0 else x, z) for x, z in R]
    # 앞 치마 아래 끝은 양옆으로 갈수록 올라간다 (1091: 아랫면 아래 끝이 가운데 py 1813, x ±0.095에서 1787 → 약 4.5 mm)
    w = (P["Z_BOT"] - zb) / (P["Z_BOT"] - 0.0095)
    if w > 1e-4:
        R = [(x, z + 0.0045 * w * min(1.0, (x / 0.10) ** 2) * max(0.0, 1 - (z - zb) / rb)) for x, z in R]
    return t1_ring(R)


def t1_body_ys():
    P = T1
    ys = []
    # 앞 끝은 촘촘히 (둥근 모서리)
    for k in range(15):
        ys.append(P["YF"] + P["RC_F"] * (1 - math.cos(math.pi / 2 * k / 14)))
    y = ys[-1]
    while y < P["Y_LR"] - 0.012:
        y += 0.012
        ys.append(min(y, P["Y_LR"] - 0.0006))
    ys += [P["Y_LR"] - 0.0005, P["Y_LR"] + 0.0005]          # 뚜껑 뒤 고정 덮개 단
    y = P["Y_LR"] + 0.0005
    while y < P["YR"] - 0.02:
        y += 0.014
        ys.append(min(y, P["YR"] - 0.02))
    for k in range(1, 11):
        ys.append(P["YR"] - 0.02 + 0.02 * math.sin(math.pi / 2 * k / 10))
    out = []
    for v in ys:
        if not out or v > out[-1] + 1e-5:
            out.append(v)
    return out


def t1_hinge_arc(r, z_from, z_to, n=10):
    """경첩 축(X축, y=Y_H, z=Z_H)을 중심으로 한 반지름 r 호 위의 (y, z) 점들 (앞쪽)."""
    P = T1
    pts = []
    for k in range(n + 1):
        z = z_from + (z_to - z_from) * k / n
        pts.append((P["Y_H"] - math.sqrt(max(0.0, r * r - (z - P["Z_H"]) ** 2)), z))
    return pts


def t1_lid_front_part(y):
    """뚜껑 앞쪽 부분 비율 (1 = 앞쪽, 0 = 뒤쪽). 계단 Y_STEP에서 6 mm에 걸쳐 바뀐다."""
    return 1.0 - t1_smooth01((y - (T1["Y_STEP"] - 0.003)) / 0.006)


def t1_lid_section(y):
    """뚜껑 단면: 몸통 어깨 곡선을 이어 받은 옆면 + 살짝 볼록한 윗면. 바닥은 평평 (z 0.2005).
    앞쪽 부분(계단 Y_STEP 앞)은 6 % 좁다 (사진 1086 위에서: 앞쪽 폭이 양쪽 약 9 mm 좁아짐,
    옆모습 b·c와 1101: 뚜껑 옆이 앞·뒤 두 덩어리, 사이에 홈 — 홈은 t1_lid_groove_path)."""
    P = T1
    zk, hwt, zv = t1_shoulder(y, lid=True)
    zb = P["Z_TOP"] + 0.0025
    sh = t1_shoulder_pts(y, hwt, zk, zv, zb, zv, 12)
    xb = sh[0][0]
    R = []
    for k in range(6):
        R.append(((xb - 0.0015) * k / 5, zb))
    R += sh
    for k in range(1, 6):
        x = hwt * (1 - k / 5)
        R.append((x, zv + 0.0018 * (1 - (x / hwt) ** 2)))
    sx = 1.0                     # 앞쪽이 좁아지는 것은 쐐기 어깨(t1_shoulder_p)가 만든다 (따로 줄이면 손잡이가 옆으로 삐져나옴)
    return t1_ring([(x * sx, z) for x, z in R])


def t1_lid_groove_plan(n_leg=14, n_arc=8, n_mid=16):
    """뚜껑 윗면 홈의 평면 경로 (x, y): 왼쪽 다리(x −0.088, Y_STEP → 앞) → 둥근 모서리(r 20 mm) → 가운데 가로(y −0.066) → 오른쪽.
    사진 1089 (가운데 가로선 py 795: 앞 덩어리를 낮춘 뒤 윗면 z 0.224에서 y −0.066, 모서리 x ±0.088)와 1101 (가까운 쪽 다리가 윗면 가장자리를 따라 뒤로 가다가 옆 홈으로 내려감)에
    경로를 그려 맞춘 값. 앞 덩어리는 이 U자 바깥(앞 코 + 양옆 어깨), 뒤 덩어리는 U자 안쪽 혀 + Y_STEP 뒤."""
    P = T1
    xl, yc, r = 0.088, -0.066, 0.020
    left = [(-xl, P["Y_STEP"] - (P["Y_STEP"] - (yc + r)) * k / n_leg) for k in range(n_leg + 1)]
    for k in range(1, n_arc):
        a = math.radians(180 + 90 * k / n_arc)
        left.append((-(xl - r) + r * math.cos(a), yc + r + r * math.sin(a)))
    mid = [(-(xl - r) + 2 * (xl - r) * k / n_mid, yc) for k in range(n_mid + 1)]
    right = [(-x, y) for x, y in reversed(left)]
    return left + mid + right


def t1_lid_groove_path(lid):
    """뚜껑 겉면 위 홈 경로 [(점, 겉면 법선)]: 왼쪽 옆 아래(Y_STEP에서 거의 수직) → 윗면 U자 → 오른쪽 옆 아래.
    윗면 부분은 위에서 아래로, 옆 부분은 단면 가운데에서 바깥으로 광선을 쏴서 겉면 점을 찾는다."""
    P = T1
    tree = bvh(lid)
    top = []
    for x, y in t1_lid_groove_plan():
        hit = tree.ray_cast(Vector((x, y, 0.30)), Vector((0, 0, -1)), 0.2)
        if hit[0] is not None:
            top.append((hit[0], hit[1].normalized()))

    def side(sgn):
        """옆면 홈: y = Y_STEP에서 거의 수직 (옆모습 b·1101). 아래(뚜껑 밑 끝) → 어깨 위 (다리 끝 x 0.088 바로 바깥)."""
        pts = []
        for i in range(8):                                    # 옆면: 밖에서 안으로 수평 광선
            z = 0.2016 + (0.2185 - 0.2016) * i / 7
            hit = tree.ray_cast(Vector((sgn * 0.3, P["Y_STEP"], z)), Vector((-sgn, 0, 0)), 0.4)
            if hit[0] is not None:
                pts.append((hit[0], hit[1].normalized()))
        zmax = pts[-1][0].z if pts else 0.2185
        for i in range(6):                                    # 어깨 위: 위에서 아래로
            x = sgn * (0.104 - (0.104 - 0.0905) * i / 5)
            hit = tree.ray_cast(Vector((x, P["Y_STEP"], 0.30)), Vector((0, 0, -1)), 0.2)
            if hit[0] is not None and hit[0].z > zmax + 0.0005:
                pts.append((hit[0], hit[1].normalized()))
        return pts
    return side(-1) + top + side(1)[::-1]


def t1_surface_groove(name, path, w, d, out=0.004):
    """겉면 경로를 따라 판 홈 절단체: 단면 = 겉면 법선 방향 (밖 out, 안 d) × 경로 옆 방향 w."""
    bm = bmesh.new()
    rings = []
    for i, (p, nrm_) in enumerate(path):
        a_ = path[max(0, i - 1)][0]
        b_ = path[min(len(path) - 1, i + 1)][0]
        tng = (b_ - a_).normalized()
        side = tng.cross(nrm_).normalized()
        rings.append([bm.verts.new(p + nrm_ * o + side * s) for o, s in ((out, -w / 2), (out, w / 2), (-d, w / 2), (-d, -w / 2))])
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name)


def t1_lip_front(x):
    """뚜껑 앞 끝 y: 가운데가 14 mm 앞으로 휜 곡선 (위 사진 1086 앞 곡선, 옆모습 옆 끝 px 352)."""
    return T1["Y_LF"] - T1["LIP_D"] * max(0.0, 1 - (x / 0.112) ** 2)


def t1_arch(x):
    """뚜껑 앞 입술 아래 끝 높이: 가운데가 높은 아치(11.8 mm) → 그 밑 초록 손잡이가 정면에서 렌즈 모양으로 보임 (1089·1091 삼각측량)."""
    return T1["Z_TOP"] + 0.0025 + T1["ARCH"] * max(0.0, 1 - (x / 0.095) ** 2)   # 양 끝 |x| 0.095에서 0 (1091 렌즈 끝 py 906–919)


def t1_visor_y(x, z, off=0.0):
    """초록 손잡이 앞면(경첩 축 중심 호) 위의 y. 가운데가 4 mm 앞으로."""
    ro = T1["R_V"] - 0.004 * (x / T1["HDL_W"]) ** 2 + off
    return T1["Y_H"] - math.sqrt(max(0.0, ro * ro - (z - T1["Z_H"]) ** 2))


def t1_loft_x(name, sections, m=None):
    """[(x, [(y,z),...]), ...] 단면을 x 방향으로 이어 닫힌 입체."""
    bm = bmesh.new()
    rings = [[bm.verts.new((x, y, z)) for y, z in pts] for x, pts in sections]
    n = len(rings[0])
    bm.faces.new(rings[0])
    bm.faces.new(rings[-1][::-1])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def t1_catmull(pts, n=3):
    """점들을 지나는 매끈한 곡선 (Catmull-Rom). 구간마다 n개."""
    out = []
    P_ = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = P_[i - 1], P_[i], P_[i + 1], P_[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    out.append(tuple(pts[-1]))
    return out


def t1_handle_path(x):
    """초록 손잡이 단면 (y,z), 바깥(보이는) 면: 입술 앞 끝 바로 밑 초록 테(2 mm, 앞을 봄) → 입술 밑에서 뒤·아래로 오목하게 들어가는 손가락 면
    (앞·아래를 봄, 그늘져 짙은 초록) → 경첩 축 중심 호를 따라 몸통 주머니로 내려감.
    앞으로 되돌아 나오지 않으므로 위에서(1089) 보면 입술 밑 가는 초록 테와 그늘만, 정면 낮게(1091) 보면 아치 밑 렌즈가 보인다."""
    P = T1
    za = t1_arch(x) - 0.0003
    ly = t1_lip_front(x)
    z5 = P["Z_TOP"] - 0.002                                       # 이 높이부터 경첩 축 중심 호 (손잡이가 열고 닫힐 때 주머니를 따라 미끄러짐)
    p0 = (ly + 0.0008, za)
    p1 = (ly + 0.0012, za - 0.0022)
    p3 = (t1_visor_y(x, z5), z5)
    cy, cz = p3[0] - p1[0], p3[1] - p1[1]
    L = math.hypot(cy, cz) or 1.0
    bow = 0.22 * L                                                 # 오목 깊이: 현의 22 % (손가락 홈)
    p2 = ((p1[0] + p3[0]) / 2 - cz / L * bow, (p1[1] + p3[1]) / 2 + cy / L * bow)
    pts = [p0] + t1_catmull([p1, p2, p3], 4)
    zb = 0.128 + 0.022 * (abs(x) / T1["HDL_W"]) ** 4               # 아래 끝은 양옆이 올라감 (사진 1092)
    for k in range(1, 11):
        z = z5 - (z5 - zb) * k / 10
        pts.append((t1_visor_y(x, z), z))
    return pts


def t1_offset(path, d):
    """경로를 진행 방향 왼쪽(−tz, ty)으로 d만큼 옮긴 점들 (손잡이 판 안쪽 = 위·뒤)."""
    out = []
    for k, (yy, zz) in enumerate(path):
        ya, za_ = path[max(0, k - 1)]
        yb_, zb_ = path[min(len(path) - 1, k + 1)]
        ty, tz = yb_ - ya, zb_ - za_
        L_ = math.hypot(ty, tz) or 1.0
        out.append((yy - tz / L_ * d, zz + ty / L_ * d))
    return out


def t1_boolean(o, cutter, op="DIFFERENCE"):
    """자기 교차가 있어도 되는 불리언 (EXACT + self intersection)."""
    md = o.modifiers.new("b", "BOOLEAN")
    md.operation = op
    md.object = cutter
    md.solver = "EXACT"
    md.use_self = True
    md.use_hole_tolerant = True
    apply_mods(o)
    bpy.data.objects.remove(cutter, do_unlink=True)
    return o


def t1_slots(name, segs, depth_x, w, side):
    """옆면 비스듬한 통풍 홈 절단체 (한 메시에 여러 개). segs: [((y0,z0),(y1,z1)), ...]"""
    bm = bmesh.new()
    x_in, x_out = depth_x, depth_x + 0.02
    for (y0, z0), (y1, z1) in segs:
        dy, dz = y1 - y0, z1 - z0
        L = math.hypot(dy, dz)
        ny, nz = -dz / L * w / 2, dy / L * w / 2
        quad = [(y0 - ny, z0 - nz), (y1 - ny, z1 - nz), (y1 + ny, z1 + nz), (y0 + ny, z0 + nz)]
        lo = [bm.verts.new((side * x_in, a, b)) for a, b in quad]
        hi = [bm.verts.new((side * x_out, a, b)) for a, b in quad]
        bm.faces.new(lo[::-1])
        bm.faces.new(hi)
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name)


def t1_fix_slots(o):
    """불리언이 남긴 빈 재질 칸(None)에 들어간 면을 0번(몸체) 재질로 돌린다 (빈 칸 면은 흰 기본 재질로 그려짐)."""
    me = o.data
    empty_ = {i for i, m in enumerate(me.materials) if m is None}
    n = 0
    for p in me.polygons:
        if p.material_index in empty_:
            p.material_index = 0
            n += 1
    me.update()
    return n


def t1_photo_plane(o, name, origin, ex, ey, nrm, normal_min=0.92, keep=None, rough=0.55):
    """photo_faces와 같지만 기울어진 평면(화면 경사면)용: 면 중심을 (u, v) = ((p−origin)·ex, (p−origin)·ey)로 투영해 사진 텍스처를 입힌다."""
    meta = _json.loads(open(os.path.join(TEX, f"photo_{name}.json"), encoding="utf-8").read())
    umin, vmin, umax, vmax = meta["bounds"]
    O, ex, ey, nrm = Vector(origin), Vector(ex), Vector(ey), Vector(nrm)
    m = photo_mat(name, rough)
    me = o.data
    if m.name not in [x.name for x in me.materials if x]:
        me.materials.append(m)
    slot = [x.name if x else "" for x in me.materials].index(m.name)
    uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name="UVMap")
    hit = 0
    for poly in me.polygons:
        if poly.normal.dot(nrm) < normal_min:
            continue
        c = poly.center - O
        u, v = c.dot(ex), c.dot(ey)
        if not (umin <= u <= umax and vmin <= v <= vmax):
            continue
        if keep and not keep(u, v, poly.center):
            continue
        poly.material_index = slot
        for li in poly.loop_indices:
            p = me.vertices[me.loops[li].vertex_index].co - O
            uv.data[li].uv = ((p.dot(ex) - umin) / (umax - umin), (p.dot(ey) - vmin) / (vmax - vmin))
        hit += 1
    me.update()
    print(f"t1_photo_plane {o.name} {name}: {hit} faces")
    return hit


def t1_groove(name, path, w, d, out=0.01):
    """이음선 홈 절단체: path = [(x, y, z, nx, ny), ...] (바깥 수평 법선 n). 폭 w(위아래), 깊이 d."""
    bm = bmesh.new()
    rings = []
    for x, y, z, nx, ny in path:
        L = math.hypot(nx, ny) or 1.0
        nx, ny = nx / L, ny / L
        rings.append([bm.verts.new((x + nx * a, y + ny * a, z + b)) for a, b in ((out, -w / 2), (out, w / 2), (-d, w / 2), (-d, -w / 2))])
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name)


def t1_front_seam_path():
    """앞면 이음선 경로: 왼쪽 옆 (옆 이음선과 만나는 곳) → 둥근 앞 모서리(평면 반지름 50 mm) → 앞면 → 오른쪽.
    높이는 앞면과 모서리 호 앞쪽 2/3에서 SEAM_F로 수평, 호 뒤쪽 1/3과 옆면 앞 5 cm에서 천천히 올라가 옆 이음선(t1_seam_z)에 붙는다
    (1104: 이음선이 USB 밑에서 모서리를 수평으로 돌아 옆면에서 완만하게 올라감)."""
    P = T1
    rc, YF, HW = P["RC_F"], P["YF"], P["HW"]
    cyc = YF + rc
    L_side = 0.05
    pts = []

    def zs(u):                                               # u: 0 = 앞면 끝 → 1 = 옆 이음선에 붙는 곳
        return t1_lerp(P["SEAM_F"], t1_seam_z(cyc + L_side), t1_smooth01(u))
    for side in (-1, 1):
        seq = []
        for k in range(6):                                   # 옆면: y = cyc+L_side → cyc
            y = cyc + L_side * (1 - k / 5)
            u = 0.35 + 0.65 * (y - cyc) / L_side
            seq.append((side * HW, y, zs(u) if k else t1_seam_z(y), side, 0.0, 0.0))
        for k in range(1, 13):                               # 모서리 호
            a = math.radians(90 * k / 12)
            nx, ny = math.cos(a), -math.sin(a)
            x = side * (HW - rc + rc * nx)
            y = cyc + rc * ny
            t = k / 12
            z = zs(0.35 * max(0.0, 1 - t / 0.66))
            seq.append((x, y, z, side * nx, ny, t))
        if side == -1:
            pts += seq
        else:
            pts += seq[::-1]
    return [(x, y, z, nx, ny) for x, y, z, nx, ny, _ in pts]


def t1_scoop_cutter(r=0.005, n=29):
    """손잡이 밑 손가락 홈 절단체 (x 방향 단면 잇기). 단면 (y, z): 경사면 바깥 → 경사면에 접하는 반지름 r 둥근 모서리 →
    바닥(z = Z_TOP − 깊이) → 손잡이 주머니 뒤까지 → 위로 닫음. 깊이는 가운데 SCOOP_D, 양옆으로 포물선, |x| 0.078 밖에서는 윗면보다 높아 안 깎임."""
    P = T1
    c = s = math.sqrt(0.5)                                   # 경사 45°
    y0, z0 = P["YF"] + 0.0017, P["Z_NOSE"]
    d_ = r * math.tan(math.radians(22.5))
    secs = []
    for i in range(n):
        x = -P["SCOOP_W"] - 0.01 + 2 * (P["SCOOP_W"] + 0.01) * i / (n - 1)
        dep = (P["SCOOP_D"] + 0.002) * max(0.0, 1 - (x / P["SCOOP_W"]) ** 2) - 0.002
        zf = P["Z_TOP"] - dep
        tc = (zf - z0) / s
        yc = y0 + tc * c
        T1_ = (yc - d_ * c, zf - d_ * s)
        Oy, Oz = yc + 0.4142 * r, zf - r
        arc_ = [(Oy + r * math.cos(math.radians(a)), Oz + r * math.sin(math.radians(a))) for a in (135, 123.75, 112.5, 101.25, 90)]
        out_ = (T1_[0] - 0.03 * c - 0.002 * s, T1_[1] - 0.03 * s + 0.002 * c)   # 경사면 바깥 (공기 쪽)
        pts = [out_] + arc_ + [(-0.088, zf), (-0.088, 0.30), (out_[0] - 0.02, 0.30)]
        secs.append((x, pts))
    return t1_loft_x("cut", secs)


def build_t100():
    P = T1
    root = empty("T100", (0.0, 0.03, 0))
    M["t1Body"] = mat("t1Body", "#CAC3B3", 0.55)       # 사진 텍스처(경사면 #D6D2C8)보다 조금 어둡게: 1086 윗면 #D5D3CB, 1091 앞 #D4CEC2, 그늘진 옆 #A59F8D
    M["t1Green"] = mat("t1Green", "#24834F", 0.42)      # 사진 1099 밝은 손잡이 #409A6D, 1091 USB 덮개 #438F63 → 조명 빼고 짙게 (#2A9259는 렌더에서 민트색으로 떠 보였음)
    M["t1Dark"] = mat("t1Dark", "#1E1F22", 0.7)
    M["t1Pad"] = mat("t1Pad", "#111113", 0.85)          # 사진 1096 가열 패드 #17171A (금속성·광택을 빼야 회색으로 뜨지 않음)
    M["t1Gasket"] = mat("t1Gasket", "#0E0E10", 0.6)
    for m_ in (M["t1Pad"], M["t1Gasket"]):                     # 고무·실리콘: 반사를 거의 없게 (미리보기 큰 조명이 비쳐 회색으로 뜨지 않게)
        m_.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.15
    M["t1Lower"] = mat("t1Lower", "#C2BBAB", 0.6)        # 이음선 아래 앞 아랫면: 1091·1104에서 위 껍데기보다 어둡게 보임 (그늘 + 살짝 뒤로 누움), 재질은 4 %만 어둡게
    M["t1Ring"] = mat("t1Ring", "#D9D8D2", 0.5)
    M["t1Alu"] = mat("t1Alu", "#A9ACB0", 0.42, 0.85)
    M["t1Vent"] = mat("t1Vent", "#4A4842", 0.85)

    # ── 몸통: y마다 단면(통풍 단·어깨 둥글기)을 이어 만든다
    body = t1_loft_y("T100_body", [(y, t1_body_section(y)) for y in t1_body_ys()], M["t1Body"])
    # 화면 경사면: 앞 턱 위(z 0.0736)에서 45°로 뚜껑 앞까지
    a = math.radians(P["SLOPE"])
    y0, z0 = P["YF"] + 0.0017, P["Z_NOSE"]
    #   양옆은 평면에서 반지름 35 mm로 뒤로 말려 옆면과 크게 둥글게 이어진다 (1101·1104)
    def dy_side(x):
        R_, x0_ = 0.035, P["HW"] - 0.035
        d_ = max(0.0, abs(x) - x0_)
        return R_ - math.sqrt(max(0.0, R_ * R_ - min(d_, R_) ** 2)) + max(0.0, abs(x) - P["HW"]) * 2
    secs = []
    for i in range(41):
        x = -0.14 + 0.28 * (0.5 - 0.5 * math.cos(math.pi * i / 40))
        dy = dy_side(x)
        secs.append((x, [(y0 + dy, z0), (y0 + dy + 0.6 * math.cos(a), z0 + 0.6 * math.sin(a)), (y0 - 0.6, z0 + 0.8),
                         (y0 - 0.6, z0 - 0.03), (y0 + dy - 0.02, z0 - 0.02)]))
    t1_boolean(body, t1_loft_x("cut", secs))
    # 뒷면 아래는 5 mm 안쪽 (옆모습 px 847 → 840, 단 높이 py 300 = z 0.131)
    boolean(body, box("cut", -0.4, 0.4, P["YR"] - 0.005, 0.5, -0.1, 0.1306))
    bevel(body, 0.0045, 3, 30)
    # 뚜껑 아래 칸: 손잡이가 들어가는 앞 주머니(경첩 축 중심 호) + 블록이 놓인 통
    pk = t1_hinge_arc(P["R_V"] + 0.0025, 0.26, 0.124, 12) + t1_hinge_arc(P["R_V"] - 0.0105, 0.124, 0.26, 12)
    boolean(body, prism("cut", pk, -(P["HDL_W"] + 0.004), P["HDL_W"] + 0.004, axis="X"))
    tub = prism("cut", rrect(-0.100, 0.100, -0.097, P["Y_H"] - 0.005, 0.018, 6), 0.168, 0.4)
    boolean(body, tub)
    # 손가락 홈: 경사면 위 끝을 가운데에서 11.5 mm 낮춘다 (반지름 5 mm로 둥글린 모서리 → 바닥 → 손잡이 주머니까지)
    t1_boolean(body, t1_scoop_cutter())
    # 옆 통풍 홈 (옆모습 b를 3배로 키워 잰 값: 17.4° 기울기, 줄 간격 z 11 mm, 홈 폭 3 mm,
    #   세로 갈빗대가 y −0.025, 0.019, 0.063, 0.108, 0.154, 0.194 (간격 약 44 mm, 폭 5 mm)에 줄 맞춰 있어 한 줄이 4–5토막)
    tn = math.tan(math.radians(17.4))
    ribs = [-0.1135 + 0.0442 * j for j in range(8)]
    segs = []
    for row in range(24):
        c = -0.030 + 0.011 * row                 # y=0에서의 z 절편
        ok_ys = [yy / 1000 for yy in range(-140, 222) if 0.024 < c + tn * yy / 1000 < t1_vent_z(yy / 1000) - 0.006]
        if len(ok_ys) < 12:
            continue
        ya0, yb0 = ok_ys[0], ok_ys[-1]
        cuts = [ya0] + [v for v in ribs if ya0 + 0.008 < v < yb0 - 0.008] + [yb0]
        for u, v in zip(cuts, cuts[1:]):
            u2, v2 = (u + 0.0025 if u != ya0 else u), (v - 0.0025 if v != yb0 else v)
            if v2 - u2 > 0.008:
                segs.append([(u2, c + tn * u2), (v2, c + tn * v2)])
    def slot_of(o, m):
        """o의 재질 칸 번호 (없으면 붙인다). 불리언(INDEX)은 절단체 면의 재질 번호를 그대로 쓰므로 대상의 실제 칸 번호를 넣어야 한다
        (앞선 불리언이 빈 칸(None)을 끼워 넣어 번호가 밀리면 홈 안쪽이 흰 몸체색으로 나왔음)."""
        names = [x.name if x else None for x in o.data.materials]
        if m.name not in names:
            o.data.materials.append(m)
            names.append(m.name)
        return names.index(m.name)

    def mat_cut(o, m):
        o.data.polygons.foreach_set("material_index", [slot_of(body, m)] * len(o.data.polygons))
        return o

    def dark_cut(o):                                            # 홈 안쪽 면은 어두운 재질
        return mat_cut(o, M["t1Vent"])
    for side in (-1, 1):
        boolean(body, dark_cut(t1_slots("cut", segs, P["HW_LO"] - 0.006, 0.0030, side)))
    # 옆 이음선 (옆모습: 앞 턱 z 0.062 → 뒤 z 0.173 직선, 폭 약 1 mm)
    y_s0 = P["YF"] + P["RC_F"] + 0.05 - 0.002                    # 앞쪽은 앞면 이음선 경로(t1_front_seam_path)가 이어 받는다
    seam = [((y_s0, t1_seam_z(y_s0)), (P["YR"] + 0.01, 0.1745))]
    for side in (-1, 1):
        boolean(body, dark_cut(t1_slots("cut", seam, P["HW"] - 0.0009, 0.0011, side)))
    # 뒷면 통풍 홈과 전원부 자리 (뒷면 사진 _work/refs/img/t100_thermal_cycler/t100_photo_rear_a.jpg에서 잰 값:
    #   몸체 폭 260 mm = px 152–618 → 1.79 px/mm, 높이 바닥 py 620 → 230 mm py 240 → 1.65 px/mm. 뒤에서 본 사진의 왼쪽 = 장비의 +x)
    #   위 띠: 가로 홈 4줄 × 4토막 (x −0.123…+0.075), 오른쪽(+x) 끝에 전원 스위치가 든 오목한 칸
    #   아래: 가로 홈 10줄 (x −0.118…+0.073, 가운데 아래는 정격 라벨 판), +x 끝에 퓨즈 2개·전원 소켓이 든 오목한 칸
    rear = []
    for z in (0.1428, 0.1525, 0.1622, 0.1707):
        for xa, xb in ((-0.123, -0.092), (-0.087, -0.039), (-0.031, 0.022), (0.031, 0.075)):
            rear.append(box("cut", xa, xb, P["YR"] - 0.003, P["YR"] + 0.02, z - 0.0016, z + 0.0016))
    for k in range(10):
        z = 0.026 + 0.0101 * k
        for xa, xb in ((-0.118, 0.044), (0.050, 0.073)):
            rear.append(box("cut", xa, xb, P["YR"] - 0.008, P["YR"] + 0.02, z - 0.0016, z + 0.0016))
    rear.append(box("cut", 0.0793, 0.1156, P["YR"] - 0.002, P["YR"] + 0.02, 0.1380, 0.1743))   # 스위치 칸 (2 mm 오목)
    rear.append(box("cut", 0.0770, 0.1190, P["YR"] - 0.007, P["YR"] + 0.02, 0.0240, 0.1260))   # 퓨즈·소켓 칸 (아래 면에서 2 mm 오목)
    recess = rear[-2:]                                          # 전원부 오목한 칸 2개는 몸체색 (사진: 크림색 칸에 검은 부품)
    rear = rear[:-2]
    rc = rear[0]
    bm = bmesh.new()
    for o in rear:
        bm.from_mesh(o.data)
    for o in rear[1:]:
        bpy.data.objects.remove(o, do_unlink=True)
    bm.to_mesh(rc.data)
    bm.free()
    boolean(body, dark_cut(rc))
    for o in recess:
        boolean(body, mat_cut(o, M["t1Body"]))
    # 앞면 이음선: 옆 이음선이 둥근 앞 모서리를 돌아 USB 아래로 지나간다 (1091·1104)
    boolean(body, dark_cut(t1_groove("cut", t1_front_seam_path(), 0.0012, 0.0012)))
    # 이음선 아래 앞 아랫면은 1.5 mm 들어가 있다 (위 껍데기가 살짝 덮음, 1104). 둥근 모서리 앞까지만
    #   아래로 갈수록 조금 더 들어가 살짝 뒤로 누운 거의 수직인 면 (이음선 1.5 mm → 바닥 4 mm): 1091·1104에서 키 큰 아랫면이
    #   위 껍데기보다 어둡게(#918C82 대 #D4CEC2) 보이고, 그 밑 받침은 가는 띠로만 보인다.
    #   둥근 앞 모서리에서도 같이 들어가고, 옆으로 가며 0이 된다 (1104: 아래 몸체 앞면이 모서리까지 한 면)
    rcut = box("cut", -0.2, 0.2, P["YF"] - 0.03, P["YF"] + 0.09, -0.01, P["SEAM_F"] - 0.0006)

    def inset_d(z):
        return 0.0015 + 0.0030 * min(1.0, max(0.0, (P["SEAM_F"] - z) / (P["SEAM_F"] - 0.004)))
    def rc_lo(z):                                                # 아랫면 평면 모서리는 아래로 갈수록 더 둥글다 (1091: 아래 끝에서 몸체 폭이 양쪽 약 12 mm 좁음)
        return P["RC_F"] + 0.003 + inset_d(z) + 0.014 * min(1.0, max(0.0, (P["SEAM_F"] - z) / (P["SEAM_F"] - 0.004)))
    inner = loft("cut", [(z, rrect(-P["HW"], P["HW"], P["YF"] + inset_d(z), P["YF"] + 0.3, rc_lo(z), 12))
                         for z in (-0.02, 0.004, 0.012, 0.020, 0.028, 0.036, P["SEAM_F"], 0.07)])
    boolean(rcut, inner)
    boolean(body, mat_cut(rcut, M["t1Lower"]))                  # 앞 아랫면 재질
    # 화면 둘레 오목한 테 자리: 경사면에서 6 mm 깊이로 판다 (테 벽은 T100_bezel 메시)
    a = math.radians(P["SLOPE"])
    y0, z0 = P["YF"] + 0.0017, P["Z_NOSE"]
    up = Vector((0, math.cos(a), math.sin(a)))
    nrm = Vector((0, -math.sin(a), math.cos(a)))

    def onslope(x, s, off=0.0):
        return Vector((x, y0, z0)) + up * s + nrm * off
    bm = bmesh.new()
    U, V0, V1 = P["FR_U"], P["FR_V0"], P["FR_V1"]
    lo = [bm.verts.new(onslope(x, s, -0.006)) for x, s in ((-U, V0), (U, V0), (U, V1), (-U, V1))]
    hi = [bm.verts.new(onslope(x, s, 0.02)) for x, s in ((-U, V0), (U, V0), (U, V1), (-U, V1))]
    bm.faces.new(lo[::-1])
    bm.faces.new(hi)
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    boolean(body, from_bm(bm, "cut"))
    print('t1_fix_slots body', t1_fix_slots(body))
    print('body validate fixed:', body.data.validate())
    smooth(body, 32)
    body.parent = root
    # 화면 경사면에 사진 텍스처 (사진 1089를 경사면 좌표로 편 그림, 로고·상표 글자는 지움)
    t1_photo_plane(body, "t100_slope", (0, y0, z0), (1, 0, 0), up, nrm, normal_min=0.93,
                   keep=lambda u, v, c: abs(u) < 0.095 and -0.002 < v < 0.1495, rough=0.55)   # v 0.150 위는 사진 속 뚜껑 그늘·초록빛이 구워져 있어 뺌

    # ── 초록 받침: 앞·뒤 두 줄 (옆모습 앞 px 200–340, 뒤 695–828), 그 사이는 어두운 바닥
    #   앞 받침 앞면은 앞 아랫면(치마)과 나란히 6.5 mm 뒤 (y −0.2245): 1091 받침 아래 끝 py 1845 = (y −0.2245, z 0), 보이는 띠 32 px로 일정.
    #   앞 모서리는 반지름 60 mm로 몸체 모서리보다 안쪽 (1101·1104: 앞 모서리에서는 초록이 몸체 밑에 숨고 옆에서 가는 띠로 보임,
    #   1091: 양옆 x ±0.095에서 띠가 가운데보다 25 px 높음 = 받침 앞면이 뒤로 휘어 들어감)
    hb_, rf, yff = P["HW_BASE"], 0.060, -0.2245
    fp = [(hb_, -0.108), (hb_, yff + rf)]
    fp += [(hb_ - rf + rf * math.cos(math.radians(-90 * k / 10)), yff + rf + rf * math.sin(math.radians(-90 * k / 10))) for k in range(1, 11)]
    fp += [(-x, y) for x, y in reversed(fp[1:])] + [(-hb_, -0.108)]
    for nm, pts_ in (("T100_foot_f", fp[::-1]), ("T100_foot_r", rrect(-hb_, hb_, 0.132, 0.222, 0.006, 4))):
        f = prism(nm, pts_, 0.0, P["Z_BASE"] + 0.003, M["t1Green"])
        bevel(f, 0.0015, 2)
        smooth(f, 40)
        f.parent = root
    ub = box("T100_under", -P["HW_BASE"] + 0.01, P["HW_BASE"] - 0.01, -0.11, 0.134, 0.004, P["Z_BOT"] + 0.002, M["t1Dark"])
    ub.parent = root

    # ── 뒷면 전원부 (뒷면 사진 rear_a에서 잰 자리, 글자·정격 내용은 넣지 않음)
    def cyl_y(name, cx, cz, r, ya, yb_, m):
        o = cyl(name, cx, 0.0, r, ya, yb_, m, seg=24)
        o.data.transform(Matrix.Translation((0, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "X"))   # z축 원기둥 → y축
        o.data.transform(Matrix.Translation((0, 0, cz)))
        return o
    yr_lo = P["YR"] - 0.005                                       # 뒷면 아래 (5 mm 안쪽)
    parts = [box("T100_power_switch", 0.0966, 0.1117, P["YR"] - 0.0025, P["YR"] + 0.0015, 0.1416, 0.1707, M["t1Dark"]),   # 로커 스위치
             box("T100_power_inlet", 0.0780, 0.1030, yr_lo - 0.0025, yr_lo + 0.0015, 0.0420, 0.0770, M["t1Dark"]),           # 전원 소켓 (IEC)
             cyl_y("T100_fuse_a", 0.102, 0.111, 0.0062, yr_lo - 0.0025, yr_lo + 0.001, M["t1Dark"]),                          # 퓨즈 홀더 2개
             cyl_y("T100_fuse_b", 0.102, 0.096, 0.0062, yr_lo - 0.0025, yr_lo + 0.001, M["t1Dark"])]
    M["t1Plate"] = mat("t1Plate", "#B7BBC1", 0.45, 0.2)          # 정격 라벨 판 (사진의 연회색 판, 글자 없이)
    parts.append(box("T100_rating_plate", -0.042, 0.043, yr_lo - 0.0005, yr_lo + 0.0008, 0.0194, 0.0726, M["t1Plate"]))
    for o in parts:
        bevel(o, 0.0006, 2, 40)
        smooth(o, 40)
        o.parent = root

    # ── 블록 (통 바닥 위로 9 mm) + 윗면 well 무늬
    bw, bd = P["BLK_W"] / 2, P["BLK_D"] / 2
    blk = prism("T100_block", rrect(-bw - 0.004, bw + 0.004, P["Y_B"] - bd - 0.004, P["Y_B"] + bd + 0.004, 0.004, 3), 0.150, P["Z_BLK"], M["t1Alu"])
    bevel(blk, 0.001, 2)
    blk.parent = root
    decal("T100_block_top", P["BLK_W"], P["BLK_D"], M["t100blk"], (0, P["Y_B"], P["Z_BLK"] + 0.0004), up=(0, 1, 0), parent=root)
    # plate(PLATE96 원점 = 바닥 가운데)가 블록에 꽂혔을 때: well 아래 끝이 블록 윗면 12.9 mm 아래 (예전 값 유지)
    anchor("t100_plate", (0, P["Y_B"], P["Z_BLK"] - 0.0129), root)
    # 경첩 받침 3개 (사진 1096: 통 뒤쪽)
    for x in (-0.062, 0.0, 0.062):
        hb = box("T100_hinge_tab", x - 0.011, x + 0.011, P["Y_H"] - 0.012, P["Y_H"] + 0.004, P["Z_H"] - 0.03, P["Z_H"] - 0.004, M["t1Body"])
        bevel(hb, 0.002, 2)
        hb.parent = root

    # ── 화면 경사면 위: 오목한 테·화면·라벨·상태등 (사진 1089를 경사면 좌표로 편 그림에서 잰 위치, u = x, v = 경사면 거리)
    sc = P["SCR_V"]
    D = P["FR_D"]
    #   테 벽: 바깥(경사면 높이) → 안쪽(5 mm 아래, 유리 가장자리). 사진 텍스처를 같은 경사면 좌표로 입혀 테의 음영을 살린다
    bm = bmesh.new()
    iu, iv0, iv1 = P["SCR_W"] / 2, sc - P["SCR_H"] / 2, sc + P["SCR_H"] / 2
    outer = [bm.verts.new(onslope(x, s, 0.0)) for x, s in ((-U, V0), (U, V0), (U, V1), (-U, V1))]
    inner = [bm.verts.new(onslope(x, s, -D)) for x, s in ((-iu, iv0), (iu, iv0), (iu, iv1), (-iu, iv1))]
    for i in range(4):
        j = (i + 1) % 4
        f = bm.faces.new((outer[i], outer[j], inner[j], inner[i]))
        if f.normal.dot(nrm) < 0:
            f.normal_flip()
    bezel = from_bm(bm, "T100_bezel", M["t1Body"], root)
    t1_photo_plane(bezel, "t100_slope", (0, y0, z0), (1, 0, 0), up, nrm, normal_min=0.5, rough=0.55)
    #   화면: UV 0–1 평면 (페이지가 그린다). 유리 126 × 94.5 mm, 테 바닥에
    decal("T100_screen", P["SCR_W"], P["SCR_H"], M["glass"], onslope(0.0, sc, -D + 0.0004), up=tuple(up), parent=root)
    #   라벨 'T100™ Thermal Cycler' (글자 u −0.054…−0.002, v 0.142, 폭 52 mm; 그림 위쪽 1/3에 글자), 로고 자리 배지 (u −0.096…−0.061, v 0.143), 상태등 (u 0.060–0.074, v 0.136)
    #   라벨 그림: tools/t100_textures.py가 만든 label_t100_v3.png ('T100' 굵은 검정 + 작은 ™ + 보통 굵기 'Thermal Cycler', 사진 1089·1092)
    M["t1Label"] = mat("label_t100_v3", "#333333", 0.6, tex="label_t100_v3.png", tex_alpha=True)
    lb = decal("T100_label", 0.0551, 0.0138, M["t1Label"], onslope(-0.0267, 0.1396, 0.02), up=tuple(up), parent=root)
    drape(lb, [body], axis=tuple(-nrm), offset=0.0007, rigid=True)
    bd_ = logo_badge("T100_badge", 0.0345, onslope(-0.0786, 0.1426, 0.02), (1, 0, 0), tuple(up), root)
    drape(bd_, [body], axis=tuple(-nrm), offset=0.0008, rigid=True)
    led_ = decal("T100_led", 0.0142, 0.0021, led("led_t100_status"), onslope(0.0669, 0.1357, 0.02), up=tuple(up), parent=root)
    drape(led_, [body], axis=tuple(-nrm), offset=0.0008, rigid=True)

    # ── USB (앞 턱 오른쪽, 초록 덮개 29 × 14 mm, x 0.047–0.0756, z 0.050–0.064 — 1091 카메라를 푼 뒤 앞면 평면으로 되짚은 값)
    usb = box("T100_usb", 0.0470, 0.0756, P["YF"] - 0.0012, P["YF"] + 0.004, 0.0500, 0.0640, M["t1Green"])
    bevel(usb, 0.0008, 2)
    usb.parent = root
    decal("T100_usb_port", 0.0148, 0.0047, M["t1Dark"], (0.0606, P["YF"] - 0.0014, 0.0600), parent=usb)   # 포트는 덮개 가운데 위쪽 (1091)
    #   USB 표시(삼지창) — 사진 1091에서 오려 낸 그림, 덮개 오른쪽 8 mm
    M["t1UsbSym"] = mat("label_t100_usb", "#464648", 0.6, tex="photo_t100_usbsym.png", tex_alpha=True)
    us = decal("T100_usb_symbol", 0.0100, 0.0127, M["t1UsbSym"], (0.084, P["YF"] - 0.02, 0.058), parent=usb)   # 부모 = T100_usb (페이지가 누른 곳을 t100_usb로 찾게)
    drape(us, [body], axis=(0, 1, 0), offset=0.0006, rigid=True)

    # ── 뚜껑: 경첩 축 기준으로 들린다 (페이지가 open_deg 만큼 X축 회전)
    HZ = (0, P["Y_H"], P["Z_H"])
    pv = empty("T100_lid", HZ, root)
    pv["open_deg"] = P["OPEN"]
    lys = []
    for k in range(17):
        lys.append(P["Y_LF"] + 0.034 * (1 - math.cos(math.pi / 2 * k / 16)))   # 앞 코는 촘촘히
    lys.insert(1, P["Y_LF"] + 0.0006)
    lys.insert(2, P["Y_LF"] + 0.0015)
    y = lys[-1]
    while y < P["Y_LR"] - 0.008:
        y += 0.012
        lys.append(min(y, P["Y_LR"] - 0.008))
    for k in range(1, 6):
        lys.append(P["Y_LR"] - 0.008 + 0.008 * math.sin(math.pi / 2 * k / 5))
    lys += [P["Y_STEP"] + d for d in (-0.008, -0.004, -0.002, 0.0, 0.002, 0.004, 0.008)]   # 뚜껑 앞·뒤 덩어리 사이 골
    lys = sorted(set(round(v, 6) for v in lys))
    lid = t1_loft_y("T100_lid_mesh", [(v, t1_lid_section(v)) for v in lys], M["t1Body"])
    zb_l = P["Z_TOP"] + 0.0025
    for v in lid.data.vertices:
        x, y0, z = v.co
        dl = t1_lip_front(x) - P["Y_LF"]                        # 앞 끝을 평면에서 휜 곡선으로 (가운데가 앞으로, 앞 3 cm를 늘림)
        sp = y0 - P["Y_LF"]
        s = sp * (1 - dl / 0.03) if sp < 0.03 else sp - dl      # 휜 뒤 입술 앞 끝에서 잰 거리
        if z > zb_l + 1e-5:
            k = (t1_front_top(y0) - zb_l) / (t1_lid_top(y0) - zb_l)        # 앞 덩어리를 뚜껑 바닥 기준으로 눌러 낮춘다 (옆선은 그대로 → 몸통 어깨와 이어짐)
            z1 = zb_l + (z - zb_l) * k
            surf = zb_l + (t1_lid_surf(x, y0) - zb_l) * k
            env = t1_nose_z(x, s, surf)                         # 앞 코 둥글리기
            if env < surf - 1e-6:
                z1 = zb_l + (z1 - zb_l) * (env - zb_l) / (surf - zb_l)
            v.co.z = z1
        v.co.y = y0 + dl * max(0.0, 1 - sp / 0.03)
    lid.data.update()
    # 입술 밑면 파기: 초록 손잡이 바깥면보다 1 mm 안쪽까지 (손잡이 판이 잘린 면을 덮는다)
    secs = []
    for i in range(27):
        x = -P["HDL_W"] + 2 * P["HDL_W"] * i / 26
        path = [q for q in t1_offset(t1_handle_path(x), 0.001) if q[1] > P["Z_TOP"] - 0.004]
        za = path[0][1]
        poly = [(-0.3, 0.185), (path[-1][0], 0.185)] + path[::-1] + [(-0.3, za)]
        secs.append((x, poly))
    t1_boolean(lid, t1_loft_x("cut", secs))
    bevel(lid, 0.0015, 2, 40)
    # 뒤 판 앞 경계 홈: 옆 홈(y 0.022)에서 윗면을 가로질러 가운데가 앞으로 볼록 (1086·1089·1101·옆모습)
    M["t1Seam"] = mat("t1Seam", "#7A756A", 0.75)         # 홈 안쪽: 사진 1089·1101처럼 또렷한 회색 선 (통풍 홈보다 밝게)
    lid.data.materials.append(M["t1Seam"])
    gpath = t1_lid_groove_path(lid)
    print("T100 lid groove path points:", len(gpath))
    if len(gpath) > 8:
        gc = t1_surface_groove("cut", gpath, 0.0013, 0.0016)
        seam_slot = [x.name if x else None for x in lid.data.materials].index(M["t1Seam"].name)
        gc.data.polygons.foreach_set("material_index", [seam_slot] * len(gc.data.polygons))
        before, n0 = lid.data.copy(), len(lid.data.polygons)
        t1_boolean(lid, gc)
        if len(lid.data.polygons) < 0.8 * n0:                    # 불리언이 깨지면 홈 없이 되돌린다
            print("T100 lid groove boolean failed:", n0, "->", len(lid.data.polygons))
            lid.data = before
        else:
            bpy.data.meshes.remove(before)
    print('t1_fix_slots lid', t1_fix_slots(lid))
    print('lid validate fixed:', lid.data.validate())
    smooth(lid, 40)
    # 초록 손잡이: 앞 입술 밑면에서 꺾여 경첩 축 중심 호를 따라 몸통 앞 주머니로 내려간 판 (C자 단면)
    #   경첩 축 중심 호라서 열고 닫을 때 주머니를 따라 미끄러진다. 닫으면 정면에서 아치 밑 렌즈 모양만 보이고,
    #   열면(105°) 뚜껑 꼭대기에서 위를 향한 큰 초록 판이 된다 (영상 1109 f_03–f_05, 사진 1094·1099).
    #   입술 밑 오목한 손가락 면(경로 1–8번 구간)은 조금 짙은 초록: 닫힌 상태에서 입술 그늘에 들어가 사진(1091 렌즈 안쪽 #0D361F, 1089 #091B11)에서
    #   테(#29774F)보다 훨씬 어둡게 보인다. 페이지 조명은 이 그늘을 다 못 만들어서 재질로 조금 보탠다 (열었을 때 너무 티 나지 않게 20 %만).
    M["t1GreenShade"] = mat("t1GreenShade", "#1C6A40", 0.5)
    bm = bmesh.new()
    nx = 36
    cols = []
    for i in range(nx + 1):
        x = -P["HDL_W"] + 2 * P["HDL_W"] * i / nx
        outer = t1_handle_path(x)
        inner = t1_offset(outer, 0.0025)
        cols.append(([bm.verts.new((x, yy, zz)) for yy, zz in outer], [bm.verts.new((x, yy, zz)) for yy, zz in inner]))
    n = len(cols[0][0])
    for i in range(nx):
        (o0, i0), (o1, i1) = cols[i], cols[i + 1]
        for k in range(n - 1):
            f_ = bm.faces.new((o0[k], o0[k + 1], o1[k + 1], o1[k]))
            if 1 <= k <= 8:
                f_.material_index = 1
            bm.faces.new((i0[k], i1[k], i1[k + 1], i0[k + 1]))
        for k in (0, n - 1):
            bm.faces.new((o0[k], o1[k], i1[k], i0[k]))
    for o_, i_ in (cols[0], cols[-1]):
        for k in range(n - 1):
            bm.faces.new((o_[k], i_[k], i_[k + 1], o_[k + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    handle = from_bm(bm, "T100_handle", M["t1Green"])
    handle.data.materials.append(M["t1GreenShade"])
    smooth(handle, 50)
    # 안쪽 가열 뚜껑: 크림색 받침 + 검은 고무 테 + 밝은 테 + 검은 패드 + 고온 경고 (사진 1096: 테 바깥 0.150 × 0.113)
    yb = P["Y_B"]
    heater = prism("T100_heater", rrect(-0.090, 0.090, yb - 0.064, yb + 0.060, 0.010, 4), 0.1845, P["Z_TOP"] + 0.003, M["t1Body"])
    bevel(heater, 0.002, 2)
    smooth(heater, 40)
    gk = prism("T100_heater_gasket", rrect(-0.075, 0.075, yb - 0.0565, yb + 0.0565, 0.010, 5), 0.1818, 0.1846, M["t1Gasket"])
    boolean(gk, prism("cut", rrect(-0.068, 0.068, yb - 0.050, yb + 0.050, 0.006, 4), 0.17, 0.2))
    bevel(gk, 0.0008, 2)
    rg = prism("T100_heater_ring", rrect(-0.068, 0.068, yb - 0.050, yb + 0.050, 0.006, 4), 0.1824, 0.1846, M["t1Ring"])
    boolean(rg, prism("cut", rrect(-0.064, 0.064, yb - 0.046, yb + 0.046, 0.004, 4), 0.17, 0.2))
    pad = box("T100_heater_pad", -0.064, 0.064, yb - 0.046, yb + 0.046, 0.1828, 0.1846, M["t1Pad"])
    #   고온 경고: 흰 테두리 삼각형 + 흰 열 표시, 바탕 투명 (tools/t100_textures.py → hot_t100.png; 사진 1096·영상 f_05)
    M["t1Hot"] = mat("hot_warning_t100", "#FFFFFF", 0.5, tex="hot_t100.png", tex_alpha=True)
    hot = decal("T100_hot", 0.036, 0.036, M["t1Hot"], (0, yb, 0.18265), right=(1, 0, 0), up=(0, -1, 0))
    #   가열 뚜껑 양옆 크림색 팔 (사진 1096: 열린 뚜껑에서 가열판 테 바로 바깥 양쪽, 경첩까지 내려옴; 닫으면 통 양옆 안쪽에 들어감)
    arms = []
    for sx in (-1, 1):
        a_ = box("T100_heater_arm", sx * 0.0915, sx * 0.0990, yb - 0.050, P["Y_H"] + 0.002, 0.1870, P["Z_TOP"] + 0.003, M["t1Body"])
        bevel(a_, 0.0015, 2, 40)
        smooth(a_, 40)
        arms.append(a_)
    adopt([lid, handle, heater, gk, rg, pad, hot] + arms, pv, HZ)

    for ob in [o for o in bpy.data.objects if o.type == "MESH" and o.parent in (root, pv)]:
        t1_fix_slots(ob)                                        # 불리언 절단면이 빈 재질 칸에 들어가 흰색으로 나오지 않게
    hotspot("t100_body", (P["HW"] + 0.005, 0.08, 0.10), root)
    hotspot("t100_lid", (0, 0.03, P["Z_LID"] + 0.008), root)
    # 손잡이 기준점은 뚜껑 피벗(T100_lid) 아래에 둔다: 뚜껑을 열면 같이 움직여 실습의 동그라미가 손잡이를 따라간다
    hotspot("t100_handle", (0 - HZ[0], t1_lip_front(0) - 0.004 - HZ[1], t1_arch(0) - 0.006 - HZ[2]), pv)   # 입술 앞 끝 바로 아래·앞 (초록 테 앞)
    hotspot("t100_block", (0, P["Y_B"], P["Z_BLK"] + 0.01), root)
    hotspot("t100_screen", tuple(onslope(0, sc, 0.012)), root)
    hotspot("t100_usb", (0.0613, P["YF"] - 0.01, 0.057), root)
    if "--t100open" in ARGV:                                   # 미리보기 렌더 전용: 뚜껑을 연 모습
        pv.rotation_euler = (-math.radians(P["OPEN"]), 0, 0)
    return root


# 사진과 같은 방향 샷 (월드 좌표, T100 원점 (0, 0.03, 0))
SHOTS_t100 = {
    # 사진 원본 화각: 아이폰 26 mm 환산 (긴 변 2000 px → 초점 약 1500 px) → 세로 사진(3:4)은 렌즈 20.5 mm 렌더의 가운데 3:4, 가로 사진(4:3)은 27 mm
    # 카메라 자리는 사진마다 PnP로 푼 값: 화면 유리 네 모서리·상태등·배지 자리·USB 덮개 모서리(모델 좌표) ↔ 사진 픽셀 (잔차 3–20 px)
    "t100_p1091": ("t100", (0.0048, -0.0507, 0.1732), 0.450, -0.7, -0.8, 20.5),   # 정면 낮게 (1091, 카메라 앞면에서 0.30 m·높이 0.17 m, 잔차 3.6 px)
    "t100_p1089": ("t100", (0.0089, -0.0287, 0.1669), 0.391, 24.7, -1.5, 20.5),   # 정면 위에서 (1089, 잔차 3.6 px)
    "t100_p1101": ("t100", (0.0152, 0.0115, 0.1681), 0.597, 19.0, 61.0, 27.0),    # 오른쪽 앞 3/4, 옆면이 크게 (1101)
    "t100_p1104": ("t100", (0.0471, -0.0322, 0.1383), 0.529, -2.4, 21.6, 27.0),   # 오른쪽 앞 3/4 낮게 (1104)
    "t100_side": ("t100", (0.0, 0.03, 0.115), 1.6, 2, 90, 50),           # 옆모습 (refs side_profile_b, 앞이 왼쪽)
    "t100_p1086": ("t100", (0.0, 0.0, 0.15), 0.62, 72, 0, 20.7),         # 위 (1086)
    "t100_p1096": ("t100", (0.0, -0.02, 0.25), 0.50, 10, 0, 20.7),       # 뚜껑 열고 정면 (1096) — --t100open
    "t100_pf05": ("t100", (0.0, 0.03, 0.20), 0.60, 58, 0, 20.7),         # 뚜껑 열고 위에서 (영상 f_05) — --t100open
}
