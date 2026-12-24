from kisi import *
import sys
YAZI = os.environ.get('YAZI', '')
def dik(x0, y0, x1, y1, r=40):
    P = []
    for cx, cy, a in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)): P += [[cx + r * np.cos(np.deg2rad(a + t)), cy + r * np.sin(np.deg2rad(a + t))] for t in range(0, 91, 15)]
    return np.array(P)
def arka():
    zemin('s4_gok', '#2A2350', '#C9716A', 201).kaydet(True)
    for i, (y, a, b) in enumerate([(820, '#8C4A6E', '#6A3765'), (1010, '#5C3164', '#402553'), (1190, '#3A2350', '#1C1736')]): k = Katman(f's4_t{i}', 202 + i); tepe(k, profil(k.q, -200, 1280, y, 60, 7), 2060, a, b, 3 if i == 2 else 2, agac=0 if i == 0 else 12, agacr='#33204A').kaydet()
    for i, (x, y, w, h) in enumerate([(120, 330, 520, 120), (980, 520, 460, 110)]): bulut(Katman(f's4_b{i}', 210 + i), x, y, w, h, '#F0B79A', '#A85F74').kaydet()
def telefon():
    k = Katman('s4_tel', 220); k.parca(dik(212, 170, 868, 1262, 86), '#1B2436', '#0D1320', yirt=1.0, kenar=5, golge=.6, gk=22, gm=24); k.parca(dik(244, 204, 836, 1228, 60), '#DDE8E0', '#A9CBC6', yirt=.8, kenar=3, golge=.3, gk=4, gm=5, icer=True); k.parca([[244, 204], [836, 204], [836, 330], [244, 330]], '#1F5A66', '#184650', yirt=1.4, kenar=4, golge=.35, gk=5, gm=5, icer=True)
    k.parca(dik(440, 222, 640, 246, 12), '#0D1320', yirt=0, kenar=0, golge=0, icer=True); k.kaydet()
    B = lambda x0, y0, x1, y1, sol=True: np.concatenate([dik(x0, y0, x1, y1, 44), []]) if False else dik(x0, y0, x1, y1, 44)
    def balon(ad, x0, y0, x1, y1, c, c2, t): k = Katman(ad, t); k.parca([B(x0, y0, x1, y1), np.array([[x0 + 40, y1 - 40], [x0 - 26, y1 + 30], [x0 + 110, y1 - 6]])], c, c2, yirt=1.5, kenar=4.5, golge=.5, gk=9, gm=10); return k
    balon('s4_alt', 300, 420, 760, 640, '#2F6F95', '#1E4A6B', 221).kaydet()
    # üstteki "iyiyim" balonu ikiye yırtılır
    k = balon('s4_ust', 300, 420, 760, 640, '#FBF1DC', '#EBD9B4', 222); a = k.a.copy(); q = np.random.default_rng(9); Z = zigzag(q, (585, 360), (478, 720), 16, 15); yy, xx = np.mgrid[0:k.h, 0:k.w]; X = xx + k.x0; Y = yy + k.y0; xs = np.interp(Y, Z[:, 1], Z[:, 0]) + 5 * k.orn(N2, k.w, k.h); k.kaydet(); R = k.rgb.copy()
    for ad, s in (('sol', 1), ('sag', -1)):
        d = (xs - X) * s; m = np.clip(d + .5, 0, 1); kn = np.clip((9 + 4 * k.orn(N3, k.w, k.h)) - d, 0, 1) * (a > .5); k.ad = 's4_ust_' + ad; k.a = a * m; k.rgb = R * (1 - kn[..., None]) + hx('#FFFDF4') * kn[..., None]; k.kaydet()
    balon('s4_ses', 300, 760, 790, 960, '#1F6E74', '#154E56', 223).parca([[348, 822], [348, 898], [410, 860]], '#FBF1DC', yirt=1, kenar=0, golge=.3, gk=4, gm=4).kaydet()
    for i in range(3): k = Katman(f'cubuk{i}', 230 + i); k.parca(dik(530, 760, 550, 960, 9), ['#F0B53A', '#F6C860', '#5FA8C8'][i], yirt=.8, kenar=1.6, golge=.35, gk=4, gm=4).kaydet()
def kalp(cx, cy, s, n=80):
    t = np.linspace(0, 2 * np.pi, n, endpoint=False); return np.stack([cx + s * 16 * np.sin(t) ** 3, cy - s * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))], 1)
