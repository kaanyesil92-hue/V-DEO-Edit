"""Ev girişi: python sahne.py pzt|sal|car|per CIKTI.png   (PCT, SPP; KAPI=0..1 açıklık, LAMBA=0..1)"""
import sys
from canta import *
gun, cikti = sys.argv[1], sys.argv[2]; KAPI = float(os.environ.get('KAPI', {'pzt': 1, 'sal': 1, 'car': 0, 'per': 0}[gun])); LAMBA = float(os.environ.get('LAMBA', 0))
X0, X1, KH = -.76, .15, 2.06   # kapı boşluğu
sc.render.film_transparent = False
# --- duvar, süpürgelik, kasa
siva = M(hx('#E6DAC3'), .9); siva.gurultu(1.6, (hx('#DDCFB5'), hx('#EADFCA')), 0, (.3, .7)); siva.gurultu(26, None, .0016); siva.gurultu(140, None, .0007)
for a, b in (((-5, 0, -.1), (X0, .15, 4)), ((X1, 0, -.1), (5, .15, 4)), ((X0, 0, KH), (X1, .15, 4))): kutu(a, b, siva)
boya = M(hx('#EDE6D6'), .42); boya.gurultu(30, None, .0004)
kutu((X1 + .075, -.016, 0), (5, .0, .085), boya, .006); kutu((-5, -.016, 0), (X0 - .075, 0, .085), boya, .006)
for a in ((X0 - .07, X0 + .006), (X1 - .006, X1 + .07)): kutu((a[0], -.022, 0), (a[1], .155, KH + .07), boya, .005)
kutu((X0 - .07, -.022, KH), (X1 + .07, .155, KH + .07), boya, .005)
# --- meşe parke: tek tek tahtalar, kapıya doğru uzanır
mese = M(hx('#A98358'), .52, Coat_Weight=.15, Coat_Roughness=.3); N, L = mese.N, mese.L; oi = N.new('ShaderNodeObjectInfo'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (70, 3.2, 1); cb = N.new('ShaderNodeVectorMath'); cb.operation = 'ADD'; ml = N.new('ShaderNodeVectorMath'); ml.operation = 'SCALE'; ml.inputs['Scale'].default_value = 40; L.new(oi.outputs['Random'], ml.inputs[0]); L.new(mese.tc.outputs['Object'], cb.inputs[0]); L.new(ml.outputs[0], cb.inputs[1]); L.new(cb.outputs[0], mp.inputs[0])
n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.; n.inputs['Detail'].default_value = 9; n.inputs['Distortion'].default_value = .8; L.new(mp.outputs[0], n.inputs['Vector']); r = mese.rampa(n.outputs[0], (.25, .78), (hx('#8F6A45'), hx('#B8936A'))); hs = N.new('ShaderNodeHueSaturation'); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .84; mr.inputs[4].default_value = 1.12; L.new(oi.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], hs.inputs['Value']); L.new(r, hs.inputs['Color']); L.new(hs.outputs[0], mese.b.inputs['Base Color']); mese.bump(n.outputs[0], .0006)
kutu((-3, -4, -.05), (3, .02, -.0035), M(hx('#3A2A1C'), .9))   # tahta aralarından ışık sızmasın
for i in range(34):
    x = -1.55 + i * .092; y = -2.75 - rng.uniform(0, .9)
    while y < .02: b = rng.uniform(.7, 1.3); kutu((x, y, -.02), (x + .0912, min(y + b - .0008, .02), 0), mese, .0012, 2); y += b
