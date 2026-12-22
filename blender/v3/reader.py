# ---------------------------------------------------------------- QX200 Droplet Reader (v3)
# 크기 660 × 521 × 292 mm (QX200 Droplet Reader 설명서 사양표). 문이 몸체 앞보다 약 2 cm 튀어나와 있어 몸체 깊이는 약 48 cm.
# 사진 1105(정면)·1110(위)에서 잰 값, 영상 1129에서 본 문 열림(뒤로 밀려 들어감)을 따른다.
# 겉면은 사진 텍스처(photo_reader_front / photo_reader_top)를 입히고, 로고·모델명은 사진에서 지운 뒤 단순 배지·라벨을 붙인다.
RD = dict(
    W=0.33, YB=0.2605, YF=-0.222, H=0.292,          # 반폭, 뒤·앞 y, 높이
    CX=0.184, CY=-0.092,                            # 문 중심 (x는 정면 사진 1105, y는 윗면 사진 1110)
    DR_T=0.142, DR_B=0.116,                          # 문 윗 반지름, 아래 반지름
    Z_CUP=0.062, Z_RIM=0.138, Z_FLOOR=0.104,         # 흰 컵 아래, 컵 테두리, 칸 바닥
    XCUT=0.070,                                      # 몸체 앞면이 끝나는 x (그 오른쪽 앞은 문·컵)
)


def rd_outline(inset):
    """위에서 본 몸체 윤곽 (모서리마다 반지름이 다름). inset만큼 안쪽으로 줄인 같은 점 수의 다각형."""
    W, YB, YF = RD["W"], RD["YB"], RD["YF"]
    x0, x1, y0, y1 = -W + inset, W - inset, YF + inset, YB - inset
    pts = []
    for cx, cy, r, a0 in ((x1, y0, 0.05, -90), (x1, y1, 0.085, 0), (x0, y1, 0.11, 90), (x0, y0, 0.10, 180)):
        rr = max(0.006, r - inset)
        ox = cx - rr if a0 in (-90, 0) else cx + rr
        oy = cy + rr if a0 in (-90, 180) else cy - rr
        for k in range(16):
            a = math.radians(a0 + 90 * k / 15)
            pts.append((ox + rr * math.cos(a), oy + rr * math.sin(a)))
    return pts


def rd_inset(z):
    """높이별로 윤곽이 안으로 들어간 정도: 옆면은 아래로 갈수록 조금 좁아지고, 바닥·윗 모서리는 둥글다."""
    H = RD["H"]
    s = 0.011 * max(0.0, (0.25 - z) / 0.25)
    rb, rt = 0.034, 0.026
    if z < rb:
        s += rb - math.sqrt(max(0.0, rb * rb - (rb - z) ** 2))
    if z > H - rt:
        s += rt - math.sqrt(max(0.0, rt * rt - (z - (H - rt)) ** 2))
    return s


