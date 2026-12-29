# "Hiç." – Enbiyâ 37 (senaryo v2, ONAYLANDI 28.12.2026)

**Tek fikir:** Çocuğun "Hiç"i ilgisizlikten değil; üç gün üst üste acelemize denk gelip yarım kalan bir haberden doğdu.
**Asıl ters köşe:** Çarşamba "Sonra anlatırsın" denir; perşembe sorulan soru o "sonra"dır, ama geç kalmıştır: kuş çarşamba uçmuş, çocuk da o gün bunu söyleyecekti.

**Sabitler:** Büyüğün balonu hep üstte, çocuğunki hep altta, çantanın yanında. Gün adı hep aynı yerde. Acele sözleri kehribar renkte. İnsan görünmez. Yalnız yazı ve efekt; seslendirme yok.

| Sn | Görüntü | Ekran yazısı | Ses |
|---|---|---|---|
| 0–3,4 | Akşamüstü, kapı kapalı. Çanta duvara dik yaslı, ön cebinden küçük gri bir tüy uzanıyor (vurgulanmaz). Kamera ağır yaklaşır. | Üst, ilk karede hazır: "Bugün okulda ne yaptın?" 1,0'da alt: "Hiç." | Sessiz ev, küçük "pıt" |
| 3,4–5,4 | Işık geri sarar, gölgeler ters yöne kayar, çanta geri gider. | "Üç gün önce" | Geri sarma tıkları |
| 5,4–11,2 | **Pazartesi.** Okul dönüşü, kapı açık, sıcak ışık. Çanta duvarın dibine yeni bırakılmış, hafif yayılmış, askısı yana açılmış, sallanıyor. | "Pazartesi". Alt: "Bugün okulda bir kuş bulduk, uçamıy…" (6,4'te tamam, 8,9'da kesilir). Üst: "Hadi, acelemiz var." (9,0–10,9) | Anahtar şıkırtısı |
| 11,2–16,2 | **Salı.** Serin sabah ışığı. Çanta kapı önünde dik, yan cebinde küçük yem poşeti. | "Salı". Alt: "Kuşa yem götürüyorum, belki…" (11,7'de tamam, 14,0'da kesilir). Üst: "Çabuk ol, servis geldi." (14,1–15,9) | Dışarıda korna |
| 16,2–22,0 | **Çarşamba.** Akşam, dışarısı mavi. Çanta duvar dibine çökmüş, poşet boş. Bu kez kapı kapanır, ışık söner. | "Çarşamba". Alt: "Kuş bugün…" (16,9; kesilme 18,4). Üst: "Sonra anlatırsın, çıkıyorum." (18,5–21,8). Alt, aynı punto ama soluk: "Neyse." (20,2–21,8) | Kapı sesi, sonra sessizlik |
| 22,0–30,2 | **Perşembe.** İlk karenin aynısı. Acele yok, kimse söz kesmiyor. | "Perşembe". Üst: "Bugün okulda ne yaptın?" (22,6). Altta içi boş, kesik çizgili balonda: "Kuş dün uçtu." (24,4–26,9), 27,7'ye kadar sessizce solar. Alt balon: "Hiç." (27,9–30,2) | Ses tamamen çekilir |
| 30,2–33,4 | Balonlar erir, kamera cepteki tüye yaklaşır. İlk kareden beri oradaydı. | Yazı yok | Tek yumuşak nota |
| 33,4–37,4 | Çanta arkada flulaşır. | "İnsan çok aceleci (tez canlı) yaratılmıştır." / Enbiyâ Sûresi, 37. âyet (33,9'dan itibaren 3,5 sn) | Sakin müzik |
| 37,4–41,4 | Çanta netleşir; alttaki balon boş, bekliyor. | "En son kimin sözü yarım kaldı?" (3,5 sn) | Müzik incelir |
| 41,4–44,0 | Işık yumuşar. | "Devam edecek…" + logo | Son nota |

**Toplam 44 sn.**

**Çizimde:** kapı düz (göbekli kapı haça benzer), düz kol; dürbün, yuvarlak topuz, rozet, yuvarlak fermuar halkası yok; tüy beneksiz.

## Gönderi açıklaması
> "Bugün okulda ne yaptın?" "Hiç."
> Belki de o "Hiç", bir günde söylenmedi.
> "İnsan çok aceleci (tez canlı) yaratılmıştır." (Enbiyâ Sûresi, 37. âyet, Diyanet meali)
> Not: Âyetin devamı, azabın hemen gelmesini isteyen inkârcılarla ilgilidir. Bu videoda yalnız ilk cümleyi ele aldık; çanta hikâyesi bizim örneğimizdir.
> En son kimin sözü yarım kaldı?

## Denetim (28.12.2026)
v1: denetçi 7,5; fikri bilmeyen okur 8 (yalnız metinden). v2: denetçi 8,5, beş küçük düzeltmesi yukarıya işlendi, sonrası yeniden puanlatılmadı. Pazartesi sözü denetçinin önerisinden farklı: "geç kalıyoruz" okul dönüşünde tuhaf durduğu için "acelemiz var" oldu.

## Örnek kareler
`ornek/` klasöründe. Sahne: `python blender/sahne.py pzt|sal|car|per CIKTI.png` (PCT, SPP; bpy 5.2.6). Yazı: `npx remotion still src/index.ts Ornek CIKTI.png --frame=0..4` (pazartesi, salı, çarşamba, perşembe, açılış).
Çizimde değişenler: "Kuş dün uçtu." önce kapının üstünde balonsuzdu, anlatıcı sözü sanıldığı için çocuğun balonunun yerine alındı. Tüy yalnız çarşamba ve perşembe görünür (kuş uçtuktan sonra). Kapı pazartesi ve salı açık.
Tüy yakın planı: `YAKIN=1 python blender/sahne.py per CIKTI.png`. Örnek karelerin denetimi: 7,5 → 8 → son iki kusur (bıçağa benzeyen tüy, bavul gibi duran pazartesi çantası) düzeltildi, sonrası yeniden puanlatılmadı. 

## Film (29.12.2026): `assets/video/enbiya-37-hic-v1.mp4`
Döküm: `araclar/film.sh CIKTI.mp4` (yazı ve ses yenilenir, zemin `public/zemin.mp4`den gelir; yalnız ses: `SES=1`). Zemini yenilemek için ikinci değişken olarak `blender/film.py` karelerinin klasörü verilir (`kapi0 aski aski2 kapi gunes yaklas`; 4 çekirdekte ~2 saat, kareler depoda yok).
Denetim: denetçi 8,5; hikâyeyi bilmeyen seyirci 8, hikâyeyi doğru anladı (ikisi de karelerden baktı, sesi duymadı). Düzeltilen: tüy ~1,5 sn net duruyor (perşembe 0,8 sn öne alındı), soru kapanış yazısından önce siliniyor. Bunlardan sonra yeniden puanlatılmadı. Açık öneri: sorudaki boş balona "…" yazmak (senaryoda boş onaylı, kullanıcıya soruldu).
