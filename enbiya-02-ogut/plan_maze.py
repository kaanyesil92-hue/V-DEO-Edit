"""Labirent ve gezgin planı -> src/maze.json
Dünya koordinatı = 1080x1920 kare. Hücre (c, r); yönler 0=K(yukarı) 1=D(sağ) 2=G(aşağı) 3=B(sol).
Duvar takip (sağ el) kuralı: sağ, düz, sol, geri sırasıyla dene."""
import json, math, os, random
from collections import deque

COLS, ROWS, PITCH, WALL = 9, 13, 104, 30
X0 = (1080 - COLS * PITCH) / 2
Y0 = 480
ENT_C = 4
DIRS = [(0, -1), (1, 0), (0, 1), (-1, 0)]
H = os.path.dirname(os.path.abspath(__file__))


def gen(seed):
    rnd = random.Random(seed)
    open_ = {(c, r): set() for c in range(COLS) for r in range(ROWS)}
    st = [(ENT_C, ROWS - 1)]; seen = {st[0]}
    while st:
        c, r = st[-1]
        nb = [(d, (c + dx, r + dy)) for d, (dx, dy) in enumerate(DIRS) if (c + dx, r + dy) in open_ and (c + dx, r + dy) not in seen]
        if not nb:
            st.pop(); continue
        d, n = rnd.choice(nb)
        open_[(c, r)].add(d); open_[n].add((d + 2) % 4)
        seen.add(n); st.append(n)
    return open_


def rh_walk(open_, exit_c, hand=1):
    """sağ el (hand=1) ile yürü; (hücre, yön) listesi döner. Çıkış: üst sıra exit_c'den yukarı."""
    cell, d = (ENT_C, ROWS - 1), 0
    seq = [(cell, d)]
    for _ in range(2000):
        if cell == (exit_c, 0):
            # çıkışa yönelebiliyor muyuz? (sağ el kuralına göre yukarı açık kabul)
            for turn in (hand, 0, -hand, 2):
                nd = (d + turn) % 4
                if nd == 0:
                    return seq + [(None, 0)]
                if nd in open_[cell]:
                    break
        for turn in (hand, 0, -hand, 2):
            nd = (d + turn) % 4
            if nd in open_[cell]:
                d = nd; dx, dy = DIRS[d]; cell = (cell[0] + dx, cell[1] + dy); seq.append((cell, d)); break
    raise RuntimeError('çıkış yok')


def bfs(open_, a, b):
    prev = {a: None}; q = deque([a])
    while q:
        u = q.popleft()
        if u == b: break
        for d in open_[u]:
            v = (u[0] + DIRS[d][0], u[1] + DIRS[d][1])
            if v not in prev: prev[v] = u; q.append(v)
    p = [b]
    while prev[p[-1]] is not None: p.append(prev[p[-1]])
    return p[::-1]


def subtree(open_, root, block):
    seen = {root, block}; q = [root]
    while q:
        u = q.pop()
        for d in open_[u]:
            v = (u[0] + DIRS[d][0], u[1] + DIRS[d][1])
            if v not in seen: seen.add(v); q.append(v)
    seen.discard(block); return seen


def ctr(c):
    return (X0 + (c[0] + 0.5) * PITCH, Y0 + (c[1] + 0.5) * PITCH)


def right(d):
    return DIRS[(d + 1) % 4]


def polyline(cells, o, start_pt=None, end_pt=None):
    """hücre dizisi -> sağa o kadar kaymış köşeli çizgi (dönüşlerde köşe, çıkmazda dolanma)."""
    ds = []
    for a, b in zip(cells, cells[1:]):
        ds.append(DIRS.index((b[0] - a[0], b[1] - a[1])))
    pts = []
    if start_pt: pts.append(start_pt)
    c0 = ctr(cells[0]); r0 = right(ds[0]) if ds else (0, 0)
    pts.append((c0[0] + r0[0] * o, c0[1] + r0[1] * o))
    for i in range(1, len(cells) - 1):
        cx, cy = ctr(cells[i]); d1, d2 = ds[i - 1], ds[i]
        if d1 == d2: continue
        if (d2 - d1) % 4 == 2:  # çıkmaz: ucu dolan
            f = DIRS[d1]; r1 = right(d1); push = 18
            pts.append((cx + r1[0] * o + f[0] * push, cy + r1[1] * o + f[1] * push))
            pts.append((cx - r1[0] * o + f[0] * push, cy - r1[1] * o + f[1] * push))
        else:
            r1, r2 = right(d1), right(d2)
            pts.append((cx + (r1[0] + r2[0]) * o, cy + (r1[1] + r2[1]) * o))
    cl = ctr(cells[-1]); rl = right(ds[-1]) if ds else (0, 0)
    pts.append((cl[0] + rl[0] * o, cl[1] + rl[1] * o))
    if end_pt: pts.append(end_pt)
    return pts


