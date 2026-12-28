"""v4 sahneleri için ortak araçlar (bpy 5.2). Metre ölçeği, z yukarı, kamera -y'den bakar."""
import bpy, os, math, numpy as np
from mathutils import Vector, noise as mn
PCT = int(os.environ.get('PCT', 40)); SPP = int(os.environ.get('SPP', 32)); rng = np.random.default_rng(11)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
def _gpu():   # GPU=1: ekran kartı (OptiX, yoksa CUDA); bulunamazsa işlemciyle sürer
    p = bpy.context.preferences.addons['cycles'].preferences
    for tur in ('OPTIX', 'CUDA'):
        try: p.compute_device_type = tur; p.get_devices()
        except Exception: continue
        d = [x for x in p.devices if x.type == tur]
        if d:
            for x in p.devices: x.use = x.type == tur
            sc.cycles.device = 'GPU'; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.denoising_use_gpu = True; print('EKRAN KARTI:', tur, [x.name for x in d], flush=True); return
    print('EKRAN KARTI BULUNAMADI, islemciyle ciziliyor', flush=True)
if os.environ.get('GPU') == '1': _gpu()
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
SIS = None   # (renk, başlangıç, bitiş): uzaklıkla puslanma
def fbm(x, y, z=0., o=5): return mn.fractal(Vector((x, y, z)), .9, 2.1, o)
def kamera(loc, tgt, lens, shift=0., f=2., odak=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); C.objects.link(o); sc.camera = o; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = lens; o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.shift_y = shift; c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = odak or (Vector(tgt) - Vector(loc)).length; return o
def isik(k, loc, tgt, e, col, size=1.):
    l = bpy.data.lights.new('l', k); o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); l.energy = e; l.color = col
    if k == 'AREA': l.size = size
    if k == 'SUN': l.angle = size
    return o
def dunya(col, s):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = s; return w
class M:
    """Principled malzeme kurucu; .gurultu renk+kabartma ekler"""
    def __init__(s, col=(.5, .5, .5), rough=.6, metal=0., **e):
        s.m = bpy.data.materials.new('m'); s.m.use_nodes = True; s.N = s.m.node_tree.nodes; s.L = s.m.node_tree.links; s.b = s.N['Principled BSDF']; s.b.inputs['Base Color'].default_value = (*col, 1); s.b.inputs['Roughness'].default_value = rough; s.b.inputs['Metallic'].default_value = metal; s.tc = s.N.new('ShaderNodeTexCoord'); s.nrm = None
        for k, v in e.items(): s.b.inputs[k.replace('_', ' ')].default_value = v
        if SIS: s._sis()
    def _sis(s):
        N, L = s.N, s.L; o = N['Material Output']; cd = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = SIS[1]; mr.inputs[2].default_value = SIS[2]; mr.inputs[4].default_value = SIS[3]; em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*SIS[0], 1); mx = N.new('ShaderNodeMixShader')
        L.new(cd.outputs['View Z Depth'], mr.inputs[0]); L.new(mr.outputs[0], mx.inputs[0]); L.new(s.b.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    def bump(s, src, d, k=1.):
        b = s.N.new('ShaderNodeBump'); b.inputs['Distance'].default_value = d; b.inputs['Strength'].default_value = k; s.L.new(src, b.inputs['Height'])
        if s.nrm: s.L.new(s.nrm, b.inputs['Normal'])
        s.nrm = b.outputs[0]; s.L.new(s.nrm, s.b.inputs['Normal']); return s
    def gurultu(s, olcek, renk=None, kab=0., ara=(.35, .65), gerg=None, coord='Object'):
        n = s.N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = olcek; n.inputs['Detail'].default_value = 8; src = s.tc.outputs[coord]
        if gerg: mp = s.N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = gerg; s.L.new(src, mp.inputs[0]); src = mp.outputs[0]
        s.L.new(src, n.inputs['Vector'])
        if renk: r = s.rampa(n.outputs[0], ara, renk); s.L.new(r, s.b.inputs['Base Color'])
        if kab: s.bump(n.outputs[0], kab)
        return s
    def rampa(s, src, ara, renk):
        r = s.N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = ara; e[0].color = (*renk[0], 1); e[1].color = (*renk[1], 1); s.L.new(src, r.inputs[0]); return r.outputs[0]
    def resim(s, yol, coord='UV', emis=None):
        t = s.N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(yol); s.L.new(s.tc.outputs[coord], t.inputs[0]); s.L.new(t.outputs[0], s.b.inputs['Base Color'])
        if emis: s.L.new(t.outputs[0], s.b.inputs['Emission Color']); s.b.inputs['Emission Strength'].default_value = emis
        return s
    def isi(s, col, g): s.b.inputs['Emission Color'].default_value = (*col, 1); s.b.inputs['Emission Strength'].default_value = g; return s
def mesh(n, v, f, m, uv=None, smooth=True, sub=0):
    me = bpy.data.meshes.new(n); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, p)) for p in f]); o = bpy.data.objects.new(n, me); C.objects.link(o); me.materials.append(m.m if isinstance(m, M) else m)
    if uv is not None: l = me.uv_layers.new(); idx = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', idx); l.data.foreach_set('uv', np.asarray(uv, float)[idx].ravel())
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    return o
def izgara(nx, ny): i = np.arange(nx * ny).reshape(ny, nx); return np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
def kutu(a, b, m, pah=0., seg=3):
    (x0, y0, z0), (x1, y1, z1) = a, b; v = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]; o = mesh('kutu', v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m, smooth=False)
    if pah: q = o.modifiers.new('p', 'BEVEL'); q.width = pah; q.segments = seg; o.data.polygons.foreach_set('use_smooth', [True] * 6)
    return o
def egri(P, n):   # Catmull-Rom
    P = np.asarray(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); t = np.linspace(0, len(P) - 1 - 1e-6, n); i = t.astype(int); u = (t - i)[:, None]; a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
def boru(P, R, m, n=40, k=28, basik=1., kir=0., kf=3., kapak=True, ek=None):
    """yol boyunca yarıçapı değişen boru; kir = kumaş kırışığı"""
    R = np.asarray(R, float); Q = egri(np.column_stack([np.asarray(P, float), R if len(R) == len(P) else np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(R)), R)]), n); p, r = Q[:, :3], Q[:, 3]; T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; up = np.array([0, 1., 0]) if abs(T[0][1]) < .8 else np.array([1., 0, 0]); v = []; a = np.arange(k) / k * 2 * np.pi
    for i in range(n):
        U = up - T[i] * up.dot(T[i]); U /= np.linalg.norm(U); V = np.cross(T[i], U); up = U
        for t in a: rr = r[i] * (1 + (kir * fbm(kf * math.cos(t) + p[i][0] * 7, kf * math.sin(t) + p[i][1] * 7, p[i][2] * 9) if kir else 0) + (ek(i / n, t) if ek else 0)); v.append(p[i] + U * math.cos(t) * rr * basik + V * math.sin(t) * rr)
    f = [(j * k + q, j * k + (q + 1) % k, (j + 1) * k + (q + 1) % k, (j + 1) * k + q) for j in range(n - 1) for q in range(k)]
    if kapak: v += [p[0], p[-1]]; s = len(v); f += [(s - 2, (q + 1) % k, q) for q in range(k)] + [(s - 1, (n - 1) * k + q, (n - 1) * k + (q + 1) % k) for q in range(k)]
    return mesh('boru', v, f, m, sub=1)
def ciz(yol): sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = yol; bpy.ops.render.render(write_still=True)
