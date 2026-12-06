---
name: video-uret
description: EnbiyAnaliz için baştan sona kısa video üretimi (Reels/TikTok/Shorts) - brif, kanca, senaryo, kaynak doğrulama, görsel tarif, seslendirme, render, kalite kontrol ve yayın paketi. Kullanıcı yeni bir video, yeni bir âyet bölümü ya da mevcut bir projenin devamını istediğinde kullan. Örnek - "/video-uret Enbiyâ 2", "2. âyetin videosunu yap", "ornek-hesap-yaklasti projesini bitir".
---

# Video üretim hattı

Bu beceri, `.claude/agents/` altındaki uzman ajanları sırayla çalıştırır. Sen (ana oturum)
**yönetmensin**: her aşamanın çıktısını okur, kapıları (onay noktaları) uygular, sorun varsa
ilgili ajana geri gönderirsin. Ajanlar birbirini çağırmaz; çağıran sensin (Agent aracı,
`subagent_type` = ajan adı).

Kurallar: `CLAUDE.md`. Sahne şeması: `docs/sahne-katalogu.md`. İçerik bilgisi: `docs/platform-rehberi.md`.

## 0. Proje aç
- Proje adı: küçük harf, tire: `enbiya-02`, `enbiya-tanitim` vb. Klasör: `projeler/<proje>/`.
- Var olan bir projeyse dosyalara bakıp kaldığın aşamayı bul (brif.md → senaryo.md → dogrulama.md →
  video.json → ses → cikti/…/kalite.md → yayin.md) ve oradan devam et.
- Kullanıcıdan gelen meal, Arapça, tilavet, logo, ses dosyaları varsa önce `assets/` altına yerleştir
  (`assets/ses/<proje>/`, `assets/logo/`, `assets/gorsel/<proje>/`).

Tarz: `.claude/skills/kuran-ayet-reels/SKILL.md` her aşamada bağlayıcı (akış: Kanca → [önceki
âyet özeti] → Âyet → Açıklama → Sonuç → Dersler → Kapanış).

## 1. Brif → `icerik-stratejisti`
Çıktı: `projeler/<proje>/brif.md` (tek fikir, açı, **kanca araştırması**, 5+ puanlı kanca (Viral ≥ 4),
**ilk 3 saniye kurgusu**, akış, gerekli kaynaklar). Viral kanca kuralı: `docs/platform-rehberi.md` §1.

## 2. Senaryo → `senarist`
Çıktı: `projeler/<proje>/senaryo.md` (sahne sahne EKRAN/SES/NOT, süre tablosu ≤ 60 sn).

## 3. Kaynak denetimi → `kaynak-denetcisi`  ⛔ KAPI
Çıktı: `projeler/<proje>/dogrulama.md`, son satır `KARAR: ONAY | DÜZELTME GEREKLİ`.
- DÜZELTME → senariste `dogrulama.md` ile geri gönder, sonra yeniden denetle (en fazla 3 tur; sonra kullanıcıya sor).

## 4. Kullanıcı onayı  ⛔ KAPI
Kullanıcıya kısa ve tek mesajda göster: seçilen kanca (+ alternatif) ve hangi araştırma bulgusundan çıktığı, ilk 3 saniye kurgusu, tek fikir, sahne akışı + süre,
Arapça metin ve meal (kaynaklarıyla) – "Arapça ve meali siz de kontrol eder misiniz?".
Onay gelmeden 5. aşamaya geçme. (Kullanıcı "onay sormadan bitir" dediyse bu kapıyı atla ama
Arapça/meal hatırlatmasını teslimde yap.)

## 5. Görsel tarif → `sanat-yonetmeni`
Çıktı: `projeler/<proje>/video.json` + `cikti/<proje>/kareler.jpg` (güvenli alan katmanlı).
Sen de `kareler.jpg`'ye bak. Beğenmediğin bir şey varsa somut not ile geri gönder.
Bir sahne hazır türlerle anlatılamıyorsa (çizilerek oluşan diyagram, akış, dönüşüm) sanat yönetmeni
`motion-canvas` becerisiyle klip üretir; klip `assets/video/motion/` altından `gorsel` sahnesiyle girer.

## 6. Ses → `ses-yonetmeni`
ElevenLabs seslendirme, tilavet (kullanıcıdan / doğrulanmış), müzik; `video.json` dosya yolları.
Seslendirme kredisi harcar: toplam karakteri kullanıcıya bildirip onay al (ilk videoda; sonra
`projeler/_ses-ayarlari.md`'deki ayarla devam).
Ses yoksa bu aşama atlanabilir (sessiz taslak + geçici müzik).

## 7. Render
```bash
cd studio && npm run render -- <proje> --taslak   # hızlı, yarım çözünürlük – zamanlama kontrolü
cd studio && npm run render -- <proje>            # son: 1080x1920, H.264, -14 LUFS, kapak PNG
```
Render birkaç dakika sürer; arka planda çalıştır ve bitmesini bekle.
4:5 akış sürümü gerekiyorsa: `npm run render -- <proje> --format 4:5`.

## 8. Kalite kontrol → `kalite-kontrol`  ⛔ KAPI
Çıktı: `cikti/<proje>/kalite.md` → `KARAR: GEÇTİ | KALDI`. KALDI → ilgili ajana geri gönder,
düzeltme sonrası 7–8'i tekrarla.

## 9. Yayın paketi → `yayin-editoru`
Çıktı: `projeler/<proje>/yayin.md` (platform başına metin + hashtag + kapak).

## 10. Teslim
- Son MP4'ü ve kapak PNG'yi kullanıcıya gönder (SendUserFile), `yayin.md` özetini yaz.
- Kullanıcının "Video Atolyesi" klasörüne de yaz: bilgisayarı bağlıysa (`list_computer_folders`)
  oraya kopyala; değilse dosyanın sohbette ve `cikti/<proje>/` altında olduğunu söyle.
- `kuran-ayet-reels` › "Teslim öncesi kontrol" listesini raporda tek tek işaretle.
- `PROJE-NOTLARI.md` › Videolar bölümüne kısa kayıt ekle (ad, süre, durum, kaynaklar).
- `projeler/_seri-plani.md` varsa sıradaki âyeti işaretle.
- Değişiklikleri commit'le ve çalışma dalına push'la (kullanıcı aksini söylemediyse).

## Kısayollar
- "Sadece kanca öner" → yalnız 1. aşama, kancaları göster.
- "Hızlı taslak" → 1–2–3 (denetim atlanmaz!) → 5 → 7 `--taslak`.
- "Var olan videoyu düzelt" → ilgili ajan + 7–8.
- Paralel çalışabilecekler: 6 (ses) ile 5'in yineleme turları; 9 ile kullanıcıya teslim hazırlığı.