def timed(pts, t0, v, dwell=None):
    """noktalara zaman ver; dwell: {nokta_indeksi: bekleme}"""
    out = [[round(t0, 3), round(pts[0][0], 1), round(pts[0][1], 1)]]; t = t0
    for i in range(1, len(pts)):
        L = math.dist(pts[i - 1], pts[i]); t += L / v
        out.append([round(t, 3), round(pts[i][0], 1), round(pts[i][1], 1)])
        if dwell and i in dwell:
            t += dwell[i]; out.append([round(t, 3), round(pts[i][0], 1), round(pts[i][1], 1)])
    return out


def length(pts):
    return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))


def wander(open_, start, prev, steps, rnd, forbid, bias_up=0.6):
    """kestirmeci: yukarı meyilli rastgele yürüyüş, çıkış bölgesine giremez."""
    path = [start]; cur, pv = start, prev; seen = {start}
    for _ in range(steps):
        nb = []
        for d in open_[cur]:
            v = (cur[0] + DIRS[d][0], cur[1] + DIRS[d][1])
            if v in forbid or v == pv: continue
            nb.append((d, v))
        if not nb:
            if pv is None or pv in forbid: break
            cur, pv = pv, cur; path.append(cur); continue
        w = [(3.0 if d == 0 else 1.0) * (0.4 if v in seen else 1.0) * (1 + bias_up * (d == 0)) for d, v in nb]
        d, v = rnd.choices(nb, w)[0]
        pv, cur = cur, v; path.append(cur); seen.add(cur)
    return path


