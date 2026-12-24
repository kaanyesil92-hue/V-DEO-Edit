"""python3 kilavuz_tts.py fahrettin 1.0 : ücretsiz kılavuz ses (yalnız zamanlama için; filmde Cem konuşur). vits-piper klasörünün yanında çalıştırılır."""
import sherpa_onnx, sys, wave, numpy as np, time
v,sp=sys.argv[1],float(sys.argv[2]); d=f'vits-piper-tr_TR-{v}-medium'
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{d}/tr_TR-{v}-medium.onnx',tokens=f'{d}/tokens.txt',data_dir=f'{d}/espeak-ng-data'),num_threads=4)))
L=["Bu ağaç, yaşını kimseye söylemedi.","Ama içine yazdı.","Okuyabilir misin?","Her halka bir yıl.","Dar halka, kurak yıl.","Geniş halka, bereketli yıl.","Kara bulut bir mesajdır: yağmur geliyor.","Mesajı okuyan, şemsiyesini alır.","Okuyamayan ıslanır.","İyiyim, dersin.","Annen sesinden anlar:","iyi değilsin.","Hekim kalbi dinler:","sahibinin bile bilmediğini duyar.","Ağaç, bulut, ses, kalp.","Hepsi haber verdi.","Bunun adı: alâmet.","Biz, alâmet varsa biliriz.","Bazen onu da yanlış okuruz.","Allah ise alâmetsiz bilir:","olmadan önce de,","sen söylemeden önce de.","Peygamber, onlara dedi ki:","Rabbim yerdeki ve gökteki her sözü bilir.","O, hakkıyla işitendir, hakkıyla bilendir.","O, ağacın içinde yazanı da bilir,","senin içinden geçeni de."]
tot=0
for i,x in enumerate(L):
    a=t.generate(x,sid=0,speed=sp); y=np.array(a.samples); w=np.where(abs(y)>.01)[0]; y=y[max(0,w[0]-400):w[-1]+1200]; tot+=len(y)/a.sample_rate
    f=wave.open(f'{v}_{i:02d}.wav','wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(a.sample_rate); f.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); f.close(); print(i,round(len(y)/a.sample_rate,2),end=' | ')
print('\ntoplam',round(tot,1))
