# ---------------------------------------------------------------- PX1 PCR Plate Sealer (v3)
# 크기 W×D×H = 19.2 × 24.8 × 21.9 cm, 화면 10.9 cm(4.3") 컬러 터치스크린, 7.3 kg
#   — Bio-Rad PX1 제품 페이지 사양표 (web.archive.org 2013-09-01·2022-01-21 사본,
#     _work/refs/docs/biorad_px1_product_page_wayback20130901.html). 설명서(10023997 Rev B)에는 치수가 없다.
# 나머지는 연구실 사진에서 공식 폭 19.2 cm를 자로 삼아 잰 값 (iPhone 16 Pro, 24 mm 환산 — 원본 HEIC EXIF):
#   1027 정면: 드로어 앞판 폭 0.189 m·높이 z 0.012–0.093, 화면 아래 턱 코 z ≈ 0.147(화면 아래 끝보다 약 5 mm 아래), 턱이 앞판보다 약 1.8 cm 앞
#   1044 화면 경사면을 거의 수직으로 봄: 화면 칸 469×266 px = 96.7×54.9 mm(16:9, 4.3"와 맞음), 경사 32°,
#        로고·글자·빨간 사각·초록 LED 위치 (아래 s = 턱에서 경사면을 따라 올라간 거리)
#   1037·1042 위에서: 윗판 뒤→앞 이음선 0.182 m, 앞 덮개(윗띠+경사면) 약 0.065 m
#   1043·1044·1039 드로어 열림: 알루미늄 판, 받침 홈(모서리 반달 홈), 홈 앞 가로 홈, 뒤쪽 나사·핀, 회색 드로어 몸통
#   드로어 (2026-12-03 다시 잼): 1037(위)·1044(앞 위) 사진을 풀어 둔 카메라로 되쏘아 쟀다 (확인 스크립트는 작업 기록 참고)
#     - 나오는 길이 0.169 m (2026-12-03 다시): 판 위 표시·가로 홈·홈 앞 끝은 두 사진(z 0.054로 되쏘기)이 2 mm 안에서 맞고
#       (열린 자리 홈 앞 끝 −0.219, 가로 홈 −0.226, 표시 꼭짓점 −0.235, 밑변 −0.254), 앞판 위 테는 1044 −0.263…−0.275,
#       1037 −0.270…−0.288로 어긋나 평균을 씀
#     - 알루미늄 판 폭 약 155 mm, 회색 드로어 몸통 약 164 mm (1037 되쏘기 164–170 mm, 1042 판/홈 비 1.155)
#     - 받침 홈(pocket) 안쪽 130 × 92 mm, 모서리 반달 홈:
#         폭은 1037 되쏘기 128–136 mm, 다른 장비 사진(refs px1_photo_drawer_open_96well_block.jpg)에서 블록 118 mm가 홈 폭의 0.92
#         앞뒤는 1044 되쏘기(z 0.054: 앞 −0.219, 뒤 −0.127 → 92 mm). 홈 앞 끝과 가로 홈 사이 턱 약 2.5 mm (1037·1044)
#     - 홈 앞 가로 홈(146 × 7 mm), 그 앞 뜨거움 표시(1037에서 폭 약 22 mm, 높이 19 mm), 표시 밑변에서 약 8 mm 앞이 걸쇠 뒤 끝(1037)
#       1037 위 사진에서 칸이 넓어 보이는 것은 카메라가 뒤 위에서 앞으로 비스듬히 내려다봐 위 테 밑 칸 속이 보이기 때문
#     - 알루미늄 판 윗면 z 0.054 (2026-12-03 다시): 1044·1037 삼각측량은 0.054–0.058, 1039·1040 옆 사진은 판이 앞판 위 끝에
#       더 가깝게(15–25 mm 아래) 보임. 그러나 블록(46)+plate+호일이 드로어 입구 아래로 들어가야 하고, 입구 위(앞 띠 아래 끝)는
#       1027 확대에서 앞판 위 끝(0.093)보다 약 1 mm 위라 판을 더 올리지 못함. 홈 깊이 8.5 mm(1039·1044 홈 뒷벽 띠 6–10 mm)로 두어
#       호일 윗면 0.0935 (입구 0.0944 아래). 자로 재서 확인 필요
#     - 알루미늄 판 두께 12.5 mm (1039 확대: 판 옆면이 회색 드로어 몸통 위로 약 9–12 mm)
#     - 앞판은 얇은 껍데기: 가운데가 4 mm 앞으로 휨(1044·1037·1040), 위 끝은 둥글게 말린 테(앞 r 1.8 mm)가 뒤로 11 mm 턱,
#       양 끝은 뒤로 꺾인 날개(7.5 mm)와 끝이 살짝 들린 귀. 테 밑에 칸 상자(칸막이 3개, 앞면 → 뒷벽 12 mm), 뒷벽은 판 높이까지
#       (1037·1042 뒤 위에서는 테 밑 칸 속이 비스듬히 보이고, 1044·1043·영상 1045·제조사 사진처럼 앞 위에서는 테 바로 뒤로 판과 표시만 보임)
#     - 상자와 판을 잇는 금속 걸쇠 2개(|x| 21–76 mm, 앞뒤 약 10 mm, 나사 x ±60 mm, 1037)
#     - 홈 뒤 회색 판: 홈 뒤 끝에서 10 mm 뒤부터, 나사 2개(x ±52 mm)·핀·뒤 끝 y ≈ 0.10 (1044 되쏘기, 1039)
#   plate support block 118 × 77.5 × 46 mm, plate·호일·sealing frame 치수는 consumables.py(CS) 값을 따른다
#   뒷면은 연구실 사진이 없어 다른 장비 사진(_work/refs/img/px1_plate_sealer/px1_photo_rear_panel.jpg) 비율로 둠
#   앞 덮개 아래 턱(chin)은 1027·1039·1040에서 둥글게 말려 들어가는 모양 (약 12 mm 높이에 걸쳐 둥근 경사)
# 겉면은 사진 텍스처(photo_px1_face / photo_px1_front / photo_px1_top, 설정 blender/phototex/px1.json).
# 사진에서 BIO-RAD 로고와 "PX1™ PCR Plate Sealer" 글자는 지우고 배지·라벨 그림을 붙인다.
PX = dict(
    W=0.096, WS=0.0945, H=0.219,       # 반폭(앞 덮개·윗판), 옆판 반폭(1.5 mm 들어감: 1039·1040 앞 덮개 옆 경계 단), 높이
    YB=0.124, YF=-0.108, ZB=0.003,     # 뒷면 y, 앞판·띠 앞면 y, 몸체 바닥 z (아래는 초록 발)
    DW=0.0945, ZD0=0.012, ZD1=0.093,   # 드로어 앞판 반폭, 아래·위 z
    ZLIP=0.147, YLIP=-0.1265,         # 경사면 아래 끝 = 턱 코 (s = 0). 턱 코가 몸체 깊이 24.8 cm의 앞 끝 (1027: 턱 코가 화면 아래 끝보다 약 5 mm 아래)
    TH=math.radians(36.0),             # 경사면 기울기 (수직에서). 사진 1027·1037·1044 카메라 자세 풀이(cv2.solvePnP)를 함께 맞춘 값
    YSEAM=-0.058,                      # 윗판과 앞 덮개 이음선
    ZOP=0.0944,                        # 드로어 입구 위 = 앞 띠 아래 끝 (1027 확대: 앞판 위 끝과 띠 사이 약 1 mm 틈)
    OPEN=0.169,                        # 드로어가 나오는 길이: 위 테 뒤 끝(1044 −0.263·1037 −0.270, 열린 자리)과 테 앞(가운데) 평균
    BOX=0.012,                         # 앞판 앞면 → 칸 상자 뒷벽 = 알루미늄 판 앞 끝 (걸쇠 밑)
    BOW=0.004, LIP=0.011,              # 앞판 가운데가 앞으로 휜 양, 위 테 턱 깊이 (테 띠: 1044 가운데 11 mm·끝 6–8 mm, 1037 가운데 18·끝 12 mm.
                                       #  두 사진 평균. 1044에서 테가 걸쇠를 가리고 표시 밑변에 걸침)
    PY=-0.0044, ZPF=0.0455, ZAL=0.054,  # 받침 홈 가운데 y, 홈 바닥 z(홈 깊이 8.5 mm), 알루미늄 판 윗면 z (닫힌 상태, 드로어 좌표)
    PKX=0.065, PKY=0.046,              # 받침 홈 안쪽 반폭·반깊이 (130 × 92 mm: 앞뒤는 1044 되쏘기 92 mm, 폭은 1037 128–136 mm)
)
# consumables.py CS 값 (같이 맞춰야 블록·plate·frame이 딱 얹힘): 블록 높이 BH, plate deck 아랫면 PDB, plate 맨 위 PH,
# 호일 두께, sealing frame 높이 FH와 윗 테 두께(0.8 mm, frame 윗 테가 호일 위에 얹힘)
PX1_STACK = dict(BH=0.046, PDB=0.02068 - 0.0018, PH=0.02068, FOIL=0.00015, FH=0.022, FLANGE=0.0008)


