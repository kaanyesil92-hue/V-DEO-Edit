/**
 * Video tarifi (video.json) şeması.
 * Ajanlar videoyu bu şemaya uyan bir JSON olarak yazar; şablon onu çizer.
 * Ayrıntılı açıklama: docs/sahne-katalogu.md
 */
import { z } from "zod";

/** Kodla çizilen nesneler (figür yok, yalnız nesne). */
export const NESNELER = [
  "kum-saati",
  "kronometre",
  "terazi",
  "pusula",
  "kitap",
  "parsomen",
  "madalyon",
  "kagit",
  "soru",
  "tik",
  "carpi",
] as const;
export const nesneSema = z.enum(NESNELER);

/** Sahneye özel illüstrasyonlar (bilesenler/cizimler) – `cizim` sahne türü için. */
export const CIZIM_ADLARI = [
  "etiket-yagmuru",
  "buyutec-geri",
  "etiket-panosu",
  "kalkan-dusunce",
  "ayrim",
  "kagit-ucak",
  "kum-saati-sonra",
  "tomar-bildirim",
  "fisilti",
  "gok-balonlar",
  "yagmur-semsiye",
  "once-an-sonra",
  "kok-agaci",
  "iz-okuma",
  "el-alim",
  "ayakkabi-yagmur",
  "uc-an",
  "yapboz",
  "saklambac",
  "yagmur-hikayesi",
  "dedektif",
  "halkalar",
  "film-seridi",
  "hoyuk-kanca",
  "hoyuk-kuruldu",
  "hoyuk-kirildi",
  "hoyuk-katmanlar",
  "hoyuk-kesit",
  "hoyuk-bugun",
] as const;
export type CizimAdi = (typeof CIZIM_ADLARI)[number];
export type NesneAdi = z.infer<typeof nesneSema>;

/** Seslendirme: metin her zaman yazılır (altyazı + denetim için), dosya gelince süre ona uyar. */
const seslendirmeSema = z.object({
  metin: z.string().min(1),
  /** assets/ klasörüne göre yol, ör. "ses/hesap/01-kanca.mp3" */
  dosya: z.string().optional(),
});

const ortak = {
  /** Sahnenin kısa adı (zaman çizelgesinde görünür). */
  ad: z.string().optional(),
  /** En az süre (saniye). Ses dosyası daha uzunsa sahne sese göre uzar. */
  saniye: z.number().positive().max(30).default(5),
  seslendirme: seslendirmeSema.optional(),
};

export const kancaSema = z.object({
  tur: z.literal("kanca"),
  ...ortak,
  /** 1–3 kısa satır. *yıldız* içindeki kelimeler altınla vurgulanır. */
  satirlar: z.array(z.string()).min(1).max(3),
  ustEtiket: z.string().optional(),
  nesne: nesneSema.optional(),
});

export const ayetSema = z.object({
  tur: z.literal("ayet"),
  ...ortak,
  sureAdi: z.string(), // "ENBİYÂ"
  ayetNo: z.number().int().positive(),
  /** Pil ve madalyonda âyet no yerine yazılır, ör. "2–3" (iki âyetin birlikte meallendiği yer). */
  ayetEtiketi: z.string().optional(),
  /** Arapça metin, anlam bölümlerine ayrılmış. Kaynak: Tanzil (Uthmani/simple) – ezberden yazılmaz. */
  arapca: z.array(z.string()).min(1),
  /** Diyanet meali, kelimesi kelimesine, arapca ile aynı sayıda bölüm. */
  meal: z.array(z.string()).min(1),
  /** Ekranda sonda görünen künye, ör. "(Enbiyâ, 21/1)" */
  kunye: z.string(),
  arapcaKaynak: z.string(), // ör. "Tanzil.net – Uthmani"
  mealKaynak: z.string(), // ör. "Diyanet İşleri meali – Açık Kuran"
  /** Tilavet kaydı (assets/ altında). Okunurken müzik tamamen susar. */
  tilavet: z.string().optional(),
  /** Meal yalnızca âyetin bir kısmıysa true (denetim raporunda not edilir). */
  kismi: z.boolean().default(false),
  /** false → Arapça ekranda gösterilmez (veri kaynak/tilavet eşlemesi için kalır); yalnız meal. */
  arapcaGoster: z.boolean().default(true),
  /** Mealde altınla vurgulanacak kelimeler (yalnız görünüm; meal metni değişmez). */
  mealVurgu: z.array(z.string()).optional(),
  /**
   * Kartlı görünüm (referans tarz): üstte künye pili, gece sahneli resimli kart,
   * altında çerçeveli Arapça ve meal. Yoksa klasik görünüm.
   */
  kart: z
    .object({
      sahne: z.enum(["gece"]).default("gece"),
      /** Kartın köşesindeki küçük pil, ör. "Mekke · 112 âyet". */
      rozet: z.string().optional(),
    })
    .optional(),
});

