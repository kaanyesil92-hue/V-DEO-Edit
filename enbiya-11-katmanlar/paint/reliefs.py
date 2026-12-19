"""Göbekli Tepe kabartmaları (kabartma maskesi olarak çizilir; ışık onu oyma gibi gösterir).
Şekiller yerel 100x100 kutuda; place() ile dünyaya taşınır."""
import math
from core import P, draw


def _tf(pts, x, y, s, flip=False, rot=0.0):
    out = []
    ca, sa = math.cos(rot), math.sin(rot)
    for px, py in pts:
        if flip: px = 100 - px
        px -= 50; py -= 50
        rx, ry = px * ca - py * sa, px * sa + py * ca
        out.append(P(x + rx * s / 100, y + ry * s / 100))
    return out


def _ell(d, cx, cy, rx, ry, x, y, s, flip, rot, n=28):
    pts = [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]
    d.polygon(_tf(pts, x, y, s, flip, rot), fill=255)


def fox(m, x, y, s, flip=False, rot=0.0):
    """koşan tilki, kuyruk yukarı (Göbekli'de sık görülen biçim)."""
    d = draw(m)
    _ell(d, 50, 52, 27, 11, x, y, s, flip, rot)
    d.polygon(_tf([(26, 50), (14, 40), (4, 26), (2, 18), (10, 22), (18, 34), (30, 44)], x, y, s, flip, rot), fill=255)  # kuyruk
    d.polygon(_tf([(70, 44), (80, 40), (84, 30), (87, 38), (98, 47), (99, 51), (86, 55), (74, 58)], x, y, s, flip, rot), fill=255)  # baş, kulak, burun
    for lx, dx in ((32, -6), (40, 4), (62, -4), (70, 6)):
        d.polygon(_tf([(lx - 3, 58), (lx + 3, 58), (lx + dx + 2, 78), (lx + dx - 3, 78)], x, y, s, flip, rot), fill=255)


def boar(m, x, y, s, flip=False, rot=0.0):
    d = draw(m)
    _ell(d, 48, 52, 30, 15, x, y, s, flip, rot)
    d.polygon(_tf([(20, 44), (34, 30), (52, 28), (70, 36), (78, 46)], x, y, s, flip, rot), fill=255)  # sırt kamburu
    for i in range(9):  # yeleler
        bx = 26 + i * 5.5
        d.polygon(_tf([(bx - 2, 34 - (i % 2)), (bx + 1, 22 + (i % 3) * 2), (bx + 3, 33)], x, y, s, flip, rot), fill=255)
    d.polygon(_tf([(72, 40), (90, 46), (99, 54), (98, 60), (86, 62), (74, 62)], x, y, s, flip, rot), fill=255)  # baş+burun
    d.polygon(_tf([(88, 58), (94, 50), (95, 53), (91, 60)], x, y, s, flip, rot), fill=255)  # azı dişi
    d.polygon(_tf([(76, 40), (80, 30), (83, 41)], x, y, s, flip, rot), fill=255)  # kulak
    for lx in (28, 38, 60, 70):
        d.polygon(_tf([(lx - 3, 62), (lx + 3, 62), (lx + 3, 78), (lx - 3, 78)], x, y, s, flip, rot), fill=255)


def vulture(m, x, y, s, flip=False, rot=0.0):
    """akbaba: açık kanat, kancalı gaga."""
    d = draw(m)
    _ell(d, 50, 55, 12, 20, x, y, s, flip, rot)
    d.polygon(_tf([(42, 44), (20, 30), (2, 30), (8, 38), (2, 44), (10, 48), (4, 54), (16, 56), (12, 62), (40, 62)], x, y, s, flip, rot), fill=255)
    d.polygon(_tf([(58, 44), (80, 30), (98, 30), (92, 38), (98, 44), (90, 48), (96, 54), (84, 56), (88, 62), (60, 62)], x, y, s, flip, rot), fill=255)
    _ell(d, 52, 31, 6, 6, x, y, s, flip, rot)
    d.polygon(_tf([(56, 29), (64, 33), (60, 38), (58, 34)], x, y, s, flip, rot), fill=255)
    d.polygon(_tf([(44, 72), (50, 92), (56, 72)], x, y, s, flip, rot), fill=255)


def snake(m, x, y, s, flip=False, rot=0.0, n=3):
    """aşağı inen yılanlar (dikey dalgalı)."""
    d = draw(m)
    for k in range(n):
        ox = 25 + k * 25
        pts = [(ox + 7 * math.sin(i * 0.55 + k), 8 + i * 4.2) for i in range(21)]
        d.line(_tf(pts, x, y, s, flip, rot), fill=255, width=max(2, int(s * 0.07 * 1.25)))
        hx, hy = pts[-1]
        d.polygon(_tf([(hx - 5, hy - 2), (hx + 5, hy - 2), (hx, hy + 8)], x, y, s, flip, rot), fill=255)


def arms(m, x0, x1, ytop, ybelt, s=1.0):
    """merkez dikilitaşlarda insan kolları, eller ve kemer (P18 benzeri)."""
    d = draw(m)
    w = 11 * s
    # kollar: yanlardan aşağı, sonra öne doğru dirsek
    for side in (0, 1):
        ex = x0 + w if side == 0 else x1 - w
        d.line([P(ex, ytop), P(ex, ybelt - 70 * s)], fill=255, width=int(w * 1.25))
        hx = (x0 + x1) / 2 + (-26 * s if side == 0 else 26 * s)
        d.line([P(ex, ybelt - 70 * s), P(hx, ybelt - 40 * s)], fill=255, width=int(w * 1.25))
        for f in range(5):  # parmaklar
            fx = hx + (-1 if side == 0 else 1) * (f * 5 * s - 8 * s)
            d.line([P(fx, ybelt - 42 * s), P(fx + (3 if side == 0 else -3) * s, ybelt - 22 * s)], fill=255, width=max(2, int(3.5 * s * 1.25)))
    d.rectangle([P(x0 + 2, ybelt - 12 * s), P(x1 - 2, ybelt + 6 * s)], fill=255)  # kemer
    for k in range(6):  # kemer süsü
        bx = x0 + (k + 0.5) * (x1 - x0) / 6
        d.polygon([P(bx - 6 * s, ybelt - 8 * s), P(bx + 6 * s, ybelt - 8 * s), P(bx, ybelt + 2 * s)], fill=0)
    # tilki postu peştamal
    cx = (x0 + x1) / 2
    d.polygon([P(cx - 20 * s, ybelt + 6 * s), P(cx + 20 * s, ybelt + 6 * s), P(cx + 12 * s, ybelt + 110 * s), P(cx, ybelt + 130 * s), P(cx - 12 * s, ybelt + 110 * s)], fill=255)
