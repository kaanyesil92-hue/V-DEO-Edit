import { kelimeSayisi } from "./Yazi";

/**
 * Parçaları, kelime sayılarıyla orantılı olarak [bas, bas+sure] aralığına dağıtır.
 * Seslendirme varken satırların, söylendikleri ana yakın belirmesini sağlar.
 * Dönen değer: her parçanın başlangıç karesi.
 */
export const agirlikliBaslangiclar = (parcalar: string[], bas: number, sure: number, enAzKelime = 1, sabitPay = 0): number[] => {
  const w = parcalar.map((p) => Math.max(enAzKelime, kelimeSayisi(p)) + sabitPay);
  const toplam = w.reduce((a, b) => a + b, 0);
  let imlec = bas;
  return w.map((x) => {
    const b = Math.round(imlec);
    imlec += (x / toplam) * sure;
    return b;
  });
};
