from s1 import *
M = (540, 1190); GEN = [36] * 4 + [15] * 4 + [48] * 4 + [32] * 2; RAD = np.cumsum(GEN)
def yarim(R, q_faz=0, alt=70, n=90):
    t = np.linspace(np.pi, 2 * np.pi, n); w = 1 + .018 * np.sin(3 * t + .6) + .012 * np.sin(5 * t + 2) + .006 * np.sin(11 * t + q_faz); return np.concatenate([np.stack([M[0] + R * w * np.cos(t), M[1] + R * w * np.sin(t)], 1), [[M[0] + R, M[1] + alt], [M[0] - R, M[1] + alt]]])
def halka():
    for i, R in enumerate(RAD):
        k = Katman(f's2_h{i}', 60 + i); dar, gen = 4 <= i < 8, 8 <= i < 12; c = '#DDA06A' if dar else '#EBCB85' if gen else '#E3B679'; ko = '#9E4E2A' if dar else '#A9793A'
        k.parca(yarim(R, i), ko, kar(ko, '#3A2010', .2), yirt=1.2, kenar=2.2, golge=.5, gk=5, gm=6); k.parca(yarim(R - (5 if dar else 8), i), kar(c, '#FFF3D0', .12), kar(c, '#7A4A22', .10), yirt=1.2, kenar=0, golge=.12, gk=2, gm=3); k.kaydet()
    k = Katman('s2_kabuk', 80); R = RAD[-1]; k.parca(yarim(R + 40), '#5A3824', '#38211A', yirt=4, kenar=5)
    for j in range(2):
        for a in np.arange(np.pi + .02, 2 * np.pi - .02, .105):
            a += k.q.uniform(-.02, .02); r0, r1 = R + 2 + j * 14, R + 44 + k.q.uniform(-6, 10); d = .058; P = [(r0, a - d), (r1, a - d * .8), (r1 + 5, a), (r1, a + d * .75), (r0, a + d)]; k.parca([[M[0] + r * np.cos(t), M[1] + r * np.sin(t)] for r, t in P], kar('#7A5236', '#2A1812', k.q.uniform(0, .55)), yirt=2, kenar=1.6, golge=.4, gk=4, gm=4)
    k.kaydet(); k = Katman('s2_catlak', 81)
    for a, r0, r1, w in ((-2.15, 30, 300, 7), (-1.2, 40, 210, 5), (-.55, 150, 445, 8)):
        P = zigzag(k.q, (M[0] + r0 * np.cos(a), M[1] + r0 * np.sin(a)), (M[0] + r1 * np.cos(a), M[1] + r1 * np.sin(a)), 9, 7); n = np.array([-np.sin(a), np.cos(a)]); g = np.sin(np.pi * np.linspace(.04, 1, 9))[:, None] * w; k.parca(np.concatenate([P + n * g, (P - n * g)[::-1]]), '#4A2A18', '#2A160E', yirt=1, kenar=0, golge=0)
    k.kaydet()
def dal():
    k = Katman('s2_dal', 82); govde(k, [(130, 905, 20), (70, 830, 15), (20, 740, 9), (-20, 690, 5)], '#7A5236', '#46291C', 6)
    for x, y, a in ((20, 735, -1.9), (62, 800, -2.9), (75, 815, -.6), (40, 770, -.9), (10, 725, -2.6), (100, 850, -1.1)): k.parca(yaprak(x, y, k.q.uniform(70, 100), a, .5), k.q.choice(['#E0912F', '#D2691E', '#8E9A3A']), yirt=1, kenar=3)
    k.kaydet()
def arka():
    zemin('s2_gok', '#123B45', '#3B7C72', 83).kaydet(True); k = Katman('s2_orman', 84)
    for j, c in enumerate(['#2B6A66', '#1F5552', '#17433F']):
        for x in np.arange(-60, 1180, 120 - j * 12): cam(k, x + k.q.uniform(-30, 30), 1240, k.q.uniform(420, 640) - j * 70, c)
    k.kaydet()
def kabuk():
    for yon, ad in ((-1, 'sol'), (1, 'sag')):
        k = Katman('s2_yirt_' + ad, 85 + yon); ic = zigzag(k.q, (540 + yon * 8, -220), (540 + yon * 8, 2140), 34, 34); dis = [[540 + yon * 900, 2140], [540 + yon * 900, -220]]; k.parca(np.concatenate([ic, dis]), '#7B4F32', '#5A3522', yirt=6, kenar=20, golge=.7, gk=16, gm=18)
        for i in range(17):   # köşeli kabuk levhaları
            x = 540 + yon * (34 + i * 40); y = k.q.uniform(-300, -150)
            while y < 2120:
                h = k.q.uniform(120, 420); w = k.q.uniform(26, 44); L = zigzag(k.q, (x - w / 2, y), (x - w / 2 + k.q.uniform(-8, 8), y + h), 7, 7); R = zigzag(k.q, (x + w / 2, y + k.q.uniform(-20, 20)), (x + w / 2, y + h + k.q.uniform(-20, 20)), 7, 7); k.parca(np.concatenate([L, R[::-1]]), kar('#8B5E3D', '#2A1810', k.q.uniform(0, .62)), yirt=2.2, kenar=k.q.choice([0, 1.6]), golge=.5, gk=6, gm=6, icer=True); y += h + k.q.uniform(4, 22)
        k.kaydet()
if __name__ == '__main__': [globals()[f]() for f in sys.argv[1:]]
