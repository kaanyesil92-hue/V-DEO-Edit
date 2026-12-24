from kagit import *
def kisi(k, x, y, s, mont='#1F3F66', atki='#F0DDB4', bere='#C0562B', kol='yan', pant='#2B2A33', cizme='#5B3722'):
    """arkadan görünen kişi (yüz yok). x: orta, y: ayak tabanı, s: boy ölçeği (1 = 600 px)"""
    T = lambda P: np.asarray(P, float) * s + [x, y]; p = lambda P, c, c2=None, **e: k.parca(T(P), c, c2, **{**dict(yirt=1.3, kenar=2.6, gk=5, gm=5), **e})
    for a in (-1, 1):
        p(smooth([[a * 8, -215], [a * 74, -215], [a * 66, -60], [a * 18, -60]], True, 6), pant, kar(pant, '#000', .3)); p(smooth([[a * 12, -78], [a * 68, -78], [a * 72, -10], [a * 88, 0], [a * 8, 0]], True, 6), cizme, kar(cizme, '#000', .35))
    if kol == 'yan':
        for a in (-1, 1): p(smooth([[a * 78, -432], [a * 118, -400], [a * 134, -290], [a * 128, -205], [a * 96, -200], [a * 88, -300]], True, 8), kar(mont, '#fff', .04 if a < 0 else 0), kar(mont, '#050A12', .3))
    if kol == 'yukari':   # sağ kol şemsiyede
        p(smooth([[-78, -432], [-118, -400], [-134, -290], [-128, -205], [-96, -200], [-88, -300]], True, 8), kar(mont, '#fff', .06), kar(mont, '#050A12', .3)); p(smooth([[70, -440], [112, -420], [150, -450], [140, -540], [104, -545], [92, -480]], True, 8), mont, kar(mont, '#050A12', .3)); p(elips(122, -556, 20, 22), '#E2B08A')
    if kol == 'bas':     # iki kol başın üstünde
        for a in (-1, 1): p(smooth([[a * 70, -440], [a * 122, -440], [a * 158, -530], [a * 112, -622], [a * 82, -612], [a * 108, -530]], True, 8), kar(mont, '#fff', .05 if a < 0 else 0), kar(mont, '#050A12', .3)); p(elips(a * 92, -624, 20, 18), '#E2B08A')
    p(smooth([[-58, -462], [58, -462], [100, -420], [104, -300], [122, -165], [60, -150], [-60, -150], [-122, -165], [-104, -300], [-100, -420]], True, 8), kar(mont, '#fff', .10), kar(mont, '#050A12', .22))
    p([[10, -450], [96, -415], [100, -300], [116, -168], [30, -155]], kar(mont, '#050A12', .18), kar(mont, '#050A12', .38), kenar=0, golge=.12, icer=True); p([[-3, -300], [3, -300], [5, -152], [-5, -152]], kar(mont, '#050A12', .6), kenar=0, golge=0, icer=True); p([[-92, -282], [92, -282], [96, -258], [-96, -258]], kar(mont, '#050A12', .35), kenar=1.5, golge=.25, icer=True)
    p(smooth([[-50, -540], [50, -540], [54, -500], [38, -462], [-38, -462], [-54, -500]], True, 8), '#3A241A'); p(smooth([[-60, -528], [-58, -585], [-30, -628], [0, -638], [30, -628], [58, -585], [60, -528]], True, 8), kar(bere, '#FFE0B0', .12), kar(bere, '#200A05', .25)); p([[-64, -548], [64, -548], [66, -520], [-66, -520]], kar(bere, '#200A05', .2), kenar=2)
    if atki: p(smooth([[-66, -488], [0, -474], [66, -488], [74, -452], [0, -434], [-74, -452]], True, 8), atki, kar(atki, '#7A5A2A', .25))
    return k
def atki_uc(ad, c='#F0DDB4'):
    """rüzgârda sallanan atkı ucu: bağlantı noktası (540,900), sola uzanır"""
    for i, (u, e) in enumerate(((250, -30), (210, 46))):
        k = Katman(f'{ad}{i}', 90 + i); P = np.array([[540, 888], [540 - u * .35, 880 + e * .2], [540 - u * .7, 905 + e * .6], [540 - u, 890 + e], [540 - u - 8, 926 + e], [540 - u * .7, 944 + e * .6], [540 - u * .35, 918 + e * .2], [540, 922]]); k.parca(smooth(P, True, 8), c, kar(c, '#7A5A2A', .2), yirt=1.2, kenar=2.6, gk=5, gm=5)
        for t in range(5): k.parca([[540 - u - 4, 893 + e + t * 7], [540 - u - 34, 890 + e + t * 9], [540 - u - 4, 898 + e + t * 7]], c, yirt=.6, kenar=0, golge=.2, gk=2, gm=2)
        k.kaydet()