kutu((X0, .02, -.02), (X1, .15, .012), M(hx('#8C8578'), .5), .004)   # eşik
# --- kapı kanadı
ye = M(hx('#2E4A40'), .45); ye.gurultu(5, (hx('#2A443B'), hx('#335146')), 0, (.3, .7)); ye.gurultu(50, None, .0004); metal = M(hx('#B8B2A4'), .28, 1.)
kok = bpy.data.objects.new('kanat', None); C.objects.link(kok); kok.location = (X0 + .008, .03, 0)
def kanat(o): o.location = -Vector(kok.location) if False else (0, 0, 0); o.parent = kok
gen = X1 - X0 - .016
kanat(kutu((0, 0, .006), (gen, .042, KH - .004), ye, .003))
for x in (.13, gen - .15): kanat(kutu((x, -.0012, .10), (x + .004, .004, KH - .1), M(hx('#1C2F28'), .6), .0006))
kx = gen - .062; kanat(kutu((kx - .022, -.007, .93), (kx + .022, 0, 1.10), metal, .003)); kanat(boru([(kx, 0, 1.03), (kx, -.030, 1.03), (kx, -.048, 1.03)], [.009], metal, n=16, k=16)); kanat(kutu((kx - .118, -.058, 1.021), (kx + .010, -.044, 1.039), metal, .005))
kok.rotation_euler = (0, 0, -math.radians(95) * KAPI)
# --- dışarısı (flu)
if KAPI > 0:
    tas = M(hx('#9C968A'), .85); tas.gurultu(9, (hx('#7F796D'), hx('#B1AA9C')), .004); cim = M(hx('#5C7A3A'), .9); cim.gurultu(6, (hx('#55653F'), hx('#7F8C5E')), .006)
    kutu((-6, .15, -.40), (6, 30, -.16), cim); kutu((X0 - .2, .15, -.4), (X1 + .2, .62, -.03), tas, .01)
    for i in range(9): w = rng.uniform(-.03, .03); kutu((-.72 + w, .72 + i * .52, -.2), (.12 + w, 1.18 + i * .52, -.145), tas, .015)
    def yapraklar(mrk, R, n, boy, renk):
        m = M(hx(renk), .55); m.isi(hx(renk), .07 if gun != 'car' else .03); d = rng.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; p = np.array(mrk) + d * np.array(R) * np.clip(rng.normal(.82, .24, (n, 1)), .1, 1.6); a = rng.normal(size=(n, 3)); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(a, rng.normal(size=(n, 3))); b /= np.linalg.norm(b, axis=1)[:, None]; a *= boy; b *= boy * .55
        v = np.stack([p - a, p + b, p + a, p - b], 1).reshape(-1, 3); mesh('yaprak', v, np.arange(4 * n).reshape(-1, 4), m, smooth=False)
    for i in range(14): yapraklar((-4 + i * .62, 5.2 + rng.uniform(-.1, .1), .30), (.52, .42, .58), 2600, .045, ['#5C6B45', '#6A7A50', '#52613E'][i % 3])
    for i in range(16): yapraklar((-9 + i * 1.15, 22 + rng.uniform(-1, 1), 1.2 + rng.uniform(-.3, .5)), (1.5, .8, 1.7 + rng.uniform(0, 1.1)), 3500, .13, ['#8A9870', '#97A37E', '#7C8C66'][i % 3])   # uzak ağaç sırası
    for _ in range(46):   # gövdesi kadraj dışındaki büyük ağacın üstten sarkan dalları
        t = rng.uniform(0, 1); x = -4.6 + 4.5 * t; z = 5.3 - 1.5 * (1 - t) ** 1.3 + rng.normal() * .32; q = rng.uniform(.30, .62); yapraklar((x, 10 + rng.normal() * .5, z), (q * 1.2, q, q * .6), 700, .075, ['#7C8C62', '#8A9870', '#6E7D58'][int(rng.integers(3))])
    for i in range(5): t = i / 4; boru([(-5.5, 10, 3.2 + t), (-3.4 + t, 10, 4.0 + .8 * t), (-2.0 + 1.8 * t, 10, 4.5 + .7 * t)], [.10, .05, .02], M(hx('#5E5040'), .9), n=12, k=8)
    GOK = {'pzt': ('#F6D9A8', '#A9C6DE', 1.25), 'sal': ('#D5E0EA', '#B3C6D8', .95), 'car': ('#54709F', '#24406E', .55)}[gun]
    g = M((0, 0, 0), 1.); gr = g.N.new('ShaderNodeSeparateXYZ'); g.L.new(g.tc.outputs['Generated'], gr.inputs[0]); q = g.rampa(gr.outputs[2], (.05, .55), (hx(GOK[0]), hx(GOK[1]))); g.L.new(q, g.b.inputs['Emission Color']); g.b.inputs['Emission Strength'].default_value = GOK[2]; gk = mesh('gok', [(-30, 32, -2), (30, 32, -2), (30, 32, 24), (-30, 32, 24)], [(0, 1, 2, 3)], g, smooth=False); gk.visible_shadow = False
