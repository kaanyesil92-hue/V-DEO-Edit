"""Kök sahnesi (v5): filmdeki kütüğün önünden toprağın kesiti; tek kök üç kola ayrılır. python kok5.py x TEX CIKTI.jpg (PCT, SPP; UZ = üstte ek piksel; MASKE=1 kök maskesi)"""
import sys, os
_h = os.path.dirname(os.path.abspath(__file__)); _k = open(os.path.join(_h, 'kutuk4.py')).read(); _son = sys.argv[-1]; sys.argv[-1] = os.path.dirname(_son) or '.'
exec(_k[:_k.index("# kütüğün üstünü örten yapraklar")]); KY = -1.16; W = 3.6
KAM, GUN, REN = k, g, sc.render
# kesitin önünde kalan yer, yaprak ve çimen kalkar
import bmesh
for o in [o for o in C.objects if o.type == 'MESH' and o.name.split('.')[0] in ('yer', 'yaprak', 'cim', 'yonga')]:
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.y < KY - (.10 if o.name.startswith(('yaprak', 'cim')) else -.01)], context='VERTS'); b.to_mesh(o.data); b.free()
G = -.93; gz = lambda x, y: G + .10 * fbm(x * 1.1, y * 1.1) + .025 * fbm(x * 6, y * 6)
exec(open(os.path.join(_h, 'ortak.py')).read().split('class M:')[1].join(['SIS = None\nclass M:', '']).split('def kutu(')[0].replace('def mesh(', 'def mesh2('))
_o = open(os.path.join(_h, 'ortak.py')).read(); exec(_o[_o.index('def egri('):_o.index('def ciz(')].replace('mesh(', 'mesh2('))
# toprak duvarı: üstte koyu humus, altta kahverengi; kesek kesek
nx, nz = 420, 620; X, S = np.meshgrid(np.linspace(-2.6, 2.6, nx), np.linspace(0, 1, nz)); X = X.ravel(); S = S.ravel(); v = []; c = []
for x, s in zip(X, S):
    t = gz(x, KY); z = t - s * 5.4; k = mn.voronoi(Vector((x * 4 + .3 * fbm(x * 3, z * 3), z * 4, 3)))[0][0]; h = .10 * fbm(x * .9, z * .9, 7) + .11 * max(0, .42 - k) + .035 * fbm(x * 7, z * 7, 2) + .012 * fbm(x * 20, z * 20, 4, 3)
    v.append((x, KY + .25 if s == 0 else KY - h * min(1, s * 14), z)); d = s * 5.4 + .10 * fbm(x * 2, z * 2, 9); a = min(1, max(0, (d - .10) / .45)); a = a * a * (3 - 2 * a); q = .82 + .55 * fbm(x * 5, z * 5, 1)
    c.append(tuple(np.clip((np.array([.016, .011, .008]) * (1 - a) + np.array([.066, .040, .025]) * a) * q, .006, 1)) + (1,))
tm = M((.1, .06, .03), .96).gurultu(60, kab=.010); du = mesh2('duvar', v, izgara(nx, nz)[:, ::-1], tm); at = du.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array(c).ravel()); an = tm.N.new('ShaderNodeVertexColor'); an.layer_name = 'Col'; tm.L.new(an.outputs[0], tm.b.inputs['Base Color'])
# taşlar: köşeli, yassı; yuvarlak halka görünümü yok
sm = [M(c_, .8).gurultu(18, kab=.006) for c_ in ((.085, .072, .060), (.055, .047, .040), (.11, .082, .055))]; r5 = np.random.default_rng(5)
for i in range(70):
    x, z = r5.uniform(-2, 2), r5.uniform(-5.3, -1.25); R = .02 + .075 * r5.random() ** 2.5
    if abs(x) < 1.35 and z > -3.1 and R > .05: continue
    vv = []; e = r5.uniform(.6, 1.3, 2); sd = r5.uniform(0, 99); A_ = r5.uniform(-.5, .5)
    for p in np.linspace(-np.pi / 2, np.pi / 2, 9):
        for t in np.arange(14) / 14 * 2 * np.pi: q_ = np.array([math.cos(p) * math.cos(t), math.cos(p) * math.sin(t), math.sin(p)]); q_ = np.sign(q_) * np.abs(q_) ** .7; k_ = R * (1 + .35 * fbm(*(q_ * 1.3 + sd), 3)); a_, b_ = q_[0] * k_ * e[0] * 1.3, q_[2] * k_ * e[1] * .8; vv.append((x + a_ * math.cos(A_) - b_ * math.sin(A_), KY - .05 + q_[1] * k_ * .8, z + a_ * math.sin(A_) + b_ * math.cos(A_)))
    mesh2('tas', vv, [(j * 14 + q_, j * 14 + (q_ + 1) % 14, j * 14 + 14 + (q_ + 1) % 14, j * 14 + 14 + q_) for j in range(8) for q_ in range(14)], sm[i % 3])
