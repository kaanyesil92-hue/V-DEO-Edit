from kagit import *
import sys
def gok(): zemin('s1_gok', '#2F7F93', '#A9CFC4', 3).kaydet(True)
def bulutlar():
    for i, (x, y, w, h, t) in enumerate([(210, 330, 620, 150, 4), (900, 210, 560, 130, 5), (820, 560, 430, 90, 6), (130, 640, 330, 70, 8)]): bulut(Katman(f's1_b{i}', t), x, y, w, h).kaydet()
def dag():
    dagsira(Katman('s1_dag', 11), [(930, 720, 460, 420), (150, 740, 440, 430), (540, 690, 470, 480), (1150, 830, 300, 300), (-90, 860, 260, 320)], 1240, '#5C8CA0', kar_c='#F2EBDC').kaydet()
    k = Katman('s1_tepe', 12); tepe(k, profil(k.q, -200, 1280, 950, 46, 7), 1320, '#4F8C78', '#2F6A60', 3, agac=30).kaydet()
    k = Katman('s1_ova', 13); tepe(k, profil(k.q, -200, 1280, 1070, 24, 6), 1420, '#E2B75C', '#B97F2C', 3, agac=10, agacr='#A8571F').kaydet()
def on():
    k = Katman('s1_on', 14); tepe(k, profil(k.q, -200, 1280, 1200, 20, 7), 2060, '#5F7238', '#1E2E24', 5, kenar=6); cim(k, -60, 1140, 1216, 170, '#7C8E40')
    for x, y, r in ((110, 1245, 54), (200, 1275, 34), (945, 1250, 58), (1025, 1285, 40)): tas(k, x, y, r, '#8A8F86')
    for _ in range(26): k.parca(yaprak(k.q.uniform(-20, 1100), 1250 + 90 * k.q.random() ** 1.5, k.q.uniform(26, 42), k.q.uniform(-.6, .6), .5), k.q.choice(['#E0912F', '#D2691E', '#F0B540', '#B8481C']), yirt=.8, kenar=2, golge=.4, gk=4, gm=4)
    k.kaydet()
def agac():
    k = Katman('s1_govde', 21); C1, C2 = '#8A5A38', '#4A2C1C'
    for A in ([(500, 800, 26), (400, 680, 18), (300, 590, 9)], [(560, 780, 28), (680, 660, 18), (800, 580, 8)], [(530, 700, 22), (470, 560, 15), (430, 420, 7)], [(550, 700, 22), (620, 540, 14), (650, 400, 7)]): govde(k, A, C1, C2, 8)
    govde(k, [(445, 1260, 60), (500, 1205, 66), (526, 1100, 56), (535, 980, 50), (540, 860, 46), (545, 740, 34), (548, 600, 18)], C1, C2, 46)
    for s in (-1, 1): govde(k, [(540 + s * 30, 1150, 26), (540 + s * 95, 1210, 20), (540 + s * 170, 1250, 7)], C1, C2, 5)
    k.kaydet(); R = ['#E0912F', '#D2691E', '#F0B540', '#B8481C']
    for i, (x, y, a, b) in enumerate([(300, 560, 210, 150), (790, 550, 215, 155), (430, 400, 210, 150), (665, 380, 215, 150), (545, 285, 215, 140), (400, 690, 170, 105), (700, 690, 175, 105), (545, 520, 215, 145)]): yapraklik(Katman(f's1_y{i}', 30 + i), x, y, a, b, R if i % 3 else R[:3] + ['#8E9A3A'], 230, 7).kaydet()
    for i in range(4): k = Katman(f'yap{i}', 50 + i); k.parca(yaprak(540, 900, 78, .3, .5), R[i], yirt=1, kenar=3, golge=.3, gk=5, gm=5); k.parca([[545, 902], [610, 921]], '#5A2C12', cizgi=2.5, yirt=0, kenar=0, golge=0); k.kaydet()
if __name__ == '__main__': [globals()[f]() for f in sys.argv[1:]]
