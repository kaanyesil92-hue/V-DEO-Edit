---
name: motion-canvas
description: EnbiyAnaliz için Motion Canvas ile vektör animasyon klibi üretir (çizilerek beliren şekiller, yol animasyonu, diyagram, akış, dönüşen nesne) ve klibi Remotion videosuna `gorsel` sahnesi olarak bağlar. Remotion şablonundaki hazır sahne türlerinin yetmediği, prosedürel/çizgisel bir anlatım gerektiğinde kullan. Örnek - "bu sahneyi motion canvas ile yap", "çizilerek oluşan bir diyagram lazım", "motion canvas klibi ekle".
---

# Motion Canvas klibi

Remotion **ana şablondur** (video.json → tam video, ses, altyazı, geçiş). Motion Canvas
**yardımcı motordur**: tek bir sahnelik, sessiz, vektör animasyon klibi üretir. Klip
`assets/video/motion/<klip>.mp4` olarak çıkar ve Remotion'da `gorsel` sahnesiyle kullanılır.

Ne zaman Motion Canvas?
- Çizgi kendini çizecek (`end` animasyonu), yol/ok akacak, şekil şekle dönüşecek.
- Birbirine bağlı çok öğeli diyagram, zincir, akış, döngü.
- Kod-güdümlü zamanlama (generator: `yield*`) ile adım adım anlatım.
Değilse (kanca, âyet, meal, kart, sayaç…) mevcut Remotion sahne türünü kullan.

## Klasör

```
motion/
  vite.config.ts            her src/klipler/*.ts ayrı proje; publicDir = ../assets
  src/ortak/tema.ts         RENK, FONT, ALAN (güvenli alan, merkez koordinatında)
  src/ortak/fontlar.(ts|css) yerel yazı tipleri – sahne başlamadan yüklenir
  src/ortak/zemin.tsx       krem degrade zemin
  src/klipler/<klip>.ts     proje dosyası (önce '../ortak/fontlar' içe aktarılır)
  src/klipler/<klip>.meta   1080×1920, 30 fps, ffmpeg dışa aktarıcı
  src/sahneler/<klip>.tsx   sahne kodu (makeScene2D)
  scripts/render.mjs        başsız render + son kodlama + önizleme
```

Örnek klip: `etiket-dongusu` (Enbiyâ 5 – aynı söz, değişen etiketler).

## Yeni klip – adımlar

1. **Kopyala:** `src/klipler/etiket-dongusu.ts` + `.meta` → `src/klipler/<klip>.ts/.meta`;
   sahne için `src/sahneler/<klip>.tsx`. Proje dosyasında `name` ve sahne yolunu değiştir.
   `.meta` dosyasını aynen koru (boyut 1080×1920, `rendering.fps` 30, dışa aktarıcı
   `@motion-canvas/ffmpeg`, `includeAudio: false`).
2. **Sahneyi yaz** (`makeScene2D`):
   - İlk satır `zeminEkle(view)`. Renk/yazı tipi yalnız `RENK` / `FONT`'tan.
   - (0,0) tuvalin ortası. Önemli her şey `ALAN` içinde: x ∈ [-460, 390], y ∈ [-740, 560];
     ana nesneyi `ALAN.merkezX` (-35) etrafına koy.
   - Sabit kare yok: sahneye `yield loop(() => …)` ile çok yavaş bir nefes/salınım ekle.
   - Tempo sakin: geçişler 0,5–0,9 sn, her yazı en az ~1 sn ekranda durur.
   - Ekranda aynı anda tek ana nesne; yazılar kısa (≤ 6 kelime/satır, en az 46 px).
   - Kanal kuralları burada da geçerli: figür/siluet yok, Davut yıldızını çağrıştıran şekil
     yok (köşe sayısı 6 olan yıldız/çokgen, iç içe üçgen kullanma), kandil yok.
   - Âyet/meal metni Motion Canvas klibine **konmaz**; o, Remotion `ayet` sahnesinin işi.
     Klipteki alıntılar senaryodaki onaylı metinle birebir olmalı.
3. **Render + önizleme:**
   ```bash
   cd motion && npm run render -- <klip> --kareler
   ```
   Çıktılar: `assets/video/motion/<klip>.mp4` (H.264 High, yuv420p TV, 30 fps, sessiz) ve
   `cikti/motion/<klip>-kareler.jpg` (8 kare). Temas sayfasını **mutlaka Read ile aç ve bak**:
   güvenli alan, taşma, boş/üst-ağır kompozisyon, okunurluk. Düzelt → yeniden render.
4. **Remotion'a bağla** (`projeler/<proje>/video.json`):
   ```json
   { "tur": "gorsel", "dosya": "video/motion/<klip>.mp4", "hareket": "yakinlas", "saniye": 16,
     "seslendirme": { "metin": "…" } }
   ```
   Klip zaten 9:16 ve kendi yazısını taşıyorsa `baslik`/`altYazi` verme; `saniye`yi klip
   süresine (render çıktısında yazar) eşitle. Ses, müzik ve altyazı Remotion'da eklenir.
5. `npm run kareler -- <proje>` (studio) ile videonun bütününde klibin geçişlerine bak.

## Motion Canvas kısa başvuru

```tsx
import {Line, Node, Rect, Txt, Circle, makeScene2D} from '@motion-canvas/2d';
import {all, sequence, chain, loop, waitFor, createRef, createRefArray,
        easeOutCubic, easeInOutSine, easeOutBack} from '@motion-canvas/core';

const r = createRef<Rect>();
view.add(<Rect ref={r} width={280} height={340} radius={30} stroke={RENK.yazi} lineWidth={7} end={0} />);
yield* r().end(1, 1.1, easeInOutSine);          // kenar kendini çizer
yield* all(r().scale(1.1, 0.6), r().opacity(0.5, 0.6));   // paralel
yield* sequence(0.15, ...satirlar.map(s => s.end(1, 0.45))); // kademeli
yield loop(() => r().rotation(-1, 2.5).to(1, 2.5));         // arka plan (bekletmez)
```
- `layout` verilen `Rect` içeriğine göre boyutlanır (`padding`, `gap`, `direction`).
- Gradyan: `new Gradient({type: 'linear', from, to, stops})` (düz nesne verme).
- Yazı tipi yüklenmeden metin ölçülmesin diye proje dosyası `../ortak/fontlar`'ı ilk satırda
  içe aktarır; yeni ağırlık/aile gerekirse `fontlar.css` + `fontlar.ts`'e ekle.

## Önizleme (isteğe bağlı)

`cd motion && npm run dev` → Motion Canvas editörü (http://127.0.0.1:9000). Bulut oturumunda
gerek yok: `render --kareler` yeterli.

## Sorun giderme

- `npm run lint` (motion/) → `tsc --noEmit`.
- Render takılırsa betik 10 dk sonra durur; tarayıcı hatası `[tarayıcı]` satırında görünür.
- Editörün dış istekleri (sürüm kontrolü vb.) betikte engellenir; render internet istemez.
- Eklenti paketleri CommonJS: `vite.config.ts` içindeki `cjs()` sarmalayıcısını kaldırma.
