import numpy as np
from PIL import Image
from lib import Target
R='/tmp/claude-0/-home-user-V-DEO-Edit/9b6916a1-7e90-545b-9908-21082d0f8b28/scratchpad/'
def fr(t): return np.asarray(Image.open(R+f'work/ref_{t}.png').convert('RGB'))
f4=np.asarray(Image.open(R+'rh/full_4.png').convert('RGB'))
def make():
    T=[]
    T.append(Target('sorgu',2.8,5.4,(250,2985,1910,3260),'SORGULUYORSUN?','İRDELİYORSUN?','replace',f4))
    f=fr('7.5')
    U=(500,2470,1660,2815)
    T.append(Target('bild1',5.4,10.15,U,'BİLDİKLERİYLE','BİLDİKLERİYLE','replace',f,mult=1.3,pivot=(1081,2753),fit_box=(500,2495,1660,2634)))
    T.append(Target('bild2',5.4,10.15,U,'YETİNEN İNSAN','YETİNEN İNSAN','replace',f,mult=1.3,pivot=(1081,2753),fit_box=(500,2636,1660,2766),no_erase=True))
    T.append(Target('tek',23.3,26.85,(480,2975,1720,3160),'TEK BİR AYET','TEK BİR ÂYET','accent',fr('26.5')))
    T.append(Target('title',36.3,41.45,(280,925,1880,1185),'ENBİYÂ SURESİ','ENBİYÂ SÛRESİ','accent',fr('39.5')))
    f=fr('47.5')
    T.append(Target('badge',41.4,48.8,(745,846,1418,942),'','','accent_x',f,letters=[('U',1158,1208,875,928)]))
    T.append(Target('l21',41.4,48.8,(300,1825,740,1918),'21. SURE','21. SÛRE','accent',f))
    T.append(Target('l112',41.4,48.8,(860,1825,1300,1918),'112 AYET','112 ÂYET','accent',f))
    f=fr('53.5')
    T.append(Target('busure',48.3,54.85,(400,2688,1000,2812),'BU SURE','BU SÛRE','accent',f))
    T.append(Target('tevhid',50.5,54.9,(1170,1360,1960,1470),'TEVHİD',"ALLAH'IN BİRLİĞİ",'replace',f))
    f=fr('59.5')
    T.append(Target('final1',56.5,59.85,(150,2330,2010,2545),"ENBİYÂ SURESİ'Nİ","ENBİYÂ SÛRESİ'Nİ",'accent',f))
    T.append(Target('final2',56.5,59.85,(440,2985,1720,3085),'','','accent_x',f,letters=[('U',1070,1118,3017,3068),('A',1451,1511,3017,3068)]))
    return T
