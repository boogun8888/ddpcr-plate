# ---------------------------------------------------------------- QX200 Droplet Generator (v3)
# 크기 279 × 356 × 127 mm (W×D×H) — QX200 Droplet Generator 설명서 10031907 Rev C Sec 3.1 사양표·치수 그림
#   (_work/research/docs_generator.json, _work/refs/img/qx200_droplet_generator/dg_official_front_and_side_dimension_drawing_verG.png).
# 원점 = 바닥 가운데, 정면 = -Y. 앞 끝(뚜껑 윗면 앞 끝) y = -0.1806, 뒤 끝 +0.1754 (356 mm).
#
# 공식 자료에 없는 치수는 연구실 사진에서 잼:
#   사진 1013·1016·1017·1018·1022·1025 여섯 장을 묶음 조정(bundle adjustment)으로 풀어 카메라 자리와 부품 위치를 함께 구함.
#   초점 거리는 사진 EXIF(35 mm 환산 24 mm → 2000 px 사진에서 1387 px). 축척은 공식 폭 279 mm·깊이 356 mm로 고정.
#   - 뚜껑: 윗면 반지름 101.7 mm, 아랫면 98.3 mm, 아랫면 높이 32.9 mm, 닫힌 중심 y = -78.9 mm (묶음 조정).
#           윗면은 뒤로 약 12.9° 올라감: 가운데 83.3 mm, 버튼 자리 63.7 mm, 고리 밑 뒤쪽 105 mm (DG_RING 설명).
#           버튼을 누르면 뒤로 92.6 mm 곧게 들어감 (묶음 조정 1022·1025 열림 ↔ 1013·1018 닫힘, 영상 1021·1026)
#   - 덮개·날개 밑면은 뚜껑을 1.2 mm 틈으로 감싼다 (뚜껑이 지나가는 자리 = 뚜껑 모양을 뒤로 12 cm 끌어 만든 굴)
#   - 상태등 3개: 뚜껑 중심에서 반지름 101.6 mm 원 위, 간격 20 mm, 높이 119 mm
#   - 홀더 자리: 금속판 83.6 × 20.8 mm, 윗면 높이 16.7 mm, 중심 (2.4, -128.8) mm. 핀 2개는 판 가운데·오른쪽 끝 쪽
#     홀더가 들어가는 홈 96.6 × 60.6 mm (consumables.py 홀더 95 × 59 mm + 사방 0.8 mm 틈, 중심 = 금속판 중심), 손가락 홈(타원) 136 × 72 mm
#   - 위에서 본 윤곽(어깨 높이 86 mm): 사진 1025의 윤곽을 풀린 카메라로 되돌려 잼 (DG_PLAN)
#   - 옆면 배지: 오른쪽 중심 (y -43, 높이 61) mm (사진 1016·1017 묶음 조정), 왼쪽 y 약 +25 mm (사진 1019).
#     모델명 글자·통풍구 띠는 배지 기준 자리를 공식 옆 그림(356 mm로 축척)에서 옮김. 통풍구 홈 7개(공식 옆 그림)
#   - 높이: 사진 1013·1022의 윗면 윤곽이 상태등(119 mm) 바로 위라 무늬 판 가장 높은 곳은 약 121 mm (아래 DG_ZC 설명)
# 겉면 색·무늬는 사진을 그 사진의 카메라 자리에서 모델에 투영한다 (_dg_project, 가려진 면·배경색 면은 뺌).
#   윗면·칸 바닥 = 1025(열림), 뚜껑 윗면 = 1018, 고리 앞면 = 1013. 버튼은 무광 은색 + 초록 ▲▼ 그림(arrows).
#   옆면·받침·뚜껑 옆벽은 사진색에 맞춘 단색 (비스듬한 사진은 경계가 띠로 보여서). 옆면 로고·모델명은 단순 배지·라벨 그림.
import json as _djson

DGP = dict(
    W=0.1395, YF=-0.1806, YB=0.1754, H=0.127,
    LCY=-0.0789, LRT=0.1017, LRB=0.0983, LFR=0.008,   # 닫힌 뚜껑 중심 y, 윗면·아랫면 반지름, 위 모서리 둥글기
    Z_LB=0.0329,                          # 뚜껑 아랫면
    Z_LC=0.0833, SLOPE=0.2295, CURV=0.10, # 뚜껑 윗면 z = Z_LC + SLOPE·dy + CURV·dy² (dy = 뚜껑 중심에서 뒤로, m) — 아래 DG_RING 설명
    TRAVEL=0.0926,                        # 뚜껑 이동 (열림)
    SWEEP=0.120,                          # 굴 길이: 페이지 reveal()이 12 cm까지 밀어도 들어가게
    CLR=0.0012,                           # 뚜껑과 덮개·날개 사이 틈
    RING_CY=-0.094, R_RO=0.120,           # 고리 바깥 끝(무늬 판 앞 끝) 원 중심 y, 반지름 (사진 1025, 풀린 카메라로 잼)
    Z_BASE=0.031,                         # 받침 윗면(= 칸 바닥)
    Z_SH=0.080,                           # 옆면 어깨: 이 위로 둥글게 들어감 (위에서 본 윤곽은 이 근처)
    SX=0.0024, SY=-0.1288,                # 홀더 자리 (금속판) 중심
    Z_PLATE=0.0167,                       # 금속판 아랫면 = 홀더 홈 바닥
)
# 고리 안쪽 끝(뚜껑 윗면이 고리 밑으로 들어가는 선): 뚜껑 중심 기준 각도(옆 0° → 뒤 90°, 좌우 대칭)별 반지름.
#   사진 1018(위)의 초록 경계와 사진 1013·1016·1017·1019의 초록/상아 경계를 풀린 카메라로 되돌려 각도마다 두 광선을 교차시켜 잼
#   (네 사진이 1 mm 안에서 일치). 같은 점들의 높이: 옆 81.5 → 20° 89.5 → 40° 97.5 → 60° 102.4 → 뒤 105 mm.
#   이 높이들과 버튼 자리(묶음 조정, 63.7 mm)를 한 면으로 맞추면 뚜껑 윗면은 뒤로 약 12.9° 올라가는 거의 평면 (가운데 83.3 mm).
#   공식 옆 그림(dg_official_front_and_side_dimension_drawing_verG.png)에서도 뚜껑 윗면이 고리 아래 끝까지 가파르게 올라감.
DG_RING = [(0, 0.0989), (10, 0.0980), (20, 0.0969), (30, 0.0958), (40, 0.0946), (50, 0.0938), (60, 0.0925),
           (70, 0.0917), (80, 0.0913), (90, 0.0909)]
DG_PIVOT = (0.0, -0.045, 0.038)           # DG_lid 피벗 (페이지 app.js가 닫힘 위치로 이 값을 씀)