# kök: boyunlar kütüğün içinden başlar, tek gövdede birleşir; üç ana kol, yan kökler; uçlar toprağa gömülür
Y = KY - .05; BR = []; rk = np.random.default_rng(21); bos = M()
def br(P, R, n=90, yiv=.10):
    P = np.array(P, float); u = np.linspace(0, 1, len(P)); f0 = rk.uniform(0, 9)
    Q = egri(P, 13); w_ = np.interp(np.linspace(0, 1, 13), u, R); w0 = np.sin(np.linspace(0, 1, 13) * np.pi) ** .5
    Q[:, 0] += [.32 * a_ * c_ * fbm(f0, i * .55, 0, 3) for i, (a_, c_) in enumerate(zip(w_, w0))]; Q[:, 2] += [.32 * a_ * c_ * fbm(f0 + 5, i * .55, 0, 3) for i, (a_, c_) in enumerate(zip(w_, w0))]
    o = boru(Q, w_, bos, n=n, k=56, kir=.16, kf=1.6, ek=lambda t_, a_: yiv * abs(math.sin(4.5 * a_ + 2.2 * t_ + .9 * math.sin(7 * t_ + f0))) - .04 + .05 * math.sin(16 * t_ + f0)); BR.append(o)
for x0, w_, z1 in ((-.84, .15, -1.32), (-.45, .19, -1.40), (.02, .24, -1.46), (.44, .18, -1.36), (.86, .16, -1.34)):
    br([(x0 * .92, -.70, -.86), (x0 * .98, -.92, -.97), (x0 * .84, -1.08, -1.10), (x0 * .46, Y + .02, z1), (x0 * .14, Y + .03, z1 - .30), (x0 * .02, Y + .05, z1 - .62)], [w_ * .8, w_, w_, w_ * .82, w_ * .66, w_ * .4])
KOL = {'alamet': ([(.02, Y + .02, -1.40), (-.10, Y, -1.72), (-.36, Y - .03, -1.90), (-.66, Y - .02, -1.98), (-.92, Y, -2.16), (-1.10, Y + .02, -2.42), (-1.26, Y + .13, -2.60)], [.17, .165, .135, .105, .080, .056, .030]),
 'ilim': ([(.0, Y + .02, -1.40), (.05, Y - .02, -1.80), (-.03, Y - .04, -2.12), (.06, Y - .03, -2.42), (.0, Y - .01, -2.68), (.05, Y + .03, -2.92), (.01, Y + .14, -3.10)], [.19, .165, .135, .105, .080, .054, .030]),
 'alim': ([(-.02, Y + .02, -1.40), (.14, Y, -1.66), (.40, Y - .03, -1.78), (.70, Y - .02, -1.96), (.90, Y, -2.22), (1.12, Y + .02, -2.44), (1.24, Y + .13, -2.68)], [.17, .165, .135, .105, .080, .056, .030])}
for P, R in KOL.values(): br(P, R)
YAN = [((-.34, -1.90), (-.42, -2.14), (-.60, -2.32), (-.62, -2.54), .056), ((-.70, -2.02), (-.98, -2.00), (-1.22, -1.92), (-1.55, -1.96), .056), ((-.92, -2.16), (-.86, -2.40), (-.94, -2.60), (-.90, -2.78), .040), ((.0, -2.12), (-.18, -2.32), (-.26, -2.54), (-.40, -2.72), .046), ((.05, -2.40), (.24, -2.56), (.32, -2.78), (.46, -2.90), .046),
 ((.42, -1.80), (.50, -2.04), (.44, -2.26), (.54, -2.46), .054), ((.68, -1.95), (.96, -1.90), (1.24, -1.98), (1.56, -1.92), .056), ((.90, -2.20), (.82, -2.42), (.90, -2.64), (.80, -2.80), .040), ((-.30, -1.22), (-.66, -1.44), (-1.04, -1.50), (-1.50, -1.62), .080), ((.30, -1.22), (.68, -1.36), (1.06, -1.50), (1.52, -1.48), .076), ((-.62, -1.42), (-.80, -1.62), (-1.02, -1.70), (-1.16, -1.84), .042), ((.80, -1.40), (.92, -1.58), (1.14, -1.66), (1.28, -1.80), .040)]
