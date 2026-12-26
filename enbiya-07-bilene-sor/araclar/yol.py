"""Sokaktaki yürüyüşün kamera yolu (src/score.json zamanlarından): out/yol_aralik.json, out/yol_kapali.json (kare başına [x, y, z]) ve src/sokak.json (kurgu için anlar)."""
import json, math, os
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = json.load(open(H + '/src/score.json')); SC, K, L = S['scenes'], S['K'], S['L']; os.makedirs(H + '/out', exist_ok=True)
e = lambda u: max(0, min(1, u)); sm = lambda u: e(u) ** 2 * (3 - 2 * e(u)); fr = lambda t: round(t * 30)
Y0 = fr(SC['sokak'][0]) - 12; Y1 = fr(L['sokak'][0][1] + .30); G0 = fr(SC['kapi'][0]); G1 = fr(K['kapi'][4] + .30); I0 = fr(SC['ok'][0] - 1.0); I1 = fr(K['ok'][1] + .15)
def yur(f):   # sokağa girer, duvarın önünde durur; adım salınımı durunca söner
    u = (f - Y0) / (Y1 - Y0); q = 1 - (1 - u) ** 1.75; d = 4.7 * q; g = min(1, (1 - u) * 4) * min(1, .4 + u * 4); a = math.pi * d / .74; return [.022 * math.sin(a) * g, -4.3 + d, 1.55 + .020 * (abs(math.sin(a)) - .6) * g]
A = [yur(f) for f in range(Y0, Y1 + 1)]; n = G1 - G0; B = [[.012 * math.sin(math.pi * k / n * 2) * math.sin(math.pi * k / n), .4 - .4 * sm(k / n), 1.55 + .010 * math.sin(math.pi * k / n * 2) ** 2] for k in range(n + 1)]
m = I1 - I0; Cc = [[.010 * math.sin(math.pi * k / m * 2) * math.sin(math.pi * k / m), .9 * sm(k / m), 1.55 + .010 * math.sin(math.pi * k / m * 2) ** 2] for k in range(m + 1)]
json.dump(A + B, open(H + '/out/yol_aralik.json', 'w')); json.dump(Cc, open(H + '/out/yol_kapali.json', 'w')); json.dump({'Y0': Y0, 'Y1': Y1, 'G0': G0, 'G1': G1, 'I0': I0, 'I1': I1, 'ky': [round(c[1], 4) for c in Cc]}, open(H + '/src/sokak.json', 'w')); print(len(A), len(B), len(Cc), Y0 / 30, Y1 / 30, G0 / 30, G1 / 30, I0 / 30, I1 / 30)
