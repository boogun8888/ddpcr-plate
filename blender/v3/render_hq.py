# -*- coding: utf-8 -*-
"""고화질 그림 만들기 (Cycles). 완성된 GLB를 불러와 단계별 자세를 잡고 학습 자료용 그림을 렌더한다.

실행 (프로젝트 폴더에서, 모델을 먼저 build.py로 만든 뒤):
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b --factory-startup --python blender\\v3\\render_hq.py -- [샷 이름 ...] [--samples 128] [--res 1600x1000]
결과: site/src/learn/img/<샷>.jpg  (페이지 빌드가 자동으로 넣음)
  카트리지 두 장(step_cartridge, step_droplets)은 _work/renders/hq_raw/에 쓰고, `py tools/annotate_figs.py`로 줄 이름을 붙여 img에 넣는다

자세는 모델의 기준점 AN_*과 피벗(DG_lid, PX1_drawer, T100_lid, RD_door)을 써서 잡는다 (blender/v3/CONTRACT.md).
조명은 Poly Haven studio_small_08 HDRI(CC0) + 부드러운 면광원 하나.
"""
import bpy, os, sys, math
from mathutils import Vector, Matrix

V3 = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(V3))
GLB = os.path.join(ROOT, "blender", "out", "ddpcr_bench.glb")
HDR = os.path.join(ROOT, "_work", "refs", "assets", "hdri", "studio_small_08_1k.hdr")
OUTD = os.path.join(ROOT, "site", "src", "learn", "img")
os.makedirs(OUTD, exist_ok=True)
RAWD = os.path.join(ROOT, "_work", "renders", "hq_raw")
os.makedirs(RAWD, exist_ok=True)
ANNOTATED = ("step_cartridge", "step_droplets")   # 렌더 뒤 py tools/annotate_figs.py

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def opt(flag, default):
    return ARGV[ARGV.index(flag) + 1] if flag in ARGV else default


SAMPLES = int(opt("--samples", "128"))
RW, RH = (int(v) for v in opt("--res", "1600x1000").split("x"))
ONLY = [a for i, a in enumerate(ARGV) if not a.startswith("--") and (i == 0 or not ARGV[i - 1].startswith("--"))]

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=GLB)
SCN = bpy.context.scene
O = bpy.data.objects
HOME = {o.name: (o.parent, o.matrix_parent_inverse.copy(), o.location.copy(), o.rotation_mode, o.rotation_quaternion.copy(), o.rotation_euler.copy(), o.scale.copy(), o.hide_render) for o in O}


def reset():
    for n, (par, mpi, loc, rm, rq, re, sc, hide) in HOME.items():
        o = O.get(n)
        if not o:
            continue
        if o.parent is not par:
            o.parent = par
        o.matrix_parent_inverse = mpi
        o.location, o.rotation_mode, o.scale, o.hide_render = loc, rm, sc, hide
        o.rotation_quaternion, o.rotation_euler = rq, re
    gasket_flat(True)
    foil_flat(True)


_FOIL_MATS = {}


def foil_flat(on=True):
    """호일 모양: 봉합 전 = 무늬 없는 평평한 은박, 봉합 뒤(T100·Reader) = well 눌림 무늬 텍스처 (페이지 sim.js _foilLook과 같음)."""
    for o in O:
        if o.type != "MESH" or not o.name.startswith("FOIL") or not o.material_slots:
            continue
        if o.name not in _FOIL_MATS:
            orig = o.material_slots[0].material
            flat = orig.copy()
            flat.name = orig.name + "_flat"
            nt = flat.node_tree
            bsdf = next((nd for nd in nt.nodes if nd.type == "BSDF_PRINCIPLED"), None)
            if bsdf:
                for inp in ("Base Color", "Normal"):
                    for ln in list(bsdf.inputs[inp].links):
                        nt.links.remove(ln)
                bsdf.inputs["Base Color"].default_value = (0.70, 0.72, 0.745, 1.0)
                bsdf.inputs["Roughness"].default_value = 0.3
            _FOIL_MATS[o.name] = (orig, flat)
        orig, flat = _FOIL_MATS[o.name]
        o.material_slots[0].material = flat if on else orig


