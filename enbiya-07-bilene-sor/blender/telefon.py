"""Panodaki telefon: ekranda "Çekmiyor". python telefon.py EKRAN.png CAM.jpg CIKTI.jpg ; CAM = ön camda görünen sokak karesi"""
from ari import *
EK, CAM, OUT = sys.argv[1:4]; r = sc.render; kamera((.10, -1.05, 1.16), (0, 0, .985), 50, -.02, f=3.2, odak=1.0); dunya((.55, .50, .46), .35)
isik('AREA', (-.9, .5, 1.9), (0, 0, .9), 26, (1, .80, .56), .6); isik('AREA', (.9, -.9, 1.6), (0, 0, .9), 12, (.80, .84, 1), .8)
deri = M((.055, .045, .038), .55, Coat_Weight=.15).gurultu(160, kab=.0012).gurultu(3, ((.045, .036, .030), (.075, .060, .050))); si = M((.012, .012, .013), .35, Coat_Weight=.5); kr = M((.70, .68, .64), .2, 1.)
# ön cam: sokak
m = M((0, 0, 0), 1); m.resim(CAM, emis=1.05); m.b.inputs['Base Color'].default_value = (0, 0, 0, 1); [m.L.remove(l) for l in list(m.b.inputs['Base Color'].links)]; mesh('cam', [(-1.95, 3.2, -3.0), (1.95, 3.2, -3.0), (1.95, 3.2, 3.93), (-1.95, 3.2, 3.93)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)], smooth=False)
# pano: ön kenarı yuvarlatılmış dolgun yüzey + havalandırma ızgarası
X = np.linspace(-1.2, 1.2, 60); prof = [(-.10, -.10), (-.10, .20), (-.10, .40), (-.12, .62), (-.11, .74), (-.06, .800), (.02, .825), (.16, .835), (.34, .83), (.60, .80)]; pr = egri([(0, a, b) for a, b in prof], 60)[:, 1:]; mesh('pano', [(x, y, z + .012 * math.cos(x * 1.3)) for y, z in pr for x in X], izgara(60, 60), deri)
for i in range(6): kutu((-.62, -.128, .655 + i * .013), (-.30, -.10, .660 + i * .013), si, .001); kutu((.30, -.128, .655 + i * .013), (.62, -.10, .660 + i * .013), si, .001)
kutu((-.17, -.135, .60), (.17, -.10, .735), M((.10, .055, .028), .35, Coat_Weight=.6).gurultu(6, ((.075, .036, .018), (.15, .080, .040)), gerg=(1, 6, 9)), .008); boru([(-.16, .30, .835), (.16, .30, .835)], [.004, .004], kr, n=5, k=8)
# telefon ve tutacağı
e_ = bpy.data.objects.new('tel', None); C.objects.link(e_); once = set(C.objects); w, h = .118, .250
kutu((-w, -.010, -h), (w, .010, h), si, .009, 5); o = mesh('ekran', [(-w + .008, -.0112, -h + .010), (w - .008, -.0112, -h + .010), (w - .008, -.0112, h - .010), (-w + .008, -.0112, h - .010)], [(0, 1, 2, 3)], M((0, 0, 0), .15, Coat_Weight=.4).resim(EK, emis=1.0), uv=[(0, 0), (1, 0), (1, 1), (0, 1)], smooth=False); [o.data.materials[0].node_tree.links.remove(l) for l in list(o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].links)]
for s in (-1, 1): kutu((s * w - .012, -.020, -.07), (s * w + .012, .022, .01), si, .006)
kutu((-w - .01, .012, -.08), (w + .01, .030, .02), si, .006)
for o in [o for o in C.objects if o not in once]: o.parent = e_
e_.location = (0, -.02, 1.02); e_.rotation_euler = (-.10, .035, .10); boru([(0, .02, .99), (0, .10, .90), (0, .12, .82)], [.016, .018, .040], si, n=20, k=14); r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; r.filepath = OUT; bpy.ops.render.render(write_still=True)
