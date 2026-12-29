"""Anahtar ve pimli kilit parçaları. Anahtar xz düzleminde: uç +x, dişler +z, baş -x tarafında; kalınlık y. Birim = 1 anahtar ağzı boyu.
Baş köşeli ve düz (halka yok: göze benzemesin). KESIM: beş pimin oturduğu yükseklik; yanlış anahtarın beşincisi fazla derin."""
import sys, os
K_ = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, os.path.join(K_, p)) for p in ('../../enbiya-07-bilene-sor/blender', '../../enbiya-04-alamet/blender')]
from ari import *
import bmesh
PX = [.16, .34, .52, .70, .88]                       # pim yerleri
DOGRU = [.120, .185, .095, .165, .140]; YANLIS = DOGRU[:4] + [.045]   # kesim yükseklikleri
KAL = .050                                            # ağız kalınlığı
def profil(kes):
    """dış çizgi (saat yönünün tersi): ağız + diş + baş"""
    P = [(1.06, -.02), (1.085, .03), (1.03, .085)]      # uç
    U = .235
    for x, h in zip(PX[::-1], kes[::-1]):
        e = (U - h) * .52; P += [(min(x + .034 + e, 1.0) if x == PX[-1] else x + .034 + e, h + e / .52 * 1.0), (x + .034, h), (x - .034, h), (x - .034 - e, U)]
    P += [(.0, U), (-.035, U + .045), (-.075, U + .045), (-.075, .30), (-.13, .345), (-.50, .345), (-.56, .285), (-.56, -.165), (-.50, -.225), (-.13, -.225), (-.075, -.18), (-.075, -.155), (-.035, -.155), (0, -.11), (.95, -.11), (1.0, -.09)]
    Q = [P[0]]
    for p in P[1:]:
        if abs(p[0] - Q[-1][0]) + abs(p[1] - Q[-1][1]) > .004: Q.append(p)
    return Q
def prizma(ad, P, y0, y1, m, pah=.006, delik=None, seg=3):
    bm = bmesh.new(); vs = [bm.verts.new((x, y0, z)) for x, z in P]; f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, y1 - y0, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(ad, me); C.objects.link(o); me.materials.append(m.m if isinstance(m, M) else m)
    for d in delik or []: kes(o, d)
    if pah: q = o.modifiers.new('p', 'BEVEL'); q.width = pah; q.segments = seg; q.limit_method = 'ANGLE'; q.angle_limit = .5; q.harden_normals = True
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return o
def kes(o, d): q = o.modifiers.new('b', 'BOOLEAN'); q.object = d; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; d.hide_render = True; d.hide_viewport = False
def altin():   # yaldız: parlak, ince fırça izi
    return M((1.0, .56, .11), .13, 1., Coat_Weight=.8, Coat_Roughness=.03).gurultu(2.2, kab=.006).gurultu(40, kab=.0004, gerg=(.3, 3, 3))
def demir(): return M((.045, .043, .046), .46, .9).gurultu(6, ((.028, .027, .030), (.085, .078, .074)), .004).gurultu(70, kab=.0022)
KAY = tuple(float(q) for q in os.environ.get('KAY', '1.3,4,6.1').split(','))   # yaldız deseninin yeri
def soyuk(oran=.5, coord='Object'):   # yarı dökülmüş yaldız: altın adalar, altında donuk paslı demir
    m = M((1, .6, .17), .2, 1.); N, L = m.N, m.L; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.6; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .58; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = KAY; L.new(m.tc.outputs[coord], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector'])
    r = m.rampa(n.outputs[0], (oran - .006, oran + .006), ((0, 0, 0), (1, 1, 1))); dn = N.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 26; dn.inputs['Detail'].default_value = 7; L.new(m.tc.outputs[coord], dn.inputs['Vector']); pas = m.rampa(dn.outputs[0], (.32, .70), ((.055, .043, .036), (.20, .115, .070)))
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(r, mx.inputs[0]); L.new(pas, mx.inputs[6]); mx.inputs[7].default_value = (1, .56, .12, 1); L.new(mx.outputs[2], m.b.inputs['Base Color'])
    for ad, a, b in (('Roughness', .72, .16), ('Metallic', .35, 1.)): q = N.new('ShaderNodeMapRange'); q.inputs[3].default_value = a; q.inputs[4].default_value = b; L.new(r, q.inputs[0]); L.new(q.outputs[0], m.b.inputs[ad])
    m.bump(dn.outputs[0], .004); return m.bump(r, .010)
def anahtar(kesim, m, olcek=1.):
    e = bpy.data.objects.new('anahtar', None); C.objects.link(e); ic = kutu((-.40, -.2, .13), (-.235, .2, .245), m); ic.hide_render = True; ic2 = kutu((-.05, -.2, -.02), (1.2, -KAL / 2 + .014, .025), m); ic2.hide_render = True
    g = prizma('govde', profil(kesim), -KAL / 2, KAL / 2, m, .0065, [ic2]); g.parent = e
    b = prizma('bas', [(-.12, .325), (-.49, .325), (-.54, .275), (-.54, -.155), (-.49, -.205), (-.12, -.205), (-.09, -.17), (-.09, .29)], -.052, .052, m, .014); b.parent = e
    c = prizma('kab', [(-.17, .262), (-.44, .262), (-.47, .232), (-.47, -.112), (-.44, -.142), (-.17, -.142), (-.145, -.112), (-.145, .232)], -.066, .066, m, .010); c.parent = e
    for d in (ic, ic2): d.parent = e
    e.scale = (olcek,) * 3; return e
if __name__ == '__main__':
    ortak.SIS = None; e = anahtar(YANLIS, altin()); e.rotation_euler = (0, 0, .35); f = anahtar(DOGRU, demir()); f.location = (0, 0, -.8); f.rotation_euler = (0, 0, .35); g = anahtar(YANLIS, soyuk(.5)); g.location = (0, 0, .8); g.rotation_euler = (0, 0, .35)
    kamera((.25, -5, .25), (.25, 0, .0), 60, f=16); dunya((.5, .55, .65), .5); isik('AREA', (-2, -2, 3), (0, 0, 0), 160, (1, .9, .75), 1.5); isik('AREA', (3, -2, 0), (0, 0, 0), 70, (.8, .9, 1), 1); ciz(sys.argv[-1])