# 위에서 본 윤곽 반폭 [y, 반폭] — 앞쪽(y < -0.10)은 받침 높이(15 mm), 나머지는 어깨 높이에서 잼 (사진 1025, 풀린 카메라)
DG_PLAN = [(-0.1800, 0.0), (-0.1797, 0.016), (-0.1785, 0.030), (-0.1755, 0.0430), (-0.169, 0.0524), (-0.163, 0.0620),
           (-0.157, 0.0702), (-0.151, 0.0769), (-0.145, 0.0824), (-0.139, 0.0874), (-0.133, 0.0916), (-0.127, 0.0953),
           (-0.121, 0.0992), (-0.115, 0.1047), (-0.109, 0.1105), (-0.100, 0.1135), (-0.089, 0.1140), (-0.078, 0.1152),
           (-0.067, 0.1166), (-0.057, 0.1198), (-0.036, 0.1258), (-0.015, 0.1307), (0.006, 0.1346), (0.028, 0.1371),
           (0.050, 0.1387), (0.072, 0.1392), (0.095, 0.1389), (0.106, 0.1383), (0.118, 0.1367), (0.130, 0.1333),
           (0.141, 0.1279), (0.146, 0.1233), (0.1505, 0.1180), (0.155, 0.1116), (0.159, 0.1041), (0.162, 0.0992),
           (0.164, 0.0944), (0.166, 0.0878), (0.168, 0.0799), (0.170, 0.0683), (0.1716, 0.0471), (0.1726, 0.0224),
           (0.1729, 0.0)]
# 사진 1025에서 잰 뒤 끝(0.1726, 높이 100 mm)과 공식 깊이 356 mm의 차 2.8 mm는 뒤쪽을 조금 늘려 맞춤
DG_PLAN = [(y + 0.0028 * min(1.0, max(0.0, y / 0.1726)) ** 2, w) for y, w in DG_PLAN]

# 사진 카메라 (OpenCV rvec, tvec; DG 기준 좌표 → 카메라). 사진 1500×2000, f = 1387 px, 중심 (750, 1000).
# 묶음 조정 결과 (상태등·버튼·뚜껑 테두리·금속판·핀·몸체 윤곽을 사진마다 찍어 맞춤, 잔차 평균 0.5 px/σ)
DG_CAMS = {
    "1013": ((1.58193, -0.04352, 0.03869), (-0.02291, 0.1562, 0.50144)),
    "1022": ((1.61257, -0.00428, 0.01135), (-0.00151, 0.08917, 0.37194)),
    "1016": ((1.59104, 0.44868, -0.3705), (-0.00014, 0.10728, 0.48161)),     # 옆 사진 두 장은 배지·S자 모서리와 함께 다시 풂
    "1017": ((1.60177, 0.5734, -0.47104), (-0.00852, 0.09747, 0.37766)),
    "1019": ((1.49854, -0.52935, 0.66674), (-0.06703, 0.18455, 0.53455)),    # 왼쪽 앞 (상태등·버튼·S자 모서리로 PnP)
    "1018": ((-3.23702, 0.05771, -0.0667), (-0.02243, 0.03775, 0.47663)),
    "1025": ((3.02872, -0.00416, 0.0132), (-0.01248, -0.00542, 0.3778)),
}
DG_F = 1387.0


