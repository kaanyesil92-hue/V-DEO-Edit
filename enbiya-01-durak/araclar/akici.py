"""akici.py KAYNAK_KARELER BOS_YOL_KARELERI RIFE : score.json 'akici' listesindeki film karelerini public/film/y/ içine yazar (temel.py'den SONRA; ~0,6 sn/kare).
KAYNAK_KARELER: ffmpeg -i KAYNAK.mp4 %04d.png (1'den) · BOS_YOL: bos_yol.py çıktısı · RIFE: PyPI vsrife==2.0.0 paketinin açılmış klasörü (torch gerekir)."""
import json, os, sys, types, numpy as np, torch
import torch.nn.functional as F
from PIL import Image
K, Y, V = sys.argv[1:4]; H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = H + '/public/film/y'; os.makedirs(O, exist_ok=True)
p = types.ModuleType('vsrife'); p.__path__ = [V + '/vsrife']; sys.modules['vsrife'] = p
from vsrife.IFNet_HDv3 import IFNet
torch.set_num_threads(4); N = IFNet(torch.device('cpu')); N.load_state_dict({k.replace('module.', ''): v for k, v in torch.load(V + '/vsrife/flownet.pkl', map_location='cpu', weights_only=True).items() if 'module.' in k}, strict=False); N.eval()
yol = lambda b, n: f'{(K, Y)[b]}/{n + 1:04d}.png'
def oku(b, n): return F.pad(torch.from_numpy(np.array(Image.open(yol(b, n)).convert('RGB'))).permute(2, 0, 1)[None].float() / 255, (0, 72))
@torch.inference_mode()
def ara(a, b, t): return Image.fromarray((N(torch.cat((a, b), 1), t, [8, 4, 2, 1])[2][3][0, :, :1920, :1080].clamp(0, 1) * 255 + .5).byte().permute(1, 2, 0).numpy())
on = {}
for f, (b, i, j, t) in json.load(open(H + '/src/score.json'))['akici'].items():
    if os.path.exists(f'{O}/{int(f):04d}.jpg'): continue   # değişen kareyi silip yeniden çalıştır
    if t < .02 or t > .98: im = Image.open(yol(b, i if t < .5 else j)).convert('RGB')
    else:
        on = {k: on[k] if k in on else oku(*k) for k in ((b, i), (b, j))}; im = ara(on[b, i], on[b, j], t)
    im.save(f'{O}/{int(f):04d}.jpg', quality=95, subsampling=0)
print('AKICI_BITTI', len(os.listdir(O)))
