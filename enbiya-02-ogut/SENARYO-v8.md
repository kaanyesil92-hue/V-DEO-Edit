# Enbiyâ 2–3 · "Elin hâlâ o duvarda mı?" — SENARYO v8 (ONAYLANDI 1.1.2027: "Taslağı kur"; ses kaydı kullanıcı taslağı görünce)

Kullanıcı v7 taslağını izledi (1.1.2027): (1) "gülerek" değil "alay ederek"; (2) mesaj çocukça veriliyor, daha zekice olsun; (3) "hayat bir labirent gibidir" mesajı verilsin.
Fikir: labirent, kural ve telefon önce gerçek bir labirent hikâyesi gibi izlenir. Ortada perde açılır: labirent hayat, duvar öğüt. Son soru izleyicinin eline döner.
Çıkanlar: boşluklu "Hatırla" kartı, süre çubuğu, "Elini hiç kaldırma!" cevabı, bütün baloncuklar ("bzz", "Ben yolu bilirim"). Telefon yalnız sesi ve ekranıyla.

| sn (tahmin) | Cem | Görüntü (hepsi elimizde) |
|---|---|---|
| 0–2,6 | Bu labirentten çıkmanın *kesin* bir yolu var. | koşan adam |
| 2,6–7 | Basit bir kural: Girişteki duvara elini koy ve *hiç kaldırmadan* ilerle. | geniş labirent → çitte el |
| 7–11 | (söz yok, titreşim sesi) | telefon titrer, el çitten ayrılır, "Cevapsız arama" |
| 11–15,5 | Kimse bile bile kaybolmaz. *Bir an* dalar… elini çeker. | telefon iner; yol ayrımında kalan adam |
| 15,5–20 | İçeriden çıkış görünmez. *Çıkışı*, labirenti tasarlayan bilir. | yol ayrımındaki adam → kuşbakışı, altın yol |
| 20–25,5 | *Hayat* da bir labirent gibidir. Onu yaratan, yolu bilir. Elini koyacağın *duvar*… O'nun *öğüdü*. | kuşbakışı; "duvar" derken altın yol söner, yalnız yol boyunca giden duvar aydınlanır |
| 25,5–29,5 | Ama insan oyuna dalar. Öğüdü *duyar*… ve geçip gider. | kalabalık labirente giriyor, baloncuksuz |
| 29,5–39 | Meal: Rab'lerinden kendilerine yeni bir öğüt (bir uyarı) gelmez ki, onlar mutlaka onu alaya alarak, kalpleri de gaflette olarak dinlemesinler. | âyet sayfası |
| 39–45 | Dinlemiyorlar demiyor. Dinliyorlar… ama *alay ederek*, kalpleri başka yerde. | âyet sayfası |
| 45–48 | Amacını unutan, *hayatı* oyun sanır. | koşan adam |
| 48–55 | Bu yüzden *hatırla*. Yola neden çıkmıştın? Sana *neler* tavsiye edilmişti? | el çitte |
| 55–57,3 | Peki elin… *hâlâ* o duvarda mı? | el çitte; sorudan hemen sonra telefon titrer, el kalktı mı görülmeden logo gelir |
| 57,3–60 | Devam edecek… | logo |

- Denetçi ilk hâline 7,5/10 verdi; beş önerisi de işlendi (duvar engel gibi görünmesin, "bir an yeter" umut kırmasın, son soru o duvarı ansın).
- Eski kayıttan kullanılacaklar: ilk cümle, meal, "Dinlemiyorlar demiyor.", "Devam edecek…". Gerisi yeni kayıt; onaydan sonra da önce sessiz taslak, sonra tek seferde kayıt.

## Kurgu
- Zaman `plan8.py` → `src/v8/score.json`; ses `audio/sound8.py`; hepsi `araclar/film8.sh`. Kayıt gelince `audio/vo8/vo_all.mp3` + `kes.json` (16 parça, METIN sırasıyla).
- "elini çeker" sözünde el gerçekten duvardan düşer, aynı görüntü boş koridora akar: "İçeriden çıkış görünmez" (`araclar/yavas8.sh`). Son soru: aynı klibin ilk saniyesi, ele yakın; titreşimde görüntü de titrer, el kalkacak mı görülmeden biter.
- Aydınlanan duvar: kuşbakışı fotoğrafın kendi çiti, girişin sağından çıkışın sağına tek parça (`araclar/duvar8.py`).
- Altın duvar kuşbakışından sonra da sürer (`araclar/altin8.py`): kalabalık girişte yanından geçip gidince söner, son soruda elin altında yeniden belirir.
- Âyet açıklaması: tek başına büyüyen "dinlemesinler." emir gibi okunuyordu, kalktı. Mealin son bölümü ekranda kalır; "alay ederek" ve "başka yerde" söylenince mealdeki karşılığının altı çizilir.
- Denetçi ilk kurguya 8/10 verdi; beş notu işlendi.