def _s01(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def _tab(tab, y):
    if y <= tab[0][0]:
        return tab[0][1]
    for (y0, v0), (y1, v1) in zip(tab, tab[1:]):
        if y0 <= y <= y1:
            return v0 + (v1 - v0) * (y - y0) / (y1 - y0)
    return tab[-1][1]


def _dg_hw(y):
    if y < DG_PLAN[0][0] or y > DG_PLAN[-1][0]:
        return -1.0
    return _tab(DG_PLAN, y)


_DG_POLAR = {}


def _dg_polar(n=200):
    """몸체 윤곽을 (0, 0) 기준 각도마다의 반지름으로 (점 수가 같아 단면끼리 잇기 쉽다)."""
    if n in _DG_POLAR:
        return _DG_POLAR[n]
    rs, us = [], []
    for k in range(n):
        a = -math.pi / 2 + 2 * math.pi * k / n
        u = (math.cos(a), math.sin(a))
        lo, hi = 0.0, 0.3
        for _ in range(40):
            mid = (lo + hi) / 2
            x, y = u[0] * mid, u[1] * mid
            lo, hi = (mid, hi) if abs(x) <= _dg_hw(y) else (lo, mid)
        rs.append(lo)
        us.append(u)
    for _ in range(2):
        rs = [(rs[k - 1] + 2 * rs[k] + rs[(k + 1) % n]) / 4 for k in range(n)]
    _DG_POLAR[n] = (rs, us)
    return rs, us


def dg_outline(inset=0.0, n=200):
    """위에서 본 몸체 윤곽. inset만큼 안으로 (법선 방향으로 재고 반지름 방향으로 옮겨 점 대응이 유지됨)."""
    rs, us = _dg_polar(n)
    P = [(u[0] * r, u[1] * r) for r, u in zip(rs, us)]
    out = []
    for k in range(n):
        ax, ay = P[k - 1]
        bx, by = P[(k + 1) % n]
        tx, ty = bx - ax, by - ay
        L = math.hypot(tx, ty) or 1.0
        nx, ny = ty / L, -tx / L
        c = max(0.35, nx * us[k][0] + ny * us[k][1])
        r = rs[k] - inset / c
        out.append((us[k][0] * r, us[k][1] * r))
    return out


def dg_inset(z):
    """높이별 윤곽이 안으로 들어간 정도: 둥근 바닥, 받침 이음 홈(22 mm), 옆 이음선(84 mm), 어깨 위 둥근 윗 모서리."""
    P = DGP
    s = 0.0
    rb = 0.016                                   # 바닥 둥글기 (사진 1013: 작업대 닿는 곳이 앞 끝보다 14 mm 안쪽)
    if z < rb:
        s += rb - math.sqrt(max(0.0, rb * rb - (rb - z) ** 2))
    if 0.0214 <= z <= 0.0229:
        s += 0.0012
    if z > P["Z_SH"]:
        a, b = 0.040, 0.040
        dz = min(b, z - P["Z_SH"])
        s += a * (1 - math.sqrt(max(0.0, 1 - (dz / b) ** 2)))
    return s


# 윗면 가운데 높이 [y, z]: 고리 안쪽 끝 112 mm → 상태등 119 mm → 무늬 판 가장 높은 곳 120.5 mm, 뒤로 조금 낮아짐.
# 사진 1013(정면)·1022(열림 정면)의 윗면 윤곽선이 상태등 바로 위에 있어 무늬 판이 상태등보다 2 mm 이상 높을 수 없다.
# 공식 높이 "5 in (127 mm)"는 인치 단위로 반올림한 값이라(폭 11 in·깊이 14 in와 같은 표기) 높이는 사진 비율을 따름 (약 121 mm).
DG_ZC = [(-0.20, 0.1035), (-0.06, 0.1055), (0.0, 0.1085), (0.012, 0.1125), (0.0215, 0.1185), (0.035, 0.1200),
         (0.055, 0.1205), (0.080, 0.1195), (0.110, 0.1178), (0.140, 0.1160), (0.20, 0.1140)]
# 날개 앞 끝 S자: 앞으로 갈수록 받침 높이로 (y → 높이 비율). 공식 옆 그림(356 mm로 축척)의 날개 앞 선
#   위 끝(0.80 → 1.0)은 사진 1017·1019에서 날개 윗면이 고리 옆을 따라 둥글게 앞으로 내려오는 것에 맞춰 완만하게 (예전 -0.097에서 꺾이던 모서리)
DG_SCURVE = [(-0.150, 0.0), (-0.135, 0.054), (-0.125, 0.12), (-0.116, 0.257), (-0.111, 0.39), (-0.108, 0.53),
             (-0.106, 0.66), (-0.104, 0.80), (-0.101, 0.875), (-0.097, 0.93), (-0.092, 0.965), (-0.086, 0.986), (-0.078, 1.0)]


def dg_ztop(x, y):
    P = DGP
    ax = min(1.0, abs(x) / P["W"])
    z = _tab(DG_ZC, y) - 0.006 * ax ** 2.5
    f = _tab(DG_SCURVE, y)
    return P["Z_BASE"] + (z - P["Z_BASE"]) * f


def _grid_decal(name, w, h, m, center, right, up, nx=8, ny=4, parent=None, uv=(0.0, 0.0, 1.0, 1.0)):
    """잘게 나눈 사각 판 (곡면에 붙일 때 가운데가 뜨지 않게). uv=(u0,v0,u1,v1)로 그림의 일부만 쓸 수 있다."""
    r, u = Vector(right).normalized(), Vector(up).normalized()
    c = Vector(center)
    u0, v0, u1, v1 = uv
    bm = bmesh.new()
    lay = bm.loops.layers.uv.new("UVMap")
    vs = [[bm.verts.new(c + r * ((i / nx - 0.5) * w) + u * ((j / ny - 0.5) * h)) for i in range(nx + 1)] for j in range(ny + 1)]
    nrm = r.cross(u)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
            if f.normal.dot(nrm) < 0:
                f.normal_flip()
            for lp in f.loops:
                p = lp.vert.co - c
                lp[lay].uv = (u0 + (p.dot(r) / w + 0.5) * (u1 - u0), v0 + (p.dot(u) / h + 0.5) * (v1 - v0))
    return from_bm(bm, name, m, parent)


def dg_lidtop(dy):
    """닫힌 뚜껑 윗면 높이 (dy = 뚜껑 중심에서 뒤로 잰 거리, m). 위 모서리 둥글기(LFR)는 빼지 않은 값."""
    P = DGP
    return P["Z_LC"] + P["SLOPE"] * dy + P["CURV"] * dy * dy


def _dg_lid_prof(clr=0.0, crown=0.0006, bottom=None):
    """뚜껑 단면 (r, z), 윗면은 평평한 Z_LC (나중에 _dg_lid_shear로 기울임). clr > 0이면 그만큼 부푼 자르개용 단면."""
    P = DGP
    Rt, Rb, zb, zc, fr = P["LRT"], P["LRB"], P["Z_LB"], P["Z_LC"], P["LFR"]
    if bottom is None:
        prof = [(0.0, zb + 0.0008), (Rb - 0.004, zb), (Rb - 0.0008, zb + 0.0010), (Rb, zb + 0.0035)]
    else:
        prof = [(0.0, bottom), (Rb + clr, bottom), (Rb + clr, zb + 0.0035)]
    for k in range(1, 6):                                   # 벽: 아래 Rb → 위 Rt (조금 벌어짐)
        tt = k / 6
        prof.append((Rb + clr + (Rt - Rb) * tt, zb + 0.0035 + (zc - fr - zb - 0.0035) * tt))
    for k in range(0, 9):                                   # 위 모서리 둥글기
        a = math.radians(90 * k / 8)
        prof.append((Rt - fr + (fr + clr) * math.cos(a), zc - fr + (fr + clr) * math.sin(a)))
    for f in (0.85, 0.7, 0.55, 0.4, 0.25, 0.1):            # 윗면 (기울였을 때 곡면이 고르게 따라오게 여러 겹)
        r = (Rt - fr) * f
        prof.append((r, zc + clr + crown * (1 - f * f)))
    prof.append((0.0, zc + clr + crown))
    return prof


def _dg_lid_shear(me, cy):
    """lathe로 만든 평평한 뚜껑(중심 y = cy)의 윗면을 dg_lidtop 높이로 옮긴다. 아래(바닥 모서리)는 그대로, 벽은 고르게 늘어남."""
    P = DGP
    z0, z1, zc = P["Z_LB"] + 0.0035, P["Z_LC"] - P["LFR"], P["Z_LC"]
    for v in me.vertices:
        w = min(1.0, max(0.0, (v.co.z - z0) / (z1 - z0)))
        v.co.z += (dg_lidtop(v.co.y - cy) - zc) * w
    me.update()


def _dg_sweep_cutter(name):
    """뚜껑(+틈 CLR)이 닫힌 자리에서 뒤로 SWEEP만큼 지나가는 자리 = 두 자리 뚜껑의 볼록 껍질 (뚜껑이 볼록해서 같음)."""
    P = DGP
    LCY = P["LCY"]
    tmp = lathe("_sw", _dg_lid_prof(P["CLR"], bottom=P["Z_BASE"] + 0.0003), 0.0, LCY, 96)   # 아랫면 = 칸 바닥 (몸체 단면 z 31 mm와 겹치지 않게 0.3 mm 위)
    _dg_lid_shear(tmp.data, LCY)
    bm = bmesh.new()
    for dy in (0.0, P["SWEEP"]):
        for v in tmp.data.vertices:
            bm.verts.new(v.co + Vector((0, dy, 0)))
    bpy.data.objects.remove(tmp, do_unlink=True)
    res = bmesh.ops.convex_hull(bm, input=bm.verts[:])
    junk = {g for g in res["geom_interior"] + res["geom_unused"] if isinstance(g, bmesh.types.BMVert)}
    bmesh.ops.delete(bm, geom=list(junk), context="VERTS")
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name)


def dg_ring_r(deg):
    """위에서 본 뚜껑 자리 열린 곳의 반지름 (뚜껑 중심 기준 각도, +X = 0°, 뒤 = 90°).
    뒤쪽 반은 DG_RING(고리 안쪽 끝), 앞쪽은 옆(0°)에서 12° 앞까지 뚜껑 바깥(+틈)으로 벌어져 날개 앞 S자가 뚜껑 옆을 감싼다."""
    P = DGP
    d = ((deg + 180.0) % 360.0) - 180.0
    rf = P["LRT"] + P["CLR"] + 0.0003
    if d >= 0:
        return _tab(DG_RING, min(d, 180.0 - d))
    a = min(-d, 180.0 + d)
    r0 = DG_RING[0][1]
    return r0 + (rf - r0) * _s01(a / 12.0)