def gasket_flat(on=True):
    """가스켓 모양: 작업대 위 = 평평(shape key 'flat' 1), 홀더에 건 모양 = 0 (페이지 sim.js _gasketFlat과 같음)."""
    for o in O:
        if o.type == "MESH" and o.name.startswith("GASKET") and o.data.shape_keys:
            kb = o.data.shape_keys.key_blocks.get("flat")
            if kb:
                kb.value = 1.0 if on else 0.0


def show(name, on=True):
    o = O.get(name)
    if o:
        o.hide_render = not on
        for c in o.children_recursive:
            c.hide_render = not on


def seat(name, parent, anchor):
    """name 노드를 parent 아래 anchor(AN_*) 자리에 놓는다 (페이지 애니메이션과 같은 규칙)."""
    o, p, a = O.get(name), O.get(parent), O.get(anchor)
    if not (o and p and a):
        print("자세 건너뜀:", name, parent, anchor)
        return
    o.parent = p
    o.matrix_parent_inverse = Matrix.Identity(4)
    o.location = a.location.copy()
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (1, 0, 0, 0)


def move_to_anchor(pivot, anchor):
    o, a = O.get(pivot), O.get(anchor)
    if o and a:
        o.location = a.location.copy()


def open_lid_t100():
    o = O.get("T100_lid")
    if o:
        deg = o.get("open_deg", 72)
        o.rotation_mode = "XYZ"
        o.rotation_euler = (math.radians(-deg), 0, 0)


def liquids(sample=True, oil=True, droplets=False):
    for i in range(1, 9):
        show(f"CART_s{i}", sample)
        show(f"CART_o{i}", oil)
        show(f"CART_d{i}", droplets)


def tips(off=True):
    for n in ("PIPETTE_8CH_10_tips", "PIPETTE_8CH_100_tips", "PIPETTE_1CH_20_tips", "PIPETTE_1CH_200_tips"):
        show(n, not off)


def center(name, dz=0.0):
    o = O.get(name)
    if not o:
        return Vector((0, 0, 0))
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box] if o.type == "MESH" else []
    for c in o.children_recursive:
        if c.type == "MESH" and not c.hide_render:
            pts += [c.matrix_world @ Vector(v) for v in c.bound_box]
    if not pts:
        return o.matrix_world.translation + Vector((0, 0, dz))
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return (lo + hi) / 2 + Vector((0, 0, dz))


# ---------------------------------------------------------------- 렌더 설정
SCN.render.engine = "CYCLES"
SCN.cycles.samples = SAMPLES
SCN.cycles.use_adaptive_sampling = True
SCN.cycles.use_denoising = True
try:
    SCN.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception:
    pass
SCN.render.resolution_x, SCN.render.resolution_y = RW, RH
SCN.render.image_settings.file_format = "JPEG"
SCN.render.image_settings.quality = 90
# 페이지(three.js NeutralToneMapping)와 같은 색 변환: Khronos PBR Neutral (없으면 AgX)
for vt in ("Khronos PBR Neutral", "AgX", "Filmic"):
    try:
        SCN.view_settings.view_transform = vt
        break
    except Exception:
        continue
if SCN.view_settings.view_transform == "AgX":
    try:
        SCN.view_settings.look = "AgX - Base Contrast"
    except Exception:
        pass
print("VIEW TRANSFORM", SCN.view_settings.view_transform)
# 화면(screen_*)은 페이지가 그림을 그리는 자리: 렌더에서는 꺼진 짙은 유리로
#   (glTF 가져오기가 unlit·발광 노드로 만들 수 있어 노드를 새로 짠다. 피펫 표시창은 검은 바퀴라 같은 색)
for m in bpy.data.materials:
    if m.name.startswith("screen_"):
        m.use_nodes = True
        nt_ = m.node_tree
        nt_.nodes.clear()
        b = nt_.nodes.new("ShaderNodeBsdfPrincipled")
        b.inputs["Base Color"].default_value = (0.012, 0.014, 0.018, 1)
        b.inputs["Roughness"].default_value = 0.38   # 매끈하면 밝은 하늘이 비쳐 하얀 화면처럼 보임
        if "Specular IOR Level" in b.inputs:
            b.inputs["Specular IOR Level"].default_value = 0.25
        o_ = nt_.nodes.new("ShaderNodeOutputMaterial")
        nt_.links.new(b.outputs["BSDF"], o_.inputs["Surface"])
