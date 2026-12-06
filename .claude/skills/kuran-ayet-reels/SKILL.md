---
name: kuran-ayet-reels
description: EnbiyAnaliz kanalının video TARZI - tek âyeti anlatan dikey (9:16) öğretici animasyon Reels'in sahne akışı, tasarım, dil, ses ve doğrulama kuralları. Yeni bir âyet videosu planlarken, senaryo/video.json yazarken, kare incelerken ya da "tarzıma uygun mu?" diye denetlerken kullan. Üretim hattı için /video-uret ile birlikte çalışır.
---

# Kur'an âyeti Reels – EnbiyAnaliz tarzı

Bu, kullanıcının **kendi tarz becerisinin** (claude.ai › `kuran-ayet-reels`) bu repoya
uyarlanmış hâlidir. Asıl beceri çizimi `animation-studio` ile yapar; bu repoda aynı tarz
**Remotion şablonu** (`studio/`, `video.json`) ve gerektiğinde **Motion Canvas** klipleriyle
(`motion/`) üretilir. Üretim adımları: `/video-uret`. Kurallar çakışırsa sıra:
kullanıcının son sözü → `CLAUDE.md` → bu dosya.

## Kullanıcının yerleşik tercihleri

- **Her video tek âyet.** Konu seri hâlinde ilerler (Enbiyâ 5, 6, 7…). Plan: `projeler/_seri-plani.md`.
- **Numara yok:** "Bölüm 1/3", "1/3" yazılmaz. Kapanışta "Devam edecek: N. âyet";
  serinin son videosunda bu satır yok.
- **Seri köprüsü:** Serinin sonraki videosu, önceki âyetin **iki cümlelik özetiyle** açılır
  (kancadan hemen sonra) – video tek başına izlenince de anlaşılsın.
- **Tempo sakin:** ~80 BPM, her satır rahat okunacak kadar ekranda; geçişler yumuşak.
- **Zemin aydınlık:** krem #FAF4E4 → #EDE2C8; yazı koyu yeşil #17362E; vurgu koyu altın #9A6408;
  ikincil yazı #566B61.
- **Meal Diyanet:** Açık Kuran'daki "Diyanet İşleri" mealinden birebir alınır (acikkuran.com/<sûre>/<âyet>); ezberden yazılmaz.
- **Ses düzeni:** âyet sahnesinde önce Arapça tilavet, ardından Türkçe meal ve anlatım
  yapay zekâ sesiyle (ElevenLabs). Kullanıcı kendi sesini kullanmıyor.
- **Müzik:** davulsuz ve kısık; konuşmada daha da kısılır, **tilavette tamamen susar**.
- **Teslim:** bitmiş MP4 sohbete gönderilir (SendUserFile) ve kullanıcının bilgisayarındaki
  **"Video Atolyesi"** klasörüne yazılır. Bulut oturumunda o klasöre erişim yoksa bunu söyle;
  dosya repoda `cikti/<proje>/` altında kalır.
- **Hesap adı EnbiyAnaliz.** Resmî logo: krem zemin, çift altın halka, koyu yeşil madalyon
  içinde açık kitap, büyüteç ve hilal, altında "EnbiyAnaliz" yazısı. Güncel dosya
  `assets/logo/EnbiyAnaliz-logo-v2.png` (eski adı `EnbiyAnaliz-logo.png`). Her videonun son
  sahnesinde bu logo; yerine yazıyla ya da yıldızla başka logo **çizilmez** (dosya yoksa şablonun
  geçici rozeti kalır ve kullanıcıdan logo istenir).
- **Yıldız kuralı:** Davut yıldızını çağrıştıran hiçbir şekil yok. Sekiz köşeli yıldız gerekirse
  yalnız dış çizgisi çizilir; iki kare üst üste bindirilip iç çizgileri kesişen biçimde çizilmez.
  Madalyonlar yuvarlak, içlerinde yıldız yok. Kandil yok.

## İçerik kuralları

1. Peygamberler ve sahâbe figür olarak çizilmez (siluet dahil). Anlatım nesne, manzara, ikon ve yazıyla.
2. Arapça âyet metni ezberden yazılmaz: doğrulanmış kaynaktan (Tanzil) alınır, kaynağı yazılır,
   yayın öncesi kullanıcıya kontrol ettirilir.
3. Kullanıcının verdiği meal **aynen** kullanılır. Kendi anlam özetin ekranda meal gibi görünmez;
   gerekirse "anlamından" notu.
4. Tefsir bilgisi "tefsir kaynaklarında nakledildiğine göre" kaydıyla; kullanıcının metnine ya da
   gösterilebilen bir kaynağa dayanır.