def _dg_open_cutter(name, seg=240):
    """고리·날개 안쪽 끝: dg_ring_r 윤곽 안을 뚜껑 벽 위 끝(윗면 - 둥글기) 높이부터 위로 모두 판다."""
    P = DGP
    LCY = P["LCY"]
    pts = []
    for k in range(seg):
        deg = -90.0 + 360.0 * k / seg
        r = dg_ring_r(deg)
        pts.append((r * math.cos(math.radians(deg)), LCY + r * math.sin(math.radians(deg))))
    pr = prism(name, pts, -0.1, 0.5)
    hf = heightfield_cutter(lambda x, y: dg_lidtop(y - LCY) - P["LFR"] - 0.0005, -0.13, 0.13, LCY - 0.12, LCY + 0.12, n=40, top=0.6)
    boolean(pr, hf, "INTERSECT")
    return pr


def _ellipse(cx, cy, a, b, seg=64):
    return [(cx + a * math.cos(2 * math.pi * k / seg), cy + b * math.sin(2 * math.pi * k / seg)) for k in range(seg)]


def _dg_clean(o, tag=""):
    """불리언이 남긴 아주 작은 조각(길이 0인 모서리·겹친 점)을 정리한다. 다음 불리언(EXACT)은 열린 모서리가 있으면 구멍을 낸다."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=2e-6)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=2e-6)
    bad = sum(1 for e in bm.edges if not e.is_manifold)
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()
    if bad:
        print(f"DG clean {tag}: {bad} open edges left")
    return bad


def _dg_fix_slots(o):
    """불리언이 남긴 빈 재질 칸(None)을 없애고 그 면은 첫 재질로 (자른 면이 기본 흰색/회색으로 나오는 것 방지)."""
    me = o.data
    mats = list(me.materials)
    if None not in mats:
        return 0
    keep = [m for m in mats if m is not None]
    remap = [keep.index(m) if m is not None else 0 for m in mats]
    idx = [remap[p.material_index] if p.material_index < len(remap) else 0 for p in me.polygons]
    me.materials.clear()
    for m in keep:
        me.materials.append(m)
    me.polygons.foreach_set("material_index", idx)
    me.update()
    return 1


# ---------------------------------------------------------------- 사진 투영
def _dg_edge_dist(c):
    """점 c에서 위에서 본 몸체 윤곽까지의 거리 (안쪽이 +, 반지름 방향으로 잼)."""
    rs, us = _dg_polar(200)
    a = (math.atan2(c.y, c.x) + math.pi / 2) % (2 * math.pi)
    k = a / (2 * math.pi) * len(rs)
    i = int(k) % len(rs)
    w = k - int(k)
    return rs[i] * (1 - w) + rs[(i + 1) % len(rs)] * w - math.hypot(c.x, c.y)


_DG_PIX = {}


def _dg_pixels(tex):
    """사진 텍스처 픽셀 (numpy, 아래→위 행). 배경(작업대·노란 테이프)에 닿는 면을 거르는 데 쓴다."""
    if tex not in _DG_PIX:
        import numpy as np
        img = photo_mat(tex).node_tree.nodes["Image Texture"].image
        w, h = img.size
        a = np.empty(w * h * 4, dtype=np.float32)
        img.pixels.foreach_get(a)
        _DG_PIX[tex] = a.reshape(h, w, 4)
    return _DG_PIX[tex]


def _dg_is_bg(px, s, t, dark_ok=False):
    h, w = px.shape[:2]
    r, g, b = px[min(h - 1, max(0, int(t * h))), min(w - 1, max(0, int(s * w)))][:3]
    v = max(r, g, b)
    # 어두운 작업대 / 노란 테이프 / 푸르스름한 실험실 배경 (몸체 상아색은 늘 r > b) / 초록 뚜껑 (몸체 면에 묻으면 안 됨)
    return (v < 0.22 and not dark_ok) or (r > 0.45 and g > 0.38 and b < 0.6 * r and r - b > 0.25) or b > r + 0.03 or g > r + 0.05


def _dg_cam(ph):
    rv, tv = DG_CAMS[ph]
    rv = Vector(rv)
    R = Matrix.Rotation(rv.length, 3, rv.normalized())
    t = Vector(tv)
    C = -(R.transposed() @ t)
    return R, t, C


def _dg_tree(objs_mats):
    """[(obj, 4x4 DG 기준 행렬)] → BVH (가림 판단용)."""
    bm = bmesh.new()
    for o, M4 in objs_mats:
        tmp = bmesh.new()
        tmp.from_mesh(o.data)
        tmp.transform(M4)
        me = bpy.data.meshes.new("_tmp")
        tmp.to_mesh(me)
        tmp.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    t = BVHTree.FromBMesh(bm)
    bm.free()
    return t


def _dg_project(o, M4, tex, ph, tree, done, select=None, min_dot=0.22, rough=0.55, pxbox=None, bg_check=True, reject=None, dark_ok=None):
    """사진 ph를 그 카메라 자리에서 o에 투영한다. M4 = 메시 좌표 → DG 기준 좌표. 보이는 면(카메라를 보고, 가리지 않음)만.
    done: 이미 사진을 받은 면 번호 집합 (앞 순위 사진이 이긴다)."""
    meta = _djson.loads(open(os.path.join(TEX, f"photo_{tex}.json"), encoding="utf-8").read())
    umin, vmin, umax, vmax = meta["bounds"]
    if pxbox:                                   # 사진에서 다른 물건이 가리는 곳을 빼는 픽셀 범위 (x0, y0, x1, y1)
        umin, umax = max(umin, pxbox[0] / 1000), min(umax, pxbox[2] / 1000)
        vmin, vmax = max(vmin, -pxbox[3] / 1000), min(vmax, -pxbox[1] / 1000)
    b0 = meta["bounds"]
    R, t, C = _dg_cam(ph)
    pix = _dg_pixels(tex) if bg_check else None
    m = photo_mat(tex, rough)
    me = o.data
    names = [x.name if x else "" for x in me.materials]
    if m.name not in names:
        me.materials.append(m)
        names.append(m.name)
    slot = names.index(m.name)
    uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name="UVMap")
    M3 = M4.to_3x3()
    hit = 0
    for poly in me.polygons:
        if poly.index in done:
            continue
        c = M4 @ poly.center
        n = (M3 @ poly.normal).normalized()
        if select and not select(c, n):
            continue
        d = C - c
        dist = d.length
        d.normalize()
        if n.dot(d) < min_dot:
            continue
        h = tree.ray_cast(c + n * 0.0004 + d * 0.0004, d, dist)
        if h[0] is not None:
            continue
        uvs = []
        for li in poly.loop_indices:
            q = R @ (M4 @ me.vertices[me.loops[li].vertex_index].co) + t
            u, v = (DG_F * q.x / q.z + 750) / 1000, -(DG_F * q.y / q.z + 1000) / 1000
            if not (umin <= u <= umax and vmin <= v <= vmax):
                uvs = None
                break
            uvs.append(((u - b0[0]) / (b0[2] - b0[0]), (v - b0[1]) / (b0[3] - b0[1])))
        if uvs is None:
            continue
        # 꼭짓점뿐 아니라 가운데·변 가운데도 본다 (바닥처럼 긴 삼각형이 사진 속 다른 물건을 덮는 것 방지)
        k = len(uvs)
        cu = (sum(a for a, _ in uvs) / k, sum(b for _, b in uvs) / k)
        probe = uvs + [cu] + [((uvs[i][0] + uvs[(i + 1) % k][0]) / 2, (uvs[i][1] + uvs[(i + 1) % k][1]) / 2) for i in range(k)]
        probe += [((a + cu[0]) / 2, (b + cu[1]) / 2) for a, b in uvs]
        dk = bool(dark_ok and dark_ok(c))
        if pix is not None and any(_dg_is_bg(pix, a, b, dk) for a, b in probe):
            continue
        if reject is not None and any(reject(a, b) for a, b in probe):
            continue
        poly.material_index = slot
        for li, w in zip(poly.loop_indices, uvs):
            uv.data[li].uv = w
        done.add(poly.index)
        hit += 1
    me.update()
    print(f"dg project {o.name} <- {ph}: {hit} faces")
    return hit


# 사진과 같은 자리의 카메라 → build.py 샷 형식 (렌즈는 1000×760 렌더의 세로 화각을 사진 세로 화각과 맞춤: 18.97 mm)
def _dg_shot(ph, dist=0.35, top=False):
    R, t, C = _dg_cam(ph)
    fwd = R.transposed() @ Vector((0, 0, 1))
    if top:                                   # 위에서 찍은 사진: 옆 기울기를 없애 화면 위쪽이 장비 뒤쪽이 되게 (build.py 카메라는 비틀림을 못 줌)
        fwd = Vector((0.0, fwd.y, fwd.z)).normalized()
    o = Vector((-0.80, 0.02, 0.0))
    tgt = C + fwd * dist
    el = math.degrees(math.asin(-fwd.z))
    az = math.degrees(math.atan2(-fwd.x, fwd.y))
    return ("dg", tuple(tgt + o), dist, el, az, 380 / (1000 / DG_F) * 36 / 1000)


SHOTS_dg = {
    "dg_photo_front": _dg_shot("1013"),     # 사진 1013 (닫힘, 정면)
    "dg_photo_open": _dg_shot("1022"),      # 사진 1022 (열림, 정면) — --dg-open 으로 렌더
    "dg_photo_45": _dg_shot("1016"),        # 사진 1016 (오른쪽 앞)
    "dg_photo_side": _dg_shot("1017"),      # 사진 1017 (오른쪽 앞, 가까이)
    "dg_photo_left": _dg_shot("1019"),      # 사진 1019 (왼쪽 앞)
    "dg_photo_top": _dg_shot("1018", top=True),       # 사진 1018 (위, 닫힘)
    "dg_photo_topopen": _dg_shot("1025", top=True),   # 사진 1025 (위, 열림) — --dg-open
    "dg_34": ("dg", (-0.80, 0.02, 0.06), 0.80, 28, -35, 50),   # 확인용 (사진 없음): 왼쪽 앞 위
    "dg_corner_r": ("dg", (-0.70, -0.07, 0.08), 0.32, 22, 38, 50),   # 확인용: 오른쪽 날개 앞 S자와 고리가 만나는 곳
    "dg_page": ("dg", (-0.79, -0.08, 0.05), 0.78, 31.6, 7.8, 47.7),  # 확인용: 페이지 기본 DG 카메라와 비슷한 자리 (세로 화각 32°)
    "dg_btn": ("dg", (-0.80, -0.150, 0.064), 0.20, 38, 12, 50),      # 확인용: 버튼·화살표 가까이
}


def build_dg():
    P = DGP
    root = empty("DG", (-0.80, 0.02, 0))
    M["dgBody"] = mat("dgBody", "#B7B5AD", 0.55)          # 사진이 안 덮는 면: 사진 1025 투영 경계 면들의 가운데 색 #B7B5AE (경계가 덜 보이게). 옆 판 사진 1016은 #CFC9B9로 더 밝게 찍힘
    M["dgVent"] = mat("dgVent", "#4A4842", 0.8)           # 통풍구 홈 (사진 1016: 그늘진 홈, 순검정보다 밝음)
    M["dgGreen"] = mat("dgGreen", "#2E8656", 0.55)        # 뚜껑 옆벽: 사진 1013 뚜껑 앞면 평균 #2B7E52 근처, 무광
    M["dgGreenTop"] = mat("dgGreenTop", "#398C61", 0.55)  # 뚜껑 윗면 중 사진을 못 받은 면 (사진 1018 투영 경계 면들의 가운데 색 #398C61)
    M["dgPlate"] = mat("dgPlate", "#A9ADB0", 0.38, 0.85)  # 홀더 자리 금속판 (헤어라인 스테인리스)
    M["dgDark"] = mat("dgTunnel", "#6A675F", 0.8)         # 굴 천장 (그늘, 사진 1022의 아치 밑)
    M["dgShade"] = mat("dgTunnelWall", "#9C978B", 0.7)    # 굴 옆벽·바닥 (그늘진 상아색, 사진 1022)
    LCY = P["LCY"]
    ZB = P["Z_BASE"]

    # ── 몸체: 높이별 윤곽을 잇고(loft), 윗면 높이로 자른 뒤 뚜껑 굴·칸을 판다
    zs = [0.0, 0.0006, 0.002, 0.004, 0.0065, 0.0095, 0.013, 0.016, 0.0213, 0.0214, 0.0229, 0.0230, 0.031, 0.045,
          0.060, 0.070, 0.0790, 0.0835, 0.088, 0.093, 0.098, 0.103, 0.108, 0.112, 0.116, 0.120, 0.124, 0.130]
    body = loft("DG_shell", [(z, dg_outline(dg_inset(z))) for z in zs], M["dgBody"])
    boolean(body, heightfield_cutter(dg_ztop, -0.16, 0.16, -0.20, 0.20, n=110, top=0.5))
    # 무늬 판 자리: 0.8 mm 얕은 홈 (바깥 테두리 41 mm 안쪽, 고리 바깥) — 사진 1018·1025
    rec = prism("cut", dg_outline(0.041), -0.1, 0.5)
    boolean(rec, cyl("cut", 0, P["RING_CY"], P["R_RO"], -0.2, 0.6, seg=128))
    boolean(rec, heightfield_cutter(lambda x, y: dg_ztop(x, y) - 0.0008, -0.16, 0.16, -0.20, 0.20, n=80, top=0.5), "INTERSECT")
    boolean(body, rec)
    # 뚜껑 자리: (1) 뚜껑이 닫힘 자리에서 12 cm 뒤까지 지나가는 굴(뚜껑 + 1.2 mm 틈) + (2) 위로 열린 곳(고리·날개 안쪽 끝).
    #   덮개 밑면이 뚜껑 윗면을 따라가서 닫혀 있을 때 고리 아래 끝이 뚜껑 윗면에 붙어 보인다 (사진 1013·1016·1017·1019).
    #   두 자르개를 먼저 합친 뒤 한 번에 빼서 모서리가 깨끗하다
    sweep = _dg_sweep_cutter("cut")
    sweep_tree = bvh(sweep)
    boolean(sweep, _dg_open_cutter("cut"), "UNION")
    boolean(body, sweep)
    _dg_clean(body, "sweep")
    # 홀더 자리: 손가락 홈(타원, 바닥 14.5 mm) + 홀더 홈 (홀더 95 × 59 mm + 사방 0.8 mm, 모서리 반지름 4.8 mm ≥ 홀더 4 mm, 중심 = 금속판)
    dish = loft("cut", [(0.0145, _ellipse(0.0008, -0.1350, 0.060, 0.030)), (0.020, _ellipse(0.0008, -0.1350, 0.065, 0.0335)),
                        (0.026, _ellipse(0.0008, -0.1350, 0.0675, 0.0355)), (0.040, _ellipse(0.0008, -0.1350, 0.0685, 0.0362))])
    boolean(body, dish)
    HX, HY = 0.0475 + 0.0008, 0.0295 + 0.0008
    boolean(body, prism("cut", rrect(P["SX"] - HX, P["SX"] + HX, P["SY"] - HY, P["SY"] + HY, 0.0048, 8), P["Z_PLATE"], 0.05))
    # 옆 판: 0.8 mm 들어간 넓은 판. 앞 끝은 날개 S자와 나란한 선, 위 끝은 이음선 (사진 1017을 풀린 카메라로 잼), 뒤로 돌아 감쌈
    pc = prism("cut", [(-0.0925, 0.0775), (-0.097, 0.069), (-0.103, 0.058), (-0.111, 0.048), (-0.118, 0.040), (-0.125, 0.0335),
                       (-0.133, 0.0295), (0.30, 0.0295), (0.30, 0.0775)], -0.3, 0.3, axis="X")
    boolean(pc, prism("cut", dg_outline(0.0008), -0.1, 0.3))
    boolean(body, pc)
    # 옆 아래 통풍구 띠 (양쪽, 1.8 mm 들어감, 앞 끝이 비스듬함). 윗변 36 mm·앞 윗모서리 y -70 mm·앞 끝 기울기는
    #   사진 1016·1017을 풀린 카메라로 몸체 겉면에 되돌려 잼 (두 사진이 1 mm 안에서 일치). 뒤 끝은 사진에 안 보여 예전 값(공식 옆 그림)
    vc = prism("cut", [(-0.0980, 0.0055), (0.093, 0.0055), (0.093, 0.0360), (-0.0700, 0.0360), (-0.0830, 0.0290), (-0.0950, 0.0150)],
               -0.3, 0.3, axis="X")
    boolean(vc, prism("cut", dg_outline(0.0018), -0.1, 0.3))
    boolean(body, vc)
    _dg_clean(body, "vents")
    bevel(body, 0.0024, 3, 38)
    smooth(body, 40)
    _dg_fix_slots(body)
    body.parent = root
    me = body.data
    me.materials.append(M["dgDark"])
    i_dark = len(me.materials) - 1
    me.materials.append(M["dgShade"])
    i_shade = len(me.materials) - 1
    # 굴 안쪽(뚜껑이 지나가는 자리의 벽·천장, 열린 곳 밖): 천장은 그늘 색, 옆벽은 아치에서 6 cm 뒤부터 그늘진 상아색.
    #   아치 바로 안쪽 옆벽은 밝은 상아색 (사진 1022) → 몸체 색
    tunnel = set()
    for poly in me.polygons:
        c = poly.center
        if c.z < ZB + 0.002:
            continue
        hit = sweep_tree.find_nearest(c)
        if hit[0] is None or hit[3] > 0.0016:
            continue
        deg = math.degrees(math.atan2(c.y - LCY, c.x))
        if math.hypot(c.x, c.y - LCY) < dg_ring_r(deg) - 0.0008 and c.y < LCY + 0.10:
            continue                                           # 열린 곳 안 (뚜껑 앞쪽 둘레): 굴 아님
        if poly.normal.z < -0.3:
            poly.material_index = i_dark
            tunnel.add(poly.index)
        elif c.y > LCY + P["TRAVEL"] + 0.01:                 # 열린 뚜껑 옆보다 뒤 (평소엔 안 보이고 reveal 12 cm 때만 조금 보임)
            poly.material_index = i_shade
            tunnel.add(poly.index)

    # 통풍구 홈 16개씩: 띠 윗변에 매달린 1.6 × 5 mm 홈, 간격 5 mm (사진 1016·1019에서 띠 앞쪽부터 12개 이상 보이고 1019 왼쪽은 16개,
    #   다른 실물 옆모습 사진 dg_photo_side_profile_power_cable_at_rear.jpg도 16개). 첫 홈 y -66 mm, 높이 30–35 mm (사진 1016·1017).
    #   공식 옆 그림은 7개로 그려져 있지만 연구실 장비 사진을 따름
    vents = []
    for sgn in (1, -1):
        for k in range(16):
            y = -0.0660 + k * 0.0050
            v = _grid_decal(f"DG_vent_{'R' if sgn > 0 else 'L'}{k}", 0.0016, 0.0050, M["dgVent"], (sgn * 0.2, y, 0.0325),
                            (0, sgn, 0), (0, 0, 1), 1, 2, root)
            drape(v, [body], axis=(-sgn, 0, 0), offset=0.0003)
            vents.append(v)
    by_side = {s: [v for v in vents if v.name.startswith(f"DG_vent_{s}")] for s in ("R", "L")}
    for side, parts in by_side.items():                        # 한쪽 16개를 한 메시로 (페이지 그리기 횟수 줄임)
        bm = bmesh.new()
        for v in parts:
            bm.from_mesh(v.data)
        for v in parts:
            bpy.data.objects.remove(v, do_unlink=True)
        from_bm(bm, f"DG_vents_{side}", M["dgVent"], root)
    vents = []

    # ── 홀더 자리 (열면 보임): 홈 바닥 받침, 금속판, 핀 2개
    seat = prism("DG_seat", rrect(P["SX"] - HX + 0.0002, P["SX"] + HX - 0.0002, P["SY"] - HY + 0.0002, P["SY"] + HY - 0.0002, 0.0046, 8),
                 0.0140, P["Z_PLATE"], M["dgBody"])
    bevel(seat, 0.0008, 2, 40)
    smooth(seat, 40)
    zp = P["Z_PLATE"]
    plate = box("DG_seat_plate", P["SX"] - 0.0418, P["SX"] + 0.0418, P["SY"] - 0.0104, P["SY"] + 0.0104, zp, zp + 0.0006, M["dgPlate"])
    bevel(plate, 0.0005, 2, 40)
    pins = []
    for i, fx in enumerate((0.0002, 0.0342)):              # 판 가운데, 오른쪽 끝 쪽 (묶음 조정: 사진 1022·1025)
        pn = lathe(f"DG_pin{i}", [(0.0, zp), (0.0022, zp), (0.0022, zp + 0.0020), (0.0016, zp + 0.0031), (0.0, zp + 0.0035)],
                   P["SX"] + fx, P["SY"], 24, M["steel"])
        smooth(pn, 60)
        pins.append(pn)
    contacts = []
    for dx in (0.0165, 0.0185):                            # 판 위 작은 접점 2개 (사진 1022·1025)
        ct = cyl("DG_contact", P["SX"] + dx, P["SY"], 0.0006, zp + 0.0006, zp + 0.0008, M["rubber"], seg=10)
        contacts.append(ct)
    for o in [seat, plate] + pins + contacts:
        o.parent = root
    anchor("dg_holder", (P["SX"], P["SY"], zp + 0.0006), root)     # 홀더 바닥 가운데가 판 윗면에 (홀더 홈 중심과 같음)

    # ── 상태등 3개 (고리 위, 뚜껑 중심에서 반지름 101.6 mm). 페이지가 켜고 끈다
    leds = []
    for nm, x in (("power", -0.020), ("holder", 0.0), ("run", 0.020)):
        rr = 0.1016
        y = LCY + math.sqrt(rr * rr - x * x)
        n = Vector((x, y - LCY, 0)).normalized()
        L = _grid_decal(f"DG_led_{nm}", 0.0088, 0.0026, led(f"led_dg_{nm}"), (x, y, 0.2), (n.y, -n.x, 0), (n.x, n.y, 0), 4, 1, root)
        drape(L, [body], axis=(0, 0, -1), offset=0.0007)
        leds.append(L)
    # 아이콘 띠: 사진 텍스처 그대로 (클릭용 메시)
    ic = _grid_decal("DG_icons", 0.058, 0.0065, M["icoDG"], (0.0, 0.0175, 0.2), (1, 0, 0), (0, 1, 0), 12, 2, root)
    drape(ic, [body], axis=(0, 0, -1), offset=0.0005)

    # ── 옆면 로고 자리 배지·모델명 (사진의 상표 글자는 쓰지 않음). 오른쪽은 앞→뒤로, 왼쪽은 뒤→앞으로 읽힘
    #    크기·자리는 사진 1016·1017의 배지·글자 끝점을 풀린 카메라로 몸체 겉면에 되돌려 잼 (두 사진이 1–3 mm 안에서 일치):
    #      오른쪽 배지 폭 25 mm, 중심 (y -40.3, 높이 60.5) mm · 글자 'QX200™ Droplet Generator' 길이 51.7 mm, y -54 mm에서 시작, 밑줄 높이 47 mm.
    #      왼쪽(사진 1019, PnP라 ±1 cm): 배지 중심 y +12.6 mm, 글자는 배지 뒤 끝 아래에서 시작해 앞으로 읽힘. 높이는 오른쪽과 같게.
    #      (1019 되돌림은 통풍구 띠가 오른쪽보다 12 mm 뒤로 나와 그만큼 고쳐 씀)
    #    옆면은 뒤로 갈수록 바깥으로 벌어지므로(약 12°) 잘게 나눈 판을 꼭짓점마다 옆면에 붙인다 (한 덩어리로 옮기면 반이 묻힘)
    decals = []
    LBL_PXMM = 994 / 0.0517                     # 라벨 그림(1024 × 256)에서 글자 폭 994 px = 51.7 mm
    LW, LH = 1024 / LBL_PXMM, 256 / LBL_PXMM    # 53.3 × 13.3 mm
    zc_lbl = 0.047 - (1 - 104 / 256 - 0.5) * LH # 글자 밑줄(그림 104번째 줄)이 47 mm
    for sgn in (1, -1):
        side = "R" if sgn > 0 else "L"
        y_logo = -0.0403 if sgn > 0 else 0.0126
        y_start = y_logo - sgn * (0.0125 + 0.0012)                 # 읽는 방향으로 배지 앞 끝보다 1.2 mm 앞에서 글자 시작
        y_lbl = y_start - sgn * 15 / LBL_PXMM + sgn * LW / 2       # 그림 왼쪽 여백 15 px
        bd = _grid_decal(f"DG_badge_{side}", 0.025, 0.025 * 0.32, M["badge"], (sgn * 0.2, y_logo, 0.0605), (0, sgn, 0), (0, 0, 1), 10, 2, root)
        drape(bd, [body], axis=(-sgn, 0, 0), offset=0.0006)
        #   글자가 있는 줄(v 0.52–0.84)만 써서 판이 작고 옆 판 단을 넘지 않게
        lb = _grid_decal(f"DG_label_{side}", LW, LH * 0.32, M["lblDG"], (sgn * 0.2, y_lbl, zc_lbl + LH * 0.18), (0, sgn, 0), (0, 0, 1), 20, 2, root,
                         uv=(0.0, 0.52, 1.0, 0.84))
        drape(lb, [body], axis=(-sgn, 0, 0), offset=0.0005)
        decals += [bd, lb]

    # ── 초록 뚜껑: 아래가 조금 좁은 원판, 윗면은 뒤로 약 12.9° 올라가고(dg_lidtop) 위 모서리는 둥글다.
    #    버튼을 누르면 곧게 뒤로 밀려 덮개 밑으로 들어간다 (영상 1021·1026)
    lid = lathe("DG_lid_mesh", _dg_lid_prof(), 0.0, LCY, 192, M["dgGreen"])
    _dg_lid_shear(lid.data, LCY)
    smooth(lid, 50)
    zc = P["Z_LC"]
    # 은색 알약 버튼: 뚜껑 윗면 앞 끝 (54 × 17 mm, 사진 1013·1018·1022·1025), 윗면 기울기를 따름. 화살표는 초록 ▲▼ (사진 1018·1022)
    by = LCY - 0.0889
    M["dgButton"] = mat("dgButton", "#B6B8B9", 0.34, 0.55)       # 무광 은색 (사진 1013 #B6B6B4, 1022 그늘 #989A99)
    btn = prism("DG_button", rrect(-0.027, 0.027, -0.0085, 0.0085, 0.0084, 12), -0.002, 0.0028, M["dgButton"])
    bevel(btn, 0.0016, 3, 30)
    smooth(btn, 45)
    arr = decal("DG_button_arrows", 0.0056, 0.0112, M["arrows"], (0.0, 0.0, 0.0031), up=(0, 1, 0),
                uv=(104 / 256, 16 / 128, 152 / 256, 112 / 128))
    ztop_b = dg_lidtop(by - LCY)
    T = Matrix.Translation((0.0, by, ztop_b + 0.0002)) @ Matrix.Rotation(math.atan(P["SLOPE"] + 2 * P["CURV"] * (by - LCY)), 4, "X")
    btn.data.transform(T)
    arr.data.transform(T)

    # ── 사진 투영 (모든 부품이 닫힌 자리에 있을 때 DG 기준 좌표로)
    I4 = Matrix.Identity(4)
    openM = Matrix.Translation((0, P["TRAVEL"], 0))
    shut = [(body, I4), (lid, I4), (btn, I4), (seat, I4), (plate, I4)]
    opened = [(body, I4), (lid, openM), (btn, openM), (seat, I4), (plate, I4)]
    tr_shut, tr_open = _dg_tree(shut), _dg_tree(opened)
    done = set(tunnel)
    up = lambda c, n: n.z > 0.30
    def under_lid_edge(c):                                   # 닫힌 뚜껑 가장자리 밑 바닥 띠·날개 S자 아래쪽: 사진이 면마다 갈리면 톱니가 됨 → 몸체 색
        r = math.hypot(c.x, c.y - LCY)
        return (c.z < ZB + 0.004 and P["LRB"] - 0.010 < r < P["LRT"] + 0.006) or                (c.y < LCY - 0.015 and c.z < 0.065 and r < P["LRT"] + 0.025)
    def icon_band(c):                                        # 고리 윗면 상태등·아이콘 띠: 아이콘 글자(검정)가 있어도 받음 (DG_icons가 같은 사진으로 덮음)
        return c.z > 0.105 and c.y > LCY + 0.08 and abs(c.x) < 0.045
    # 1025 그림은 기기 윤곽 밖을 기기 색으로 메워 두어(blender/phototex/dg.json keep_poly) 가장자리 면까지 받는다.
    #   그래도 작업대·테이프·배경색에 닿는 면(윤곽이 조금 어긋난 곳)은 빼고 몸체 색으로 둔다
    _dg_project(body, I4, "dg_cam1025", "1025", tr_open, done,
                select=lambda c, n: up(c, n) and c.z > 0.008 and (c.z > 0.07 or _dg_edge_dist(c) > 0.002) and
                not (c.z < ZB + 0.005 and c.y < LCY and math.hypot(c.x, c.y - LCY) > P["LRB"] + 0.004) and not under_lid_edge(c),
                min_dot=0.25, dark_ok=icon_band)
    #   (받침 앞 테두리 윗면은 뺌: 열린 사진에선 칸 바닥과 섞여 면마다 밝기가 달라 톱니처럼 보임 → 몸체 색 한 가지)
    #   정면 사진은 고리 앞면(아치 위)만: 받침·날개 앞면은 비스듬해 투영 경계가 띠로 보여 몸체 색으로 둔다
    _dg_project(body, I4, "dg_cam1013", "1013", tr_shut, done,
                select=lambda c, n: n.y < -0.5 and c.z > 0.095 and abs(c.x) < 0.075, min_dot=0.55)
    #   열린 칸 안 바닥은 위 사진 1025가 모두 덮는다. 정면 열림 사진 1022는 날개 안쪽 벽에 그늘이 묻어 닫혔을 때 얼룩으로 보여 쓰지 않음
    # 옆면은 사진을 투영하지 않는다 (옆 사진 1016·1019는 노출이 달라 얼룩이 지고 로고를 지운 자국이 남음) → 몸체 색 + 배지·라벨
    done = set()
    _dg_project(seat, I4, "dg_cam1025", "1025", tr_open, done, min_dot=0.3)
    #   뚜껑 윗면 = 사진 1018. 버튼 자리의 은색 픽셀이 뚜껑에 묻지 않게 초록이 아닌 픽셀에 닿는 면은 뺌 (버튼 밑이라 안 보임)
    done = set()
    pix18 = _dg_pixels("dg_cam1018")
    def not_green(s, t):
        h, w = pix18.shape[:2]
        r, g, b = pix18[min(h - 1, max(0, int(t * h))), min(w - 1, max(0, int(s * w)))][:3]
        return g < r + 0.10
    _dg_project(lid, I4, "dg_cam1018", "1018", tr_shut, done, select=up, min_dot=0.5, bg_check=False, reject=not_green)
    #   사진을 못 받은 윗면(버튼 둘레 등)은 사진 1018 초록에 맞춘 단색 (옆벽 초록보다 밝음)
    lme = lid.data
    lnames = [m.name if m else "" for m in lme.materials]
    lme.materials.append(M["dgGreenTop"])
    i_top = len(lme.materials) - 1
    for poly in lme.polygons:
        if poly.index not in done and poly.normal.z > 0.5 and lnames[poly.material_index] == "dgGreen":
            poly.material_index = i_top
    #   뚜껑 옆벽은 한 가지 초록 (앞 사진을 일부만 입히면 경계가 띠로 보임)
    done = set()
    ic.data.materials.clear()
    ic.data.materials.append(M["dgBody"])
    _dg_project(ic, I4, "dg_cam1025", "1025", tr_open, done, min_dot=0.2)

    pv = empty("DG_lid", DG_PIVOT, root)
    adopt([lid, btn, arr], pv, DG_PIVOT)
    anchor("dg_lid_open", (DG_PIVOT[0], DG_PIVOT[1] + P["TRAVEL"], DG_PIVOT[2]), root)
    if "--dg-open" in sys.argv:                               # 열린 모습 렌더용 (GLB에는 닫힌 상태로 내보낼 것)
        pv.location.y += P["TRAVEL"]

    hotspot("dg_lid", (0.0, LCY + 0.02, dg_lidtop(0.02) + 0.008), root)
    hotspot("dg_button", (0.0, by, ztop_b + 0.010), root)
    hotspot("dg_leds", (0.0, LCY + 0.1016, 0.127), root)
    hotspot("dg_bay", (P["SX"], P["SY"], zp + 0.012), root)
    hotspot("dg_body", (0.11, 0.09, dg_ztop(0.11, 0.09) + 0.008), root)

    tris = 0
    for o in root.children_recursive:
        if o.type == "MESH":
            _dg_fix_slots(o)
            tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
    print("DG triangles", tris)
    return root
