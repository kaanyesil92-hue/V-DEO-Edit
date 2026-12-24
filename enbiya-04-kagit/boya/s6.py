from s4 import *
from s2 import yarim, GEN
def pano():
    zemin('s6_gok', '#1B3550', '#10202F', 300).kaydet(True); k = Katman('s6_cerceve', 301)
    for i, (y0, y1, c) in enumerate(((-250, 120, '#2C5A70'), (-250, 60, '#3B7C84'))): k.parca(np.concatenate([[[-250, y0], [1330, y0]], zigzag(k.q, (1330, y1), (-250, y1 + 30), 18, 14)]), c, kar(c, '#0A1520', .3), yirt=3, kenar=6)
    for i, (y, c) in enumerate(((1250, '#24485C'), (1330, '#1B3648'))): k.parca(np.concatenate([zigzag(k.q, (-250, y), (1330, y - 20), 18, 14), [[1330, 2150], [-250, 2150]]]), c, kar(c, '#0A1520', .5), yirt=3, kenar=6)
    k.kaydet()
C = (540, 760); G = 208
def kart(ad, t, c1, c2, foto=True):
    k = Katman(ad, t, 200, 420, 880, 1100); k.parca(dik(C[0] - G - 16, C[1] - G - 16, C[0] + G + 16, C[1] + G + 40, 6), '#FBF3E0', '#EADCBE', yirt=1.6, kenar=3, golge=.6, gk=14, gm=14); k.ic = dik(C[0] - G, C[1] - G, C[0] + G, C[1] + G, 4); k.parca(k.ic, c1, c2, yirt=1, kenar=0, golge=.2, gk=3, gm=3, icer=True); return k
def kirp(k):   # resmi kartın içinde tut
    pass
def bant(k): k.parca(don(np.array([[-70, -22], [70, -22], [66, 0], [72, 22], [-68, 22], [-73, 2]]), k.q.uniform(-.12, .12), (C[0], C[1] - G - 14)), '#F0C96A', '#D9A941', yirt=2, kenar=2, golge=.3, gk=4, gm=4, alfa=.93); return k
def cerceve(k):  # taşan yerleri beyaz çerçeveyle kapat
    x0, y0, x1, y1 = C[0] - G, C[1] - G, C[0] + G, C[1] + G
    for P in ([[x0 - 16, y0 - 16], [x1 + 16, y0 - 16], [x1 + 16, y0], [x0 - 16, y0]], [[x0 - 16, y1], [x1 + 16, y1], [x1 + 16, y1 + 40], [x0 - 16, y1 + 40]], [[x0 - 16, y0 - 16], [x0, y0 - 16], [x0, y1 + 40], [x0 - 16, y1 + 40]], [[x1, y0 - 16], [x1 + 16, y0 - 16], [x1 + 16, y1 + 40], [x1, y1 + 40]]): k.parca(P, '#F8EFDA', '#F1E5CA', yirt=.8, kenar=0, golge=.25, gk=2, gm=3, icer=True)
    return k
def tepecik(k, y, c, c2): k.parca(np.concatenate([profil(k.q, 300, 780, y, 12, 6), [[780, 1000], [300, 1000]]]), c, c2, yirt=2, kenar=4, icer=True)
def semsiye(k, cx, cy, R):
    for i in range(6):
        e0, e1 = cx + R * (2 * i / 6 - 1), cx + R * (2 * (i + 1) / 6 - 1); g = lambda e: [[cx + (e - cx) * np.sin(t * np.pi / 2), cy - R * .68 * np.cos(t * np.pi / 2)] for t in np.linspace(0, 1, 10)]; et = [[e0 + (e1 - e0) * t, cy - 11 * np.sin(np.pi * t)] for t in np.linspace(0, 1, 7)]
        if i == 0: k.parca([[cx - 4, cy - 30], [cx + 4, cy - 30], [cx + 4, cy + 95], [cx - 4, cy + 95]], '#5B3722', yirt=.6, kenar=1.5)
        k.parca(np.concatenate([g(e0), et, g(e1)[::-1]]), '#F0B53A' if i % 2 == 0 else '#F6E9CC', yirt=1, kenar=2.2, golge=.35, gk=4, gm=4)