dev = "CPU"
try:
    pr = bpy.context.preferences.addons["cycles"].preferences
    for dt in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            pr.compute_device_type = dt
            pr.get_devices()
            ds = [d for d in pr.devices if d.type == dt]
            if ds:
                for d in ds:
                    d.use = True
                SCN.cycles.device = "GPU"
                dev = dt
                break
        except Exception:
            continue
except Exception:
    pass
print("RENDER DEVICE", dev)

# 세상: HDRI 조명, 카메라에는 밝은 회색 배경
w = bpy.data.worlds.new("hq")
w.use_nodes = True
nt = w.node_tree
nt.nodes.clear()
env = nt.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(HDR)
mp = nt.nodes.new("ShaderNodeMapping")
tc = nt.nodes.new("ShaderNodeTexCoord")
nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
mp.inputs["Rotation"].default_value = (0, 0, math.radians(120))
nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
bg_light = nt.nodes.new("ShaderNodeBackground")
bg_light.inputs["Strength"].default_value = 0.9
nt.links.new(env.outputs["Color"], bg_light.inputs["Color"])
bg_cam = nt.nodes.new("ShaderNodeBackground")
bg_cam.inputs["Color"].default_value = (0.80, 0.81, 0.79, 1)
lp = nt.nodes.new("ShaderNodeLightPath")
mix = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
nt.links.new(bg_light.outputs["Background"], mix.inputs[1])
nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
out = nt.nodes.new("ShaderNodeOutputWorld")
nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
SCN.world = w

L = bpy.data.lights.new("softbox", "AREA")
L.energy, L.size, L.color = 260, 1.6, (1.0, 0.97, 0.93)
lo = bpy.data.objects.new("softbox", L)
SCN.collection.objects.link(lo)
lo.location = (0.6, -1.6, 2.2)
lo.rotation_euler = (Vector((0.0, 0.0, 0.1)) - lo.location).to_track_quat("-Z", "Y").to_euler()

# 바닥 너머가 비지 않게 넓은 바닥판 (그림자 받이)
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -0.036))
floor = bpy.context.active_object
fm = bpy.data.materials.new("floor")
fm.use_nodes = True
fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.62, 0.63, 0.61, 1)
fm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
floor.data.materials.append(fm)

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
SCN.collection.objects.link(cam)
SCN.camera = cam
cam.data.dof.use_dof = False


def frame(target, dist, el, az, lens=50, dof=None):
    t = Vector(target)
    d = Vector((math.sin(math.radians(az)) * math.cos(math.radians(el)), -math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el))))
    cam.location = t + d * dist
    cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    cam.data.dof.use_dof = bool(dof)
    if dof:
        cam.data.dof.focus_distance = dist
        cam.data.dof.aperture_fstop = dof


# ---------------------------------------------------------------- 샷: (설명, 자세 함수, 카메라 함수)
def p_overview():
    tips(True)
    liquids(False, False, False)


def c_overview():
    frame((-0.2, -0.03, 0.04), 2.6, 33, -8, 35)


def p_dg_open():
    tips(True)
    liquids(True, True, False)
    move_to_anchor("DG_lid", "AN_dg_lid_open")
    seat("CART_HOLDER", "DG", "AN_dg_holder")
    seat("CARTRIDGE", "CART_HOLDER", "AN_holder_cart")
    seat("GASKET", "CART_HOLDER", "AN_holder_gasket")
    gasket_flat(False)


def c_dg_open():
    frame(center("DG", 0.02), 0.85, 34, 22, 50, 5.6)


def p_cartridge():
    tips(True)
    liquids(True, True, False)
    seat("CARTRIDGE", "CART_HOLDER", "AN_holder_cart")


def c_cartridge():
    frame(center("CART_HOLDER", 0.0), 0.30, 55, 10, 60, 5.6)