def plan():
    best = None
    for seed in range(1, 20000):
        for exit_c in (3, 4, 5):
            op = gen(seed)
            seq = rh_walk(op, exit_c)
            cells = [c for c, _ in seq if c is not None]
            n = len(cells)
            if not (34 <= n <= 50): continue
            sol = bfs(op, (ENT_C, ROWS - 1), (exit_c, 0))
            if len(sol) < 22: continue
            visited = set(cells)
            # sapma kavşağı: RH yolunun ~%69'unda, RH'nin hiç girmediği >=6 hücrelik bir dal
            for i in range(int(n * 0.58), int(n * 0.8)):
                c = cells[i]
                if c in sol[-3:]: continue
                for d in op[c]:
                    v = (c[0] + DIRS[d][0], c[1] + DIRS[d][1])
                    if v in (cells[i + 1], cells[i - 1]): continue
                    sub = subtree(op, v, c)
                    if 4 <= len(sub) <= 40 and (exit_c, 0) not in sub:
                        best = (seed, exit_c, op, cells, sol, i, d, v, sub); break
                if best: break
            if best: break
        if best: break
    seed, exit_c, op, cells, sol, ji, jd, jv, sub = best
    print('seed', seed, 'çıkış', exit_c, 'RH adım', len(cells), 'en kısa', len(sol), 'sapma', ji, cells[ji], '->', jv, 'dal', len(sub))

    ent_out = (ctr((ENT_C, ROWS - 1))[0], Y0 + ROWS * PITCH + 250)
    ex = ctr((exit_c, 0))
    rh_pts = polyline(cells, 16, start_pt=(ent_out[0] + 16, ent_out[1]), end_pt=(ex[0] + 16, Y0 - 60))
    L_rh = length(rh_pts)
    walkers = []
    # kazananlar
    for k, (t0, t1, stand) in enumerate([(6.3, 19.0, -54), (6.9, 19.6, 0), (7.5, 20.2, 54)]):
        pts = rh_pts + [(ex[0] + stand, Y0 - 120)]
        tk = timed(pts, t0, L_rh / (t1 - t0))
        walkers.append({'id': f'W{k + 1}', 'role': 'win', 'keys': tk, 'hug': 1})
    # dalgın: RH ile kavşağa kadar, sonra dala sapar
    pre_cells = cells[:ji + 1]
    pre = polyline(pre_cells + [jv], 16, start_pt=(ent_out[0] + 16, ent_out[1]))
    pre = pre[:-1]  # kavşak köşesine kadar
    rnd = random.Random(7)
    branch = [cells[ji]] + wander(op, jv, cells[ji], 40, rnd, set(), bias_up=0.0)
    # dalın içinde kal
    branch = [c for c in branch if c in sub or c == cells[ji]]
    post = polyline(branch, 4)
    L_pre = length(pre)
    t_dev = 15.4
    vD = L_pre / (t_dev - 6.6)
    keys = timed(pre, 6.6, vD)
    ext = timed(post, keys[-1][0] + 0.05, vD * 0.8, dwell={i: 0.6 for i in range(2, len(post), 3)})
    walkers.append({'id': 'D', 'role': 'distracted', 'keys': keys + ext, 'hug': 1, 'tDev': round(keys[-1][0], 3)})
    # kestirmeciler: her biri farklı bir çıkmaza "kestirme" sanarak gider, sonra yakın çıkmazlar arasında dolanır
    forbid = set(sol[-4:])
    dead = [c for c in op if len(op[c]) == 1 and c not in forbid and c != (ENT_C, ROWS - 1) and c not in sub]
    rr0 = random.Random(31)
    sol_set = set(sol)
    def leave_idx(c):  # en kısa yoldan ne kadar erken ayrılıyor
        p = bfs(op, (ENT_C, ROWS - 1), c)
        return next((i for i, x in enumerate(p) if x not in sol_set), len(p)), len(p)
    dead.sort(key=lambda c: (c[1], c[0]))
    early = sorted(dead, key=lambda c: leave_idx(c))
    targets = [early[0]]
    pool = [c for c in dead if c not in targets and len(bfs(op, (ENT_C, ROWS - 1), c)) >= 9]
    rr0.shuffle(pool)
    for c in pool:
        if len(targets) == 6: break
        if all(abs(c[0] - t[0]) + abs(c[1] - t[1]) >= 3 for t in targets): targets.append(c)
    for k, (t0, sp) in enumerate([(0.0, 1.5), (6.0, 1.0), (6.45, 0.95), (7.2, 1.05), (7.8, 0.9), (8.4, 1.0)]):
        rr = random.Random(100 + k * 13)
        path = bfs(op, (ENT_C, ROWS - 1), targets[k])
        cur = targets[k]
        while len(path) < 70:
            others = [d for d in dead if d != cur]
            others.sort(key=lambda d: len(bfs(op, cur, d)))
            nxt = others[rr.randint(0, 1)]
            seg = bfs(op, cur, nxt)
            if any(c in forbid for c in seg): nxt = others[2]; seg = bfs(op, cur, nxt)
            path += seg[1:]; cur = nxt
        o = rr.uniform(-8, 8)
        pts = polyline(path, o, start_pt=(ent_out[0] + o, ent_out[1] + (0 if k else 40)))
        v = L_rh / 12.7 * sp
        dw = {i: rr.uniform(0.4, 0.9) for i in range(3, len(pts), 4)}
        walkers.append({'id': f'L{k}', 'role': 'laugh', 'keys': timed(pts, t0, v, dw), 'hug': 0, 'target': targets[k]})

    walls = []  # açık olmayan kenarlar: dikey ve yatay duvar parçaları (dünya dikdörtgenleri)
    for c in range(COLS):
        for r in range(ROWS):
            x0, y0 = X0 + c * PITCH, Y0 + r * PITCH
            if 0 not in op[(c, r)] and not (r == 0 and c == exit_c):
                walls.append([x0, y0, x0 + PITCH, y0])
            if 3 not in op[(c, r)]:
                walls.append([x0, y0, x0, y0 + PITCH])
            if c == COLS - 1:
                walls.append([x0 + PITCH, y0, x0 + PITCH, y0 + PITCH])
            if r == ROWS - 1 and c != ENT_C:
                walls.append([x0, y0 + PITCH, x0 + PITCH, y0 + PITCH])
    jc = ctr(cells[ji]); dv = DIRS[jd]
    balloon = [round(jc[0] + dv[0] * PITCH * 0.5 + (-dv[1]) * 0, 1), round(jc[1] + dv[1] * PITCH * 0.5, 1)]
    out = {
        'grid': {'cols': COLS, 'rows': ROWS, 'pitch': PITCH, 'wall': WALL, 'x0': X0, 'y0': Y0, 'entC': ENT_C, 'exitC': exit_c},
        'walls': walls, 'walkers': walkers, 'rh': [[round(x, 1), round(y, 1)] for x, y in rh_pts],
        'junction': [round(jc[0], 1), round(jc[1], 1)], 'junctionDir': jd, 'balloon': balloon,
        'entrance': [round(ent_out[0], 1), round(ent_out[1], 1)], 'exit': [round(ex[0], 1), Y0],
    }
    json.dump(out, open(os.path.join(H, 'src', 'maze.json'), 'w'))
    print('D sapma anı', walkers[3]['tDev'], 'kazanan hızı', round(L_rh / 12.7), 'px/s')


if __name__ == '__main__':
    plan()
