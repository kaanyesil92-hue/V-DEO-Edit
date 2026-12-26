"""Sokak v5'in hareketli kareleri; zamanlar src/score.json'dan. python sokak_v5_film.py MOD CIKTI_KLASORU [EKRAN.png] [ilk son]
yol: ön camdan sokak, iki tur (kaput dahil) · ic: arabanın içi, saydam zemin, 9 direksiyon açısı (c00..c08.png) · sor: amca tarif eder, araba tek başına gider · dukkan: çiçekçiye varış 0-35, salınım döngüsü 100-159"""
import sys, os, json, time
FM, FO = sys.argv[1:3]; ARG = sys.argv[3:]; 
EKR = ARG.pop(0) if ARG and ARG[0].endswith('.png') else ''; sys.argv = [sys.argv[0], {'yol': 'ic', 'ic': 'ic', 'sor': 'sor', 'dukkan': 'dukkan'}[FM], 'YOK', EKR]
from sokak_v5 import *
S_ = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/../src/score.json')); K, SC = S_['K'], S_['scenes']
os.makedirs(FO, exist_ok=True); r.use_persistent_data = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95
yum = lambda t: (lambda q: q * q * (3 - 2 * q))(min(1., max(0., t)))
def bos(ad, yer=(0, 0, 0)): e = bpy.data.objects.new(ad, None); C.objects.link(e); e.location = yer; return e
def bagla(o, e): bpy.context.view_layer.update(); m = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = m
def cizgi(kareler, kur, ad='k{:03d}.jpg'):
    a, b = (int(q) for q in ARG[:2]) if len(ARG) > 1 else (0, 10 ** 6)
    for k in kareler[::int(os.environ.get('ADIM', 1))]:
        p = f'{FO}/{ad.format(k)}'
        if not a <= k < b or os.path.exists(p): continue
        t0 = time.time(); kur(k); r.filepath = p; bpy.ops.render.render(write_still=True); print('kare', k, round(time.time() - t0, 1), flush=True)
def blur(): r.use_motion_blur = True; r.motion_blur_shutter = .4

if FM in ('yol', 'ic'):
    for yan in (-1, 1):   # sokak geriye doğru uzar (başlangıç için)
        y = -3.6
        for i in (-1, -2, -3, -4): y -= ev(yan, i, y, True)
    R_ = bos('rig'); kok = [o for o in [sc.camera] + ICO if o.parent is None]
    for o in kok: bagla(o, R_)
if FM == 'yol':
    ic_ = set(ICO) - {KAPUT}
    for o in ic_: o.hide_render = True
    BB, MB = SC['biz'][0], SC['meal'][0]; U0, UC, U1 = BB - .30, K['biz'][4] - .30, MB + .36; n1 = round((UC - U0) * 30); n2 = round((U1 - UC) * 30)
    def hizli(t): return -10.5 + 12.6 * (t / (UC - U0))            # 1. tur: amcanın yanından geçip gider
    y2 = [-5.1]                                              # 2. tur: yaklaşırken yavaşlar, tam yanında duraksar, sonra soramadan gider
    for k in range(n2 + 2): t = UC + k / 30; h = 3.9 * (1 - yum((t - UC - .55) / 1.15)) + .30 * yum((t - UC - .8) / .6) + 4.2 * yum((t - K['biz'][8] - .15) / 1.0); y2.append(y2[-1] + h / 30)
    print('tur kareleri', n1, n2, 'ikinci tur yolu', [round(q, 2) for q in y2[::12]], flush=True)
    json.dump({'n1': n1, 'n2': n2}, open(FO + '/yol.json', 'w'))
    blur()
    def kur(k):
        f = (lambda q: hizli(q / 30)) if k < 100 else (lambda q: y2[max(0, min(len(y2) - 1, q - 100))])
        for d in (-1, 0, 1): R_.location = (.03 * math.sin(f(k + d) * .5), f(k + d), 0); R_.keyframe_insert('location', frame=k + 1 + d)
        sc.frame_set(k + 1)
    r.use_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0, 1, .42, .93   # altını torpido, üstünü tavan örter
    assert n1 < 100; cizgi([*range(n1), *range(100, 100 + n2)], kur)
if FM == 'ic':
    for o in C.objects:
        if o not in ICO and o.type == 'MESH' and o.parent not in (D, *ICO): o.visible_camera = False
    KAPUT.visible_camera = False
    for o in D.children: o.visible_camera = True
    r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; w0 = bos('dir', m_); ek_ = Vector(np.cross(u_, v_))
    bpy.context.view_layer.update()
    for o in DIR: m = o.matrix_world.copy(); o.parent = w0; o.matrix_parent_inverse = w0.matrix_world.inverted(); o.matrix_world = m
    from mathutils import Quaternion
    w0.rotation_mode = 'QUATERNION'; bagla(w0, R_)
    def kur(k): w0.rotation_quaternion = Quaternion(ek_, math.radians((k - 4) * 1.6)); sc.frame_set(1)
    cizgi([*range(9)], kur, 'c{:02d}.png')