5. Her tilavet kaydında sûre ve âyet doğrulanır (başlık, altyazı, ses etiketi). Eşleşmiyorsa
   kullanılmaz ve kullanıcıya söylenir (bir keresinde Enbiyâ 78 yerine Hac 78 gelmişti).
6. Başka hesapların tasarımı, logosu ya da adı kopyalanmaz; örnek videodan yalnız **anlatım sırası** alınır.
7. Ses dinlenemez, yalnız ölçülür (LUFS, tepe, ducking); raporda bunu açıkça söyle.
8. Dil her yaşa uygun, sade, yumuşak, davet edici; kitabi terim yok. Hadis yalnız Sahîh-i Buhârî.

## Standart sahne akışı → `video.json`

| # | Tarz becerisindeki sahne | `tur` | ~sn | Not |
|---|---|---|---|---|
| 1 | **Kanca** – konudan araştırılmış viral kanca, 2–3 satır, hareketli çizim | `cizim` (`rol: kanca`) ya da `kanca` | 3–4 | İlk kelime 0,15 sn'de; ~2 sn'de ikinci vuruş; merak 3. sn'de açık (viral kanca kuralı). |
| 1b | **Önceki âyet özeti** (seri devamıysa) – iki cümle | `kanca` + `ustEtiket: "ÖNCEKİ ÂYETTE"` ya da `aciklama` | 5–6 | Serinin ilk videosunda yok. |
| 2 | **Âyet** – üstte "SÛRE · N. ÂYET", Arapça anlam bölümleri sırayla, meal aynı sırayla birikir, sonda "(Sûre, no/âyet)" | `ayet` | 10–18 | Tilavet kaydının süresine uzar; bölümler okunuşla eşlenir. |
| 3 | **Açıklama** – olay, hüküm ya da kavram; şema ve numaralı adımlar | `aciklama` · `zincir` · `etiketler` · `karsilastirma` · `gorsel` (Motion Canvas) | 12–20 | Gerekirse ara kanca ("Peki *neden?*"). |
| 4 | **Sonuç** – tek cümlelik bağlama + sonraki âyete köprü | `sonuc` (`cumle`, `kopru`) | 4–6 | |
| 5 | **Dersler** – en çok üç madde, her biri başlık + bir cümle | `dersler` | 7–9 | |
| 6 | **Kapanış** – sûre adı, âyet no, "Devam edecek: N. âyet" + logo | `kapanis` (`kunye`, `devamEdecek`, `logo`) | 4–5 | `kunye: "ENBİYÂ SÛRESİ · N. ÂYET"` |

Toplam ≤ 60 sn. Süre sıkışırsa önce açıklamayı kısalt; dersleri iki maddeye indir; kanca ve
kapanış kısalmaz. Sahne şemaları: `docs/sahne-katalogu.md`. `npm run kontrol` bu akıştan
sapmaları (âyet geç, sonuç/dersler yok, sonuç derslerden sonra, künye yok) raporlar.

## Referans görünüm (kullanıcının kendi videoları, 2026-12-03)

Kullanıcının önceki EnbiyAnaliz videoları (tanıtım + Bölüm 1) örnek alındı; Enbiyâ 5 bu tarzla yeniden yapıldı.
- Her anlatım vuruşunda **özel düz çizim** (üstte) + **iki katlı yazı** (gri-yeşil giriş satırı,
  altında kalın ana satır, anahtar kelime altın) → `cizim` sahnesi.
- Âyet: künye pili, lacivert **gece kartı** ("Mekke · 112 âyet" rozeti), çerçeve içinde Arapça,
  yuvarlak âyet no, kalın meal → `ayet` + `kart`.
- Altta küçük "EnbiyAnaliz" filigranı (`filigran: true`).
- Kapanış: logo + "Takipte *kalın*" + @EnbiyAnaliz + platform pilleri + "Devam edecek".
- İsteğe bağlı paylaş çağrısı (kâğıt uçak, `cizim` `rol: "paylas"`) – süre sıkışırsa ilk çıkan bu.
Ayrıntı: `docs/sahne-katalogu.md` › `cizim`, `ayet` + `kart`, `kapanis`.

## İzleyici gözü

Viral kanca kuralı (kullanıcı kuralı, 2026-12-06) – her videoda: kanca konunun kendisinden araştırılarak
bulunur (âyetin içinden, gündelik karşılık, insanların sorusu, yanılgı), ≥ 5 kanca "Viral" puanıyla,
ilk 3 saniye brifte saniye saniye kurgulanır. Ayrıntı: `docs/platform-rehberi.md` §1.

