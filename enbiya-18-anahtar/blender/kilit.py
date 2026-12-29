"""Pimli kilidin yandan kesiti. python kilit.py CIKTI.png [YANLIS|DOGRU]
Fizik: alt pim + anahtar kesimi = kesme çizgisi (S) olunca pim hizadadır. Yanlış anahtarda beşinci kesim derin: beşinci alt pim aşağıda kalır, üst pim çizgiyi keser, silindir dönmez."""
from anahtar import *
S, TOP, UST, AR_ = .42, 1.13, .205, .0045   # kesme çizgisi, yay tavanı, üst pim boyu, aralık
def torna(prof, m, x, z, k=48):   # prof: (yarıçap, z)
    P = np.array(prof); t = np.arange(k) / k * 2 * np.pi; v = np.stack([np.outer(P[:, 0], np.cos(t)) + x, np.outer(P[:, 0], np.sin(t)), np.repeat(P[:, 1:] + z, k, 1)], -1).reshape(-1, 3); n = len(P)
    o = mesh('torna', v, [(j * k + q, j * k + (q + 1) % k, (j + 1) * k + (q + 1) % k, (j + 1) * k + q) for j in range(n - 1) for q in range(k)], m); q = o.modifiers.new('e', 'EDGE_SPLIT'); q.split_angle = .6; return o
def pimler(kes_, R=.052):
    alt = M((.86, .30, .13), .24, 1.).gurultu(4, kab=.003, gerg=(1, 1, 9)); ust = M((.62, .67, .74), .22, 1.).gurultu(4, kab=.003, gerg=(1, 1, 9)); yay = M((.50, .47, .42), .30, 1.)
    for x, d, h in zip(PX, DOGRU, kes_):
        L = S - d; torna([(.0, 0), (.012, .001), (R * .92, .046), (R, .056), (R, L - .010), (R - .009, L - AR_), (0, L - AR_)], alt, x, h)
        z = h + L; torna([(0, AR_), (R - .009, AR_), (R, .010), (R, UST - .012), (R - .012, UST), (0, UST)], ust, x, z)
        z0, z1 = z + UST, TOP; n = 6; t = np.linspace(0, 1, 150); a = t * n * 2 * np.pi; e = np.clip(np.minimum(t, 1 - t) * n * 1.0, 0, 1); zz = z0 + .010 + (z1 - z0 - .02) * t
        boru(np.stack([x + (R - .011) * np.cos(a), (R - .011) * np.sin(a), zz], 1), [.0115] * 150, yay, n=420, k=10)
def govde():
    g = M((.150, .140, .135), .42, .95).gurultu(2.2, ((.105, .098, .096), (.215, .200, .188)), .002).gurultu(7, kab=.0045, gerg=(.35, 1, 16)); s = M((.30, .33, .36), .36, 1.).gurultu(2.5, ((.23, .25, .275), (.38, .41, .44)), .002).gurultu(7, kab=.0045, gerg=(.35, 1, 16))
    X0, X1, D = -.085, 1.75, .5; D_ = []
    for x in PX: bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.060, depth=1.2, location=(x, 0, TOP - .6)); D_.append(bpy.context.object)
    yol = kutu((-1, -.05, -.135), (1.16, .05, .262), g)
    ust = kutu((X0 - .0, 0, S + .004), (X1, D, 3.2), g); alt = kutu((X0, 0, -3.), (X1, D, -.392), g); sil = kutu((X0, 0, -.384), (1.30, D, S - .004), s); arka = kutu((1.308, 0, -.5), (X1, D, S + .2), g); kutu((1.29, .02, -.6), (X1, D, S + .3), g)
    [kes(ust, d) for d in D_]; [kes(sil, d) for d in D_ + [yol]]
    for o in (ust, alt, sil): q = o.modifiers.new('p', 'BEVEL'); q.width = .005; q.segments = 2; q.limit_method = 'ANGLE'; q.angle_limit = .6
    kutu((X0 - .05, -.0, S + .02), (X0 - .004, D, 3.2), M((.055, .050, .048), .5, .8).gurultu(9, kab=.006), .012); kutu((X0 - .05, 0, -3), (X0 - .004, D, -.40), M((.055, .050, .048), .5, .8).gurultu(9, kab=.006), .012)
    c = M((0, 0, 0), 1); c.isi((1, .56, .16), 5.5); kutu((X0, .062, S - .0035), (1.30, .07, S + .0035), c)   # kesme çizgisi: aralıktan sızan sıcak ışık
    c2 = M((0, 0, 0), 1); c2.isi((1, .56, .16), 2.6); [kutu((a, -.0015, S - .0032), (b, .004, S + .0032), c2) for a, b in zip([X0] + [x + .060 for x in PX], [x - .060 for x in PX] + [1.30])]
if __name__ == '__main__':
    OUT, KES = sys.argv[1], (sys.argv[2:] or ['YANLIS'])[0]; ortak.SIS = None; kes_ = dict(YANLIS=YANLIS, DOGRU=DOGRU)[KES]; govde(); pimler(kes_); anahtar(kes_, altin() if KES == 'YANLIS' else demir())
    kamera((.22, -4.3, .92), (.452, 0, .245), 98, .0, f=5.6, odak=4.35); dunya((.42, .47, .58), .42)
    w = sc.world.node_tree; lp = w.nodes.new('ShaderNodeLightPath'); bg = w.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.040, .026, .018, 1); mx = w.nodes.new('ShaderNodeMixShader'); w.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); w.links.new(w.nodes['Background'].outputs[0], mx.inputs[1]); w.links.new(bg.outputs[0], mx.inputs[2]); w.links.new(mx.outputs[0], w.nodes['World Output'].inputs[0])
    isik('AREA', (-1.6, -2.2, 2.6), (.5, 0, .4), 95, (1, .84, .62), 1.2); isik('AREA', (2.6, -1.6, 1.2), (.5, 0, .3), 34, (.72, .84, 1), 1.0); isik('AREA', (.4, -3.5, -1.6), (.5, 0, .1), 22, (1, .72, .45), 1.6); ciz(OUT)
