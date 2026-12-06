# EnbiyAnaliz – Video Atölyesi

Enbiyâ Sûresi'ni âyet âyet anlatan kısa dikey videolar (Instagram Reels, TikTok, YouTube Shorts,
Facebook Reels, X). Videolar **kodla** üretilir: her video bir `video.json` tarifidir, Remotion
şablonu onu çizer, ajan ekibi tarifi yazar, denetler ve yayına hazırlar.

**Yeni video:** `/video-uret <konu>` becerisini kullan (`.claude/skills/video-uret/SKILL.md`).
**Tarz:** `.claude/skills/kuran-ayet-reels/SKILL.md` – kanalın sahne akışı, ölçüler, ses düzeni ve
teslim kontrolü (kullanıcının kendi tarz becerisinden). Her videoda bağlayıcıdır.

## Değişmez kurallar (tüm videolar)

İçerik
- Yalnız Enbiyâ Sûresi'nden âyet. Hadis kaynağı yalnız Sahîh-i Buhârî.
- Meal: **Diyanet İşleri meali, kelimesi kelimesine** – birincil kaynak **Açık Kuran** (acikkuran.com/<sûre>/<âyet>, "Diyanet İşleri" mütercimi; kullanıcı isteği). Erişilemezse kuran.diyanet.gov.tr ya da kullanıcının verdiği metin.
  Kendi özetin meal gibi görünmez; gerekirse "anlamından".