def px1_face(s, x=0.0, w=0.0):
    """경사면 위 점: s = 턱에서 면을 따라 위로 간 거리, w = 면 바깥쪽 거리."""
    th = PX["TH"]
    U = Vector((0, math.sin(th), math.cos(th)))
    N = Vector((0, -math.cos(th), math.sin(th)))
    return Vector((x, PX["YLIP"], PX["ZLIP"])) + U * s + N * w


def px1_frame(s, x=0.0, w=0.0):
    """경사면 좌표계 (열: 오른쪽 X, 면 위쪽 U, 바깥 법선 N)."""
    th = PX["TH"]
    X = Vector((1, 0, 0))
    U = Vector((0, math.sin(th), math.cos(th)))
    m = Matrix((X, U, X.cross(U))).transposed().to_4x4()
    m.translation = px1_face(s, x, w)
    return m


def px1_fillet(pts, radii, seg_deg=10.0):
    """2D 다각형 꼭짓점을 반지름 radii로 둥글린다 (볼록·오목 모두)."""
    out, n = [], len(pts)
    for i in range(n):
        p1, r = Vector(pts[i]), radii[i]
        if r <= 0:
            out.append((p1.x, p1.y))
            continue
        d1 = (Vector(pts[i - 1]) - p1).normalized()
        d2 = (Vector(pts[(i + 1) % n]) - p1).normalized()
        phi = math.acos(max(-1.0, min(1.0, d1.dot(d2))))
        t = r / math.tan(phi / 2)
        c = p1 + (d1 + d2).normalized() * (r / math.sin(phi / 2))
        t1, t2 = p1 + d1 * t, p1 + d2 * t
        a1 = math.atan2(t1.y - c.y, t1.x - c.x)
        a2 = math.atan2(t2.y - c.y, t2.x - c.x)
        da = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
        k = max(2, int(abs(math.degrees(da)) / seg_deg))
        out += [(c.x + r * math.cos(a1 + da * j / k), c.y + r * math.sin(a1 + da * j / k)) for j in range(k + 1)]
    return out


