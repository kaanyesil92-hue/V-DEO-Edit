"""Bekleyenlerin eşyaları: bavul ve bohça (sahne.py ile aynı)."""
from kapi import *
def bavul(x, y, z, don, c=(.17, .075, .032), B=(.52, .19, .38)):
    o0 = set(C.objects); d = M(c, .45, Coat_Weight=.25).gurultu(6, (tuple(np.array(c) * .6), tuple(np.array(c) * 1.35)), .002).gurultu(120, kab=.0012); p = M((.55, .40, .20), .35, 1.); W, D, H = B; kutu((-W / 2, -D / 2, 0), (W / 2, D / 2, H), d, .03, 5); kutu((-W / 2 - .003, -.006, .02), (W / 2 + .003, .006, H - .005), M((.05, .028, .016), .6), .004)
    for s in (-1, 1): kutu((s * W * .30 - .022, -D / 2 - .008, 0), (s * W * .30 + .022, D / 2 + .008, H + .006), M((.075, .036, .018), .5), .005); kutu((s * W * .30 - .028, -D / 2 - .016, H * .62), (s * W * .30 + .028, -D / 2 - .004, H * .74), p, .004)
    boru([(-.085, 0, H - .01), (-.075, 0, H + .045), (.075, 0, H + .045), (.085, 0, H - .01)], [.011] * 4, M((.06, .030, .016), .5), n=30, k=12); T = bpy.data.objects.new('bavul', None); C.objects.link(T)
    for o in [o for o in C.objects if o not in o0 and o is not T]: o.parent = T
    T.location = (x, y, z); T.rotation_euler = (0, 0, don); return T
def bohca(x, y, z, r, c):
    o0 = set(C.objects); m = M(c, .9, Sheen_Weight=.3).gurultu(7, (tuple(np.array(c) * .7), tuple(np.array(c) * 1.15)), .006).gurultu(160, kab=.0015); nu, nv = 60, 90; a = np.linspace(-np.pi / 2, np.pi / 2, nu); V = []
    for A in a:
        for t in np.arange(nv) / nv * 2 * np.pi:
            y_ = math.sin(A); bz = max(0, y_) ** 1.5; q = 1 + .10 * bz * math.sin(9 * t + 2 * fbm(math.cos(t), math.sin(t), 3.)) + .10 * fbm(math.cos(t) * 1.4, math.sin(t) * 1.4, y_ * 1.6); R_ = math.cos(A) ** (.75 if y_ < 0 else 1.15) * q; V.append((r * R_ * math.cos(t), r * R_ * math.sin(t), r * (.78 + .80 * y_ + (.25 * bz))))
    mesh('bohca', V, [(j * nv + k, j * nv + (k + 1) % nv, (j + 1) * nv + (k + 1) % nv, (j + 1) * nv + k) for j in range(nu - 1) for k in range(nv)], m)
    for s in (-1, 1): boru([(0, 0, r * 1.75), (s * r * .22, .0, r * 2.02), (s * r * .52, .01, r * 2.0), (s * r * .68, .0, r * 1.80)], [r * .11, r * .13, r * .16, r * .03], m, n=40, k=16, basik=.45, kir=.25)
    boru([(-r * .13, 0, r * 1.78), (0, -r * .13, r * 1.84), (r * .13, 0, r * 1.78)], [r * .09] * 3, m, n=20, k=12); T = bpy.data.objects.new('bohca', None); C.objects.link(T)
    for o in [o for o in C.objects if o not in o0 and o is not T]: o.parent = T
    T.location = (x, y, z); return T
