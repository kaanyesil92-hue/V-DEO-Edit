from kisi import *
import sys
def ev(k, x, y, w, h, c, cati='#B5502F', cumba=True):
    q = k.q; k.parca([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], kar(c, '#fff', .10), kar(c, '#101820', .12), yirt=1.6, kenar=3.5); k.parca([[x - 16, y - h + 8], [x + w * .22, y - h - 62], [x + w * .78, y - h - 62], [x + w + 16, y - h + 8]], cati, kar(cati, '#200A05', .3), yirt=2, kenar=3)
    for i in range(4): yy = y - h - 48 + i * 14; k.parca([[x - 10 + (3 - i) * w * .055, yy], [x + w + 10 - (3 - i) * w * .055, yy], [x + w + 8 - (3 - i) * w * .055, yy + 4], [x - 8 + (3 - i) * w * .055, yy + 4]], kar(cati, '#200A05', .45), yirt=1.5, kenar=0, golge=.15, gk=2, gm=2, icer=True)
    kat = max(1, int(h // 150)); n = max(2, int(w // 85))
    if cumba and kat > 1: k.parca([[x + w * .16, y - h + 40], [x + w * .84, y - h + 40], [x + w * .84, y - h + 190], [x + w * .78, y - h + 212], [x + w * .22, y - h + 212], [x + w * .16, y - h + 190]], kar(c, '#fff', .28), kar(c, '#101820', .05), yirt=1.4, kenar=3)
    for a in range(kat):
        for b in range(n):
            wx = x + w * (.17 + .66 * (b + .5) / n); wy = y - h + 74 + a * 150; 
            if wy + 80 > y: continue
            k.parca([[wx - 25, wy], [wx + 25, wy], [wx + 25, wy + 78], [wx - 25, wy + 78]], '#F4EAD4', yirt=1, kenar=1.5, golge=.3, gk=3, gm=3); k.parca([[wx - 18, wy + 7], [wx + 18, wy + 7], [wx + 18, wy + 71], [wx - 18, wy + 71]], '#F3C169' if q.random() < .35 else '#35576B', yirt=.8, kenar=0, golge=.15, gk=2, gm=2)
def gok():
    zemin('s3_gok', '#6FB3C4', '#E8E2C8', 101).kaydet(True); k = Katman('s3_kara', 102); e = zigzag(k.q, (-260, 1010), (1340, 930), 16, 40); k.parca(np.concatenate([[[1340, -260], [-260, -260]], e]), '#2C3A4B', '#5D7180', yirt=5, kenar=12, golge=.5, gk=16, gm=16); k.kaydet()
    for i, (x, y, w, h, a, b) in enumerate([(230, 330, 760, 230, '#8A97A3', '#48566A'), (860, 260, 720, 220, '#73808F', '#3A475B'), (560, 520, 700, 190, '#9AA5AE', '#55637A'), (60, 610, 460, 130, '#7E8B99', '#435066'), (1010, 600, 480, 140, '#8793A0', '#475469')]): bulut(Katman(f's3_b{i}', 103 + i), x, y, w, h, a, b, 5).kaydet()
def sehir():
    k = Katman('s3_arka', 110); [ev(k, x, 1160, w, h, '#7F93A0', '#5E6E7E', False) for x, w, h in ((-60, 190, 420), (120, 170, 500), (300, 200, 400), (520, 170, 520), (700, 210, 430), (930, 200, 500))]; k.kaydet()
    k = Katman('s3_ev', 111); [ev(k, *a) for a in ((-70, 1180, 230, 460, '#D98F6A'), (170, 1180, 190, 340, '#E6C98C', '#8A4A3A'), (790, 1180, 200, 360, '#86AFA2', '#A8482C'), (985, 1180, 220, 480, '#D9A95B', '#8A4A3A'))]; k.kaydet()
def yol():
    k = Katman('s3_yol', 112); tepe(k, profil(k.q, -200, 1280, 1172, 8, 6), 2060, '#6D7680', '#222C38', 4)
    for x, y, w in ((210, 1290, 170), (640, 1262, 120), (900, 1305, 190)): k.parca(smooth([[x - w, y], [x - w * .4, y - 20], [x + w * .5, y - 16], [x + w, y + 4], [x + w * .3, y + 24], [x - w * .6, y + 18]], True, 8), '#9FB6C4', '#5F7F95', yirt=2.4, kenar=3, golge=.2, gk=3, gm=3)
    k.kaydet()
def insan():
    kisi(Katman('s3_k1', 113), 300, 1262, 1.0, '#1F4E63', '#F0DDB4', '#C0562B', 'yukari').kaydet(); kisi(Katman('s3_k2', 114), 815, 1258, .98, '#A8482C', None, '#3C4A5C', 'bas').kaydet(); kisi(Katman('s3_k2a', 114), 815, 1258, .98, '#A8482C', None, '#3C4A5C', 'yan').kaydet(); atki_uc('atki')
    k = Katman('s3_gazete', 115); k.parca([[675, 640], [940, 612], [960, 662], [690, 700]], '#EDE6D2', '#BFB59A', yirt=1.5, kenar=3); [k.parca([[703 + i * 6, 662 + i * 9], [925 + i * 4, 636 + i * 9], [925 + i * 4, 640 + i * 9], [703 + i * 6, 667 + i * 9]], '#8E8672', yirt=.5, kenar=0, golge=0, icer=True) for i in range(3)]; k.kaydet()
    # şemsiye: yandan kubbe (sap elde: 472,706)
    k = Katman('s3_semsiye', 116); cx, top, R = 412, 470, 262; k.parca([[410, top + 10], [422, top + 10], [422, 760], [410, 760]], '#5B3722', yirt=.8, kenar=1.5); D = lambda a, b: [[cx + R * np.sin(a + (b - a) * t) , top + 190 - 200 * np.cos((a + (b - a) * t) * .98)] for t in np.linspace(0, 1, 8)]; n = 6; A = np.linspace(-1.5, 1.5, n + 1)
    for i in range(n):
        ya = D(A[i], A[i + 1]); x0, x1 = ya[0][0], ya[-1][0]; f = lambda x: cx + (x - cx); P = [[cx, top - 14]] + ya; yb = max(ya[0][1], ya[-1][1]); sc = [[x1 + (x0 - x1) * t, ya[-1][1] + (ya[0][1] - ya[-1][1]) * t - 20 * np.sin(np.pi * t) + 6] for t in np.linspace(0, 1, 7)]
        # panel: tepeden etek yayına
        e0, e1 = cx + R * (2 * i / n - 1), cx + R * (2 * (i + 1) / n - 1); et = [[e0 + (e1 - e0) * t, top + 196 - 26 * np.sin(np.pi * t)] for t in np.linspace(0, 1, 9)]; g = lambda e: [[cx + (e - cx) * np.sin(t * np.pi / 2), top + 196 - 200 * np.cos(t * np.pi / 2) ** 1.0] for t in np.linspace(0, 1, 12)]
        k.parca(np.concatenate([g(e0), et, g(e1)[::-1]]), '#F0B53A' if i % 2 == 0 else '#F6E9CC', '#C97F1E' if i % 2 == 0 else '#D8C39A', yirt=1.4, kenar=3, golge=.4, gk=5, gm=5)
    k.parca([[406, top - 40], [418, top - 40], [420, top + 4], [404, top + 4]], '#5B3722', yirt=.6, kenar=1.5); k.kaydet()
def yagmur():
    for j, (n, L, w, c) in enumerate([(80, (50, 90), 3, '#A9C0CE'), (46, (90, 150), 5, '#DCEAF0')]):
        k = Katman(f's3_yag{j}', 120 + j, -200, 0, W + 200, 2000); Ps = []
        for _ in range(n): x, y, l = k.q.uniform(-180, 1260), k.q.uniform(20, 1800), k.q.uniform(*L); Ps.append([[x, y], [x + w, y], [x + w - l * .2, y + l], [x - l * .2, y + l]])
        k.parca(Ps, c, yirt=.6, kenar=0, golge=.25, gk=4, gm=3); k.kaydet(True)
if __name__ == '__main__': [globals()[f]() for f in sys.argv[1:]]
