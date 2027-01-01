# Enbiyâ 2–3 · "Hangi öğüt?" — SENARYO v9 (ONAYLANDI: "Taslağı kur", 1.1.2027)

Kullanıcı v8 taslağını izledi: "daha iyi oldu ama … sanki Allah 'elini duvara koy' dedi gibi oldu … en sondaki mesaj da yetersiz oldu o bağlam yüzünden … 'sen kendi labirentinden çıkmanın yolunu hangi öğüdü dinleyerek buldun' gibi çözüm olabilir … önce senaryo hâline getir … seslendirmeye takılma, o en son."
Fikir: duvar yalnız bahçe labirentinin kuralı. Hayatta duvara değil, öğüde tutunulur. Ortak olan duvar değil, öğüdü dinlemek ya da unutmak.
Çıkanlar: "Elini koyacağın duvar… O'nun öğüdü", altın duvar (kuşbakışı, kalabalık, son), "Peki elin… hâlâ o duvarda mı?", sondaki el ve titreşim.

| sn (tahmin) | Cem | Görüntü (hepsi elimizde) |
|---|---|---|
| 0–2,6 | Bu labirentten çıkmanın *kesin* bir yolu var. | koşan adam |
| 2,6–6,7 | Basit bir kural: Girişteki duvara elini koy ve *hiç kaldırmadan* ilerle. | geniş labirent → çitte el |
| 6,7–10,3 | (söz yok) | telefon titrer, el duvardan ayrılır, "Cevapsız arama" |
| 10,3–13,8 | Kimse bile bile kaybolmaz. Bir an dalar… *kuralı unutur*. | yol ayrımındaki adam → elin düştüğü an |
| 13,8–18 | İçeriden çıkış görünmez. *Çıkışı*, labirenti tasarlayan bilir. | boş koridor → kuşbakışı, altın yol çizilir |
| 18–25,5 | *Hayat* da bir labirent gibidir. Onu yaratan, yolu bilir. Bu yolda duvara değil… O'nun *öğüdüne* tutunursun. | kuşbakışı; "öğüdüne" derken ışık yolu girişten çıkışa bir kez daha geçer |
| 25,5–29,5 | Ama insan oyuna dalar. Öğüdü *duyar*… ve geçip gider. | kalabalık |
| 29,5–39 | Meal: Rab'lerinden kendilerine yeni bir öğüt (bir uyarı) gelmez ki, onlar mutlaka onu alaya alarak, kalpleri de gaflette olarak dinlemesinler. | âyet sayfası |
| 39–45,5 | Dinlemiyorlar demiyor. Dinliyorlar… ama *alay ederek*, kalpleri başka yerde. | âyet sayfası, mealdeki karşılığının altı çizilir |
| 45,5–48 | Amacını unutan, *hayatı* oyun sanır. | koşan adam |
| 48–52 | *Hatırla…* Yola neden çıktığını, sana verilen *öğüdü*. | yol ayrımındaki adam → önünde uzanan yol, yürüyüş |
| 52–57,3 | Peki sen… kendi labirentinde yolunu *hangi öğüdü* dinleyerek buldun? | yürüyüş sürer → labirentin çıkışındaki çayır, ortadaki adama yavaşça yaklaşılır; sorudan sonra yarım saniye sessizlik |
| 57,7–59,9 | Devam edecek… | logo |

- Söz kuralı: bahçe labirentinde yalnız "kural", hayatta yalnız "öğüt" denir; "öğüt" ilk kez "O'nun öğüdüne" derken duyulur.
- Son soru kullanıcının cümlesi; "labirentinden çıkmanın yolu" yerine "labirentinde yolunu": hayat labirent olunca "çıkış" ölüm gibi anlaşılabilir, hâlâ arayan da dışarıda kalmasın.
- Denetçi ilk hâline 8/10 verdi. Önerilerinden "Kaybolan da yolunu bulur" alınmadı; kullanıcının "Yola neden çıkmıştın" ve "neler tavsiye edilmişti" fikirleri tek cümlede korunup son soruya bağlandı.
- Ses en son, kullanıcı taslağı onaylayınca.

## Kurgu (`plan9.py` → `src/v9/score.json`, `src/v9/Film9.tsx`, `audio/sound9.py`, `araclar/film9.sh`)
- Kuşbakışındaki altın yol artık çıkmaz ceplere girmez (eskisi duvarı takip edenin yoluydu, sözün tersini gösteriyordu). Çizilir, söner, bekler; "O'nun öğüdüne" derken ışık onu girişten çıkışa aydınlatır. Duvar hiçbir yerde parlamaz.
- "Hatırla…": kaybolan adam, ardından önünde uzanan yolda yürüyüş (`araclar/yavas9.sh` → `yuru/`).
- Son soru: iki çitin arasından çıkıştaki çayır. Kare hareketsiz olduğu için donuk adım kadrajın altında bırakıldı, hafif salınım verildi.
- Yürüyüş yolu 1,3 kat yakın: altın "öğüdü" yazısı duvarın üstüne gelmesin.
- Mealden açıklamaya geçişte son üç satır çift görünmez.
- Denetçi ilk kurguya 8/10 verdi; dört notu işlendi, yeniden puanlatılmadı.
- Yeni cümleler sessiz; süreler hece sayısından tahmin.