# --- çanta ve ışık
def pencere(loc, tgt, w, h):
    """kadraj dışındaki kayıtsız pencere: güneş yalnız bu açıklıktan geçer"""
    loc, tgt = Vector(loc), Vector(tgt); d = (tgt - loc).normalized(); u = d.cross(Vector((0, 0, 1))).normalized(); v = u.cross(d); B = 6; m = M((.02, .02, .02), 1.); P = lambda a, b: loc + u * a + v * b
    V = [P(-B, -B), P(B, -B), P(B, B), P(-B, B), P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)]; o = mesh('perde', V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, smooth=False); o.visible_camera = o.visible_diffuse = o.visible_glossy = False
if gun == 'pzt':
    c = Canta(.45, yatik=True); c.koy(.25, -.31, 15, 0, 6, 22, .045); dunya(hx('#C9D3DE'), .55); isik('SUN', (-3.55, 2.48, 1.8), (.30, -.22, .1), 5.2, hx('#FFC98A'), .012); isik('AREA', (1.6, -2.4, 2.2), (.1, 0, .5), 34, hx('#FFE2BE'), 1.4)
elif gun == 'sal':
    c = Canta(0, 1); c.koy(.21, -.23, -24, 3); dunya(hx('#C4D4E6'), .55); isik('SUN', (-2.6, 3.2, 3.2), (.1, -.3, .1), 1.4, hx('#DDE9F6'), .35); isik('AREA', (-.3, .5, 1.5), (.0, -1.2, .1), 26, hx('#CFE0F2'), 1.2); isik('AREA', (1.8, -2.4, 2.0), (.2, 0, .3), 9, hx('#E6ECF2'), 1.6)
elif gun == 'car':
    c = Canta(1, 2, True); c.koy(.22, -.20, -16, 3); dunya(hx('#6C8CBE'), .34); isik('AREA', (-1.3, -2.2, 1.7), (.30, -.1, .15), 46, hx('#8FACD6'), .7)
    isik('AREA', (1.0, -.9, .9), (.30, -.2, .15), 6, hx('#A9C4EA'), .4)
    if LAMBA: isik('AREA', (.2, -1.3, 2.4), (.2, -.4, 0), 45 * LAMBA, hx('#FFB36B'), .4)
else:
    c = Canta(.12, 0, True); c.koy(.23, -.18, -10, 5); dunya(hx('#B8C2CE'), .42); isik('SUN', (-2.4, -2.2, 1.35), (.31, -.1, .26), 4.2, hx('#FFC890'), .028); pencere((-1.20, -1.27, .815), (.31, -.1, .26), .62, .78); isik('AREA', (-1.4, -2.2, 1.8), (.3, 0, .3), 14, hx('#FFE0BC'), 1.)
k = kamera((0, -2.65, .92), (0, 0, .92), 68, -.216, 1.9, 2.40)
if os.environ.get('YAKIN'):   # tüye yaklaşma (final)
    p = c.kok.matrix_world @ c.tuyler[0].data.vertices[len(c.tuyler[0].data.vertices) // 3].co; bpy.data.objects.remove(k); k = kamera((p.x - .02, p.y - .62, p.z + .10), p, 68, -.06, 4)
if __name__ == '__main__': ciz(cikti)