def kartlar():
    k = kart('kart0', 310, '#1F5A62', '#3B8278'); s = .40; T = lambda P: (np.asarray(P) - [540, 1190]) * s + [540, 905]; k.parca(T(yarim(502)), '#5A3824', yirt=2, kenar=3, icer=True); RR = np.cumsum(GEN)
    for i in range(13, -1, -1): dar = 4 <= i < 8; k.parca(T(yarim(RR[i], i)), '#9E4E2A' if dar else '#A9793A', yirt=.8, kenar=1, golge=.3, gk=3, gm=3, icer=True); k.parca(T(yarim(RR[i] - (4 if dar else 9), i)), '#DDA06A' if dar else '#EBCB85', yirt=.8, kenar=0, golge=0, icer=True)
    tepecik(k, 902, '#5F7238', '#33482A'); bant(cerceve(k)).kaydet()
    k = kart('kart1', 311, '#8FB7BE', '#C9D2C2'); tepecik(k, 912, '#5C6C74', '#36434E'); semsiye(k, 540, 830, 105); bant(cerceve(k)).kaydet()   # güneşli hâli: 'yanlış okuma'
    k = Katman('kart1_gunes', 312); k.parca(elips(430, 640, 46, 46), '#F5B93E', '#E8962A', yirt=1.2, kenar=4).kaydet()
    k = Katman('kart1_kara', 313); k.parca(dik(332, 552, 748, 968, 4), '#33445A', '#64788A', yirt=0, kenar=0, golge=0).kaydet(); bulut(Katman('kart1_bulut', 314), 540, 690, 330, 130, '#A3AFB8', '#5A6A7C', 2).kaydet()
    k = Katman('kart1_yag', 315); k.parca([[[x, y], [x + 5, y], [x - 9, y + 46], [x - 14, y + 46]] for x, y in [(360 + 44 * (i % 9) + k.q.uniform(-12, 12) + 20 * (i // 9 % 2), 690 + 62 * (i // 9) + k.q.uniform(-16, 16)) for i in range(36)]], '#DCEAF0', yirt=.5, kenar=0, golge=.25, gk=3, gm=3).kaydet()
    k = kart('kart2', 316, '#6A3765', '#C9716A'); k.parca([dik(366, 660, 714, 850, 40), np.array([[410, 820], [352, 884], [470, 846]])], '#1F6E74', '#154E56', yirt=1.4, kenar=4, icer=True)
    for i, h in enumerate((44, 86, 120, 96, 130, 78, 60, 40, 26, 16)): k.parca(dik(398 + i * 29, 755 - h / 2, 412 + i * 29, 755 + h / 2, 6), '#F0B53A' if i < 6 else '#5FA8C8', yirt=.8, kenar=1.4, golge=.3, gk=3, gm=3)
    bant(cerceve(k)).kaydet(); k = kart('kart3', 317, '#E4B04A', '#B9772C')
    for s_, c in ((9.6, '#7A1E2B'), (8.6, '#B5303A'), (7.5, '#D9483F')): k.parca(kalp(540, 740, s_), c, kar(c, '#200810', .25), yirt=1.6, kenar=4, golge=.45, gk=6, gm=7)
    k.parca([np.array([[320, 870], [440, 870], [462, 845], [482, 885], [506, 790], [534, 930], [556, 870], [760, 870]], float)], '#FBF1DC', cizgi=10, yirt=.8, kenar=0, golge=.4, gk=5, gm=5, icer=True); bant(cerceve(k)).kaydet()
def toprak():
    zemin('s8_gok', '#5E9AA6', '#F0DDB2', 330).kaydet(True); k = Katman('s8_tepe', 331); tepe(k, profil(k.q, -200, 1280, 700, 50, 7), 1000, '#8FB3A0', '#6E9B88', 2, agac=8, agacr='#4F7F70').kaydet(); k = Katman('s8_tepe2', 332); tepe(k, profil(k.q, -200, 1280, 790, 30, 6), 1000, '#B9BE7C', '#98A45E', 2).kaydet()
    for ad, y, a, b, t in (('s8_t0', 862, '#6B452B', '#573521', 333), ('s8_t1', 1010, '#8A5A36', '#6E4428', 334), ('s8_t2', 1190, '#A8703E', '#7B4A2A', 335), ('s8_t3', 1400, '#5B3A2C', '#2C1C1A', 336)):
        k = Katman(ad, t); P = profil(k.q, -200, 1280, y, 14 if t == 333 else 34, 8); k.parca(np.concatenate([P, [[1280, 2140], [-200, 2140]]]), a, b, yirt=3.4, kenar=6.5, golge=.5, gk=10, gm=11)
        for _ in range(16 if t < 336 else 8): tas(k, k.q.uniform(-20, 1100), y + k.q.uniform(46, 150), k.q.uniform(9, 30), k.q.choice(['#8C7B68', '#A5937A', '#6C5F55']), 2)
        k.kaydet()
    k = Katman('s8_kok', 340)
    for A in ([(540, 868, 11), (536, 960, 9), (546, 1060, 6), (538, 1170, 2)], [(538, 920, 7), (480, 985, 5), (430, 1070, 2)], [(541, 940, 7), (606, 1000, 5), (650, 1090, 2)], [(540, 1010, 5), (500, 1080, 3), (488, 1140, 1.5)], [(543, 1040, 5), (586, 1110, 3), (590, 1170, 1.5)]): govde(k, A, '#E9D3A2', '#C6A56C', 0)
    k.kaydet(); k = Katman('s8_sap', 341); govde(k, [(540, 876, 13), (534, 780, 11), (546, 680, 9), (540, 570, 7), (548, 500, 4)], '#7FA646', '#4F7A30', 0); k.kaydet()
    for i, (x, y, L, a) in enumerate([(538, 760, 190, -2.75), (542, 720, 200, -.42), (545, 645, 165, -2.5), (543, 620, 170, -.7), (546, 535, 130, -2.1), (546, 520, 135, -1.0)]):
        k = Katman(f's8_y{i}', 342 + i); k.parca(yaprak(x, y, L, a, .56), kar('#8DB84E', '#E7E08A', .12 * (i // 2)), '#4F8A3C', aci=60, yirt=1.4, kenar=4.5, golge=.5, gk=8, gm=8); k.parca([don(np.array([[.05, 0], [.9, 0]]), a, (x, y), L)], '#CFE08A', cizgi=4, yirt=.8, kenar=0, golge=.15, gk=2, gm=2, icer=True); k.kaydet()
    kisi(Katman('s8_kisi', 350), 860, 884, .56, '#1F4E63', '#F0DDB4', '#C0562B').kaydet(); k = Katman('s8_balon', 351); k.parca([dik(620, 330, 990, 500, 62), np.array([[800, 480], [842, 548], [880, 480]])], '#FBF1DC', '#EBD9B4', yirt=1.8, kenar=5.5, golge=.5, gk=10, gm=11).kaydet()
def meal():
    zemin('s9_gok', '#FBF3DF', '#F1E3C4', 360, doku=.45).kaydet(True)
    for i, (y, a, b) in enumerate(((330, '#2F7F93', '#5FA7AC'), (230, '#1F5F73', '#2F7F93'))): k = Katman(f's9_ust{i}', 361 + i); k.parca(np.concatenate([[[1330, -260], [-260, -260]], smooth(zigzag(k.q, (-260, y), (1340, y - 70), 9, 34), False, 10)]), a, b, yirt=4, kenar=9, golge=.45, gk=14, gm=15).kaydet()
    bulut(Katman('s9_b', 364), 800, 250, 460, 110).kaydet()
    for i, (y, a, b) in enumerate(((1430, '#4F8C78', '#2F6A60'), (1540, '#E2B75C', '#B97F2C'), (1660, '#5F7238', '#1E2E24'))): k = Katman(f's9_alt{i}', 365 + i); tepe(k, profil(k.q, -200, 1280, y, 40, 7), 2100, a, b, 2, kenar=7, agac=10 if i == 0 else 0).kaydet()
    k = Katman('s9_dal', 370); govde(k, [(1130, 250, 17), (1010, 330, 12), (900, 350, 8), (800, 400, 4)], '#7A5236', '#46291C', 4)
    for x, y, a in ((800, 400, 2.6), (850, 368, 1.9), (890, 350, 3.6), (930, 345, 1.4), (970, 336, 4.0), (1010, 330, 1.9), (1050, 300, 1.2)): k.parca(yaprak(x, y, k.q.uniform(80, 110), a, .5), k.q.choice(['#E0912F', '#D2691E', '#F0B540']), yirt=1.2, kenar=3.5, golge=.45, gk=8, gm=8)
    k.kaydet()
def serit():
    for w in (420, 560, 700, 840, 980):
        for v in range(2): k = Katman(f'serit{w}_{v}', 400 + w + v); x0, x1 = 540 - w / 2, 540 + w / 2; k.parca(np.concatenate([zigzag(k.q, (x0, 900), (x1, 900), 12, 5), zigzag(k.q, (x1 + 8, 904), (x1 - 10, 1006), 6, 9), zigzag(k.q, (x1, 1008), (x0, 1008), 12, 5), zigzag(k.q, (x0 - 6, 1004), (x0 + 8, 904), 6, 9)]), '#FBF3E0', '#EFE0C0', yirt=2.4, kenar=6, kesik='#FFFDF6', golge=.55, gk=10, gm=11).kaydet()
    for ad, c in (('etiket', '#FBF3E0'), ('kurak', '#B5502F'), ('gur', '#5F7F38')): k = Katman(ad, 480); w, h = (150, 95) if ad == 'etiket' else (158, 46); k.parca(np.concatenate([zigzag(k.q, (540 - w, 900 - h), (540 + w, 900 - h), 8, 6), zigzag(k.q, (540 + w, 900 + h), (540 - w, 900 + h), 8, 6)]), c, kar(c, '#201008', .12), yirt=2.4, kenar=6, golge=.55, gk=9, gm=10).kaydet()
    k = Katman('son_kagit', 490); k.parca(np.concatenate([zigzag(k.q, (-260, -160), (1340, -100), 18, 26), [[1340, 2180], [-260, 2180]]]), '#FBF3DF', '#F1E3C4', doku=.45, yirt=4, kenar=14, golge=.6, gk=-14, gm=20).kaydet()
    k = Katman('kenar_ust', 492); k.parca(np.concatenate([zigzag(k.q, (-140, 870), (1220, 870), 22, 12), zigzag(k.q, (1220, 905), (-140, 905), 22, 5)]), '#FFFDF4', '#EFE4CC', yirt=5, kenar=0, golge=.5, gk=-12, gm=14).kaydet()
    k = Katman('kenar_sol', 493); k.parca(np.concatenate([zigzag(k.q, (500, -140), (500, 2060), 30, 12), zigzag(k.q, (535, 2060), (535, -140), 30, 5)]), '#FFFDF4', '#EFE4CC', yirt=5, kenar=0, golge=.5, gk=0, gm=16).kaydet()
    k = Katman('oturan', 491)   # ağacın dibinde oturan kişi (arkadan)
    p = lambda P, c, c2=None, **e: k.parca(np.asarray(P, float) + [760, 1240], c, c2, **{**dict(yirt=1.3, kenar=2.8, gk=5, gm=5), **e})
    p(smooth([[-100, 0], [-122, -34], [-60, -58], [60, -58], [122, -34], [100, 0]], True, 8), '#2B2A33'); p(smooth([[-46, -238], [46, -238], [84, -196], [96, -70], [74, -8], [-74, -8], [-96, -70], [-84, -196]], True, 8), '#2A5F76', '#143645'); p(smooth([[-40, -304], [40, -304], [42, -262], [28, -236], [-28, -236], [-42, -262]], True, 8), '#3A241A'); p(smooth([[-48, -296], [-46, -342], [0, -384], [46, -342], [48, -296]], True, 8), '#C0562B', '#8A3518'); p([[-52, -310], [52, -310], [54, -288], [-54, -288]], '#A34520', kenar=2); p(smooth([[-54, -262], [0, -250], [54, -262], [60, -232], [0, -216], [-60, -232]], True, 8), '#F0DDB4', '#C9A86A'); k.kaydet()
if __name__ == '__main__': [globals()[f]() for f in sys.argv[1:]]
