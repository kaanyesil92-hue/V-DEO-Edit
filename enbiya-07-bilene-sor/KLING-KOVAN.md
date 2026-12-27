# "Bir bilene sor" v12 – Kling 1. parça: kovan ve dans (27.12.2026)

Başlangıç ve bitiş karesi: `kling/kovan-ilk.png`. Kullanıcı onayı olmadan üretilmez.

## 1. Ayarlar
| Ayar | Değer |
|---|---|
| Araç / model | `image_to_video` / `kling-video-v3_0` |
| Süre | `6` |
| Çözünürlük | `1080p` |
| `prefer_multi_shots` | `false` (varsayılanı açık) |
| `enable_audio` | `false` (varsayılanı açık) |
| `imageCount` | `1` |
| `first_image` | `kovan.mp4`'ün ilk karesi, 1080x1920 |
| `tail_image` | **aynı kare** |
| Oran | Ayarı yok; resimden gelir |

- **Neden 6 sn:** İki koşu ve iki dönüş tam sığar (1,6 + 1,4 + 1,6 + 1,4). Son kare ilk kareyle aynı olduğu için film uç uca döner. Kovan bölümü yaklaşık 15,5 sn; 2,6 tur yeter, koşunun hızına dokunulmaz.
- **İlk kare:** Koda göre 0. kare koşunun başı; dansçı yerinde ve 40° sağa dönük. Videoyu burada açamadım; yüklemeden önce kareye gözle bakın. Yazılı `2-kovan.jpg` yüklenmesin.
- **Kare hazır:** `kling/kovan-ilk.png`; sağ kenardaki koyu şerit kırpıldı.
- **Netlik:** Kaynak 724x1286, büyütülünce biraz yumuşak kalabilir. Blender kuruluysa `blender/kovan_film.py KLASOR 0` aynı kareyi yeniden çizer; çıktı boyutuna bakılmalı.
- **Kredi:** Defterdeki tahminle 6 × 8 = yaklaşık 48 (doğrulanmadı). Son söz `kling-tasarruf`'ta.

## 2. Prompt
```
Vertical 9:16, 6 seconds, one single continuous shot, no cuts. Photorealistic macro nature documentary, real-time speed. Animate the input image; keep its bees, honeycomb, framing and warm light exactly as they are.

DANCER: the pollen-dusted bee in the center. WATCHER: the clean bee without pollen at the lower left of the Dancer.

Shot 1 (0-6s): Static locked camera facing a vertical honeycomb. The Dancer performs a honeybee waggle dance, walking on the comb:
- 0-1.6s: it walks a short straight line toward the upper right, about half its body length, head pointing to the upper right, its whole body shaking fast from side to side.
- 1.6-3s: the shaking stops. It turns to its right in one small tight half loop, walks calmly back down to its starting spot and faces the upper right again.
- 3-4.6s: it repeats the same straight shaking walk, from the same spot, in the same upper-right direction, at the same speed.
- 4.6-6s: the shaking stops. It turns to its left in one small tight half loop, walks calmly back to its starting spot and ends in exactly the same pose as in the first frame.

The Dancer always walks head first, feet on the comb, never backward, never sliding, never flying. It shakes only during the two straight walks.

The Watcher stays in its place the whole time, calm, head toward the Dancer, only its antennae moving gently. All other bees stay in their places and barely move. The comb and the light do not change. The area to the upper right of the Dancer stays clear.

SOUND: silent. No music, no speech, no narrator.

RULES: Static camera, no zoom. No new bees, no bee leaves. The Dancer never walks over the Watcher; its left turn stays small and passes above the Watcher. Natural bee anatomy: six legs, four wings, wings folded over the back. Honeycomb cells stay hexagonal, filled with honey or capped with wax; no round dark holes. No arrows, lines, trails or light effects. No text, subtitles, logos or watermarks; no Arabic writing. No people. No close-up of eyes, no eye shapes, no concentric circles. No lanterns, stars or religious symbols.
```

## 3. Türkçesi (tek plan, kamera hiç kıpırdamaz)
- **0–1,6 sn:** Polenli arı sağ üste kısa, düz bir çizgide titreyerek yürür.
- **1,6–3 sn:** Titreme durur; sağdan dönüp başladığı yere gelir.
- **3–4,6 sn:** Aynı yerden, aynı yöne, aynı hızla yine titreyerek yürür.
- **4,6–6 sn:** Titreme durur; bu kez soldan döner, ilk karedeki duruşuna gelir.
- **Bizim arı:** Sol altta, polensiz, dansçıya dönük; yalnız antenleri oynar.
- **Öteki arılar, petek ve ışık:** Olduğu gibi kalır.

## 4. Riskli yer
**En riskli an dönüşler.** Arı geri geri kayabilir, dönüşte de titreyebilir ya da ikisinde de aynı yandan dönebilir. İkinci risk: ilk ve son kare aynı olduğu için model hareketi çok az yapabilir.

**Tuttu sayılması için:**
1. İki koşu da sağ üste ve aynı yerden.
2. Titreme yalnız düz koşuda.
3. Geri geri yürüme yok.
4. Bizim arı yerinde.
5. Kamera ve petek sabit.

İki dönüş aynı yandan olursa kusur sayılmaz; eski filmde de öyleydi. Koşu süresi 1,6 sn'den biraz farklı çıkarsa çubuk ona göre ayarlanır.

**Bozulursa:**
- **Hareket çok azsa:** `tail_image` kaldırılır, prompt aynı kalır.
- **Dönüş ya da yön yanlışsa:** 3.0 ile 3 sn: tek koşu, tek sağdan dönüş, ilk ve son kare aynı (tahminle 24 kredi).
- **İkinci deneme de bozulursa:** Üçüncüsü yapılmaz, eski `kovan.mp4` kalır.

## 5. Kurguda eklenecekler (Remotion)
- **Işık:** "O, kovana döndü" derken bizim arıda, sonra dansçıda, 3. sahnenin başında yine bizim arıda. Bizim arının kovana yürüyerek girişi bu prompt'ta yok; senaryo onu ışıkla anlatıyor.
- **"Yön" oku ve "uzaklık" çubuğu:** Dansçının yeri değişebileceği için konumları Kling görüntüsünden yeniden ölçülmeli. Çubuk koşu başlayınca dolmaya başlar, titreme bitince durur.
- **Döngü:** Koşular her 3 saniyede bir başlar; bir koşunun başı "süresi" sözüne denk getirilir. Ek yeri belli olursa birkaç karelik yumuşak geçiş yeter.
- **Alt bölümün karartılması, altyazı, Cem'in sesi, okun yola dönüşmesi.**

## Kredi denetimi (`kling-tasarruf`)
Bakiye 1501. Bu iş yaklaşık 48 kredi (tahmin, doğrulanmadı). En çok iki deneme; ikisi de bozulursa eski `kareler/kovan.mp4` kalır. Ücret ölçülmeden tarlalara geçilmez.

## 1. denemenin sonucu (27.12.2026)
Bozuldu, 48 kredi (`kling/kovan-deneme-1.mp4`). Koşu ve dönüş yok, arının görünüşü değişiyor. Yan yana: `kling/karsilastirma.mp4`. Bu prompt aynı ayarlarla yinelenmesin.