export const zincirSema = z.object({
  tur: z.literal("zincir"),
  ...ortak,
  /** Sırayla, ekranda tek tek görünen cümleler (Bölüm 1'deki "…varsa, … var" zinciri). */
  adimlar: z
    .array(z.object({ metin: z.string(), nesne: nesneSema.optional() }))
    .min(2)
    .max(6),
});

export const aciklamaSema = z.object({
  tur: z.literal("aciklama"),
  ...ortak,
  baslik: z.string(),
  maddeler: z.array(z.string()).max(4).default([]),
  numarali: z.boolean().default(true),
  nesne: nesneSema.optional(),
  /** Tefsir bilgisi için kayıt notu, ör. "Tefsir kaynaklarında nakledildiğine göre" */
  not: z.string().optional(),
});

export const sayacSema = z.object({
  tur: z.literal("sayac"),
  ...ortak,
  baslangic: z.number().int().default(1),
  bitis: z.number().int(),
  ustYazi: z.string().optional(),
  altYazi: z.string(),
});

export const alintiSema = z.object({
  tur: z.literal("alinti"),
  ...ortak,
  metin: z.string(),
  arapca: z.string().optional(),
  kaynak: z.string().optional(),
});

export const derslerSema = z.object({
  tur: z.literal("dersler"),
  ...ortak,
  baslik: z.string().default("Bu âyetten dersler"),
  /** Her karta gelişinde basılan küçük damga (ör. "SOBE!"); videonun ana vurgusunu derslere taşır. */
  damga: z.string().optional(),
  maddeler: z
    .array(z.object({ baslik: z.string(), cumle: z.string() }))
    .min(1)
    .max(3),
});

export const gorselSema = z.object({
  tur: z.literal("gorsel"),
  ...ortak,
  /** assets/ altındaki görsel (png/jpg/webp) ya da video (mp4/webm). */
  dosya: z.string(),
  hareket: z.enum(["yakinlas", "uzaklas", "sola", "saga"]).default("yakinlas"),
  baslik: z.string().optional(),
  altYazi: z.string().optional(),
});

export const etiketlerSema = z.object({
  tur: z.literal("etiketler"),
  ...ortak,
  /** Ortadaki, hiç değişmeyen nesne (ör. "parsomen" = aynı söz). */
  merkez: nesneSema.default("parsomen"),
  /**
   * Sırayla asılan etiketler. Yeni etiket gelince eskisi düşer (çürütülmeden değiştirilir).
   * ust: etiketin üstündeki küçük yazı ("Önce", "Sonra"…); sart: true → altın "şart" etiketi;
   * not: etiket asılıyken altta beliren cümle.
   */
  etiketler: z
    .array(
      z.object({
        metin: z.string(),
        ust: z.string().optional(),
        sart: z.boolean().default(false),
        not: z.string().optional(),
      }),
    )
    .min(2)
    .max(5),
});

export const karsilastirmaSema = z.object({
  tur: z.literal("karsilastirma"),
  ...ortak,
  ust: z.string().optional(),
  /** Üst üste iki kart: ilki olumlu (altın ✔), ikincisi olumsuz (gri). */
  kartlar: z
    .array(z.object({ baslik: z.string(), cumle: z.string(), olumlu: z.boolean().default(true) }))
    .length(2),
  /** Sonda kartlar soluklaşır ve bu soru tek başına büyür. */
  soru: z.string().optional(),
});

/** SONUÇ – tek cümlelik bağlama + sonraki âyete köprü (dersler'den önce). */
export const sonucSema = z.object({
  tur: z.literal("sonuc"),
  ...ortak,
  /** Videonun bıraktığı tek cümle. `*vurgu*` ve `\n` kullanılabilir. */
  cumle: z.string(),
  /** Sonraki âyete merak köprüsü (ör. "Peki onlara ne cevap verildi?"). */
  kopru: z.string().optional(),
  nesne: nesneSema.optional(),
});

/**
 * ÇİZİM – referans tarzın ana sahnesi: üstte sahneye özel illüstrasyon, altında
 * iki katlı yazı (gri giriş + kalın ana cümle). Her adımda illüstrasyon durum değiştirir.
 */
