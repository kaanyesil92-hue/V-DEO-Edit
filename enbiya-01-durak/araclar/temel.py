"""plan.py'nin seçtiği kaynak kareleri out/ara/N.mp4 içinden public/film/N/KKKK.jpg olarak çıkarır (yalnız kullanılanlar)."""
import json, os, subprocess, collections, shutil
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = collections.defaultdict(set)
for k in json.load(open(H + '/src/score.json'))['kare']: p, n = k.split('/'); p == 'y' or D[p].add(int(n))   # y/: araclar/akici.py
shutil.rmtree(H + '/public/film', ignore_errors=True)
def is_(p):
    o = f'{H}/public/film/{p}'; os.makedirs(o); L = sorted(D[p]); sec = '+'.join(f'eq(n,{n - 1})' for n in L)
    open(f'{o}/f.txt', 'w').write(f"select='{sec}'"); subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/out/ara/{p}.mp4', '-filter_script:v', f'{o}/f.txt', '-fps_mode', 'passthrough', '-q:v', '2', o + '/t%04d.jpg'], check=True); os.remove(o + '/f.txt')
    T = sorted(a for a in os.listdir(o)); assert len(T) == len(L), (p, len(T), len(L), max(L)); [os.rename(f'{o}/{a}', f'{o}/{n:04d}.jpg') for a, n in zip(T, L)]; return p, len(L)
with ThreadPoolExecutor(3) as E: print(list(E.map(is_, D)))