def px1_boxes(name, boxes, m=None):
    """여러 상자를 한 메시로 (불리언 한 번에 여러 홈을 팔 때)."""
    bm = bmesh.new()
    for x0, x1, y0, y1, z0, z1 in boxes:
        vs = [bm.verts.new(v) for v in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                                         (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
        for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def px1_cyls(cs, z0, z1, seg=24, name="cut", m=None):
    """여러 원기둥 [(cx, cy, r), ...]을 한 메시로 (구멍 여러 개를 불리언 한 번에)."""
    bm = bmesh.new()
    for cx, cy, r in cs:
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r, depth=z1 - z0,
                              matrix=Matrix.Translation((cx, cy, (z0 + z1) / 2)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def px1_round_prism(name, prof, W, r, n=5, m=None, mid=(), deform=None):
    """옆에서 본 단면 prof [(y, z)]를 x −W…W로 민 입체. 앞을 보는 면(법선 y<0)의 양 옆 모서리만 반지름 r로 둥글린다.
    mid: 가운데에 더 넣을 x 단면들 (휘게 할 때), deform(x, y, z) → (x, y, z): 꼭짓점마다 옮기기."""
    k = len(prof)
    P2 = [Vector(p) for p in prof]
    area = sum(P2[i].x * P2[(i + 1) % k].y - P2[(i + 1) % k].x * P2[i].y for i in range(k))
    sgn = 1.0 if area > 0 else -1.0                 # 반시계면 바깥 법선 = 변 방향을 시계로 90°
    nrm = []
    for i in range(k):
        e0 = (P2[i] - P2[i - 1]).normalized()
        e1 = (P2[(i + 1) % k] - P2[i]).normalized()
        n0 = Vector((e0.y, -e0.x)) * sgn
        n1 = Vector((e1.y, -e1.x)) * sgn
        nrm.append((n0 + n1).normalized())
    wts = [max(0.0, min(1.0, (-q.x - 0.05) / 0.35)) for q in nrm]   # 앞을 볼수록 1 (y가 바깥 법선의 첫 성분)
    rings = []
    for side in (-1, 1):
        steps = range(n + 1) if side < 0 else range(n, -1, -1)
        for j in steps:
            a = math.radians(90.0 * j / n)
            x = side * (W - r + r * math.cos(a))
            d = r - r * math.sin(a)
            rings.append((x, d))
        if side < 0:
            rings += [(x, 0.0) for x in sorted(mid) if abs(x) < W - r - 1e-5]
    bm = bmesh.new()
    vs = []
    for x, d in rings:
        row = [(x, P2[i].x - nrm[i].x * d * wts[i], P2[i].y - nrm[i].y * d * wts[i]) for i in range(k)]
        if deform:
            row = [deform(*p) for p in row]
        vs.append([bm.verts.new(p) for p in row])
    bm.faces.new(vs[0][::-1])
    bm.faces.new(vs[-1])
    for a, b in zip(vs, vs[1:]):
        for i in range(k):
            j = (i + 1) % k
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def px1_bold_label(src):
    """라벨 그림의 알파를 상하좌우 1 px 굵힌 그림 (파일로 저장하지 않고 GLB에 묶음)."""
    import numpy as np
    w, h = src.size
    px = np.empty(w * h * 4, dtype=np.float32)
    src.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)
    a = px[..., 3]
    b = a.copy()
    for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
        b = np.maximum(b, np.roll(a, d, axis=ax))
    px[..., 3] = b
    px[..., :3] = 70 / 255.0                     # 글자색 #464646 (원본 그림과 같게, 투명 칸 색이 새지 않게)
    img = bpy.data.images.new("label_px1_bold", w, h, alpha=True)
    img.pixels.foreach_set(px.ravel())
    img.pack()
    return img


def px1_paint(o, m, test):
    """test(면 중심, 법선)이 참인 면에 재질 m을 칠한다."""
    me = o.data
    if m.name not in [x.name for x in me.materials if x]:
        me.materials.append(m)
    slot = [x.name if x else "" for x in me.materials].index(m.name)
    for p in me.polygons:
        if test(p.center, p.normal):
            p.material_index = slot
    me.update()


def build_px1():
    P = PX
    W, WS, H, YB, YF, ZB = P["W"], P["WS"], P["H"], P["YB"], P["YF"], P["ZB"]
    DW, ZD0, ZD1 = P["DW"], P["ZD0"], P["ZD1"]
    root = empty("PX1", (-0.40, 0.03, 0))
    M["px1Body"] = mat("px1Body", "#CCC5B5", 0.5)       # 사진이 안 덮는 면 (사진 평균보다 조금 어둡고 따뜻하게)
    M["px1Side"] = mat("px1Side", "#C5BEAF", 0.55)      # 옆판 (1039·1040: 앞면보다 회색으로 보임)
    M["px1Back"] = mat("px1Back", "#BFB9AA", 0.6)       # 뒤판 (조금 더 짙은 회베이지)
    M["px1Dark"] = mat("px1Dark", "#242528", 0.75)      # 드로어 안쪽
    M["px1Gray"] = mat("px1Gray", "#58595C", 0.6, 0.15)  # 알루미늄 판 아래 짙은 회색 드로어 몸통 (1039 사진 #55554D–#676769)
    M["px1Alu"] = mat("px1Alu", "#A6A7A5", 0.65, 0.5)   # 드로어 알루미늄 판, 비드블라스트 무광 (1044 홈 바닥 #BCBBB8)
    M["px1AluEdge"] = mat("px1AluEdge", "#F0F1F1", 0.35, 0.2)   # 홈·가로 홈 테두리의 반짝이는 가공 모서리 (1044)
    M["px1AluDark"] = mat("px1AluDark", "#BDBEBE", 0.4, 0.4)  # 홈·가로 홈 벽: 가공면이라 판 윗면보다 반짝임 (1044·1039)
    M["px1AluLine"] = mat("px1AluLine", "#3E3F40", 0.6, 0.3)    # 홈 바닥과 벽이 만나는 짙은 그늘선 (1044·1039)
    M["px1Steel"] = mat("px1Steel", "#3F4043", 0.5, 0.3)  # 홈 뒤 짙은 회색 판 (1044 사진 #606062)
    M["px1Latch"] = mat("px1Latch", "#8E8F91", 0.45, 0.6)  # 칸 상자와 판을 잇는 걸쇠 (1037)
    M["px1Box"] = mat("px1Box", "#97928A", 0.7)         # 앞판 뒤 칸 상자 안 (1037 그늘 #767369)
    M["px1Platen"] = mat("px1Platen", "#5B5E62", 0.45, 0.6)
    M["px1Red"] = mat("px1Red", "#7A0C14", 0.9)         # 화면 오른쪽 위 빨간 사각, 무광 스티커 (1027 사진 #99272F)
    # 'PCR Plate Sealer' 글자: 라벨 그림(#464646)에 짙은 색을 곱해 사진처럼 숯색으로 (재질 이름은 label_로 시작해야 겹침 방지).
    # 글자 획이 가늘어(폭의 1.2 %) 작게 보면 흐려지므로 알파를 1 px 굵혀 메모리 그림으로 씀 (사진 획은 폭의 1.4 %)
    lbl = M["lblPX"].copy()
    lbl.name = "label_px1_dark"
    nt = lbl.node_tree
    tex = next(nd for nd in nt.nodes if nd.type == "TEX_IMAGE")
    tex.image = px1_bold_label(tex.image)
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
    mix.inputs[0].default_value = 1.0
    mix.inputs[7].default_value = (0.32, 0.32, 0.32, 1.0)
    nt.links.new(tex.outputs["Color"], mix.inputs[6])
    nt.links.new(mix.outputs[2], nt.nodes["Principled BSDF"].inputs["Base Color"])
    nt.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9   # 인쇄 글자: 반사광이 글자를 하얗게 덮지 않게
    M["px1Label"] = lbl

    # ── 몸체: 옆에서 본 단면(뒤·위·경사면·턱·턱 아래 오목·앞 띠)을 X로 민다
    th = P["TH"]
    s_top = (H - P["ZLIP"]) / math.cos(th)                       # 경사면 선이 윗면 높이에 닿는 s
    yC = P["YLIP"] + s_top * math.sin(th)
    yD, zD = P["YLIP"], P["ZLIP"]                                 # 턱 코
    # 턱 아래는 둥글게 비스듬히 들어감 (1027: 턱 그늘이 약 12 mm 높이에 걸쳐 번짐, 1040 옆에서 둥근 턱)
    prof = px1_fillet([(YB, ZB), (YB, H), (yC, H), (yD, zD), (YF, P["ZLIP"] - 0.017), (YF, ZB)],
                      [0.002, 0.004, 0.014, 0.008, 0.006, 0.002], seg_deg=7.5)
    print("PX1 depth (back − chin nose) %.4f m" % (YB - min(p[0] for p in prof)))
    # 앞 덮개 옆 모서리는 더 둥글게 (1036·1040: 정면에서 덮개 위·옆 모서리가 약 5 mm로 둥긂)
    body = px1_round_prism("PX1_body", prof, W, 0.005, 5, M["px1Body"])
    # 옆판은 앞 덮개·윗판 테보다 1 mm 안쪽 (사진에 이음 단이 보임). 앞 덮개 옆 경계는 위에서 아래로 휘어 내려온다
    side_cut = [(-0.0995, -0.1), (0.3, -0.1), (0.3, H - 0.011), (-0.0585, H - 0.011), (-0.0610, 0.200), (-0.0680, 0.188),
                (-0.0780, 0.174), (-0.0880, 0.160), (-0.0950, 0.149), (-0.0985, 0.138), (-0.0995, 0.125)]
    for x0, x1 in ((WS, 0.2), (-0.2, -WS)):
        boolean(body, prism("cut", side_cut, x0, x1, axis="X"))
    boolean(body, box("cut", -0.2, 0.2, YB - 0.0012, 0.3, -0.1, H - 0.011))                 # 뒤판 (윗판 테가 덮음)
    boolean(body, box("cut", -0.083, 0.083, YB - 0.0027, 0.3, 0.012, H - 0.015))            # 뒤판 가운데 판
    boolean(body, box("cut", -DW - 0.0006, DW + 0.0006, -0.2, YF + 0.0045, ZD0 - 0.0006, P["ZOP"]))  # 드로어 앞판 자리 (위 1 mm 틈, 둥근 끝이 4 mm 뒤로 감)
    boolean(body, box("cut", -0.0838, 0.0838, -0.2, YF + 0.0115, 0.0145, P["ZOP"]))         # 앞판 위 테·칸 상자가 들어가는 자리
    boolean(body, box("cut", -DW - 0.0006, DW + 0.0006, -0.2, YF + 0.0085, ZD1 - 0.0045, P["ZOP"]))  # 위 테 턱 자리 (앞 덮개 폭 구간)
    boolean(body, box("cut", -0.0938, 0.0938, -0.2, YF + P["LIP"] + 0.0008, ZD1 - 0.0045, P["ZOP"]))  # 위 테 턱 자리 (옆판 안쪽)
    for sx in (-1, 1):   # 앞판 양 끝 날개(뒤로 7.5 mm)·귀가 들어가는 홈 (앞 띠 앞쪽 3 mm 뒤라 앞에서는 안 보임, 옆벽 2 mm 남김)
        boolean(body, box("cut", *sorted((sx * 0.0903, sx * 0.0942)), YF + 0.0030, YF + 0.0083, ZD0 - 0.0006, ZD1 + 0.0018))
    boolean(body, box("cut", -0.0855, 0.0855, -0.2, 0.106, 0.0145, P["ZOP"]))               # 드로어 입구·안쪽 (드로어 뒤 끝 0.102)
    boolean(body, box("cut", -0.0855, 0.0855, -0.094, 0.106, 0.0145, 0.106))                # 가열판 자리
    bevel(body, 0.0022, 3, 40)
    boolean(body, box("cut", -0.2, 0.2, P["YSEAM"] - 0.0005, P["YSEAM"] + 0.0005, H - 0.0008, H + 0.01))   # 윗면 이음선
    # 화면 자리: 경사면에서 2.5 mm 들어간 홈 (벽이 비스듬함)
    rec = loft("cut", [(-0.0025, rrect(-0.04925, 0.04925, -0.02825, 0.02825, 0.002, 4)),
                       (0.0, rrect(-0.05125, 0.05125, -0.03025, 0.03025, 0.003, 4)),
                       (0.01, rrect(-0.05125, 0.05125, -0.03025, 0.03025, 0.003, 4))])
    rec.data.transform(px1_frame(0.038))
    boolean(body, rec)
    # 뒷면: 통풍 홈 17개 (뒤 사진 비율)
    slots = [(-0.0715 + k * 0.0058, -0.0689 + k * 0.0058, YB - 0.01, 0.3, 0.1672, 0.2006) for k in range(17)]
    boolean(body, px1_boxes("cut", slots))
    boolean(body, _px1_fan_cut())
    smooth(body, 40)
    # 큰 옆판(평면)과 둥근 앞 모서리 사이는 날카롭게: 옆판 노멀이 섞여 대각선 그늘이 생기는 것을 막는다
    bm = bmesh.new()
    bm.from_mesh(body.data)
    for e in bm.edges:
        if len(e.link_faces) == 2:
            a, b = (abs(f.normal.x) > 0.995 for f in e.link_faces)
            if a != b:
                e.smooth = False
    bm.to_mesh(body.data)
    bm.free()
    body.parent = root

    # 겉면 사진: 경사면(1044), 앞 띠·아래(1027), 윗면(1037). 드로어 안쪽은 어둡게, 뒤판은 짙게
    photo_faces(body, "px1_face", "front", normal_min=0.35, rough=0.5, keep=lambda c: c.z > P["ZLIP"] - 0.0025)
    photo_faces(body, "px1_front", "front", normal_min=0.35, rough=0.5, keep=lambda c: c.z <= P["ZLIP"] - 0.0025 and c.y < -0.09)
    photo_faces(body, "px1_top", "top", normal_min=0.35, rough=0.5, keep=lambda c: c.z > H - 0.02)
    px1_paint(body, M["px1Back"], lambda c, n: n.y > 0.9 and c.y > YB - 0.004 and abs(c.x) < 0.0835 and 0.011 < c.z < H - 0.014)
    px1_paint(body, M["px1Side"], lambda c, n: abs(n.x) > 0.95 and abs(c.x) > WS - 0.0005 and c.y > -0.0995 and c.z < H - 0.0105)
    px1_paint(body, M["px1Dark"], lambda c, n: abs(c.x) < 0.0858 and -0.0945 < c.y < 0.1003 and 0.0143 < c.z < 0.1063)
    px1_paint(body, M["px1Dark"], lambda c, n: YB - 0.0105 < c.y < YB - 0.0026 and abs(c.x) < 0.075 and 0.167 < c.z < 0.201)  # 통풍 홈 안

    # ── 초록 고무발 (모서리, 사진 px1_photo_3q_*)
    feet = px1_boxes("PX1_feet", [(sx * 0.094 - (0.016 if sx > 0 else 0), sx * 0.094 + (0.016 if sx < 0 else 0), y0, y0 + 0.016, 0.0, ZB + 0.001)
                                  for sx in (-1, 1) for y0 in (-0.104, 0.102)], M["green"])
    feet.parent = root

    # ── 화면·테두리 (페이지가 PX1_screen에 화면을 그림: UV 0–1 평면)
    th = P["TH"]
    U = (0, math.sin(th), math.cos(th))
    N = Vector((0, -math.cos(th), math.sin(th)))
    decal("PX1_bezel", 0.0985, 0.0565, M["bezel"], px1_face(0.038, 0.0, -0.0025 + 0.0003), up=U, parent=root)
    decal("PX1_screen", 0.0967, 0.0549, M["glass"], px1_face(0.038, 0.0, -0.0025 + 0.0007), up=U, parent=root)
    # 상태 LED (초록=가열·유지, 주황=자동 꺼짐 — 설명서 Ch.1), 로고 배지, 모델명 라벨
    for nm, w, h, m, x, s in (("PX1_led", 0.0163, 0.0030, led("led_px1"), 0.0785, 0.0662),
                              ("PX1_label", 0.0576, 0.0169, M["px1Label"], -0.0624, 0.0510)):
        d = decal(nm, w, h, m, px1_face(s, x), up=U, parent=root)
        drape(d, [body], axis=-N, offset=0.0005, rigid=True)
    bd = logo_badge("PX1_badge", 0.0229, px1_face(0.0618, -0.0803), (1, 0, 0), U, root)
    drape(bd, [body], axis=-N, offset=0.0006, rigid=True)
    # 연구실 장비 화면 오른쪽 위의 빨간 사각 (사진마다 보임, 약 8.5 mm)
    rm = prism("PX1_redmark", rrect(-0.00425, 0.00425, -0.00425, 0.00425, 0.0012, 4), 0.0, 0.0012, M["px1Red"])
    bevel(rm, 0.0004, 2, 40)
    rm.data.transform(px1_frame(0.0642, 0.056, 0.0001))
    rm.parent = root

    # ── 뒷면 부품 (다른 장비 뒤 사진 비율): 팬 망, 전원 소켓·스위치, 라벨(글자 없음), 나사
    fan = cyl("PX1_fan", 0.0, 0.0, 0.0176, 0.0, 0.0015, M["black"], seg=40)
    fan.data.transform(Matrix.Translation((0.047, YB - 0.0047, 0.177)) @ Matrix.Rotation(-math.pi / 2, 4, "X"))
    inlet = box("PX1_inlet", -0.0655, -0.0365, YB - 0.003, YB + 0.0015, 0.0474, 0.1024, M["black"])
    bevel(inlet, 0.001, 2, 40)
    sw = box("PX1_switch", -0.058, -0.044, YB + 0.0015, YB + 0.0035, 0.081, 0.092, M["rubber"])
    lab = box("PX1_rearlabel", -0.034, 0.036, YB - 0.0027, YB - 0.0019, 0.0513, 0.0984, mat("px1Label", "#EEEDE8", 0.6))
    scr = px1_boxes("PX1_screws", [(x - 0.0022, x + 0.0022, YB - 0.003, YB - 0.0015 + (0.0012 if z > 0.2 else 0), z - 0.0022, z + 0.0022)
                                   for x, z in ((-0.0766, 0.167), (0.077, 0.164), (-0.069, 0.041), (0.0656, 0.0387))], M["silver"])
    for o in (fan, inlet, sw, lab, scr):
        o.parent = root

    # ── 안쪽: 가열판(platen)과 드로어 레일 (드로어가 열리면 입구로 보임)
    # 가열판은 입구 위(0.094)보다 위에 둠: 블록+plate+호일 맨 위 0.093, frame을 쓰면 0.0938 (드로어를 닫아도 겹치지 않게)
    platen = box("PX1_platen", -0.068, 0.068, -0.054, 0.050, 0.0948, 0.1028, M["px1Platen"])   # plate(홈 가운데 y −0.004 ± 43 mm)를 덮게
    bevel(platen, 0.0015, 2, 40)
    rails = px1_boxes("PX1_rails", [(-0.0855, -0.0828, -0.09, 0.104, 0.0145, 0.024), (0.0828, 0.0855, -0.09, 0.104, 0.0145, 0.024)], M["rubber"])
    for o in (platen, rails):
        o.parent = root

    # ── 드로어 (앞으로 나옴, 모터 구동이라 늘 같은 자리까지). 피벗은 본체 원점, 닫힌 상태 그대로 둠
    pv = empty("PX1_drawer", (0, 0, 0), root)
    anchor("px1_drawer_open", (0, -P["OPEN"], 0), root)
    PY, ZPF, ZAL, PKX, PKY = P["PY"], P["ZPF"], P["ZAL"], P["PKX"], P["PKY"]
    S = PX1_STACK
    # 받침 블록은 홈 바닥에, plate는 deck 아랫면이 블록 윗면에(well은 블록 구멍 속), frame은 윗 테가 호일 위에 얹힘
    z_plate = ZPF + S["BH"] - S["PDB"]
    z_frame = z_plate + S["PH"] + S["FOIL"] - (S["FH"] - S["FLANGE"])
    anchor("px1_block", (0, PY, ZPF), pv)
    anchor("px1_plate", (0, PY, z_plate), pv)
    anchor("px1_frame", (0, PY, z_frame), pv)
    # 앞판: 얇은 껍데기(앞면 3 mm, 가운데가 BOW만큼 앞으로 휨, 위 끝은 둥글게 말린 테가 뒤로 LIP 턱) + 양 끝 날개 +
    # 테 밑 칸 상자(칸막이 3개, 1037·1042). 상자 뒷벽은 판 높이까지만이고 그 위는 테 밑으로 트여 있어 뒤 위(1037)에서는
    # 비스듬히 칸 속이 보이고, 앞 위(1044·1043·영상 1045·제조사 사진 fig 8B)에서는 테 바로 뒤로 판·뜨거움 표시만 보인다
    BOW, LIP = P["BOW"], P["LIP"]
    YBX = YF + P["BOX"]               # 상자 뒷벽 뒷면 = 알루미늄 판 앞 끝 (걸쇠 밑)

    def df_bow(x, y, z):
        t = min(1.0, abs(x) / DW)
        w = max(0.0, min(1.0, (YF + LIP - y) / (LIP - 0.003)))   # 앞면은 다 휘고, 테 뒤 끝(곧은 선)은 그대로
        y -= BOW * (1.0 - t * t) * w
        if z > ZD1 - 0.004 and y > YF + LIP - 0.004:              # 테 뒤 끝 양 끝이 살짝 들림 (귀)
            z += 0.0009 * max(0.0, min(1.0, (abs(x) - 0.078) / 0.010)) ** 2
        return (x, y, z)

    shell = px1_fillet([(YF, ZD0), (YF, ZD1), (YF + LIP, ZD1), (YF + LIP, ZD1 - 0.0035), (YF + 0.003, ZD1 - 0.0035), (YF + 0.003, ZD0)],
                       [0.0015, 0.0018, 0.0012, 0.0006, 0.0006, 0.0005], seg_deg=15)
    df = px1_round_prism("PX1_drawer_front", shell, DW, 0.0028, 4, M["px1Body"],
                         mid=[DW * k / 6 for k in range(-5, 6)], deform=df_bow)
    for sx in (-1, 1):   # 위 테 턱 양 끝은 옆판(반폭 94.5 mm) 안으로 들어가게 앞 8.4 mm 뒤부터 좁힘
        boolean(df, box("cut", *sorted((sx * 0.0936, sx * 0.2)), YF + 0.0084, 0.2, -0.1, 0.2))
    parts = [df]
    for sx in (-1, 1):   # 양 끝 날개: 앞면 둥근 모서리에서 뒤로 7.5 mm, 윗면은 뒤로 갈수록 1.5 mm 들림 (1037·1042·1040)
        wing = prism("w", px1_fillet([(YF + 0.0015, ZD0 + 0.001), (YF + 0.0075, ZD0 + 0.002), (YF + 0.0075, ZD1 + 0.0015), (YF + 0.0015, ZD1)],
                                     [0.0005, 0.001, 0.0015, 0.0005], seg_deg=20), *sorted((sx * 0.0913, sx * 0.0933)), axis="X")
        parts.append(wing)
    cbox = prism("c", [(YF + 0.0012, ZD0 + 0.003), (YBX, ZD0 + 0.003), (YBX, ZAL - 0.0006), (YBX - 0.0015, ZAL - 0.0006),
                       (YBX - 0.0015, ZD1 - 0.0036), (YF + 0.0012, ZD1 - 0.0036)], -0.0822, 0.0822, axis="X")
    boolean(cbox, box("cut", -0.1, 0.1, YBX - 0.0015, 0.1, ZAL - 0.0006, 0.2))   # 뒷벽 위는 트임
    cells = [(-0.0807, -0.0411), (-0.0397, -0.00075), (0.00075, 0.0397), (0.0411, 0.0807)]
    for a, b in cells:
        boolean(cbox, prism("cut", [(YF + 0.0032, ZD0 + 0.0058), (YBX - 0.0015, ZD0 + 0.0058), (YBX - 0.0015, 0.2), (YF + 0.0032, 0.2)], a, b, axis="X"))
    parts.append(cbox)
    bm = bmesh.new()
    for o in parts:
        bm.from_mesh(o.data)
        if o is not df:
            bpy.data.objects.remove(o, do_unlink=True)
    bm.to_mesh(df.data)
    bm.free()
    bevel(df, 0.0008, 2, 40)
    smooth(df, 40)
    photo_faces(df, "px1_front", "front", normal_min=0.5, rough=0.5, keep=lambda c: c.y < YF + 0.001)
    # 상자 안은 그늘진 회베이지, 칸막이·벽 윗면과 앞 껍데기는 몸체색
    px1_paint(df, M["px1Box"], lambda c, n: abs(c.x) < 0.0823 and c.y > YF + 0.0031 and c.z < ZD1 - 0.0037 and not (n.z > 0.5 and c.z > ZD0 + 0.007))
    # 상자와 판을 잇는 금속 걸쇠 2개 (1037: 양쪽 1/3씩, 가운데는 비어 상자 뒷벽이 보임, 앞쪽은 테 밑으로 들어감) + 나사
    latch = px1_boxes("PX1_latch", [(*sorted((sx * 0.021, sx * 0.076)), YF + 0.0052, YBX + 0.003, ZAL - 0.0006, ZAL + 0.0003) for sx in (-1, 1)], M["px1Latch"])
    bevel(latch, 0.0003, 1, 40)
    lscr = px1_cyls([(sx * 0.060, YBX - 0.003, 0.0021) for sx in (-1, 1)], ZAL + 0.0003, ZAL + 0.0010, 16, "PX1_latch_screws", M["silver"])
    YBK = 0.102                       # 드로어 몸통 뒤 끝 (1044 되쏘기 회색 판 뒤 끝 ≈ 0.101, 닫혔을 때 본체 안쪽 0.106 안)
    # 회색 드로어 몸통 (1039: 알루미늄 판 아래·옆으로 보이는 짙은 회색)
    gray = box("PX1_drawer_body", -0.082, 0.082, YBX - 0.0005, YBK, 0.016, 0.040, M["px1Gray"])
    bevel(gray, 0.0015, 2, 40)
    smooth(gray, 40)
    # 알루미늄 판(두께 12.5 mm): 받침 홈 · 모서리 반달 홈 · 홈 앞 가로 홈. 홈 뒤로 10 mm 테
    yk0, yk1 = PY - PKY, PY + PKY
    tray = box("PX1_tray", -0.0775, 0.0775, YBX, yk1 + 0.010, 0.040, ZAL, M["px1Alu"])
    boolean(tray, prism("cut", rrect(-PKX, PKX, yk0, yk1, 0.002, 4), ZPF, 0.1))
    boolean(tray, px1_cyls([(sx * (PKX - 0.0005), y, 0.0042) for sx in (-1, 1) for y in (yk0 + 0.0005, yk1 - 0.0005)], ZPF - 0.0008, 0.1, 24))
    YG = yk0 - 0.0025 - 0.0035        # 가로 홈 가운데: 홈 앞 끝에서 2.5 mm 턱 (1044·1037 되쏘기 −0.0567과 맞음)
    boolean(tray, prism("cut", rrect(-0.073, 0.073, YG - 0.0035, YG + 0.0035, 0.0034, 8), ZAL - 0.002, 0.1))   # 가로 홈 146 × 7 mm
    bevel(tray, 0.001, 2, 40)
    smooth(tray, 40)
    # 홈·가로 홈 벽과 위 모서리(모따기)는 반짝이는 가공면, 바닥과 벽이 만나는 곳은 짙은 그늘선 (1044)
    px1_paint(tray, M["px1AluDark"], lambda c, n: abs(n.z) < 0.6 and ZPF - 0.001 < c.z < ZAL - 0.0012 and abs(c.x) < 0.075 and YG - 0.0045 < c.y < yk1 + 0.002)
    px1_paint(tray, M["px1AluEdge"], lambda c, n: 0.15 < n.z < 0.97 and c.z > ZAL - 0.0014)
    px1_paint(tray, M["px1AluLine"], lambda c, n: 0.15 < n.z < 0.97 and (c.z < ZPF + 0.0012 or ZAL - 0.0032 < c.z < ZAL - 0.0014))
    # 홈 뒤 짙은 회색 판(판보다 3.5 mm 낮음) · 접시머리 나사 2개 · 가운데 핀과 나사 (1044·1039)
    zb = ZAL - 0.0035
    back = box("PX1_tray_back", -0.0775, 0.0775, yk1 + 0.010, YBK - 0.001, 0.040, zb, M["px1Steel"])
    bevel(back, 0.0006, 2, 40)
    # 나사·핀 자리: 1044 되쏘기 (z 0.0505, 열린 상태 나사 y −0.107, 핀 −0.092, 핀 뒤 나사 −0.078)
    bolts = px1_cyls([(-0.052, 0.062, 0.0028), (0.052, 0.062, 0.0028), (0.007, 0.091, 0.0022)], zb, zb + 0.0006, 20, "PX1_tray_bolts", M["black"])
    pin = cyl("PX1_tray_pin", 0.007, 0.0766, 0.0018, zb, zb + 0.006, M["silver"], seg=16)
    bevel(pin, 0.0005, 2, 40)
    smooth(pin, 40)
    # 뜨거움 표시: 1037에서 삼각형 폭 약 22 mm·높이 19 mm, 밑변 y −0.085 (걸쇠 뒤 끝에서 약 8 mm 뒤, 두 사진 되쏘기).
    # hot.png는 삼각형이 폭의 93 %, 밑 여백 9.8 %
    hs = 0.022 / 0.93
    yt = YBX + 0.011                  # 삼각형 밑변
    hotw = decal("PX1_hot", hs, hs, M["hot"], (0, yt - 0.098 * hs + hs / 2, ZAL + 0.0002), up=(0, 1, 0))
    for o in (df, latch, lscr, gray, tray, back, bolts, pin, hotw):
        o.parent = pv

    hotspot("px1_screen", tuple(px1_face(0.038, 0.0, 0.012)), root)
    hotspot("px1_drawer", (0, YF - 0.02, 0.055), root)
    hotspot("px1_heater", (0, -0.09, 0.090), root)
    hotspot("px1_body", (0.05, 0.05, H + 0.005), root)

    # 미리보기 렌더: '..._open' 샷만 고르면 드로어를 연 상태로 (부분 빌드일 때만, 사이트용 GLB는 늘 닫힌 상태)
    shots = globals().get("SHOTS", [])
    if globals().get("ONLY") and shots and all(s.startswith("px1_") and s.endswith("_open") for s in shots):
        pv.location = (0, -P["OPEN"], 0)
    return root


def _px1_fan_cut():
    """뒷면 팬 자리 둥근 홈 (깊이 2 mm)."""
    c = cyl("cut", 0, 0, 0.0185, -0.002, 0.05, seg=40)
    c.data.transform(Matrix.Translation((0.047, PX["YB"] - 0.0027, 0.177)) @ Matrix.Rotation(-math.pi / 2, 4, "X"))
    return c


# 사진과 같은 방향의 샷 (이름: (모듈, 바라볼 점(월드), 거리, 올려본 각, 옆각, 렌즈 mm)).
# 연구실 사진은 세로 3:4, 24 mm 환산 → 가로 화각 56.8° → 렌더(가로 36 mm 센서)에서 렌즈 33 mm.
# 카메라 자리는 사진의 아는 점(화면 칸 모서리·LED·드로어 앞판 모서리)으로 푼 값 (cv2.solvePnP).
# '_open' 샷만 따로 렌더하면 드로어가 열린 상태로 찍힌다.
SHOTS_px1 = {
    "px1_photo": ("px1", (-0.391, -0.071, 0.137), 0.27, 3.7, 0, 33),       # 사진 1027 (정면, 가까이)
    "px1_far": ("px1", (-0.391, -0.0183, 0.2261), 0.439, 1.1, -2.45, 33),  # 사진 1036 (정면, 멀리; 화면·LED·드로어 앞판 10점 solvePnP, 오차 2–14 px)
    "px1_face_open": ("px1", (-0.393, -0.0805, 0.1395), 0.30, 37.1, 2.2, 33),  # 사진 1044 (화면 수직, 드로어 열림)
    "px1_top_open": ("px1", (-0.398, -0.0315, 0.2027), 0.32, 87.2, 0, 33),  # 사진 1037 (위에서)
    "px1_34_open": ("px1", (-0.3966, -0.1643, 0.1853), 0.45, 2.9, -44.4, 33),  # 사진 1039 (왼쪽 앞)
    "px1_34": ("px1", (-0.40, 0.0, 0.11), 0.62, 14, -38, 35),                  # 확인용: 왼쪽 앞 3/4 (닫힘, 사진 1040 방향)
    "px1_page_open": ("px1", (-0.42, -0.20, 0.06), 0.557, 40.3, 8.1, 35),     # 확인용: 페이지 sim.js camTray 자리 (블록·plate·frame 넣는 단계)
}