İki izleyici testi (14 yaş genç / 70 yaş teyze) – kullanıcı isteği, her videoda:
- İlk 0,5 sn'de **kalın** yazı ekranda; kanca izleyiciye yumuşak bir soru ("Hiç…?"), suçlayıcı değil.
- Gündelik, iki yaşın da yaşadığı bir an (evde, okulda, internette); soyut "bir insan düşünün" yerine.
- Okuma ölçüsü: ekrandaki kelime ÷ 2,4 + 0,6 sn ≤ sahne süresi (`npm run kontrol` uyarır).
  **Tempo hızlı kalır** (kullanıcı: 2 kelime/sn "çok yavaş" oldu) → sığmıyorsa sahne uzatılmaz, kelime azaltılır.
- Ana satır ≥ 60 px (şablon 64), giriş satırı 46 px kalın; zemin-yazı kontrastı ≥ 4,5:1.
- Kitabi kelime yok; bir sahnede tek fikir; donmuş an yok (`freezedetect`, ≥ 0,8 sn).
- Sonda yoruma davet eden tek, açık bir soru; zıtlık doğal kelimeyle kurulur ("delil mi, *bahane* mi?").

## Görsel ölçüler (1080 px genişlik)

Tarz becerisinin ölçüleri ve şablondaki karşılığı (`studio/src/tema.ts › YAZI`):

| Öğe | Tarz becerisi | Şablon |
|---|---|---|
| Başlık | 74–104 | kanca 92, başlık 84 |
| Meal | 47 | 58 temel; uzun âyette otomatik 43–52 |
| Arapça | 62 (satır aralığı 106 ≈ 1,7) | 96 temel; uzun âyette otomatik 53–60 |
| Açıklama | 42–52 | 50 |
| Not | 30 | 30 |

Kısa âyetler büyük, uzun âyetler bu ölçülere yakın küçülür (`sahneler/Ayet.tsx`). Uzun satırlar
genişliğe sığdırılır, Arapça satırlar kelime sınırından bölünür. Güvenli alan: üst 220, alt 400,
sağ 150, sol 80 px. Ekranda aynı anda tek ana nesne; sert kesme ve sabit kare yok.

## Seslendirme

- Türkçe metin sahne sahne yazılır; "Hz." yerine "Hazreti", sayılar yazıyla.
- ~2,4 kelime/sn (sakin); ses gelince sahne süresi kayda uyar, satırlar söylendiği anda belirir.
- Tilavet gelince âyet sahnesi kaydın süresine uzar, Arapça bölümler okunuşla eşlenir.
- Seslendirme motoru yoksa metinleri `projeler/<proje>/seslendirme.md`'ye yaz, dosyaları kullanıcıdan iste.
- ElevenLabs kredi harcar: toplam karakteri bildirip onay al.

## Üretim (bu repoda)

1. Âyet, meal ve açıklama metinlerini topla; eksiği kullanıcıdan iste.
2. Hazır kütüphaneler kullanılabilir (kullanıcı izni): lisans, palet ve figür/yıldız kuralına
   uyarak – liste `docs/beceriler-ve-eklentiler.md`.
3. `/video-uret <konu>` – brif → senaryo → kaynak denetimi → `video.json` → ses → render → kalite → yayın.
4. Tam render'dan önce `npm run kareler -- <proje>` ile taşma, çakışma, okunurluk denetimi.
5. `npm run render -- <proje>` (−14 LUFS, H.264, 1080×1920, 30 fps) → `npm run kontrol -- <proje>`.
6. Bitmiş dosyadan kare çıkarıp son kez bak; süre ve çözünürlüğü doğrula; MP4'ü sohbete gönder.

## Teslim öncesi kontrol

- [ ] Arapça metnin kaynağı yazıldı, kullanıcıya kontrol hatırlatıldı.
- [ ] Meal, kullanıcının verdiği metinle birebir.
- [ ] "1/3" benzeri ifade yok; kapanışta "Devam edecek" var (son video değilse) ve künye doğru.
- [ ] Seri devamıysa önceki âyetin iki cümlelik özeti var.
- [ ] Peygamber/sahâbe figürü, Davut yıldızı çağrışımı, kandil yok.
- [ ] Yazılar güvenli alanda, zemin aydınlık, tempo sakin, müzik davulsuz ve tilavette susuyor.
- [ ] Ses yalnız ölçüldü (dinlenmedi) – raporda yazıyor.
- [ ] İki izleyici testi (14 / 70 yaş) geçti: ilk 0,5 sn kalın yazı, okuma süresi uyarısı yok, sonda soru.