def p_droplets():
    tips(True)
    liquids(False, False, True)
    seat("CARTRIDGE", "CART_HOLDER", "AN_holder_cart")
    for i in range(1, 9):
        o = O.get(f"CART_o{i}")
        if o:
            show(o.name, True)
            o.scale = (1, 1, 0.18)


def p_px1_open():
    tips(True)
    move_to_anchor("PX1_drawer", "AN_px1_drawer_open")
    seat("PX1_BLOCK", "PX1_drawer", "AN_px1_block")
    seat("PLATE96", "PX1_drawer", "AN_px1_plate")
    seat("FOIL", "PLATE96", "AN_plate_foil")
    # pierceable foil에는 sealing frame을 쓰지 않는다 (DG 설명서 Rev C 2.3)


def c_px1_open():
    frame(center("PX1", -0.02), 1.0, 26, 28, 50, 5.6)


def p_t100_open():
    tips(True)
    foil_flat(False)   # 봉합한 plate
    open_lid_t100()
    seat("PLATE96", "T100", "AN_t100_plate")
    seat("FOIL", "PLATE96", "AN_plate_foil")


def c_t100_open():
    frame(center("T100", 0.03), 1.05, 30, -24, 50, 5.6)


def p_reader_open():
    tips(True)
    foil_flat(False)   # 봉합한 plate
    move_to_anchor("RD_door", "AN_rd_door_open")
    seat("PH_BASE", "READER", "AN_rd_holder")
    seat("PLATE96", "PH_BASE", "AN_ph_plate")
    seat("FOIL", "PLATE96", "AN_plate_foil")
    seat("PH_TOP", "PH_BASE", "AN_ph_top")


def c_reader_open():
    frame(center("READER", 0.0) + Vector((0.12, -0.05, 0.02)), 1.0, 38, 16, 50, 5.6)


def p_pipettes():
    tips(True)
    show("PIPETTE_8CH_100_tips", True)   # 오일·droplet: 200 µL 팁
    show("PIPETTE_1CH_20_tips", True)    # 시료: 20 µL 필터 팁


def c_pipettes():
    t = (center("PIPETTE_8CH_10") + center("PIPETTE_8CH_100") + center("PIPETTE_1CH_20") + center("PIPETTE_1CH_200")) / 4
    frame(t + Vector((0, 0, -0.03)), 0.95, 14, 28, 50, 4.5)


SHOTS = {
    "hero_bench": ("작업대 전체", p_overview, c_overview),
    "hero_dg": ("Droplet Generator", p_overview, lambda: frame(center("DG", 0.0), 0.95, 24, 30, 50, 5.6)),
    "hero_px1": ("PX1", p_overview, lambda: frame(center("PX1", 0.0), 1.15, 18, 30, 50, 5.6)),
    "hero_t100": ("T100", p_overview, lambda: frame(center("T100", 0.0), 1.15, 20, -28, 50, 5.6)),
    "hero_reader": ("Droplet Reader", p_overview, lambda: frame(center("READER", 0.0), 1.6, 22, -26, 50, 5.6)),
    "step_dg_open": ("DG 뚜껑 열고 홀더 장착", p_dg_open, c_dg_open),
    "step_cartridge": ("카트리지에 시료·오일", p_cartridge, c_cartridge),
    "step_droplets": ("droplet 생성 후 카트리지", p_droplets, c_cartridge),
    "step_px1_open": ("PX1 드로어에 블록·plate·호일", p_px1_open, c_px1_open),
    "step_t100_open": ("T100 뚜껑 열고 plate", p_t100_open, c_t100_open),
    "step_reader_open": ("Reader 문 열고 plate holder", p_reader_open, c_reader_open),
    "tools_pipettes": ("피펫·팁 상자", p_pipettes, c_pipettes),
}

for name, (desc, pose, camf) in SHOTS.items():
    if ONLY and name not in ONLY:
        continue
    reset()
    pose()
    bpy.context.view_layer.update()
    camf()
    # 카트리지 두 장은 줄 이름 표식을 붙이므로 원본은 _work/renders/hq_raw에 두고 tools/annotate_figs.py가 img에 쓴다
    SCN.render.filepath = os.path.join(RAWD if name in ANNOTATED else OUTD, name + ".jpg")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name, desc)
print("ALL DONE")
