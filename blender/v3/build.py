# -*- coding: utf-8 -*-
"""v3 장비 모델 만들기: 공통 모듈 + 장비별 모듈을 읽어 GLB로 내보낸다.

실행 (프로젝트 폴더에서):
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b --factory-startup --python blender\\v3\\build.py
      → blender/out/ddpcr_bench.glb (웹 페이지가 쓰는 파일)
  ... --python blender\\v3\\build.py -- --only reader --render reader_front reader_top
      → 일부 장비만 만들고 blender/out/preview.glb 로 내보낸 뒤 _work/renders/<샷>.png 렌더
  샷 이름 없이 --render 만 주면 만든 장비의 샷을 모두 렌더한다.

모듈 순서: common → bench → dg → px1 → t100 → reader → consumables → pc
각 모듈은 build_<이름>() 하나를 정의한다. 장비마다 파일이 따로라서 여러 사람이 나눠 고칠 수 있다.
노드 이름·피벗·HS_*·AN_* 규칙은 CONTRACT.md 참고.
"""
import bpy, os, sys, math
from mathutils import Vector

V3 = os.path.dirname(os.path.abspath(__file__))
ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def _opt_list(flag):
    if flag not in ARGV:
        return []
    out = []
    for a in ARGV[ARGV.index(flag) + 1:]:
        if a.startswith("--"):
            break
        out += [x for x in a.split(",") if x]
    return out


ONLY = set(_opt_list("--only"))
SHOTS = _opt_list("--render")
DO_RENDER = "--render" in ARGV

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

G = globals()


def _run(name):
    path = os.path.join(V3, name + ".py")
    exec(compile(open(path, encoding="utf-8").read(), path, "exec"), G)


_run("common")
MODS = ["bench", "dg", "px1", "t100", "reader", "consumables", "pipettes", "pc"]
EXTRA_SHOTS = {}   # 모듈이 SHOTS_<이름> = {...} 로 자기 샷을 더할 수 있다
built = []
for m in MODS:
    if ONLY and m not in ONLY and m != "bench":
        continue
    if not os.path.exists(os.path.join(V3, m + ".py")):
        continue
    _run(m)
    G["build_" + m]()
    EXTRA_SHOTS.update(G.get("SHOTS_" + m, {}))
    built.append(m)
print("BUILT", built)

# 화면 재질은 페이지가 캔버스로 그린다. 화면마다 재질을 따로 둔다.
for nm in ("PX1_screen", "T100_screen", "PC_screen"):
    o = bpy.data.objects.get(nm)
    if o:
        m = M["glass"].copy()
        m.name = "screen_" + nm
        o.data.materials[0] = m

# 빈 객체(AN_*, HS_*)는 glTF로 노드만 나간다
bpy.context.view_layer.update()
out = os.path.join(OUT, ("preview_" + "_".join(sorted(ONLY)) + ".glb") if ONLY else "ddpcr_bench.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=False, export_apply=True,
                          export_yup=True, export_extras=True, export_cameras=False, export_lights=False)
print("EXPORTED", out, os.path.getsize(out))

# ---------------------------------------------------------------- 미리보기 렌더
# 이름: (장비 모듈, 바라볼 점(월드), 거리, 올려본 각, 옆으로 돈 각, 렌즈 mm)
# *_photo 샷은 연구실 사진과 같은 방향이라 tools/compare.py 로 나란히 비교한다.
SHOT_DEFS = {
    "dg_front": ("dg", (-0.80, 0.02, 0.06), 0.75, 12, 0, 50), "dg_45": ("dg", (-0.80, 0.02, 0.06), 0.75, 18, 40, 50),
    "px1_front": ("px1", (-0.40, 0.03, 0.13), 0.95, 8, 0, 50),
    "t100_front": ("t100", (0.0, 0.03, 0.11), 0.95, 10, 0, 50), "t100_side": ("t100", (0.0, 0.03, 0.11), 1.0, 15, 50, 50),
    "reader_front": ("reader", (0.60, 0.03, 0.14), 1.45, 6, 0, 50), "reader_34": ("reader", (0.60, 0.03, 0.14), 1.5, 18, -40, 50),
    "reader_top": ("reader", (0.60, 0.0, 0.14), 1.4, 89.5, 0, 50),
    "reader_left": ("reader", (0.60, 0.03, 0.14), 1.5, 10, -90, 50),
    "reader_photo": ("reader", (0.5945, -0.192, 0.218), 0.591, 8.0, 0, 26),   # 사진 1105와 같은 자리
    "consumables": ("consumables", (-0.45, -0.34, 0.02), 1.1, 35, 0, 50),
    "all": (None, (0.15, 0.0, 0.12), 3.0, 24, -10, 50),
}

SHOT_DEFS.update(EXTRA_SHOTS)

if DO_RENDER:
    rd = os.path.join(ROOT, "_work", "renders")
    os.makedirs(rd, exist_ok=True)
    eng = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    SCN.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in eng else "BLENDER_EEVEE"
    SCN.render.resolution_x, SCN.render.resolution_y = 1000, 760
    vts = [v.identifier for v in SCN.view_settings.bl_rna.properties["view_transform"].enum_items]
    SCN.view_settings.view_transform = "AgX" if "AgX" in vts else "Filmic"
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.78, 0.79, 0.8, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.45
    SCN.world = world
    for nm, loc, energy, size in (("key", (1.2, -2.2, 2.4), 420, 2.0), ("fill", (-2.2, -1.0, 1.2), 140, 3.0),
                                  ("rim", (0.5, 2.0, 2.0), 160, 2.0)):
        L = bpy.data.lights.new(nm, "AREA")
        L.energy, L.size = energy, size
        o = link(bpy.data.objects.new(nm, L))
        o.location = loc
        o.rotation_euler = (Vector((0.1, 0, 0.1)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    link(cam)
    SCN.camera = cam

    def shot(name, target, dist, el, az, lens):
        cam.data.lens = lens
        t = Vector(target)
        d = Vector((math.sin(math.radians(az)) * math.cos(math.radians(el)),
                    -math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el))))
        cam.location = t + d * dist
        cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
        SCN.render.filepath = os.path.join(rd, name + ".png")
        bpy.ops.render.render(write_still=True)

    for k, (mod, *v) in SHOT_DEFS.items():
        if SHOTS and k not in SHOTS:
            continue
        if not SHOTS and mod is not None and mod not in built:
            continue
        if not SHOTS and mod is None and ONLY:
            continue
        shot(k, *v)
    print("RENDERED")
