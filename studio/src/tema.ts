/**
 * EnbiyAnaliz marka teması ve platform ayarları.
 * Tüm sahneler renk, yazı boyu ve güvenli alanı BURADAN okur.
 * Değiştirmek istediğin bir marka kuralı varsa yalnızca bu dosyayı düzenle.
 */

export const RENK = {
  zeminUst: "#FAF4E4",
  zeminAlt: "#EDE2C8",
  yazi: "#17362E", // koyu yeşil – ana yazı
  vurgu: "#9A6408", // koyu altın – vurgu kelimeler, halkalar
  vurguAcik: "#C9952E", // açık altın – parıltı, çizgi
  ikincil: "#566B61", // ikincil yazı, kaynak notları
  madalyon: "#1F4A3E", // madalyon iç zemini
  krem: "#FFFDF6",
  gri: "#8C8C84", // "yapılmayan" / pasif durum
} as const;

/** Kare hızı – tüm platformlar için 30 fps. */
export const FPS = 30;

export type FormatAdi = "9:16" | "4:5" | "1:1";

/**
 * Platform formatları.
 * 9:16 → Reels, TikTok, YouTube Shorts, Facebook Reels, X (dikey)
 * 4:5  → Instagram / Facebook akış gönderisi
 * 1:1  → X / Facebook kare gönderi
 */
export const FORMATLAR: Record<FormatAdi, { width: number; height: number }> = {
  "9:16": { width: 1080, height: 1920 },
  "4:5": { width: 1080, height: 1350 },
  "1:1": { width: 1080, height: 1080 },
};

/**
 * Güvenli alan (piksel, 1080 genişlik için).
 * 9:16'da üstte platform başlığı, altta açıklama/müzik satırı (~%20),
 * sağda beğen/yorum/paylaş düğmeleri kalır. Önemli yazı ve logo bu alanlara girmez.
 */
export const GUVENLI_ALAN: Record<
  FormatAdi,
  { ust: number; alt: number; sol: number; sag: number }
> = {
  "9:16": { ust: 220, alt: 400, sol: 80, sag: 150 },
  "4:5": { ust: 90, alt: 110, sol: 80, sag: 80 },
  "1:1": { ust: 80, alt: 90, sol: 80, sag: 80 },
};

/** Yazı boyları (1080 genişlikte). Ekranda okunurluk için alt sınırları koru. */
export const YAZI = {
  kanca: 92, // ilk 3 saniyenin büyük sorusu
  baslik: 84,
  altBaslik: 56,
  meal: 58,
  arapca: 96,
  aciklama: 50,
  etiket: 34,
  not: 30,
  altyazi: 50,
} as const;

/** Geçiş süresi (saniye). Sert kesme yok – her sahne yumuşak geçişle bağlanır. */
export const GECIS_SN = 0.6;

/** Sakin tempo: kelime başına giriş gecikmesi (saniye). */
export const KELIME_ARALIK_SN = 0.09;

/** Ses seviyeleri (0–1, Remotion ses çarpanı). Son ses -14 LUFS'e ayrıca normalize edilir. */
export const SES = {
  muzikTam: 0.55, // konuşma yokken fon müziği
  muzikKonusma: 0.14, // seslendirme varken (ducking)
  muzikTilavet: 0, // Arapça okunurken müzik tamamen susar
  seslendirme: 1,
  tilavet: 1,
  efekt: 0.5,
  rampaSn: 0.5, // ducking geçiş süresi
} as const;
