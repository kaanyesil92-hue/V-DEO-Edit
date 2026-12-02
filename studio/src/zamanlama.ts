/**
 * Sahne süreleri ve ses aralıkları. Saf fonksiyonlar: hem Remotion içinde
 * (calculateMetadata) hem Node betiklerinde (kontrol) aynı hesap kullanılır.
 */
import { FPS, GECIS_SN } from "./tema";
import type { Sahne, Zamanlama } from "./sema";

/** Seslendirme sahneye girdikten kaç saniye sonra başlar. */
export const SES_ONCE_SN = 0.45;
/** Ses bittikten sonra sahnenin nefes payı. */
export const SES_SONRA_SN = 0.7;
/** Âyet sahnesinde tilavet ile meal okuması arasındaki boşluk. */
export const TILAVET_ARASI_SN = 0.5;

export type SesSureleri = { seslendirmeSn: number | null; tilavetSn: number | null };

/** Bir sahnenin içerik süresi (geçiş payı hariç), saniye. */
export const icerikSuresi = (sahne: Sahne, ses: SesSureleri): number => {
  const enAz = sahne.saniye;
  if (sahne.tur === "ayet") {
    const t = ses.tilavetSn ?? 0;
    const s = ses.seslendirmeSn ?? 0;
    if (!t && !s) return enAz;
    const gerekli =
      SES_ONCE_SN + t + (t && s ? TILAVET_ARASI_SN : 0) + s + SES_SONRA_SN;
    return Math.max(enAz, gerekli);
  }
  if (ses.seslendirmeSn) {
    return Math.max(enAz, SES_ONCE_SN + ses.seslendirmeSn + SES_SONRA_SN);
  }
  return enAz;
};

export const gecisKare = Math.round(GECIS_SN * FPS);

export const zamanla = (
  sahneler: Sahne[],
  sesler: SesSureleri[],
  fps = FPS,
): Zamanlama[] => {
  const g = Math.round(GECIS_SN * fps);
  let imlec = 0;
  return sahneler.map((s, i) => {
    const sonMu = i === sahneler.length - 1;
    // Geçiş, iki sahneyi örtüştürür; içerik süresi kısalmasın diye payı ekliyoruz.
    const kare = Math.round(icerikSuresi(s, sesler[i]) * fps) + (sonMu ? 0 : g);
    const z: Zamanlama = {
      kare,
      baslangic: imlec,
      seslendirmeSn: sesler[i].seslendirmeSn,
      tilavetSn: sesler[i].tilavetSn,
    };
    imlec += kare - (sonMu ? 0 : g);
    return z;
  });
};

export const toplamKare = (z: Zamanlama[]): number => {
  if (!z.length) return 1;
  const son = z[z.length - 1];
  return son.baslangic + son.kare;
};

/** Sahne içindeki ses başlangıçları (sahneye göre, saniye). */
export const sesBaslangiclari = (sahne: Sahne, z: Zamanlama) => {
  if (sahne.tur === "ayet") {
    const tilavet = z.tilavetSn ? SES_ONCE_SN : null;
    const seslendirme = z.seslendirmeSn
      ? SES_ONCE_SN + (z.tilavetSn ? z.tilavetSn + TILAVET_ARASI_SN : 0)
      : null;
    return { tilavet, seslendirme };
  }
  return { tilavet: null, seslendirme: z.seslendirmeSn ? SES_ONCE_SN : null };
};

/** Müzik ducking'i için mutlak (videoya göre) ses aralıkları, kare cinsinden. */
export const sesAraliklari = (
  sahneler: Sahne[],
  zaman: Zamanlama[],
  fps = FPS,
) => {
  const konusma: [number, number][] = [];
  const tilavet: [number, number][] = [];
  sahneler.forEach((s, i) => {
    const z = zaman[i];
    const b = sesBaslangiclari(s, z);
    if (b.tilavet !== null && z.tilavetSn) {
      const a = z.baslangic + b.tilavet * fps;
      tilavet.push([a, a + z.tilavetSn * fps]);
    }
    if (b.seslendirme !== null && z.seslendirmeSn) {
      const a = z.baslangic + b.seslendirme * fps;
      konusma.push([a, a + z.seslendirmeSn * fps]);
    }
  });
  return { konusma, tilavet };
};
