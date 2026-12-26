"""Çıkmaz sokağın film katmanları (sahne: cikmaz.py). python cikmaz_film.py IS KLASOR ...
anahtar KLASOR ACIKLIK ky ky ...  : renk (kKY.png) + her pikselin dünya konumu (kKY.npy); aradaki yürüyüş araclar/yuru.py ile bunlardan kurulur
konum KLASOR yol.json             : yoldaki her kare için yalnız konum (p000.npy); yol = [[x, y, z], ...]
kapi KLASOR KY ac ac ...          : kapı bölgesi, verilen açıklıklarla (a00.png ...)
zemin KLASOR                      : zeminin tepeden net çizimi (yakın taşlar için; yuru.py kullanır)
ok KLASOR KY y y ...              : yerde yatan altın ok (saydam, gölgesiyle), ucu y'de"""
import sys, os
IS, KLA, *ARG = sys.argv[1:]; H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(KLA, exist_ok=True)
KY0 = float(ARG[0]) if IS in ('kapi', 'ok') else 0.; sys.argv = ['cikmaz.py', 'x.png', '.46', '0']; os.environ['OK'] = os.environ['YAPRAK'] = '0'
k_ = open(H + '/cikmaz.py').read(); exec(compile(k_[:k_.index('sc.cycles.max_bounces = 5')], 'cikmaz.py', 'exec'))
sc.cycles.max_bounces = 5; sc.cycles.transparent_max_bounces = 16; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; r.use_persistent_data = True; KAM = sc.camera; KAM.data.dof.use_dof = False
import time, json
def kam(x, y, z): KAM.location = (x, y, z)   # bakış yönü hep düz ileri
def ac(a): kp.rotation_euler = (0, 0, math.radians(84 * a))
def renk(p): r.image_settings.file_format = 'PNG'; r.filepath = p; bpy.ops.render.render(write_still=True)
KO = bpy.data.materials.new('konum'); KO.use_nodes = True; n_ = KO.node_tree.nodes; n_.clear(); g_ = n_.new('ShaderNodeNewGeometry'); a_ = n_.new('ShaderNodeVectorMath'); a_.inputs[1].default_value = (100, 100, 100); e_ = n_.new('ShaderNodeEmission'); o_ = n_.new('ShaderNodeOutputMaterial')
for a, b in ((g_.outputs['Position'], a_.inputs[0]), (a_.outputs[0], e_.inputs[0]), (e_.outputs[0], o_.inputs[0])): KO.node_tree.links.new(a, b)
def konum(p):   # tek örnek, piksel ortası; gök = 0
    c = sc.cycles; esk = (c.samples, c.use_denoising, c.use_adaptive_sampling, c.max_bounces, c.pixel_filter_type, c.filter_width, sc.world); V_ = sc.view_layers[0]
    c.samples, c.use_denoising, c.use_adaptive_sampling, c.max_bounces, c.pixel_filter_type, c.filter_width = 1, False, False, 0, 'BOX', .01; V_.material_override = KO; sc.world = None; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '32'; r.filepath = '/tmp/_konum.exr' if IS == 'anahtar' else KLA + '/_k.exr'
    bpy.ops.render.render(write_still=True); im = bpy.data.images.load(r.filepath); w, h = im.size; q = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(q); bpy.data.images.remove(im); os.remove(r.filepath); q = q.reshape(h, w, 4)[::-1, :, :3]; g = q.sum(-1) < 1; q = q - 100; q[g] = np.nan; np.save(p, q.astype(np.float32))
    c.samples, c.use_denoising, c.use_adaptive_sampling, c.max_bounces, c.pixel_filter_type, c.filter_width, sc.world = esk; V_.material_override = None; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'
def sure(ad, t0): print('kare', ad, round(time.time() - t0, 1), flush=True)
if IS == 'anahtar':
    ac(float(ARG[0]))
    for y in ARG[1:]:
        p = f'{KLA}/k{float(y):+.2f}'; t0 = time.time()
        if os.path.exists(p + '.npy') and os.path.exists(p + '.png'): continue
        kam(0, float(y), 1.55); renk(p + '.png'); konum(p + '.npy'); sure(p, t0)
if IS == 'zemin':
    KAM.data.type = 'ORTHO'; KAM.data.shift_y = 0; KAM.rotation_euler = (0, 0, 0); KAM.data.sensor_fit = 'VERTICAL'; KAM.data.ortho_scale = 7.4; r.resolution_x, r.resolution_y = 1720, 2960; KAM.location = (0, .4, 1.7); ac(.46); t0 = time.time(); renk(KLA + '/zemin.png'); konum(KLA + '/zemin.npy'); sure('zemin', t0)
if IS == 'konum':
    Y = json.load(open(ARG[0])); ac(float(ARG[1]))
    for k, (x, y, z) in enumerate(Y):
        p = f'{KLA}/p{k:03d}.npy'; t0 = time.time()
        if not os.path.exists(p): kam(x, y, z); konum(p); sure(p, t0)
if IS == 'kapi':
    kam(0, KY0, 1.55); D_ = WY - KY0; f = 30 / 36; X = lambda x, d: .5 + f * x / d; Yy = lambda z, d: .5 + (f * (z - 1.55) / d - KAM.data.shift_y) * 1080 / 1920
    r.use_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = X(-KW - .10, D_), X(KW + .10, D_), Yy(0, D_ - .16), Yy(KH + .05, D_)
    for i, a in enumerate(ARG[1:]):
        p = f'{KLA}/a{i:02d}.png'; t0 = time.time()
        if not os.path.exists(p): ac(float(a)); sc.frame_set(i + 1); renk(p); sure(p, t0)
if IS == 'ok':
    kam(0, KY0, 1.55); r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; ac(0)
    for o in C.objects:
        if o.type == 'MESH': o.hide_render = True   # sokak görünmez, yalnız okun kendi gölgesi kalır
    zm = mesh('golge', [(-3, -9, .013), (3, -9, .013), (3, WY - .16, .013), (-3, WY - .16, .013)], [(0, 1, 2, 3)], M((.3, .25, .18), .9), smooth=False); zm.is_shadow_catcher = True
    P = [(-.105, -.90), (-.105, -.38), (-.30, -.38), (0, 0), (.30, -.38), (.105, -.38), (.105, -.90)]; m = M((.95, .50, .07), .38, .55).isi((1, .46, .05), .30); v = [(x, y, .050) for x, y in P]
    o = mesh('ok', v + [(x, y, .016) for x, y, _ in v], [tuple(range(7)), tuple(range(13, 6, -1)), *[(i, i + 7, (i + 1) % 7 + 7, (i + 1) % 7) for i in range(7)]], m, smooth=False); q = o.modifiers.new('p', 'BEVEL'); q.width = .010; q.segments = 3; r.use_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, 0, .5
    for i, y in enumerate(ARG[1:]):
        p = f'{KLA}/a{i:02d}.png'; t0 = time.time()
        if not os.path.exists(p): o.location = (0, float(y), 0); sc.frame_set(i + 1); renk(p); sure(p, t0)