- Arapça metin **ezberden yazılmaz**: Tanzil'den alınır, kaynağı yazılır, kullanıcıya kontrol ettirilir.
- Tefsir bilgisi "tefsir kaynaklarında nakledildiğine göre" kaydıyla.
- Tilavet kaydının sûre/âyeti doğrulanır (bir keresinde Enbiyâ 78 yerine Hac 78 gelmişti).
- Dil: her yaşa uygun, sade, yumuşak, davet edici; kitabi terim yok (tevhid → Allah'ın birliği).

Görsel
- Peygamber / sahâbe figürü yok (siluet dahil); yalnız nesne, manzara, ikon, yazı.
- Davut yıldızını çağrıştıran şekil yok; madalyonlar yuvarlak, içinde yıldız yok. Kandil yok.
  Sekiz köşeli yıldız gerekirse yalnız dış çizgi (iki kare üst üste, kesişen iç çizgiler yok).
- Başka hesapların tasarımı, logosu, adı kopyalanmaz; örnek videodan yalnız anlatım sırası alınır.
- Ekranda aynı anda tek ana nesne. Sert kesme yok, sabit kare yok.
- Palet: krem zemin (#FAF4E4 → #EDE2C8), koyu yeşil yazı #17362E, koyu altın vurgu #9A6408, ikincil #566B61.
- Yazım: SÛRE, ÂYET, Enbiyâ (şapkalı).

Akış (her video tek âyet)
- Kanca → [önceki âyetin iki cümlelik özeti] → Âyet → Açıklama → Sonuç → Dersler (≤ 3) → Kapanış.
  `video.json` karşılığı: `kanca` → `ayet` → `aciklama`/`zincir`/`etiketler`/`karsilastirma` → `sonuc` → `dersler` → `kapanis`.
- **Viral kanca (ilk 3 sn) – her videoda zorunlu** (kullanıcı kuralı, 2026-12-06): kanca, verilen
  konunun kendisinden **araştırılarak bulunur** (âyetteki şaşırtıcı ayrıntı, gündelik karşılığı, insanların
  o konuda sorduğu soru, yaygın yanılgı); genel kalıp cümle olmaz. ≥ 5 kanca, farklı kalıplardan,
  "kaydırmayı durdurur mu?" puanıyla; ilk 3 saniye saniye saniye kurgulanır (0,15 sn'de kalın yazı +
  hareketli nesne + ses, ~2 sn'de ikinci vuruş, merak 3. saniyede açık kalır) ve videoda cevaplanır.
  Ayrıntı: `docs/platform-rehberi.md` §1. Tıklama tuzağı, korkutma, abartı yok; anlam çarpıtılmaz.
- Seri devamıysa kancadan sonra önceki âyetin iki cümlelik özeti.
- Kapanış: sûre adı + âyet no (`kunye`), "Devam edecek: N. âyet" + logo.
  "1/3", "Bölüm 2" gibi numara yok. Serinin son videosunda "devam edecek" yok.
- Tempo sakin (~80 BPM); her satır rahat okunur.

Teknik
- 9:16, 1080×1920, H.264 High, yuv420p, 30 fps, AAC. Süre ≤ 60 sn.
- Ses −14 LUFS, gerçek tepe ≤ −1 dBTP (yalnız müzik varsa −18). Tilavette müzik tamamen susar,
  konuşmada kısılır; müzik davulsuz ve kısık. Âyet sahnesinde önce tilavet, sonra meal.
  Seslendirme ElevenLabs; kullanıcı kendi sesini kullanmıyor.
- Teslim: MP4 sohbete gönderilir; kullanıcının "Video Atolyesi" klasörüne de yazılır
  (bilgisayarı bağlı değilse bunu söyle).
- Güvenli alan (9:16): üst 220 px, alt 400 px, sağ 150 px, sol 80 px boş.
- Logo: `assets/logo/EnbiyAnaliz-logo-v2.png` (kullanıcının verdiği resmî logo, 2026-12-03; kapanışta varsayılan).
- Kapanışta sosyal medya hesapları simgeleriyle: Instagram, Facebook, TikTok, X, YouTube – hepsi **EnbiyAnaliz** (`kapanis.hesaplar`). Logo yoksa yerine başka logo çizme;
  şablon geçici rozet koyar ve kontrol uyarır – kullanıcıdan logoyu iste.
- Sesi dinleyemezsin, yalnız ölçersin; bunu raporlarda söyle.
- **Hazır kütüphaneler serbest** (kullanıcı izni): Remotion paketleri, Remotion Elements, Lottie,
  ikon setleri, Motion Canvas vb. Koşullar: ticari kullanıma uygun lisans (atıf gerekiyorsa
  `yayin.md`'ye yaz), sürüm sabit, varlıklar `assets/` altına indirilir (render internetsiz),
  renkler palete uyarlanır, figür/yıldız/kandil kuralı aynen. Liste: `docs/beceriler-ve-eklentiler.md`.

## Klasörler

```
CLAUDE.md                  bu dosya – kurallar
PROJE-NOTLARI.md           bölüm geçmişi, kullanıcı tercihleri
.claude/agents/            ajan ekibi (aşağıda)
.claude/skills/video-uret/ üretim hattı (orkestrasyon)
docs/sahne-katalogu.md     video.json başvuru kılavuzu (sahne türleri, nesneler)
docs/platform-rehberi.md   kanca, tutma, platform ve kapak bilgisi
docs/beceriler-ve-eklentiler.md  hangi beceri/eklenti ne için
docs/sablonlar/            brif / senaryo / doğrulama / yayın şablonları
projeler/<proje>/          video.json + brif.md + senaryo.md + dogrulama.md + yayin.md
assets/                    Remotion public klasörü: ses/, logo/, gorsel/, video/, fontlar/
cikti/<proje>/             render çıktıları (MP4, kapak, kareler.jpg, kontrol.md, kalite.md)
studio/                    Remotion projesi (şablon motoru – tam video)
motion/                    Motion Canvas projesi (vektör animasyon klipleri → assets/video/motion/)
kod/                       eski Python+FFmpeg işleri (Ramazan Hoca videosu)
```

## Ajan ekibi

| Ajan | Görev | Çıktı |
|---|---|---|
| `icerik-stratejisti` | tek fikir, açı, 5+ puanlı kanca, akış | `brif.md` |
| `senarist` | sahne sahne ekran yazısı + seslendirme + süre | `senaryo.md` |
| `kaynak-denetcisi` | Arapça/meal/hadis/kural doğrulama – **kapı** | `dogrulama.md` |
| `sanat-yonetmeni` | senaryo → `video.json`, kareleri görüp iyileştirir, yeni nesne/sahne ekler | `video.json`, `kareler.jpg` |
| `ses-yonetmeni` | ElevenLabs seslendirme, tilavet, müzik | `assets/ses/<proje>/` |
| `kalite-kontrol` | otomatik + gözle denetim – **kapı** | `cikti/<proje>/kalite.md` |
| `yayin-editoru` | platform başına başlık/açıklama/hashtag, kapak | `yayin.md` |

## Komutlar (`studio/` içinde)

```bash
npm run kareler -- <proje>              # güvenli alan katmanlı önizleme kareleri → cikti/<proje>/kareler.jpg
npm run render  -- <proje> [--taslak]   # MP4 + loudnorm + kapak → cikti/<proje>/
npm run render  -- <proje> --format 4:5 # akış sürümü
npm run kapak   -- <proje> --sn 1.6     # kapak PNG
npm run kontrol -- <proje>              # kural + teknik denetim → cikti/<proje>/kontrol.md
npm run lint                            # eslint + tsc
npm run dev                             # Remotion Studio (yerel önizleme)
```

**Motion Canvas** (`motion/` içinde; beceri: `.claude/skills/motion-canvas/SKILL.md`):

```bash
npm run render -- <klip> --kareler      # başsız render → assets/video/motion/<klip>.mp4 + cikti/motion/<klip>-kareler.jpg
npm run dev                             # Motion Canvas editörü (yerel önizleme)
npm run lint                            # tsc
```
Klip sessiz ve tek sahneliktir; Remotion videosuna `gorsel` sahnesiyle (`"dosya": "video/motion/<klip>.mp4"`) girer.

İlk kurulum: `cd studio && npm install` (Motion Canvas için ayrıca `cd motion && npm install`). Render, `/opt/pw-browsers` altındaki Chromium'u kullanır
(yoksa Remotion kendi tarayıcısını indirir; başka bir yol için `REMOTION_CHROME`). Yazı tipleri
`assets/fontlar/` altında yereldir; render internet gerektirmez.

## Kod düzeni (studio/src)

- `tema.ts` – renk, yazı boyu, güvenli alan, ses seviyeleri (marka ayarı burada)
- `sema.ts` – `video.json` şeması (zod)
- `zamanlama.ts` – sahne süreleri, ses aralıkları (Node betikleriyle ortak)
- `Video.tsx` – ana şablon, ses ölçümü (`calculateMetadata`), geçişler, müzik, altyazı
- `sahneler/` – sahne türleri · `bilesenler/` – yazı, nesne, süsleme, zemin · `ses/` – müzik ducking
- Animasyon yalnız `useCurrentFrame()` + `interpolate()`/`spring()`; CSS animasyonu kullanma.
- Remotion becerileri: `.claude/skills/remotion-*`.