def build_reader():
    root = empty("READER", (0.60, 0.03, 0))
    CX, CY, H = RD["CX"], RD["CY"], RD["H"]
    M["rdBody"] = mat("rdBody", "#CFC7B6", 0.62)   # 사진 텍스처와 이어지게 사진 평균색보다 조금 어둡게
    M["rdDark"] = mat("rdBayDark", "#232528", 0.75)

    # ── 몸체: 높이별 단면을 이어 만든다
    rb, rt = 0.034, 0.026
    zs = [rb - rb * math.cos(t * math.pi / 2 / 8) for t in range(9)]
    zs += [0.06, 0.10, 0.15, 0.20, 0.25]
    zs += [H - rt + rt * math.sin(t * math.pi / 2 / 9) for t in range(10)]
    body = loft("RD_body", [(z, rd_outline(rd_inset(z))) for z in zs], M["rdBody"])
    # 문·컵 자리: 앞면 오른쪽은 컵 높이부터 비우고, 문이 들어갈 원통과 컵 안쪽을 판다
    boolean(body, box("cut", RD["XCUT"], 1.0, -1.0, CY, RD["Z_CUP"], 1.0))
    # 컵 아래 받침은 컵보다 조금 안쪽으로 (사진처럼 컵이 받침 위로 살짝 튀어나옴)
    base_cut = box("cut", RD["XCUT"], 1.0, -1.0, RD["YF"] + 0.017, -0.1, RD["Z_CUP"] + 0.001)   # 컵 아래 받침은 1.7 cm 안쪽 (컵이 튀어나옴)
    boolean(body, base_cut)
    boolean(body, cyl("cut", CX, CY, 0.146, RD["Z_RIM"] - 0.002, 1.0, seg=160))
    boolean(body, cyl("cut", CX, CY, 0.120, RD["Z_FLOOR"], RD["Z_RIM"], seg=160))
    bevel(body, 0.0025, 3, 40)
    smooth(body, 40)
    body.parent = root
    # 겉면 사진: 앞면(로고 지운 사진)·윗면(무늬 판 포함)
    photo_faces(body, "reader_front", "front", normal_min=0.35, rough=0.62, region=lambda u, v: u < RD["XCUT"] - 0.003 and (v < 0.268 or u > -0.27))
    photo_faces(body, "reader_top", "top", normal_min=0.35, rough=0.62, keep=lambda c: c.z > H - 0.035)

    # ── 흰 컵 (문 아래를 감싸는 테두리)
    cup = lathe("RD_cup", [(0.1235, RD["Z_CUP"]), (0.1288, RD["Z_RIM"] - 0.004), (0.1282, RD["Z_RIM"] - 0.0005),
                           (0.1235, RD["Z_RIM"] + 0.0008), (0.1206, RD["Z_RIM"] - 0.0005), (0.1198, RD["Z_FLOOR"]),
                           (0.1135, RD["Z_FLOOR"]), (0.1085, RD["Z_CUP"] + 0.004)], CX, CY, 160, M["rdBody"])
    smooth(cup, 50)
    cup.parent = root
    # 칸 안: 어두운 바닥·뒤쪽 벽(문이 열리면 보임), plate holder 받침, 픽업 바늘 머리
    floor = cyl("RD_bay_floor", CX, CY, 0.1136, RD["Z_FLOOR"] - 0.004, RD["Z_FLOOR"] - 0.0002, M["rdDark"], seg=96)
    bm = bmesh.new()
    lo, hi = [], []
    for k in range(41):
        a = math.radians(-8 + 196 * k / 40)
        lo.append(bm.verts.new((CX + 0.1452 * math.cos(a), CY + 0.1452 * math.sin(a), RD["Z_FLOOR"])))
        hi.append(bm.verts.new((CX + 0.1452 * math.cos(a), CY + 0.1452 * math.sin(a), H - 0.006)))
    for k in range(40):
        bm.faces.new((lo[k + 1], lo[k], hi[k], hi[k + 1]))
    liner = from_bm(bm, "RD_bay_liner", M["rdDark"])
    smooth(liner, 80)
    seat = prism("RD_seat", rrect(CX - 0.088, CX + 0.088, CY - 0.094, CY + 0.034, 0.01, 6), RD["Z_FLOOR"], RD["Z_FLOOR"] + 0.003, M["black"])
    needle = cyl("RD_needle_head", CX, CY + 0.098, 0.013, RD["Z_FLOOR"] + 0.03, RD["Z_FLOOR"] + 0.075, M["black"], seg=32)
    for o in (floor, liner, seat, needle):
        o.parent = root
    anchor("rd_holder", (CX, CY - 0.03, RD["Z_FLOOR"] + 0.003), root)

    # ── 상태등 4개 (사진 위에 메시로: 켜고 끔). 사진의 등 자리와 같은 위치
    for nm, x in zip(("power", "bottle", "plate", "run"), (-0.054, -0.030, -0.0055, 0.022)):
        d = decal(f"RD_led_{nm}", 0.0095, 0.0032, led(f"led_rd_{nm}"), (x, RD["YF"] - 0.02, 0.2775), parent=root)
        drape(d, [body], axis=(0, 1, 0), offset=0.0009)
    # 로고 자리에 단순 배지, 모델명 글자
    bd = logo_badge("RD_badge", 0.05, (-0.154, RD["YF"] - 0.02, 0.166), (1, 0, 0), (0, 0, 1), root)
    drape(bd, [body], axis=(0, 1, 0), offset=0.0009, rigid=True)
    lb = decal("RD_label", 0.1325, 0.0331, M["lblRD"], (-0.117, RD["YF"] - 0.02, 0.1413), parent=root)
    drape(lb, [body], axis=(0, 1, 0), offset=0.0008, rigid=True)

    # ── 초록 문: 아래가 좁은 원뿔대, 위는 살짝 볼록. 버튼을 누르면 뒤로 밀려 들어가며 칸이 열린다
    Z0 = RD["Z_RIM"] - 0.004
    pv = empty("RD_door", (CX, CY, Z0), root)
    anchor("rd_door_open", (CX, CY + 0.13, Z0 + 0.01), root)
    prof = [(RD["DR_B"], Z0), (0.1404, 0.2650), (0.1396, 0.2664), (0.1412, 0.2678), (0.1419, 0.2760),
            (0.1404, 0.2805), (0.1330, 0.2843), (0.1000, 0.2868), (0.0500, 0.2878), (0.0, 0.2881),
            (0.0, 0.2830), (0.1340, 0.2790), (0.1362, 0.2700), (RD["DR_B"] - 0.0035, Z0 + 0.003)]
    door = lathe("RD_door_mesh", prof, CX, CY, 160, M.get("green2", M["green"]))
    smooth(door, 50)
    # 버튼: 문 윗면 앞쪽 가장자리의 은색 알약
    by = CY - 0.123
    btn = prism("RD_button", rrect(CX - 0.027, CX + 0.027, by - 0.0105, by + 0.0105, 0.0104, 10), 0.2836, 0.2884, M["silver"])
    bevel(btn, 0.0016, 3, 30)
    smooth(btn, 45)
    arr = decal("RD_button_arrows", 0.016, 0.011, M["arrows"], (CX, by, 0.2886), up=(0, 1, 0))
    adopt([door, btn, arr], pv, (CX, CY, Z0))

    # ── 뒤쪽 폐액 통·작은 병·튜브 (위치만 맞춤, 자세한 모양은 사진 1120–1124)
    cb = box("RD_carboy", 0.05, 0.25, 0.30, 0.41, 0.0, 0.2, M["carboy"])
    molded(cb, voxel=0.004, iters=10, ratio=0.15)
    cap = cyl("RD_carboy_cap", 0.09, 0.355, 0.022, 0.2, 0.225, M["rubber"], seg=32)
    bt = box("RD_bottle", -0.1, -0.03, 0.31, 0.38, 0.0, 0.1, M["carboy"])
    molded(bt, voxel=0.003, iters=8, ratio=0.2)
    cu = bpy.data.curves.new("RD_tube", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.0035
    cu.bevel_resolution = 3
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(1)
    p0, p1 = sp.bezier_points
    p0.co, p0.handle_left, p0.handle_right = (0.12, 0.24, 0.27), (0.12, 0.2, 0.27), (0.12, 0.33, 0.38)
    p1.co, p1.handle_left, p1.handle_right = (0.09, 0.355, 0.225), (0.09, 0.355, 0.38), (0.09, 0.355, 0.1)
    co = link(bpy.data.objects.new("RD_tube", cu))
    co.data.materials.append(M["tube"])
    tube = bpy.data.objects.new("RD_tube_mesh", bpy.data.meshes.new_from_object(co.evaluated_get(bpy.context.evaluated_depsgraph_get())))
    link(tube)
    bpy.data.objects.remove(co, do_unlink=True)
    for o in (cb, cap, bt, tube):
        o.parent = root

    hotspot("rd_door", (CX, CY - 0.05, 0.295), root)
    hotspot("rd_button", (CX, by, 0.296), root)
    hotspot("rd_leds", (-0.016, RD["YF"] - 0.008, 0.2775), root)
    hotspot("rd_holder", (CX, CY - 0.03, 0.12), root)
    hotspot("rd_back", (0.15, 0.36, 0.23), root)
    hotspot("rd_power", (-0.25, RD["YB"], 0.12), root)
    hotspot("rd_body", (-0.12, 0.0, H + 0.01), root)
    return root
