# ================================================================ PC 모니터 + 키보드·마우스
def build_pc():
    root = empty("PC", (1.2, 0.12, 0))
    root.rotation_euler = (0, 0, math.radians(-22))
    st = prism("PC_stand", rrect(-0.11, 0.11, -0.03, 0.12, 0.035, 10), 0.0, 0.009, M["standGray"])
    bevel(st, 0.003, 3)
    smooth(st, 40)
    neck = prism("PC_neck", [(0.06, 0.008), (0.09, 0.008), (0.07, 0.25), (0.04, 0.25)], -0.028, 0.028, M["standGray"], axis="X")
    bevel(neck, 0.006, 3)
    smooth(neck, 40)
    mon = prism("PC_monitor", rrect(-0.272, 0.272, 0.105, 0.43, 0.008, 6), -0.012, 0.004, M["monitor"], axis="Y")
    back = prism("cut", rrect(-0.19, 0.19, 0.17, 0.37, 0.03, 8), 0.003, 0.03, axis="Y")
    boolean(mon, back, "UNION")
    bevel(mon, 0.004, 3)
    smooth(mon, 40)
    for o in (st, neck, mon):
        o.parent = root
    decal("PC_screen", 0.52, 0.30, M["glass"], (0, -0.0126, 0.267), parent=root)
    kb = prism("PC_keyboard", rrect(-0.2, 0.2, -0.33, -0.2, 0.008, 6), 0.0, 0.014, M["monitor"])
    bevel(kb, 0.004, 3)
    smooth(kb, 40)
    kb.parent = root
    decal("PC_keys", 0.38, 0.12, M["keys"], (0, -0.265, 0.0145), up=(0, 1, 0), parent=root)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1.0)
    bm.transform(Matrix.Translation((0.26, -0.27, 0.0)) @ Matrix.Diagonal((0.031, 0.05, 0.018, 1)))
    ms = from_bm(bm, "PC_mouse", M["monitor"])
    boolean(ms, box("cut", -1, 1, -1, 1, -1, 0.0))
    smooth(ms, 80)
    ms.parent = root
    hotspot("pc", (0, -0.03, 0.44), root)
    return root
