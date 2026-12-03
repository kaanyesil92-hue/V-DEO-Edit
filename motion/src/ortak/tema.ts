/**
 * EnbiyAnaliz marka teması – Motion Canvas tarafı.
 * Remotion'daki studio/src/tema.ts ile aynı değerler; birini değiştirirsen ötekini de değiştir.
 */
export const RENK = {
  zeminUst: '#FAF4E4',
  zeminAlt: '#EDE2C8',
  yazi: '#17362E',
  vurgu: '#9A6408',
  vurguAcik: '#C9952E',
  ikincil: '#566B61',
  krem: '#FFFDF6',
  gri: '#8C8C84',
} as const;

export const FONT = {
  baslik: 'EA Montserrat',
  meal: 'EA Lora',
  arapca: 'EA Amiri Quran',
} as const;

/** 1080×1920 tuval. Motion Canvas'ta (0,0) tuvalin ORTASIDIR. */
export const TUVAL = {genislik: 1080, yukseklik: 1920} as const;

/** Güvenli alan (piksel): üst 220, alt 400, sağ 150, sol 80. */
export const GUVENLI = {ust: 220, alt: 400, sag: 150, sol: 80} as const;

/** Güvenli alanın sınırları, merkez koordinatında. */
export const ALAN = {
  sol: -TUVAL.genislik / 2 + GUVENLI.sol, // -460
  sag: TUVAL.genislik / 2 - GUVENLI.sag, // 390
  ust: -TUVAL.yukseklik / 2 + GUVENLI.ust, // -740
  alt: TUVAL.yukseklik / 2 - GUVENLI.alt, // 560
  /** Güvenli alanın merkezi – ana nesneyi buraya koy. */
  merkezX: (GUVENLI.sol - GUVENLI.sag) / 2, // -35
  merkezY: (GUVENLI.ust - GUVENLI.alt) / 2, // -90
  genislik: TUVAL.genislik - GUVENLI.sol - GUVENLI.sag, // 850
} as const;

/** Sakin tempo: varsayılan geçiş süreleri (saniye). */
export const SURE = {giris: 0.7, gecis: 0.6, nefes: 0.5} as const;
