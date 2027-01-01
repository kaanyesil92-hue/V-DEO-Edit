"""duvar8.py V6_KLASORU : kuşbakışında elin tutunduğu duvar (girişin sağından çıkışın sağına tek parça çit), güneş vurmuş gibi -> kare/duvar8.png (saydam)  (scipy ister)"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
P = sys.argv[1].rstrip('/'); X0, Y0 = 200, 620   # köşeler bu kaydırmayla okundu (1296x2304 kare)
CIT = [[(384, 1086), (516, 1086), (516, 1250), (486, 1250), (486, 1130), (384, 1130)], [(486, 1192), (924, 1192), (928, 1246), (486, 1246)], [(748, 884), (794, 884), (824, 1215), (784, 1215)],
       [(753, 116), (786, 116), (811, 320), (837, 520), (861, 740), (892, 980), (924, 1246), (868, 1200), (845, 980), (820, 745), (803, 690), (784, 430), (772, 380)],
       [(476, 116), (788, 116), (775, 174), (476, 174)], [(690, 179), (724, 179), (738, 378), (820, 376), (820, 432), (792, 428), (706, 425)], [(718, 530), (752, 530), (770, 698), (860, 700), (862, 748), (822, 752), (818, 741), (732, 741)]]
im = Image.open(P + '/kare/kopru.jpg').convert('RGB'); a = np.asarray(im).astype(float); b = np.asarray(im.filter(ImageFilter.GaussianBlur(1.5))).astype(float)
m = Image.new('L', im.size); d = ImageDraw.Draw(m); [d.polygon([(x + X0, y + Y0) for x, y in p], fill=255) for p in CIT]
yesil = b[..., 1] > b[..., 0] * 1.03; yesil = nd.binary_closing(nd.binary_opening(yesil, iterations=1), iterations=3)
al = nd.gaussian_filter((np.asarray(m) > 0) & yesil, 1.3, output=float)
c = np.clip(a * [1.95, 1.42, .95] + [46, 26, 4], 0, [255, 226, 160])
Image.fromarray(np.dstack([c, al * 255]).astype('uint8'), 'RGBA').save(P + '/kare/duvar8.png')
if len(sys.argv) > 2: on = Image.open(P + '/kare/duvar8.png'); im.paste(on, (0, 0), on); im.save(sys.argv[2])
