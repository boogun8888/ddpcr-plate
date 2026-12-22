# -*- coding: utf-8 -*-
"""QX200 ddPCR 작업대(장비 4대 + 소모품)를 사진 비율대로 만들어 GLB로 내보낸다.

실행:  blender -b --factory-startup --python blender/v3/build.py [-- --render]
결과:  blender/out/ddpcr_bench.glb , _work/renders/*.png (--render 일 때)

좌표: Blender Z가 위, 장비 정면은 -Y. 단위 m. glTF로 나가면 three.js에서 Y가 위, 정면이 +Z.
치수(W×D×H): Droplet Generator 28×36×13 cm, Droplet Reader 66×52×29 cm (Bio-Rad 제품 페이지),
T100 26×47×23 cm (Bio-Rad bulletin), PX1 26×45×26 cm (판매처 표기·사진 비율로 추정).
움직이는 부품은 피벗(빈 객체) 아래에 두고, 클릭 지점은 HS_<id> 빈 객체로 둔다.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # blender/
ROOT = os.path.dirname(HERE)
TEX = os.path.join(HERE, "tex")
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
RENDER = "--render" in sys.argv

SCN = bpy.context.scene


# ---------------------------------------------------------------- 재질
def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)


def _blend(m):
    for attr, val in (("surface_render_method", "BLENDED"), ("blend_method", "BLEND")):
        try:
            setattr(m, attr, val)
        except Exception:
            pass


def mat(name, color, rough=0.5, metal=0.0, alpha=1.0, emit=None, tex=None, tex_alpha=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    col = lin(color)
    b.inputs["Base Color"].default_value = col
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    m.diffuse_color = col
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        _blend(m)
    if emit:
        b.inputs["Emission Color"].default_value = lin(emit)
        b.inputs["Emission Strength"].default_value = 2.0
    if tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = bpy.data.images.load(os.path.join(TEX, tex))
        nt.links.new(n.outputs["Color"], b.inputs["Base Color"])
        if tex_alpha:
            nt.links.new(n.outputs["Alpha"], b.inputs["Alpha"])
            _blend(m)
    return m


M = dict(
    cream=mat("cream", "#E4DFD2", 0.55),          # PX1·T100 몸체 (따뜻한 베이지)
    white=mat("white", "#ECEAE3", 0.5),           # Generator·Reader 몸체
    whiteDark=mat("whiteDark", "#D9D5CA", 0.6),
    green=mat("green", "#1E9E55", 0.42),          # 초록 뚜껑·문
    silver=mat("silver", "#C9CCCF", 0.28, 0.75),
    steel=mat("steel", "#B8BCC0", 0.32, 1.0),
    alu=mat("alu", "#C4C7CB", 0.42, 1.0),
    black=mat("black", "#1A1B1D", 0.55),
    rubber=mat("rubber", "#2A2B2E", 0.8),
    glass=mat("screen", "#0D1114", 0.12),
    bezel=mat("bezel", "#3A3D41", 0.4),
    navy=mat("navy", "#1F2B4A", 0.35, 0.6),
    clear=mat("clearPlastic", "#F4F7FA", 0.08, 0.0, alpha=0.32),
    plate=mat("plastic96", "#EEF1F3", 0.25, 0.0, alpha=0.55),
    carboy=mat("carboy", "#F2F2EE", 0.35, 0.0, alpha=0.82),
    foil=mat("foil", "#D9DCDF", 0.22, 1.0),
    bench=mat("bench", "#1C1D20", 0.62),
    tape=mat("tape", "#F2C81E", 0.55),
    red=mat("redButton", "#C8202A", 0.35),
    tube=mat("tube", "#F1EFE8", 0.45),
    honey=mat("honeycomb", "#CDC9BC", 0.6, tex="honeycomb.jpg"),
    block96=mat("block96", "#C4C6CA", 0.4, 0.8, tex="block96.jpg"),
    t100blk=mat("t100block", "#AAACB0", 0.45, 0.8, tex="t100_block.jpg"),
    phTop=mat("plateholderTop", "#D6D6D2", 0.35, 0.7, tex="plateholder_top.jpg"),
    gasket=mat("gasket", "#D65C34", 0.85, tex="gasket.png", tex_alpha=True),
    lblDG=mat("label_dg", "#555555", 0.6, tex="label_dg.png", tex_alpha=True),
    lblRD=mat("label_reader", "#555555", 0.6, tex="label_reader.png", tex_alpha=True),
    lblPX=mat("label_px1", "#555555", 0.6, tex="label_px1.png", tex_alpha=True),
    lblT1=mat("label_t100", "#555555", 0.6, tex="label_t100.png", tex_alpha=True),
    icoDG=mat("icons_dg", "#444444", 0.6, tex="icons_dg.png", tex_alpha=True),
    icoRD=mat("icons_reader", "#444444", 0.6, tex="icons_reader.png", tex_alpha=True),
    hot=mat("hot_warning", "#FFFFFF", 0.5, tex="hot.png", tex_alpha=True),
    arrows=mat("arrows", "#33AA66", 0.5, tex="arrows.png", tex_alpha=True),
    holderLbl=mat("holder_labels", "#444444", 0.6, tex="holder_labels.png", tex_alpha=True),
    sample=mat("liq_sample", "#8EC9F0", 0.1, alpha=0.75),
    oil=mat("liq_oil", "#F3E7A6", 0.1, alpha=0.7),
    drop=mat("liq_droplets", "#F4F6F6", 0.3, alpha=0.9),
)


def led(name):
    return mat(name, "#1C3A26", 0.3, emit="#000000")


# ---------------------------------------------------------------- 메시 도구
def link(o, parent=None):
    SCN.collection.objects.link(o)
    if parent is not None:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 0.02
    e.location = loc
    return link(e, parent)


def from_bm(bm, name, m=None, parent=None):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    if m is not None:
        me.materials.append(m)
    return link(o, parent)


def prism(name, pts, z0, z1, m=None, axis="Z"):
    """2D 외곽선을 축 방향으로 밀어 닫힌 입체를 만든다. axis=X이면 pts는 (y,z)."""
    bm = bmesh.new()

    def P(a, b, h):
        if axis == "Z":
            return (a, b, h)
        if axis == "X":
            return (h, a, b)
        return (a, h, b)  # Y: pts=(x,z)

    lo = [bm.verts.new(P(a, b, z0)) for a, b in pts]
    hi = [bm.verts.new(P(a, b, z1)) for a, b in pts]
    bm.faces.new(lo[::-1])
    bm.faces.new(hi)
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def box(name, x0, x1, y0, y1, z0, z1, m=None):
    return prism(name, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, m)


def cyl(name, cx, cy, r, z0, z1, m=None, seg=64, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r,
                          radius2=r if r2 is None else r2, depth=z1 - z0,
                          matrix=Matrix.Translation((cx, cy, (z0 + z1) / 2)))
    return from_bm(bm, name, m)


def arc(cx, cy, r, a0, a1, seg):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / seg)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / seg))) for i in range(seg + 1)]


def rrect(x0, x1, y0, y1, r, seg=10):
    p = []
    p += arc(x1 - r, y0 + r, r, -90, 0, seg)
    p += arc(x1 - r, y1 - r, r, 0, 90, seg)
    p += arc(x0 + r, y1 - r, r, 90, 180, seg)
    p += arc(x0 + r, y0 + r, r, 180, 270, seg)
    return p


def apply_mods(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    old = o.data
    o.data = me
    if old.users == 0:
        bpy.data.meshes.remove(old)


def boolean(o, cutter, op="DIFFERENCE"):
    md = o.modifiers.new("b", "BOOLEAN")
    md.operation = op
    md.object = cutter
    try:
        md.solver = "EXACT"
    except Exception:
        pass
    apply_mods(o)
    bpy.data.objects.remove(cutter, do_unlink=True)
    return o


def bevel(o, w, seg=4, ang=35):
    md = o.modifiers.new("bev", "BEVEL")
    md.width = w
    md.segments = seg
    md.limit_method = "ANGLE"
    md.angle_limit = math.radians(ang)
    md.use_clamp_overlap = True
    apply_mods(o)
    return o


def smooth(o, ang=38):
    me = o.data
    try:
        me.set_sharp_from_angle(angle=math.radians(ang))
    except Exception:
        pass
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()
    return o


def uv_planar(o, size=0.07, axis="Z"):
    me = o.data
    uv = me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            a, b = {"Z": (co.x, co.y), "Y": (co.x, co.z), "X": (co.y, co.z)}[axis]
            uv.data[li].uv = (a / size, b / size)


def decal(name, w, h, m, center, right=(1, 0, 0), up=(0, 0, 1), parent=None, uv=(0, 0, 1, 1)):
    """사각 판(글자·아이콘·화면). 기본은 정면(-Y)을 본다. uv=(u0,v0,u1,v1)."""
    r, u = Vector(right).normalized(), Vector(up).normalized()
    n = r.cross(u)
    c = Vector(center)
    bm = bmesh.new()
    vs = [bm.verts.new(c + r * (sx * w / 2) + u * (sy * h / 2)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = bm.faces.new(vs)
    if f.normal.dot(n) < 0:
        f.normal_flip()
    lay = bm.loops.layers.uv.new("UVMap")
    u0, v0, u1, v1 = uv
    for loop in f.loops:
        p = loop.vert.co - c
        loop[lay].uv = (u0 + (p.dot(r) / w + 0.5) * (u1 - u0), v0 + (p.dot(u) / h + 0.5) * (v1 - v0))
    return from_bm(bm, name, m, parent)


def adopt(objs, parent, origin=(0, 0, 0)):
    """메시 좌표를 origin 기준으로 옮기고 parent 아래에 둔다."""
    for o in objs:
        o.data.transform(Matrix.Translation(-Vector(origin)))
        o.location = (0, 0, 0)
        o.parent = parent


def hotspot(hid, loc, parent):
    e = empty("HS_" + hid, loc, parent)
    e["hotspot"] = hid
    return e



# ================================================================ v2 도구
from mathutils.bvhtree import BVHTree


# ---------------------------------------------------------------- 성형·붙이기 도구
def molded(o, voxel=0.003, iters=8, factor=0.6, ratio=0.15, sharp=60):
    rm = o.modifiers.new("rm", "REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = voxel
    rm.adaptivity = 0.0
    if iters:
        sm = o.modifiers.new("sm", "SMOOTH")
        sm.factor = factor
        sm.iterations = iters
    if ratio < 1:
        dc = o.modifiers.new("dc", "DECIMATE")
        dc.ratio = ratio
    apply_mods(o)
    smooth(o, sharp)
    return o


def bvh(o):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.transform(o.matrix_basis)
    t = BVHTree.FromBMesh(bm)
    bm.free()
    return t


def drape(o, targets, axis=(0, 0, -1), offset=0.0008, lift=0.25, rigid=False):
    """o의 각 꼭짓점을 axis 방향으로 쏘아 targets 표면에 붙인다 (모두 같은 부모 좌표계).
    rigid=True 이면 판 전체를 한 덩어리로 옮긴다 (평평한 면의 화면·글자: 가장자리가 둥근 테두리에 걸려 뜨지 않게)."""
    trees = [bvh(t) for t in targets]
    a = Vector(axis).normalized()
    me = o.data
    if rigid:
        c = sum((v.co for v in me.vertices), Vector()) / len(me.vertices)
        hits = [tr.ray_cast(c - a * lift, a, lift * 3) for tr in trees]
        hits = [h for h in hits if h[0] is not None]
        if hits:
            h = min(hits, key=lambda q: q[3])
            shift = a * (h[0] - c).dot(a) - a * offset
            for v in me.vertices:
                v.co += shift
        me.update()
        return
    for v in me.vertices:
        best = None
        for tr in trees:
            hit = tr.ray_cast(v.co - a * lift, a, lift * 3)
            if hit[0] is not None and (best is None or hit[3] < best[3]):
                best = hit
        if best is not None:
            v.co = best[0] + best[1].normalized() * offset
    me.update()


def top_skin(slab, cuts=3):
    """닫힌 판에서 위를 향한 면만 남기고 잘게 나눈다 (곡면에 붙일 무늬 판)."""
    bm = bmesh.new()
    bm.from_mesh(slab.data)
    zmax = max(v.co.z for v in bm.verts)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < 0.9 or f.calc_center_median().z < zmax - 1e-4], context="FACES")
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for _ in range(cuts):
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
    bm.to_mesh(slab.data)
    bm.free()
    slab.data.update()
    return slab


def heightfield_cutter(fn, x0, x1, y0, y1, n=48, top=1.0):
    """윗면이 z=fn(x,y)인 곡면 아래를 남기고 위를 잘라 낼 닫힌 입체."""
    bm = bmesh.new()
    xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]
    ys = [y0 + (y1 - y0) * j / n for j in range(n + 1)]
    lo = [[bm.verts.new((x, y, fn(x, y))) for x in xs] for y in ys]
    hi = [[bm.verts.new((x, y, top)) for x in xs] for y in ys]
    for j in range(n):
        for i in range(n):
            bm.faces.new((lo[j][i], lo[j + 1][i], lo[j + 1][i + 1], lo[j][i + 1]))
            bm.faces.new((hi[j][i], hi[j][i + 1], hi[j + 1][i + 1], hi[j + 1][i]))
    ring = [(0, i) for i in range(n)] + [(j, n) for j in range(n)] + [(n, i) for i in range(n, 0, -1)] + [(j, 0) for j in range(n, 0, -1)]
    for k in range(len(ring)):
        (j0, i0), (j1, i1) = ring[k], ring[(k + 1) % len(ring)]
        bm.faces.new((lo[j0][i0], lo[j1][i1], hi[j1][i1], hi[j0][i0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, "cut")


def disc(name, cx, cy, r, z0, z1, m=None, seg=96, r2=None):
    return cyl(name, cx, cy, r, z0, z1, m, seg, r2)


def logo_badge(name, w, center, right, up, parent):
    return decal(name, w, w * 0.32, M["badge"], center, right=right, up=up, parent=parent)


# 재질 보강 (사진에서 뽑은 색)
M["body"] = mat("body", "#E6E2D6", 0.42)        # Generator·Reader 몸체 (상아색, 사진 기준)
# 소모품·PC 재질
M["gasketRubber"] = mat("gasket", "#CF5A33", 0.85)
M["foilTex"] = mat("foil", "#DADDE0", 0.3, 1.0, tex="foil.jpg")
M["phLabels"] = mat("ph_labels", "#222222", 0.6, tex="ph_labels.png", tex_alpha=True)
M["holderWhite"] = mat("holderWhite", "#F1F0EC", 0.45)
M["anodBlack"] = mat("anodBlack", "#1C1D20", 0.45, 0.3)
M["monitor"] = mat("monitorBlack", "#141518", 0.35, 0.1)
M["standGray"] = mat("standGray", "#2B2D31", 0.4, 0.6)
M["keys"] = mat("keys", "#3A3C40", 0.6, tex="keys.jpg")
M["cream"] = mat("cream2", "#E2DCCB", 0.45)     # PX1·T100 몸체
M["panel"] = mat("panelGray", "#D3CEBF", 0.6)
M["plinth"] = mat("plinth", "#3B3C3E", 0.7)
M["green"] = mat("green2", "#1C8E4C", 0.38)
M["badge"] = mat("badge", "#FFFFFF", 0.5, tex="badge.png", tex_alpha=True)
M["vent"] = mat("vent", "#2B2C2E", 0.8)




# ================================================================ v3 도구: 단면 잇기, 사진 텍스처, 기준점
import json as _json


def loft(name, sections, m=None):
    """[(z, [(x,y),...]), ...] 단면들을 이어 닫힌 입체를 만든다 (단면 점 수는 같아야 함). 아래·위는 평평한 뚜껑."""
    bm = bmesh.new()
    rings = [[bm.verts.new((x, y, z)) for x, y in pts] for z, pts in sections]
    n = len(rings[0])
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)


def photo_mat(name, rough=0.55, metal=0.0):
    """tex/photo_<name>.jpg (tools/phototex.py가 만든 사진 텍스처) 재질."""
    key = "photo_" + name
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    return mat(key, "#FFFFFF", rough, metal, tex=f"photo_{name}.jpg")


_AXES = {  # 방향 이름 → (바깥 법선, 사진 평면 좌표 함수 (u 오른쪽, v 위쪽))
    "top": ((0, 0, 1), lambda c: (c.x, c.y)),
    "front": ((0, -1, 0), lambda c: (c.x, c.z)),
    "back": ((0, 1, 0), lambda c: (-c.x, c.z)),
    "left": ((-1, 0, 0), lambda c: (-c.y, c.z)),
    "right": ((1, 0, 0), lambda c: (c.y, c.z)),
}


def photo_faces(o, name, side, normal_min=0.8, margin=0.004, region=None, rough=0.55, exclusive=True, keep=None):
    """o의 면 중 side 방향을 보고 사진 범위 안에 드는 면에 사진 텍스처를 입힌다 (평면 투영 UV)."""
    meta = _json.loads(open(os.path.join(TEX, f"photo_{name}.json"), encoding="utf-8").read())
    umin, vmin, umax, vmax = meta["bounds"]
    nvec, proj = _AXES[side]
    nvec = Vector(nvec)
    m = photo_mat(name, rough)
    me = o.data
    if m.name not in [x.name for x in me.materials if x]:
        me.materials.append(m)
    slot = [x.name if x else "" for x in me.materials].index(m.name)
    uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name="UVMap")
    hit = 0
    for poly in me.polygons:
        d = poly.normal.dot(nvec)
        if d < normal_min:
            continue
        if exclusive and any(poly.normal.dot(Vector(n2)) > d + 1e-6 for n2, _ in _AXES.values()):
            continue                       # 다른 방향을 더 많이 보는 면은 그쪽 사진에 맡긴다
        u, v = proj(poly.center)
        if not (umin + margin <= u <= umax - margin and vmin + margin <= v <= vmax - margin):
            continue
        if region and not region(u, v):
            continue
        if keep and not keep(poly.center):
            continue
        poly.material_index = slot
        for li in poly.loop_indices:
            uu, vv = proj(me.vertices[me.loops[li].vertex_index].co)
            uv.data[li].uv = ((uu - umin) / (umax - umin), (vv - vmin) / (vmax - vmin))
        hit += 1
    me.update()
    print(f"photo_faces {o.name} {name}/{side}: {hit} faces")
    return hit


def photo_color(name):
    """사진 텍스처의 평균색을 #RRGGBB로 (둥근 모서리 등 사진이 안 덮는 면의 색을 맞출 때)."""
    meta = _json.loads(open(os.path.join(TEX, f"photo_{name}.json"), encoding="utf-8").read())
    r, g, b = meta["mean_rgb"]
    return f"#{r:02X}{g:02X}{b:02X}"


def anchor(name, loc, parent):
    """웹 페이지 애니메이션이 쓰는 기준점 (AN_*). 위치를 바꾸면 페이지도 자동으로 따라간다."""
    e = empty("AN_" + name, loc, parent)
    e.empty_display_size = 0.01
    return e


def lathe(name, prof, cx=0.0, cy=0.0, seg=96, m=None, z_rot=0.0):
    """(r, z) 단면을 z축으로 돌려 만든 입체. prof는 닫힌 단면(바깥→안쪽), r=0 점은 축 위 한 점."""
    bm = bmesh.new()
    n = len(prof)
    axis = {i: bm.verts.new((cx, cy, z)) for i, (r, z) in enumerate(prof) if r < 1e-6}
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
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return from_bm(bm, name, m)