if FM == 'sor':
    B0 = SC['sorar'][0] - .30; TB = K['sorar'][3] - .10; n = round((TB - B0) * 30) + 1; print('sor kareleri', n, flush=True); t_ = lambda k: B0 + k / 30
    # kol: aşağıdan işaret etmeye; ara duruşların noktaları bir kez hesaplanır
    U0_, L0_ = np.array([.16, .05, -.98]), np.array([.06, .42, -.90]); U1_, L1_ = (np.array(q) for q in ((.62, .76, .06), (.50, .82, .26))); ADLAR = ('outfit', 'shoes', 'hair', 'ten'); sira = lambda e: [next(o for o in e.children if o.name.startswith(a)) for a in ADLAR]; ana = sira(e_); DUR = []
    for i in range(15):
        w = yum(i / 14); q = lambda a, b, y: nrm(nrm(a) * (1 - w) + nrm(b) * w + np.array([.18, .35, 0]) * math.sin(math.pi * w) * y); P = dict(AMCA); P['upperarm01.R'] = ('yon', MH(*q(U0_, U1_, .4))); P['lowerarm01.R'] = ('yon', MH(*q(L0_, L1_, 1.)))
        for f in range(2, 6): P[f'finger{f}-1.R'] = ('don', nrm(np.array(MH(1, 0, 0))), 0 if f == 2 else -30 - 45 * w); P[f'finger{f}-2.R'] = ('don', nrm(np.array(MH(1, 0, 0))), -20 * (1 - w) if f == 2 else -30 - 60 * w)
        once = set(C.objects); g_ = insan('old', 'outfit_male_casualsuit05.pack', 'hair_short04.pack', P, kilo=.4, giysi_m=doku('amca.jpg', 'amca_n.jpg', .9))[0]; V = []
        for o in sira(g_): c = np.zeros(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', c); V.append(c)
        DUR.append(V)
        for o in [o for o in C.objects if o not in once]: bpy.data.objects.remove(o)
    print([len(o.data.vertices) * 3 for o in ana], [len(c) for c in DUR[0]], flush=True); assert [len(o.data.vertices) * 3 for o in ana] == [len(c) for c in DUR[0]]
    TS, TT, TA = K['sorar'][0], K['sorar'][1], K['sorar'][2]; OK0 = np.array([v.co[:] for v in OKM.data.vertices]); y0 = .55
    def car(t): a = min(0, (t - (TS - .12))); g = max(0, t - (TA - .02)); return y0 - 2.6 * a * a - 1.2 * abs(a) ** 1.5 + 2.9 * g * g + .9 * g ** 3
    blur()
    def kur(k):
        t = t_(k); i = round(14 * yum((t - TS + .02) / .52))
        for o, c in zip(ana, DUR[i]): o.data.vertices.foreach_set('co', c); o.data.update()
        for d in (-1, 0, 1): y = car(t + d / 30); ARB.location = (-1.18 + .30 * max(0, y - 2.2) ** 1.2 * .5, y, 0); ARB.rotation_euler = (0, 0, .02 - .06 * yum((y - 1.6) / 2)); ARB.keyframe_insert('location', frame=k + 1 + d); ARB.keyframe_insert('rotation_euler', frame=k + 1 + d)
        g = yum((t - TT + .08) / .62); L_ = OK0[3][1] - OK0[0][1]; bas = OK0[0][1]   # ok, dipten uca büyür
        V = OK0.copy(); V[:, 1] = bas + (OK0[:, 1] - bas) * g; b_ = V[3][1] - (OK0[3][1] - OK0[2][1]) * min(1, g * 1.4)
        for j in (1, 2, 4, 5): V[j][1] = max(bas, b_)
        OKM.data.vertices.foreach_set('co', V.ravel()); OKM.data.update(); OKM.hide_render = g < .02
        FREN.b.inputs['Emission Strength'].default_value = .4 + 3.0 * (yum((t - TS + .7) / .2) - yum((t - TA + .1) / .15)); sc.frame_set(k + 1)
    cizgi([*range(n)], kur)
if FM == 'dukkan':
    CAM = sc.camera; c0 = np.array(CAM.location); blur()
    def salla(k):   # çiçekler rüzgârda; 60 karede tam döngü
        w = 2 * math.pi * k / 60
        for o, co, h in SALLA: V = co.copy(); f = np.clip(co[:, 2] - h, 0, None); V[:, 0] += f * .055 * np.sin(w + co[:, 1] * 2.2) ; V[:, 1] += f * .035 * np.sin(2 * w + co[:, 0] * 3); o.data.vertices.foreach_set('co', V.ravel()); o.data.update()
    def kur(k):
        i = k if k < 100 else 36 + k - 100
        for d in (-1, 0, 1): u = min(1, max(0, (i + d) / 36)); CAM.location = Vector(c0 + np.array([-.15, -3.4, .10]) * (1 - u) ** 2.4); CAM.keyframe_insert('location', frame=k + 1 + d)
        salla((i - 36) % 60); sc.frame_set(k + 1)
    cizgi([*range(36), *range(100, 160)], kur)
