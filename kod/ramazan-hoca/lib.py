import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

FONTS = '/tmp/claude-0/-home-user-V-DEO-Edit/9b6916a1-7e90-545b-9908-21082d0f8b28/scratchpad/fonts/expo/package/'
WEIGHTS = ['Montserrat_900Black', 'Montserrat_800ExtraBold', 'Montserrat_700Bold']


def font(w, size):
    return ImageFont.truetype(FONTS + w + '.ttf', size)


def render(text, w, size, origin=(0, 0), canvas=None):
    """Render text with left-baseline anchor at origin on a float alpha canvas."""
    H, W = canvas
    im = Image.new('L', (W, H))
    ImageDraw.Draw(im).text(origin, text, font=font(w, size), fill=255, anchor='ls')
    return np.asarray(im, np.float32) / 255.


def ink_map(crop, cb, ct, resid=70.0):
    """Per-pixel coverage of text colour ct over background cb."""
    d = crop.astype(np.float32) - cb
    v = (ct - cb).astype(np.float32)
    k = (d @ v) / (v @ v)
    r = np.linalg.norm(d - k[..., None] * v, axis=-1)
    k = np.clip(k, 0, 1.2)
    k[r > resid * np.maximum(k, 0.3)] = 0
    return k


def border_bg(crop):
    b = np.concatenate([crop[0], crop[-1], crop[:, 0], crop[:, -1]])
    return np.median(b, 0).astype(np.float32)


def bbox(m):
    ys, xs = np.nonzero(m)
    if len(ys) == 0:
        return None
    return np.array([xs.min(), ys.min(), xs.max() + 1, ys.max() + 1], np.float32)


