# Enbiyâ 1 · "Durak" – SENARYO v2 (27.12.2026; ONAYLANDI: "Onayla ve filmi kur"; film: `../assets/video/enbiya-01-durak-v4.mp4`, 29.12.2026 onaylandı)

Kaynak görüntü: kullanıcının Kling 4.5'e yaptırdığı 30 sn'lik çizgi film (1080x1920, 24 kare/sn; depoya konmaz). İsteği: "insanların hesaba çekilmesi yaklaştı ama insanlar otobüsün ne zaman geleceğini bilmiyorlar gibi". v1'e zor-begenen denetçisi 7/10 verdi, beş düzeltmesi işlendi (v2 yeniden puanlanmadı).

**Tek fikir:** Saatini bilmiyoruz ama yaklaştığını biliyoruz; gaflet, görüp de üstüne alınmamaktır.

| # | Söz (Cem) | Görüntü (kaynak videonun saniyesi) |
|---|---|---|
| 1 | Burası bir ev değil. Otobüs durağı. | 14–16: avizeli, halılı durakta çay içen kadın (kanca, ileriden kısa parça) |
| 2 | Bu teyze, koltuğunu buraya kadar sürüklemiş. | 1,5–3 |
| 3 | Duraktaki saatin akrebi de yok, yelkovanı da. Otobüs ne zaman gelecek, belli değil. | 3–4,5 yavaş; saate yaklaşılmaz (tek göz kuralı) |
| 4 | O ise halısını serdi, tablosunu astı. Bir otobüs geldi, amca bindi. O avizesini taktı, çayını aldı. | 4,5–9 (otobüsün geri geri gidişi kesilir), 10–16 |
| 5 | Derken farlar yüzüne vurdu. Bu kez otobüs onun içindi. | 17–21 |
| 6 | Koltuk kaldı. Çay daha sıcaktı. | 21–23 |
| 7 | Bavulundan halı çıktı, avize çıktı. Yol için hiçbir şey çıkmadı. | 23–25: boş koltuk, yanında bavul, giden otobüs |
| 8 | Dünya da bir durak. Hesap gününün saatini biz de bilmiyoruz. Ama yaklaştığı bize haber verildi: | 25–28: kamera göğe çıkar |
| 9 | "İnsanların hesaba çekilmeleri yaklaştı. Halbuki onlar gaflet içinde yüz çevirmekteler." (Enbiyâ, 1) – Diyanet, acikkuran.com'dan doğrulandı | 28–30 uzatılır: yıldızlı gök, meal ortada |
| 10 | Yanındaki amcanın gittiğini gördü. Sonra döndü, avizesini taktı. Gaflet bazen böyledir: Görürsün, ama üstüne alınmazsın. | film geri sarar: 7,5–8,5, ardından 12–13,5 |
| 11 | Peki senin bavulunda, o gün için ne var? | 23–25'ten: boş koltuk, kapalı bavul, bekleyen iki kişi; durur |
| 12 | Devam edecek… | logo |

Tahmini 56–59 sn (119 kelime, Cem'in bilinen hızıyla). Yeni çizim gerekmez.
- Otobüsün farı Allah'ı ya da ilahî bir ışığı temsil etmez, yalnızca fardır.
- Sağ altta "KlingAI" damgası, sol üstte "AI" yazısı var; yazılar bunlara binmez. Damgasız indirme kullanıcıdan istendi.
- Kling'in kendi sesi yüksek (−17 LUFS); içinde müzik olup olmadığı dinlenemediği için kullanıcıya soruldu.

## Yapım
- Kullanıcı ayrıca uyardı: "otobüs ilk seferde yaşlı adamı alınca geri geri gidiyor". Ölçüldü: kapı 8,9'da kapanıyor, geri kayma 9,1'de başlıyor; kurgu 8,78'de kesiyor, gidiş yalnız motor sesi.
- Cem kaydı: 23 cümle, 779 kredi (`audio/vo/vo_v2.mp3`, `kelime.json`); hız 1,08. "Devam edecek" Enbiyâ 7 kaydından (`devam.wav`).
- Sıra: `araclar/ara.sh KAYNAK.mp4` (ara kareler, ~8 dk) → `python3 audio/bol.py` → `python3 plan.py` → `python3 araclar/temel.py` → `bash araclar/film.sh CIKTI.mp4`. Denetim: `araclar/kareler.sh`.
- Kling'in kendi sesi kullanılmadı; müzik ve efektler `audio/sound.py`.