export const cizimSema = z.object({
  tur: z.literal("cizim"),
  ...ortak,
  cizim: z.enum(CIZIM_ADLARI),
  /** Akıştaki yeri (denetim için): kanca, önceki âyet özeti, açıklama, sonuç, paylaş. */
  rol: z.enum(["kanca", "ozet", "aciklama", "sonuc", "paylas"]).default("aciklama"),
  /**
   * Çizimi bu durumdan başlat: önceki durumlar baştan bitmiş görünür. Aynı çizim kanca,
   * açıklama ve sonuçta kullanılırken hikâye kaldığı yerden sürer (ör. sonuçta 4).
   */
  cizimAdim: z.number().int().min(0).max(24).default(0),
  /** Çizim alanı ölçeği (1 = 760×608 px); büyük çizimli sahneler için 1.1–1.2. */
  cizimOlcek: z.number().min(0.7).max(1.3).default(1),
  adimlar: z
    .array(
      z.object({
        ust: z.string().optional(),
        ana: z.string(),
        /** Adıma ek süre payı (kelime cinsinden; + uzatır, − kısaltır). Okuma süresi dengesi için. */
        pay: z.number().min(-4).max(8).optional(),
      }),
    )
    .min(1)
    .max(6),
});

export const kapanisSema = z.object({
  tur: z.literal("kapanis"),
  ...ortak,
  /** Ör. "Devam edecek: 2. âyet". Serinin son videosunda null bırak. Numara/“1/3” yazılmaz. */
  devamEdecek: z.string().nullable().default("devam edecek…"),
  /** assets/ altındaki logo PNG'si (varsayılan: kanalın resmî logosu, 2026-12-03). */
  logo: z.string().default("logo/EnbiyAnaliz-logo-v2.png"),
  /** Sosyal medya hesapları: simge + hesap adı hapları (Simple Icons, CC0). */
  hesaplar: z
    .array(z.object({ platform: z.enum(["instagram", "facebook", "tiktok", "x", "youtube"]), ad: z.string() }))
    .optional(),
  cagri: z.string().optional(), // ör. "Takipte kalın"
  /** Logonun üstündeki künye: ör. "ENBİYÂ SÛRESİ · 5. ÂYET". */
  kunye: z.string().optional(),
  /** Hesap adı, ör. "@EnbiyAnaliz". */
  hesap: z.string().optional(),
  /** Platform pilleri, ör. ["Instagram", "TikTok", "YouTube", "Facebook", "X"]. */
  platformlar: z.array(z.string()).optional(),
});

export const sahneSema = z.discriminatedUnion("tur", [
  kancaSema,
  ayetSema,
  zincirSema,
  aciklamaSema,
  sayacSema,
  alintiSema,
  derslerSema,
  gorselSema,
  etiketlerSema,
  karsilastirmaSema,
  sonucSema,
  cizimSema,
  kapanisSema,
]);
export type Sahne = z.infer<typeof sahneSema>;
export type SahneTuru = Sahne["tur"];

export const videoSema = z.object({
  baslik: z.string(),
  format: z.enum(["9:16", "4:5", "1:1"]).default("9:16"),
  muzik: z
    .object({
      dosya: z.string(),
      /** 0–1 arası çarpan (tema.ts SES ile çarpılır). */
      seviye: z.number().min(0).max(1).default(1),
    })
    .optional(),
  /** Seslendirme altyazısı (sessiz izleyenler için). Ekranda zaten yazı varsa kapalı tut. */
  altyazi: z.boolean().default(false),
  /** Sadece önizleme: platform arayüzünün kapattığı alanları kırmızı gösterir. */
  guvenliAlanGoster: z.boolean().default(false),
  /** Altta küçük "EnbiyAnaliz" filigranı (kapanışta çekilir). */
  filigran: z.boolean().default(true),
  /** Kapak (thumbnail) karesinin saniyesi; `npm run render`/`kapak` bunu kullanır (--sn önceliklidir). */
  kapakSn: z.number().min(0).optional(),
  sahneler: z.array(sahneSema).min(1),
});
export type VideoTarifi = z.infer<typeof videoSema>;
export type VideoGirdisi = z.input<typeof videoSema>;

/** calculateMetadata'nın ses ölçümünden sonra eklediği zamanlama. */
export type Zamanlama = {
  /** Sahnenin kare sayısı (geçiş payı dahil). */
  kare: number;
  /** Sahne başlangıç karesi (geçiş örtüşmeleri düşülmüş, mutlak). */
  baslangic: number;
  /** Ses süreleri (saniye) – yoksa null. */
  seslendirmeSn: number | null;
  tilavetSn: number | null;
};

export type HazirVideo = VideoTarifi & { zamanlama: Zamanlama[] };
