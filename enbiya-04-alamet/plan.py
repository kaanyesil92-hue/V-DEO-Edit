"""Halka: zaman planı → src/score.json ; okuma süresi denetimi. Yazılar elle, zamanlar saniye."""
import json, re, os
import numpy as np
S = {'fps': 30, 'duration': 60.0, 'scenes': {'kanca': [0, 4], 'say': [4, 10.5], 'su': [10.5, 16.6], 'tabak': [16.6, 22.6], 'kalp': [22.6, 29], 'dort': [29, 34.2], 'gece': [34.2, 41], 'gun': [41, 47.5], 'meal': [47.5, 54.4], 'son': [54.4, 57.5], 'end': [57.5, 60]}}
Y = lambda satir, t1, buyuk=1.: {'satir': [{'t0': a, 's': b} for a, b in satir], 't1': t1, 'k': buyuk}
S['yazi'] = [
    Y([(-1, 'Bu ağaç, *yaşını* üstüne yazmış.'), (1.35, 'Sen *okuyabilir* misin?')], 3.95),
    Y([(4.1, 'Her halka *bir yıl.*')], 6.4),
    Y([(6.65, 'Dar halka *kurak,*'), (7.9, 'geniş halka *bereketli.*')], 10.25),
    Y([(10.85, 'Gökyüzü kararır, *rüzgâr* döner.')], 13.1),
    Y([(13.3, '*Okuyan* şemsiyesini alır.'), (14.45, '*Okumayan* ıslanır.')], 16.5),
    Y([(17.7, 'Usta marangoz, *damarından*'), (18.35, 'meşeyi çamdan ayırır.')], 22.3),
    Y([(23.3, 'İyi bir hekim, *kalbin_sesinden*'), (24.1, 'içerideki hastalığı okur.')], 28.75),
    Y([(30.2, 'Haber veren her belirti:'), (31.25, '*alâmet.*')], 33.95, 1.12),
    Y([(35.0, 'Ama biz *parça_parça* biliriz.')], 37.45),
    Y([(37.8, 'Bazen de *yanılırız.*')], 40.7),
    Y([(41.55, 'Allah ise olmadan *önce* de,'), (43.05, '*olurken* de,'), (44.75, 'olduktan *sonra* da bilir.')], 47.3),
    Y([(54.75, 'Her alâmet, *her_şeyi_bileni*'), (55.3, 'haber verir.')], 57.5),
]
S['meal'] = {'t0': 47.95, 't1': 54.25, 'step': .125, 'etiket': 'ENBİYÂ SÛRESİ · 4. ÂYET', 'ref': '(Enbiyâ, 4)',
    'satir': ['Peygamber, onlara dedi ki:', '“Rabbim yerdeki ve gökteki', '*her sözü* bilir. O, hakkıyla', '*işitendir,* hakkıyla *bilendir.”*']}
S['yil'] = [round(float(x), 5) for x in np.load(os.environ['TEX'] + '/yil.npy')] if os.environ.get('TEX') else json.load(open('src/score.json'))['yil']
S['say'] = [[4.25, 0], [6.5, 10], [7.75, 13], [8.1, 14], [9.3, 17], [10.05, 24]]   # t → tamamlanan yıl
S['damla'] = [10.5, 11.7, 12.9]; S['yagmur'] = [13.0, 16.2]; S['semsiye'] = [13.35, 14.05]
S['atis'] = [23.0, 23.88, 24.76, 25.64, 26.12, 27.45, 28.33]   # 26.12 erken atış + uzun boşluk: aksama
S['agac'] = [[41.0, 0], [42.75, 0], [43.5, 14], [44 + 16 / 30, 45], [44.8, 46], [44.8 + 49 / 30, 95]]
sf = [('whoosh', .15, .25)] + [('pluk', 4.25 + (6.5 - 4.25) * i / 10, .30) for i in range(10)] + [('pluk', 6.92, .3), ('pluk', 7.33, .3), ('pluk', 7.75, .3), ('pluk', 8.1, .4), ('pluk', 8.5, .45), ('pluk', 8.9, .5), ('pluk', 9.3, .5)] + [('pluk', 9.3 + .75 * i / 7, .28) for i in range(1, 8)]
sf += [('damla', t, .9 if i == 0 else .5) for i, t in enumerate(S['damla'])] + [('pof', 13.4, .6)]
sf += [('yonga', 17.0 + i * .11, .35) for i in range(9)] + [('tok', 18.15, .5)]
for t in S['atis']: sf += [('kalp', t, .5)]
sf += [('tok', 29.55, .4), ('tok', 29.8, .42), ('tok', 30.05, .44), ('tok', 30.3, .5), ('ting', 31.3, .7), ('pluk', 42.8, .6), ('yaprak', 43.1, .5), ('yaprak', 43.6, .5), ('yaprak', 44.8, .8), ('yaprak', 45.4, .8), ('yaprak', 46.0, .5), ('ting', 55.6, .5), ('whoosh', 57.5, .3), ('bell', 58.35, .8)]
S['sfx'] = [{'k': k, 't': round(t, 3), 'g': g} for k, t, g in sf] + [{'k': 'yagmur', 't': 13.0, 'len': 3.4, 'g': .5}, {'k': 'torna', 't': 16.6, 'len': 1.7, 'g': .5}, {'k': 'ruzgar', 't': 34.3, 'len': 6.6, 'g': .45}, {'k': 'ruzgar', 't': 11.0, 'len': 2.4, 'g': .5}]
S['music'] = {'sus': [[33.95, 34.35]]}
def bitis(t0, s, step=.09): return t0 + len(s.split()) * step + .32
for y in S['yazi']:
    top = 0
    for i, l in enumerate(y['satir']):
        b = max(bitis(l['t0'], l['s']), 0); son = y['t1'] - b; need = 2.0 if y['k'] > 1 else 1.5; top += len(l['s'].split())
        if son < need: print('KISA', round(son, 2), l['s'])
    sure = y['t1'] - max(0, y['satir'][0]['t0']); 
    if top / sure > 3.2: print('HIZLI', round(top / sure, 1), y['satir'][0]['s'])
m = S['meal']; b = m['t0'] + sum(len(l.split()) for l in m['satir']) * m['step'] + .35; print('meal kalış', round(m['t1'] - b, 2))
ends = [0] + [y['t1'] for y in S['yazi']]
json.dump(S, open('src/score.json', 'w'), ensure_ascii=False, indent=1); print('süre', S['duration'])
