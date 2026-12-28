"""yakin_net.py MODEL_KLASORU [sahne] : yakınlaştırılan planların (kanca, bavul, soru) net kareleri → public/film/n/KLASOR_KARE.jpg + src/net_SAHNE.json (temel.py'den SONRA).
Her kare hızlı modelle (realesr-animevideov3-x4) netleşir; suluboya dokusu sahne başına tek kareden yavaş modelle (realesrgan-x4plus) alınıp duran yerlere eklenir. Modeller: PyPI realesrgan-ncnn-py; ncnn + opencv gerekir."""
import ncnn, cv2, numpy as np, json, os, sys, time
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; M = sys.argv[1] + '/'; s = json.load(open(H + 'src/score.json')); k, sc, L, an = s['kare'], s['scenes'], s['L'], s['an']; os.makedirs(H + 'public/film/n', exist_ok=True)
def net(m):
    n = ncnn.Net(); n.opt.num_threads = int(os.environ.get('CEK', 4)); n.opt.use_vulkan_compute = False; n.load_param(M + m + '.param'); n.load_model(M + m + '.bin'); return n
def buyut(n, a, T=192, P=12):   # BGR uint8 -> 4 kat float
    h0, w0 = a.shape[:2]; b = np.pad(a[..., ::-1].astype(np.float32) / 255, ((P, P), (P, P), (0, 0)), 'reflect'); o = np.zeros((h0 * 4, w0 * 4, 3), np.float32)
    for y in range(0, h0, T):
        for x in range(0, w0, T):
            h, w = min(T, h0 - y), min(T, w0 - x); q = np.ascontiguousarray(b[y:y + h + 2 * P, x:x + w + 2 * P].transpose(2, 0, 1)); e = n.create_extractor(); e.input('data', ncnn.Mat(q).clone()); r = np.array(e.extract('output')[1]).transpose(1, 2, 0); o[y * 4:(y + h) * 4, x * 4:(x + w) * 4] = r[P * 4:(P + h) * 4, P * 4:(P + w) * 4]
    return o[..., ::-1] * 255
alt = lambda q: cv2.resize(cv2.GaussianBlur(cv2.resize(q, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA), (0, 0), 3), (q.shape[1], q.shape[0]), interpolation=cv2.INTER_LINEAR)
# sahne: başlangıç, bitiş, görünen en geniş kutu, dokunun kutusu (en yakın görünüm), saklama katı
kutu = lambda s1, x, y, ex, ey, u: (lambda sg, q: [-(ex - x * s1) * q / sg, -(ey - y * s1) * q / sg, 1080 / sg, 1920 / sg])(1 + (s1 - 1) * u, u)
SAHNE = {'kanca': (0, L['kanca'][1][0] + .75, [0, 0, 1080, 1920], kutu(1.95, 560, 1000, 540, 860, 1), 2), 'bavul': (sc['bavul'][0], an['b1'], [0, 0, 1080, 1920], kutu(1.7, 600, 1200, 480, 872, 1), 2), 'soru': (sc['soru'][0], sc['logo'][0] + .5, kutu(2.9, 215, 1200, 400, 850, .92), None, 3)}
def kirp(b, pay):
    x, y, w, h = b; x0, y0 = max(0, int(x - pay)), max(0, int(y - pay)); return x0, y0, min(1080, int(x + w + pay) + 1), min(1920, int(y + h + pay) + 1)
hizli, yavas = net('realesr-animevideov3-x4'), net('realesrgan-x4plus')
for ad in sys.argv[2:] or SAHNE:
    a, b, g, d, kat = SAHNE[ad]; F = list(dict.fromkeys(k[i] for i in range(max(0, round(a * 30) - 1), min(len(k), round(b * 30) + 2)) if k[i][0] != 'y')); x0, y0, x1, y1 = kirp(g, 4); u0, v0, u1, v1 = kirp(d or g, 4); t = time.time()
    oku = lambda n: cv2.imread(f'{H}public/film/{n}.jpg')
    pl = oku(F[len(F) // 2]); p = pl[v0:v1, u0:u1]; doku = buyut(yavas, p) - buyut(hizli, p); doku -= alt(doku); print(ad, len(F), 'doku', round(time.time() - t), flush=True)
    kenar = np.zeros((v1 - v0, u1 - u0), np.float32); m = 40 if d else 0; kenar[m:(v1 - v0) - m or None, m:(u1 - u0) - m or None] = 1; kenar = cv2.GaussianBlur(kenar, (0, 0), 14) if d else kenar
    pb = cv2.GaussianBlur(p, (0, 0), 1.5).astype(np.float32); say = []
    for n in F:
        r = oku(n); c = r[y0:y1, x0:x1]; o = buyut(hizli, c); o += alt(cv2.resize(c, (o.shape[1], o.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32)) - alt(o)
        f = cv2.GaussianBlur(abs(cv2.GaussianBlur(r[v0:v1, u0:u1], (0, 0), 1.5).astype(np.float32) - pb).max(2), (0, 0), 2); w = np.exp(-(f / 9) ** 2) * kenar; say.append(w.mean()); w = cv2.resize(w, None, fx=4, fy=4)[..., None]
        yy, xx = (v0 - y0) * 4, (u0 - x0) * 4; o[yy:yy + w.shape[0], xx:xx + w.shape[1]] += doku * w
        o = cv2.resize(o.clip(0, 255), ((x1 - x0) * kat, (y1 - y0) * kat), interpolation=cv2.INTER_AREA); cv2.imwrite(f"{H}public/film/n/{n.replace('/', '_')}.jpg", (o + .5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, 0x111111])
    json.dump({n: [x0, y0, x1 - x0, y1 - y0] for n in F}, open(f'{H}src/net_{ad}.json', 'w')); print(ad, 'BITTI', round(time.time() - t), 'dokulu alan %', round(100 * np.mean(say)), flush=True)