for *P, r0 in YAN: br([(x, Y + (.02 if i < 2 else .05 if i == 2 else .15), z) for i, (x, z) in enumerate(P)], [r0, r0 * .8, r0 * .55, r0 * .25], n=50)
vv = []; ff = []
for o in BR: s_ = len(vv); vv += [tuple(p.co) for p in o.data.vertices]; ff += [tuple(i + s_ for i in p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o)
KR, KG = (.10, .050, .024), (.36, .200, .098); km = M(KR, .9).gurultu(5, (KR, KG), .02, ara=(.30, .72)).gurultu(26, kab=.016).gurultu(90, kab=.004)
# lif: kökün aktığı yönde uzanan çizgiler (kütüğün altından dışa ışınsal gürültü)
def dg(t, **e):
    n = km.N.new(t)
    for a_, b_ in e.items(): setattr(n, a_, b_)
    return n
ay = dg('ShaderNodeSeparateXYZ'); km.L.new(km.tc.outputs['Object'], ay.inputs[0]); tz = dg('ShaderNodeMath', operation='ADD'); tz.inputs[1].default_value = .55; km.L.new(ay.outputs[2], tz.inputs[0]); at_ = dg('ShaderNodeMath', operation='ARCTAN2'); km.L.new(ay.outputs[0], at_.inputs[0]); neg = dg('ShaderNodeMath', operation='MULTIPLY'); neg.inputs[1].default_value = -1; km.L.new(tz.outputs[0], neg.inputs[0]); km.L.new(neg.outputs[0], at_.inputs[1])
bz = dg('ShaderNodeMapping'); bz.inputs['Scale'].default_value = (.9, 6, .9); km.L.new(km.tc.outputs['Object'], bz.inputs[0]); kx = dg('ShaderNodeMath', operation='MULTIPLY'); kx.inputs[1].default_value = 34; km.L.new(at_.outputs[0], kx.inputs[0]); cb = dg('ShaderNodeCombineXYZ'); km.L.new(kx.outputs[0], cb.inputs[0]); tp_ = dg('ShaderNodeVectorMath', operation='ADD'); km.L.new(cb.outputs[0], tp_.inputs[0]); km.L.new(bz.outputs[0], tp_.inputs[1])
ln_ = dg('ShaderNodeTexNoise'); ln_.inputs['Scale'].default_value = 1; ln_.inputs['Detail'].default_value = 5; km.L.new(tp_.outputs[0], ln_.inputs['Vector']); km.bump(ln_.outputs[0], .035)
rp_ = next(n for n in km.N if n.type == 'VALTORGB').outputs[0]; mx = dg('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = .85; km.L.new(rp_, mx.inputs[6]); km.L.new(km.rampa(ln_.outputs[0], (.32, .58), ((.22, .19, .17), (1.15, 1.1, 1.05))), mx.inputs[7]); km.L.new(mx.outputs[2], km.b.inputs['Base Color'])
kok = mesh2('kok', vv, ff, km); q = kok.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = float(os.environ.get('VOX', .011)); q.use_smooth_shade = True; q = kok.modifiers.new('y', 'SMOOTH'); q.factor = .5; q.iterations = 3
tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = .07; tx.noise_depth = 4; q = kok.modifiers.new('d', 'DISPLACE'); q.texture = tx; q.strength = .035; q.mid_level = .5
# kamera karşıdan, düz; üstte orman görünür
fb = fon.data.materials[0].node_tree.nodes['Principled BSDF']; fb.inputs['Emission Color'].default_value = (.42, .30, .15, 1); fb.inputs['Emission Strength'].default_value = 1.1
k, g, r = KAM, GUN, REN; k.data.lens = 85; d = W * 85 / 36; Z0 = .55; k.location = (0, KY - d, Z0); k.rotation_euler = (math.pi / 2, 0, 0); ust = G + 560 / 300; UZ = int(os.environ.get('UZ', 0)); r.resolution_y = 1920 + UZ; mer = ust + UZ / 300 - (960 + UZ / 2) / 300; k.data.shift_y = (mer - Z0) / W; k.data.dof.focus_distance = d - .05; k.data.dof.aperture_fstop = 1.0
az, el = math.radians(212), math.radians(40); g.rotation_euler = (-Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))).to_track_quat('-Z', 'Y').to_euler(); g.data.energy = 8.0; g.data.angle = .04
if os.environ.get('MASKE'):   # yalnız kök beyaz: Remotion'da kolları sırayla aydınlatmak için
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    def dz(c_): m = bpy.data.materials.new('z'); m.use_nodes = True; n_ = m.node_tree.nodes; n_.clear(); e_ = n_.new('ShaderNodeEmission'); e_.inputs[0].default_value = (c_, c_, c_, 1); o_ = n_.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e_.outputs[0], o_.inputs[0]); return m
    ak, si = dz(1), dz(0)
    for o in C.objects:
        if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(ak if o == kok else si)
r.filepath = _son; bpy.ops.render.render(write_still=True); print('BITTI')