def hekim():
    zemin('s5_gok', '#0F3A44', '#2C7B78', 240).kaydet(True); k = Katman('s5_onluk', 241)   # kazaklı göğüs (baş görünmez)
    k.parca([[395, -140], [685, -140], [700, 330], [380, 330]], '#C98F68', '#9C6644', yirt=1.5, kenar=4); k.parca(smooth([[-180, 540], [160, 350], [380, 270], [540, 318], [700, 270], [920, 350], [1260, 540], [1300, 2100], [-220, 2100]], True, 10), '#E4B04A', '#9A5F22', yirt=3, kenar=7, golge=.6, gk=16, gm=18)
    for i in range(3): o = i * 24; k.parca([smooth([[372 - o * .3, 262 + o], [450, 322 + o], [540, 342 + o], [630, 322 + o], [708 + o * .3, 262 + o]], False, 10)], kar('#C98A30', '#5A3210', .15 * i), cizgi=19, yirt=1.4, kenar=2.5, golge=.4, gk=4, gm=4)
    for x in range(-60, 1200, 62): k.parca([zigzag(k.q, (x, 700 + 0 * x), (x + (x - 540) * .10, 2060), 14, 5)], '#A66A24', cizgi=5, yirt=1, kenar=0, golge=.12, gk=3, gm=3, icer=True)
    k.kaydet(); C = (520, 830)
    for i, (s, c, c2, dx) in enumerate(((21.5, '#7A1E2B', '#4E1220', 10), (19.6, '#B5303A', '#7F1F2C', 4), (17.4, '#D9483F', '#A62B34', 0))): Katman(f's5_kalp{i}', 243 + i).parca(kalp(C[0] + dx, C[1] + dx, s), c, c2, aci=60, yirt=2.4, kenar=6, golge=.55, gk=11, gm=12).kaydet()
    k = Katman('s5_parlak', 246); k.parca(smooth([[330, 700], [380, 640], [440, 640], [400, 690], [360, 760]], True, 8), '#F08A6E', yirt=2, kenar=2, golge=.2, gk=3, gm=4).kaydet()
    k = Katman('s5_gizli', 247)   # gizli çatlak: şimşek gibi köşeli
    for P, w in (([(612, 792), (580, 838), (606, 868), (556, 918), (580, 946), (528, 1004)], 17), ([(606, 868), (640, 892), (632, 930)], 10), ([(556, 918), (520, 916), (506, 944)], 9)): k.parca([np.array(P, float)], '#17365C', '#0E2340', cizgi=w, yirt=1.4, kenar=2.5, golge=.25, gk=3, gm=3)
    k.kaydet()
    k = Katman('s5_yama', 248); k.parca([zigzag(k.q, (540, 760), (670, 790), 5, 9), ] and np.concatenate([zigzag(k.q, (530, 752), (690, 800), 6, 9), zigzag(k.q, (690, 800), (590, 1000), 6, 9), zigzag(k.q, (590, 1000), (470, 1010), 6, 9), zigzag(k.q, (470, 1010), (530, 752), 8, 9)]), '#D9483F', '#B8343A', yirt=2, kenar=6, golge=.5, gk=8, gm=9).kaydet()
    # dinleme aleti: hortum yukarıdan iner, ucu yandan görünür (yuvarlak disk yok)
    k = Katman('s5_alet', 249); Q = smooth([[760, -80], [780, 120], [900, 260], [1010, 420], [1000, 600], [900, 700], [818, 742]], False, 14)
    k.parca([Q], '#24303F', '#141B27', cizgi=34, yirt=1, kenar=4, golge=.55, gk=14, gm=13); k.parca([Q - [7, 6]], '#5F7C98', cizgi=6, yirt=.6, kenar=0, golge=0, icer=True)
    G = np.pi * .42; k.parca(don(np.array([[-15, -84], [15, -84], [22, -18], [-22, -18]]), G, (752, 774)), '#C9A24B', '#8F6C25', yirt=.8, kenar=2.5); k.parca(don(np.array([[-84, 26], [-92, 6], [-60, -22], [60, -22], [92, 6], [84, 26]]), G, (752, 774)), '#EEF1EE', '#93A3AC', aci=30, yirt=1, kenar=4, golge=.55, gk=10, gm=10); k.parca(don(np.array([[-88, 20], [88, 20], [84, 40], [-84, 40]]), G, (752, 774)), '#33465A', yirt=1, kenar=2.5); k.kaydet()
    k = Katman('s5_nabiz', 250, -100, 900, W + 100, 1500); P = []
    x = -80
    while x < 1180: P += [[x, 1180], [x + 90, 1180], [x + 115, 1150], [x + 140, 1180], [x + 165, 1200], [x + 195, 1040], [x + 225, 1290], [x + 252, 1160], [x + 275, 1180]]; x += 330
    k.parca([np.array(P, float)], '#F0B53A', '#E89A2E', cizgi=15, yirt=1, kenar=3, golge=.5, gk=9, gm=9).kaydet()
if __name__ == '__main__': [globals()[f]() for f in sys.argv[1:]]
