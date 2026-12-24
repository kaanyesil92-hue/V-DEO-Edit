"""python anne.py EKRAN.png CIKTI.png : gece, ahşap masada kitaplara yaslı telefon, arkada yağmurlu pencere"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
EK, OUT = sys.argv[-2:]; TEX = os.environ.get('TEX')
kamera((0, -3.3, 1.42), (0, 0, .80), 62, -.33, f=1.6, odak=3.32); dunya((.03, .05, .09), .5)
isik('AREA', (-2.6, -.9, 2.3), (0, .2, .5), 120, (1, .64, .34), .9); isik('AREA', (2.6, 1.6, 2.6), (.2, 0, .6), 80, (.40, .58, 1), 1.6); isik('AREA', (0, -.75, .95), (0, -2.2, -.3), 5, (.45, .75, .78), .8)
if TEX: mt = [M(rough=.34, Coat_Weight=.25, Coat_Roughness=.2).resim(f'{TEX}/mese.png') for _ in range(1)][0]; h = mt.N.new('ShaderNodeTexImage'); h.image = bpy.data.images.load(f'{TEX}/mese_h.png'); h.image.colorspace_settings.name = 'Non-Color'; mt.L.new(mt.tc.outputs['UV'], h.inputs[0]); mt.bump(h.outputs[0], .0022)
else: mt = M((.16, .075, .032), .36)
for k in range(-4, 5):
    x0, x1 = k * .56 - .277, k * .56 + .277; o = mesh('tahta', [(x, y, 0) for y in (-3, 1.45) for x in (x0, x1)], [(0, 1, 3, 2)], mt, [((x - x0) * .8 + .08 + (.11 * k) % .4, .5 + y * .30 + (.23 * k) % .3) for y in (-3, 1.45) for x in (x0, x1)], smooth=False)
kutu((-4, -3, -.2), (4, 1.45, -.012), M((.01, .005, .003), 1))
# pencere: koyu ahşap çerçeve, dışarıda bulanık evler
ah = M((.055, .030, .018), .4).gurultu(6, kab=.01, gerg=(1, 1, .1)); Y = 2.2
for a, b in (((-2.6, Y, .35), (2.6, Y + .16, .55)), ((-2.6, Y, 3.9), (2.6, Y + .16, 4.1)), ((-.05, Y, .5), (.05, Y + .12, 4)), ((-1.75, Y, .5), (-1.6, Y + .14, 4)), ((1.6, Y, .5), (1.75, Y + .14, 4)), ((-1.7, Y, 2.35), (1.7, Y + .10, 2.43))): kutu(a, b, ah, .012)
kutu((-2.6, 1.75, .30), (2.6, Y + .1, .38), ah, .015); mesh('gok', [(-9, 12, -3), (9, 12, -3), (9, 12, 9), (-9, 12, 9)], [(0, 1, 2, 3)], M((0, 0, 0), 1).isi((.030, .060, .125), 1.0), smooth=False)
ev = M((.012, .018, .032), 1); W = [M((0, 0, 0)).isi(c, g) for c, g in (((1, .55, .20), 3.2), ((1, .66, .34), 1.9), ((.55, .72, 1), .9))]
for i in range(9):
    x = -5.2 + i * 1.25 + rng.uniform(-.2, .2); h_ = rng.uniform(1.6, 4.2); kutu((x, 10, -3), (x + 1.15, 11, h_), ev)
    for z in np.arange(-.6, h_ - .5, .72):
        for q in (0, 1):
            if rng.random() < .38: kutu((x + .2 + q * .46, 9.95, z), (x + .48 + q * .46, 10, z + .42), W[rng.integers(3)])
cam = M((1, 1, 1), .02, Transmission_Weight=1., IOR=1.05); cm = M((.8, .9, 1), .02, Transmission_Weight=1., IOR=1.33); v = []; f = []
for _ in range(420):   # camda damla izleri: uzun, düşey
    x, z = rng.uniform(-1.6, 1.6), rng.uniform(.55, 3.9); l = rng.uniform(.02, .30) if rng.random() < .35 else rng.uniform(.015, .05); w_ = rng.uniform(.006, .016); boru([(x, Y + .02, z), (x + rng.uniform(-.01, .01), Y + .02, z - l / 2), (x, Y + .02, z - l)], [w_ * .3, w_ * .7, w_], cm, n=6, k=6)
# perde
q = 260; X, Z = np.meshgrid(np.linspace(-2.3, -1.05, q), np.linspace(.40, 4.2, 40)); Yp = 1.9 + .085 * np.sin(X * 34 + .5 * np.sin(Z * 1.3)) + .03 * np.sin(X * 71); pr = M((.20, .055, .040), .85, Sheen_Weight=.5).gurultu(160, kab=.002); mesh('perde', np.stack([X + .10 * np.sin(Z * .9) * (X + 1.05), Yp, Z], -1).reshape(-1, 3), izgara(q, 40), pr)
# kitaplar: telefon bunlara yaslanır
sf = M((.62, .54, .40), .8).gurultu(120, kab=.004, gerg=(.05, .05, 1)); z = 0
for (w_, d_, h_, a, c) in ((1.50, .95, .20, .05, (.045, .085, .075)), (1.36, .90, .17, -.07, (.20, .050, .030)), (1.18, .82, .22, .10, (.055, .055, .10)), (1.05, .74, .15, -.03, (.24, .14, .045))):
    kp = M(c, .5).gurultu(90, kab=.0015); g0 = len(C.objects); kutu((-w_ / 2, 0, z), (w_ / 2, d_, z + .022), kp, .006); kutu((-w_ / 2, 0, z + h_ - .022), (w_ / 2, d_, z + h_), kp, .006); kutu((-w_ / 2, -.004, z), (w_ / 2, .03, z + h_), kp, .010); kutu((-w_ / 2 + .03, .02, z + .02), (w_ / 2 - .03, d_ - .03, z + h_ - .02), sf)
    for o in list(C.objects)[g0:]: o.rotation_euler[2] = a; o.location = (.06, .34, 0)
    z += h_
# telefon
from mathutils import Matrix
W_, H_, D_ = .84, 1.74, .075; yas = math.radians(14); R = Matrix.Translation((-.03, .02, .012)) @ Matrix.Rotation(math.radians(-7), 4, 'Z') @ Matrix.Rotation(-yas, 4, 'X')
def yuv(w, h, r, y, n=14): return [(cx + r * math.cos(t), y, cz + r * math.sin(t)) for cx, cz, a in ((w / 2 - r, h - r, 0), (-w / 2 + r, h - r, 90), (-w / 2 + r, r, 180), (w / 2 - r, r, 270)) for t in np.radians(np.linspace(a, a + 90, n))]
gv = M((.10, .11, .125), .22, 1.); on = yuv(W_, H_, .125, -D_ / 2); n = len(on); v = on + [(x, D_ / 2, z_) for x, _, z_ in on]; o = mesh('govde', v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], gv, smooth=False); o.matrix_world = R; q = o.modifiers.new('p', 'BEVEL'); q.width = .014; q.segments = 4
em = M((0, 0, 0), .12, Coat_Weight=.4).resim(EK, emis=1.15); em.L.remove(em.b.inputs['Base Color'].links[0]); em.b.inputs['Base Color'].default_value = (.004, .005, .007, 1); w2, h2 = W_ - .05, H_ - .05; P = yuv(w2, h2, .105, -D_ / 2 - .003); P = [(x, y, z_ + .025) for x, y, z_ in P]; o = mesh('ekran', P, [tuple(range(n))[::-1]], em, [(x / w2 + .5, (z_ - .025) / h2) for x, _, z_ in P], smooth=False); o.matrix_world = R
# masada lavanta demeti
yb = M((.10, .15, .07), .7); cc = M((.22, .13, .36), .8)
for i in range(13):
    a = -.28 + .045 * i + rng.uniform(-.05, .05); p0 = np.array([.98, -.98, .03 + .008 * (i % 4)]); d = np.array([-math.cos(a + .35), math.sin(a + .35) * .75, 0]); L_ = rng.uniform(.62, .80); boru([p0 - d * .22, p0 + d * L_ * .5, p0 + d * L_], [.0045, .004, .003], yb, n=8, k=6)
    for j in range(16): u = L_ - .24 + .26 * j / 15; b_ = p0 + d * u + [rng.normal(0, .010), rng.normal(0, .010), rng.normal(.008, .007)]; boru([b_, b_ + d * .02 + rng.normal(0, .008, 3), b_ + d * .036], [.004, .010, .003], cc, n=5, k=6)
boru([(.98 + .040 * math.cos(t), -.98 + .055 * math.sin(t) * .5, .045 + .040 * math.sin(t)) for t in np.linspace(0, 2 * np.pi, 9)], [.008] * 9, M((.45, .33, .18), .9), n=40, k=8, kapak=False)
ciz(OUT)
