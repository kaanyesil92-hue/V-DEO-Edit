# Beceriler ve eklentiler – bu repoda ne, ne için?

Oturumda görünen beceri/eklentilerin bu kanal için incelemesi (2026-12-03). Yeni bir araç
eklenince buraya bir satır ekle.

## Kanal tarzı ve üretim (repoda)

| Beceri | Yer | Rol |
|---|---|---|
| `kuran-ayet-reels` | `.claude/skills/kuran-ayet-reels/` | **Kanalın tarzı**: tek âyet, sahne akışı, palet, ölçüler, ses düzeni, doğrulama, teslim kontrolü. Kullanıcının claude.ai'deki aynı adlı becerisinin repoya uyarlanmış hâli. |
| `video-uret` | `.claude/skills/video-uret/` | Üretim hattı (orkestrasyon): brif → senaryo → kaynak kapısı → `video.json` → ses → render → kalite kapısı → yayın. |
| `motion-canvas` | `.claude/skills/motion-canvas/` | Çizilerek oluşan diyagram/akış klipleri → `assets/video/motion/` → `gorsel` sahnesi. |
| `remotion-*` | `.claude/skills/remotion-*` | Remotion başvuru becerileri (şablon motoru `studio/`). En sık: `remotion-best-practices`, `remotion-markup`, `remotion-render`, `remotion-multimedia`. |

## Kullanıcı hesabındaki beceri/eklentiler

| Ad | Durum | Bu repoda kullanımı |
|---|---|---|
| `anthropic-skills:kuran-ayet-reels` | Kaynak tarz becerisi | İçeriği repodaki `kuran-ayet-reels`e işlendi. O beceri güncellenirse repodakini de güncelle. |
| `animation-studio` (eklenti) | Kurulu | Asıl tarz becerisinin çizim motoru (canvas + kodla sentezlenen müzik). Bu repo Remotion kullanır; **alınan dersler**: tek zaman çizelgesi (bizde `zamanlama.ts`), "sesi dinleyemezsin, ölç", kancanın ilk 3 sn denetimi, yönetmen gözüyle kare incelemesi, "Tender memory" kalıbı (70–90 BPM, davulsuz, ped/müzik kutusu – kanalın müzik tarifi). Kodla **davulsuz fon müziği** üretmek için seçenek: `animation-studio`nun müzik motoru (müzik kutusu + ped, 80 BPM) → `assets/ses/`. |
| ElevenLabs (bağlayıcı) | Bağlı | Seslendirme: `creative_list_voices`, `creative_generate_speech` (`ses-yonetmeni`). Kredi harcar; önce onay. Bu bağlayıcı kısıtlı sürüm: müzik üretimi yok. |
| Creative Claw (eklenti) | Bağlanamadı (ağ) | Müzik (ElevenLabs Music, Lyria), ses efekti, seslendirme seçenekleri sunar. Bağlanırsa fon müziği için kullanılabilir; görsel/video üretiminde figür ve yıldız kuralları aynen geçerli. |
| `remotion` (eklenti) | Kurulu | Repodaki `remotion-*` becerileriyle aynı içerik. |
| `artifact-*`, `docs`, `pdf`, `pptx`, `xlsx`, `docx` | Genel | Video üretiminde gerekmez. Yayın raporu/plan paylaşmak gerekirse kullanılabilir. |
| `wizard:*`, `caveman` | Genel | Bu repoda kullanılmıyor. |

## Hazır kütüphaneler (kullanıcı izni, 2026-12-03)

Her şeyi sıfırdan kodlamak şart değil; iş daha iyi/hızlı olacaksa hazır kütüphane kullan.

**Koşullar**
1. Lisans ticari kullanıma uygun (MIT, ISC, Apache-2.0, OFL, CC0; CC BY ise atıfı `yayin.md`'ye yaz).
2. Sürüm sabitlenir (`package.json`); render internetsiz çalışır – dış varlık (Lottie JSON, SVG,
   yazı tipi) `assets/` altına indirilir, CDN'den çekilmez.
3. Renkler kanal paletine (`tema.ts › RENK`) uyarlanır; hazır stil olduğu gibi bırakılmaz.
4. Kanal kuralları aynen: insan/peygamber figürü yok (karakterli Lottie'ler dahil), Davut yıldızı
   çağrışımı yok, kandil yok. Hazır ikon setlerindeki yıldız/kandil ikonları kullanılmaz.
5. Eklenen her kütüphane bu tabloya bir satırla yazılır.

| Kütüphane | Lisans | Ne için | Durum |
|---|---|---|---|
| `@remotion/transitions`, `@remotion/shapes`, `@remotion/captions`, `@remotion/media-utils` | Remotion | geçiş, temel şekil, altyazı, ses ölçümü | kurulu (`studio/`) |
| `@remotion/paths` | Remotion | SVG yolunu çizerek belirtme, şekil dönüşümü | gerekince kur |
| `@remotion/noise` | Remotion | organik, sakin salınım (sabit kare olmasın) | gerekince kur |
| `@remotion/layout-utils` | Remotion | metni kutuya sığdırma (`fitText`, `measureText`) | gerekince kur |
| `@remotion/lottie` | Remotion | Lottie animasyonu oynatma | gerekince kur |
| Remotion Elements | ilgili kütüphane | hazır başlık, arka plan, grafik bileşenleri (`remotion-elements` becerisi) | gerekince |
| Motion Canvas 3.17 | MIT | çizilerek oluşan diyagram/akış klipleri | kurulu (`motion/`) |
| Lucide / Phosphor / Tabler ikonları | ISC / MIT / MIT | nesne ve ikon SVG'leri (`Nesneler.tsx`'e uyarlanarak) | gerekince |
| LottieFiles ücretsiz animasyonlar | her dosyanın lisansına bak | soyut hareketli öğeler (figürsüz) | gerekince |
| `flubber` | MIT | iki SVG şekli arasında yumuşak dönüşüm | gerekince kur |
| Fontsource (Montserrat, Lora, Amiri Quran) | OFL | yerel yazı tipleri | kurulu |
| `simple-icons` 16.39.0 | CC0-1.0 | sosyal medya simgeleri (kapanış hesap hapları), palete uyarlanır | kurulu (`studio/`) |

Not: Remotion bireysel kullanımda ücretsizdir; kanal bir şirkete dönüşürse lisans koşullarına
bak (`remotion-license` becerisi).

## Kural

Hangi araç kullanılırsa kullanılsın kanal kuralları (`CLAUDE.md`) ve tarz
(`kuran-ayet-reels`) geçerlidir: figür yok, yıldız çağrışımı yok, kandil yok, Arapça ve meal
ezberden yok, tilavette müzik yok.