class Target:
    """Text item tracked through its window.

    mode 'replace': erase old text, draw new text.  mode 'accent': draw only
    the pixels new text adds over the old (circumflexes)."""

    def __init__(self, name, t0, t1, box, old, new, mode, static_frame,
                 ct=None, mult=1.0, pivot=None, exclude=None, color=None, letters=None, fit_box=None, no_erase=False):
        self.name, self.t0, self.t1, self.box = name, t0, t1, box
        self.old, self.new, self.mode = old, new, mode
        self.mult, self.pivot, self.exclude = mult, pivot, exclude
        self.no_erase = no_erase
        self.fit_box = fit_box or box
        x0, y0, x1, y1 = box
        crop = static_frame[y0:y1, x0:x1].astype(np.float32)
        self.cb_static = border_bg(crop)
        if ct is None:
            dist = np.linalg.norm(crop - self.cb_static, axis=-1)
            thr = np.percentile(dist, 99.0)
            ct = np.median(crop[dist >= thr * 0.97], 0)
        self.ct = np.array(ct, np.float32)
        self.color = np.array(color if color is not None else self.ct, np.float32)
        ink = self.ink(crop, self.cb_static)
        self.p99 = np.percentile(ink[ink > 0.05], 99) if (ink > 0.05).any() else 1
        self.sb = bbox(ink > 0.5 * self.p99)
        if mode == 'accent_x':
            self.accent_x(ink.shape, letters)
        elif fit_box is None:
            self.fit(ink)
        else:
            track_sb = self.sb
            fx0, fy0, fx1, fy1 = fit_box
            fc = static_frame[fy0:fy1, fx0:fx1].astype(np.float32)
            fink = ink_map(fc, border_bg(fc), self.ct)
            self.sb = bbox(fink > 0.5 * self.p99)
            self.fit(fink)
            self.sb = track_sb

    def accent_x(self, shape, letters):
        """letters: list of (char, x0, x1, cap_top, base) in absolute coords."""
        h, w = shape
        pad = 400
        H, W = h + 2 * pad, w + 2 * pad
        lay = np.zeros((H, W), np.float32)
        bx, by = self.box[0], self.box[1]
        wt = WEIGHTS[0]
        for ch, x0, x1, top, base in letters:
            cap = base - top
            # size so that cap height matches
            f = font(wt, 100)
            _, t, _, _ = f.getbbox('H', anchor='ls')
            size = 100 * cap / (-t)
            acc = {'U': 'Û', 'A': 'Â'}[ch]
            cw = int(size * 2)
            a1 = render(acc, wt, size, (size * .4, size * 1.2), (int(size * 1.6), cw))
            a0 = render(ch, wt, size, (size * .4, size * 1.2), (int(size * 1.6), cw))
            d = np.clip(a1 - a0, 0, 1)
            lb = bbox(a0 > 0.5)
            ox = (x0 + x1) / 2 - (lb[0] + lb[2]) / 2 - bx + pad
            oy = base - size * 1.2 - by + pad
            ix, iy = int(round(ox)), int(round(oy))
            lay[iy:iy + d.shape[0], ix:ix + d.shape[1]] = np.maximum(lay[iy:iy + d.shape[0], ix:ix + d.shape[1]], d)
        self.layer, self.lx, self.ly = lay, bx - pad, by - pad
        print(f'[{self.name}] accent_x {len(letters)} letters')

    def ink(self, crop, cb):
        k = ink_map(crop, cb, self.ct)
        if self.exclude is not None:
            ex0, ey0, ex1, ey1 = self.exclude
            k[ey0:ey1, ex0:ex1] = 0
        return k

    def fit(self, ink):
        """Find font weight/size/baseline that reproduce the old text."""
        sb = self.sb
        tw, th = sb[2] - sb[0], sb[3] - sb[1]
        best = None
        h, w = ink.shape
        for wt in WEIGHTS:
            f0 = font(wt, 100)
            l, t, r, b = f0.getbbox(self.old, anchor='ls')
            est = 100 * tw / (r - l)
            for size in np.arange(est * 0.93, est * 1.07, 0.25):
                f = font(wt, size)
                l, t, r, b = f.getbbox(self.old, anchor='ls')
                cw, ch = int(r - l + 40), int(b - t + 40)
                a = render(self.old, wt, size, (20 - l, 20 - t), (ch, cw))
                rb = bbox(a > 0.5)
                if rb is None:
                    continue
                if abs((rb[2] - rb[0]) - tw) > 2 or abs((rb[3] - rb[1]) - th) > 3:
                    continue
                ox = int(round(sb[0] - rb[0]))
                oy = int(round(sb[1] - rb[1]))
                # compare on static crop
                ref = np.zeros_like(ink)
                ys0, xs0 = max(oy, 0), max(ox, 0)
                ys1, xs1 = min(oy + ch, h), min(ox + cw, w)
                ref[ys0:ys1, xs0:xs1] = a[ys0 - oy:ys1 - oy, xs0 - ox:xs1 - ox]
                err = np.abs(np.clip(ink / self.p99, 0, 1) - ref).mean()
                if best is None or err < best[0]:
                    best = (err, wt, size, (ox + 20 - l, oy + 20 - t))
        assert best, f'fit failed {self.name}'
        self.err, self.wt, self.size, self.origin = best
        print(f'[{self.name}] fit {self.wt} size={self.size:.2f} err={self.err:.3f} bbox={self.sb}')
        self.build_layer(ink.shape)

    def build_layer(self, shape):
        h, w = shape
        pad = 400
        H, W = h + 2 * pad, w + 2 * pad
        ox, oy = self.origin
        bx, by = self.fit_box[0], self.fit_box[1]
        if self.mode == 'accent':
            a_new = render(self.new, self.wt, self.size, (ox + pad, oy + pad), (H, W))
            a_old = render(self.old, self.wt, self.size, (ox + pad, oy + pad), (H, W))
            self.layer, self.lx, self.ly = np.clip(a_new - a_old, 0, 1), bx - pad, by - pad
            return
        m = self.mult
        base = by + oy
        cx = bx + (self.sb[0] + self.sb[2]) / 2
        if self.pivot is not None:
            px, py = self.pivot
            base = py + (base - py) * m
            cx = px + (cx - px) * m
        size = self.size * m
        f = font(self.wt, size)
        l, t, r, b = f.getbbox(self.new, anchor='ls')
        CW, CH = int(r - l + 200), int(b - t + 200)
        a = render(self.new, self.wt, size, (100 - l, 100 - t), (CH, CW))
        ib = bbox(a > 0.5)
        icx = (ib[0] + ib[2]) / 2
        self.layer = a
        self.lx = cx - icx
        self.ly = base - (100 - t)

    def track(self, frame):
        x0, y0, x1, y1 = self.box
        crop = frame[y0:y1, x0:x1].astype(np.float32)
        cb = border_bg(crop)
        ink = self.ink(crop, cb)
        if not (ink > 0.05).any():
            return None
        p = np.percentile(ink[ink > 0.05], 99)
        alpha = min(1.0, p / self.p99)
        if alpha < 0.04:
            return None
        b = bbox(ink > 0.5 * p)
        if b is None:
            return None
        sw = (b[2] - b[0]) / (self.sb[2] - self.sb[0])
        sh = (b[3] - b[1]) / (self.sb[3] - self.sb[1])
        s = sw
        if abs(sw - sh) > 0.08:   # partial reveal or clutter: trust height
            s = sh
        if abs(s - 1) < 0.015:
            s = 1.0
        cs = (self.sb[:2] + self.sb[2:]) / 2
        cf = (b[:2] + b[2:]) / 2
        return dict(alpha=alpha, s=s, cs=cs, cf=cf, bbox=b, cb=cb, ink=ink, crop=crop)

    def apply(self, frame, st):
        x0, y0, x1, y1 = self.box
        crop = st['crop'].copy()
        if self.mode == 'replace' and not self.no_erase:
            crop = erase(crop, st['ink'], st['bbox'])
            frame[y0:y1, x0:x1] = np.clip(crop, 0, 255).astype(np.uint8)
        s = st['s']
        cs = st['cs'] + np.array([x0, y0]); cf = st['cf'] + np.array([x0, y0])
        lb = bbox(self.layer > 0.01)
        if lb is None:
            return frame
        corners = np.array([[lb[0] + self.lx, lb[1] + self.ly], [lb[2] + self.lx, lb[3] + self.ly]])
        fc = (corners - cs) * s + cf
        u0, v0 = np.floor(fc[0] - 6).astype(int); u1, v1 = np.ceil(fc[1] + 6).astype(int)
        u0, v0 = max(u0, 0), max(v0, 0); u1, v1 = min(u1, frame.shape[1]), min(v1, frame.shape[0])
        if u1 <= u0 or v1 <= v0:
            return frame
        w, h = u1 - u0, v1 - v0
        a = 1 / s
        # frame (u0+i, v0+j) -> static p = (u - cf)/s + cs -> layer p - (lx,ly)
        cx = (u0 - cf[0]) / s + cs[0] - self.lx
        cy = (v0 - cf[1]) / s + cs[1] - self.ly
        img = Image.fromarray((self.layer * 255).astype(np.uint8))
        warped = img.transform((w, h), Image.AFFINE, (a, 0, cx, 0, a, cy), resample=Image.BICUBIC)
        lay = np.asarray(warped, np.float32)[..., None] / 255. * st['alpha']
        reg = frame[v0:v1, u0:u1].astype(np.float32)
        frame[v0:v1, u0:u1] = np.clip(reg * (1 - lay) + self.color * lay, 0, 255).astype(np.uint8)
        return frame


def erase(crop, ink, b, pad=7):
    """Remove text by interpolating each row between columns left/right of it."""
    h, w = ink.shape
    m = ndi.binary_dilation(ink > 0.02, iterations=pad)
    bx = bbox(m)
    if bx is None:
        return crop
    xa = int(max(bx[0] - 2, 0)); xb = int(min(bx[2] + 1, w - 1))
    ya = int(max(bx[1], 0)); yb = int(min(bx[3], h))
    L = crop[ya:yb, max(xa - 3, 0):xa + 1].mean(1)
    R = crop[ya:yb, xb:min(xb + 4, w)].mean(1)
    t = np.linspace(0, 1, xb - xa + 1)[None, :, None]
    fill = L[:, None] * (1 - t) + R[:, None] * t
    reg = crop[ya:yb, xa:xb + 1]
    mm = m[ya:yb, xa:xb + 1][..., None].astype(np.float32)
    mm = ndi.gaussian_filter(mm, (1.5, 1.5, 0))
    crop[ya:yb, xa:xb + 1] = reg * (1 - mm) + fill * mm
    return crop
