# ---------------------------------------------------------------- 작업대
def pbr_mat(name, prefix, tint="#FFFFFF", normal_strength=0.6):
    """CC0 질감(색·노멀·거칠기, tools/prep_render_assets.py)으로 만든 재질. glTF로 그대로 나간다."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes["Principled BSDF"]

    def img(fn, color=True):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = bpy.data.images.load(os.path.join(TEX, fn))
        if not color:
            n.image.colorspace_settings.name = "Non-Color"
        return n
    c = img(f"{prefix}_color.jpg")
    if tint != "#FFFFFF":
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(c.outputs["Color"], mix.inputs["A"])
        mix.inputs["B"].default_value = lin(tint)
        nt.links.new(mix.outputs["Result"], bs.inputs["Base Color"])
    else:
        nt.links.new(c.outputs["Color"], bs.inputs["Base Color"])
    r = img(f"{prefix}_rough.jpg", False)
    nt.links.new(r.outputs["Color"], bs.inputs["Roughness"])
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = normal_strength
    nn = img(f"{prefix}_normal.jpg", False)
    nt.links.new(nn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bs.inputs["Normal"])
    return m


def build_bench():
    # 실험대 상판: 어두운 무광 상판 질감(ambientCG Plastic011, CC0), 약 0.6 m마다 반복
    b = box("BENCH_top", -1.45, 1.48, -0.44, 0.42, -0.035, 0.0, pbr_mat("benchTop", "bench", "#9A9CA2"))   # 왼쪽 끝은 피펫·팁 자리
    bevel(b, 0.004, 2)
    uv_planar(b, 0.6)
    for nm, (x0, x1, y0, y1) in {"dg": (-0.97, -0.63, -0.19, 0.23), "px1": (-0.56, -0.24, -0.23, 0.29)}.items():
        w = 0.012
        for k, (a0, a1, c0, c1) in enumerate([(x0, x1, y0, y0 + w), (x0, x1, y1 - w, y1), (x0, x0 + w, y0, y1), (x1 - w, x1, y0, y1)]):
            box(f"BENCH_tape_{nm}{k}", a0, a1, c0, c1, 0.0, 0.0006, M["tape"])


    # 시약 통(오일을 붓고 8채널 피펫으로 빨아들임). DG 설명서 Rev C §2.2: 오일을 시약 통에 붓고(8칸이면 700 µL, 표 2.1) 멀티채널 피펫으로 70 µL씩.
    #   크기는 근사. 오일 층은 보이게 2.5 mm로 둠(실제 700 µL는 더 얇다). 페이지가 처음엔 숨겼다가 부으면 보인다
    rv = empty("RESERVOIR", (-1.12, -0.31, 0))
    tr = prism("RESERVOIR_body", rrect(-0.04, 0.04, -0.065, 0.065, 0.008, 6), 0.0, 0.03, M["clear"])
    boolean(tr, prism("cut", rrect(-0.036, 0.036, -0.061, 0.061, 0.006, 6), 0.003, 0.1))
    smooth(tr, 40)
    oil = prism("RESERVOIR_oil", rrect(-0.0355, 0.0355, -0.0605, 0.0605, 0.006, 6), 0.003, 0.0055, M["oil"])
    for o in (tr, oil):
        o.parent = rv
    anchor("reservoir_dip", (0, 0, 0.0042), rv)    # 팁 끝이 닿는 자리 (오일 속, 바닥 1.2 mm 위)
    anchor("reservoir_dip8", (-0.0315, 0, 0.0042), rv)   # 8채널 1번 채널 팁 끝 자리 (8개가 통 가운데에 오게)
    hotspot("reservoir", (0, -0.07, 0.04), rv)
    # 오일 병: Droplet Generation Oil 7 mL 병(제품 설명서: 10 x 7 mL). 실습에서는 이 병의 오일을 시약 통에 붓는다.
    #   병 사진이 없어 크기·모양은 근사(지름 17 mm, 높이 60 mm). 뚜껑은 연 상태, 라벨은 글자만(로고 없음)
    ov = empty("OIL_VIAL", (-1.015, -0.36, 0))
    vb = cyl("OIL_VIAL_body", 0, 0, 0.0085, 0.0, 0.052, M["clear"], seg=40)
    boolean(vb, cyl("cut", 0, 0, 0.0075, 0.0012, 0.2, seg=40))
    nk = cyl("OIL_VIAL_neck", 0, 0, 0.0062, 0.052, 0.060, M["clear"], seg=40)
    boolean(nk, cyl("cut", 0, 0, 0.0052, 0.0, 0.2, seg=40))
    vo = cyl("OIL_VIAL_oil", 0, 0, 0.0074, 0.0013, 0.040, M["oil"], seg=40)
    for o in (vb, nk):
        smooth(o, 50)
    if "label_oil_vial_label" not in M:
        M["label_oil_vial_label"] = mat("label_oil_vial_label", "#FFFFFF", 0.5, tex="oil_vial_label.png")
    # 라벨 띠: 병 둘레 앞쪽 200°에 감는다 (UV u = 둘레, v = 높이)
    import bmesh as _bm
    bm = _bm.new(); lay = bm.loops.layers.uv.new("UVMap"); cols = []
    for k in range(17):
        ang = math.radians(-90 - 100 + 200 * k / 16)
        cols.append([bm.verts.new((0.00865 * math.cos(ang), 0.00865 * math.sin(ang), z)) for z in (0.012, 0.040)])
    for k in range(16):
        fc = bm.faces.new((cols[k][0], cols[k + 1][0], cols[k + 1][1], cols[k][1]))
        for lp, uv in zip(fc.loops, ((k / 16, 0), ((k + 1) / 16, 0), ((k + 1) / 16, 1), (k / 16, 1))):
            lp[lay].uv = uv
    for fc in bm.faces:
        c = fc.calc_center_median()
        if fc.normal.dot(c.copy().to_2d().to_3d()) < 0:
            fc.normal_flip()
    lb = from_bm(bm, "OIL_VIAL_label", M["label_oil_vial_label"])
    smooth(lb, 60)
    for o in (vb, nk, vo, lb):
        o.parent = ov
    anchor("oilvial_dip", (0, 0, 0.032), ov)      # 팁 끝이 닿는 자리 (오일 면 0.040 m 아래 약 8 mm)
    hotspot("oil_vial", (0, -0.012, 0.07), ov)
    # 폐팁통: 쓴 팁을 버리는 통 (피펫 실습에서 팁을 여기에 뺀다)
    wb = empty("TIP_WASTE", (-1.12, -0.12, 0))
    cup = cyl("TIP_WASTE_body", 0, 0, 0.045, 0.0, 0.11, M["carboy"], seg=48, r2=0.05)
    boolean(cup, cyl("cut", 0, 0, 0.041, 0.004, 0.2, seg=48, r2=0.046))
    smooth(cup, 50)
    cup.parent = wb
    anchor("tip_waste", (0, 0, 0.13), wb)
    hotspot("tip_waste", (0, -0.06, 0.08), wb)
