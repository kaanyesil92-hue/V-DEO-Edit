/**
 * Kalite kontrol: video.json'u marka/içerik kurallarına, render edilmiş MP4'ü
 * platform teknik şartlarına göre denetler.
 *
 *   npx tsx scripts/kontrol.ts <proje>
 *
 * Rapor: cikti/<proje>/kontrol.md   – HATA varsa çıkış kodu 1.
 * Not: Bu betik sesi DİNLEYEMEZ; yalnızca seviyesini ölçer. Âyet/meal doğruluğu
 * için kaynak-denetcisi ajanının raporu ayrıca gerekir.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { videoSema, type Sahne } from "../src/sema";
import { toplamKare, zamanla, type SesSureleri } from "../src/zamanlama";
import { FORMATLAR, FPS } from "../src/tema";

const KOK = path.resolve(__dirname, "../..");
const proje = process.argv[2];
if (!proje) {
  console.error("Kullanım: npx tsx scripts/kontrol.ts <proje>");
  process.exit(1);
}

type Seviye = "HATA" | "UYARI" | "BİLGİ";
const bulgular: { seviye: Seviye; yer: string; mesaj: string }[] = [];
const ekle = (seviye: Seviye, yer: string, mesaj: string) => bulgular.push({ seviye, yer, mesaj });

const tarifYolu = path.join(KOK, "projeler", proje, "video.json");
const ham = JSON.parse(fs.readFileSync(tarifYolu, "utf8"));
const sonuc = videoSema.safeParse(ham);
if (!sonuc.success) {
  for (const i of sonuc.error.issues) ekle("HATA", `video.json › ${i.path.join(".")}`, i.message);
  rapor();
}
const v = sonuc.data!;
const varlik = (p: string) => path.join(KOK, "assets", p);

const sesSuresi = (p?: string): number | null => {
  if (!p) return null;
  if (!fs.existsSync(varlik(p))) return null;
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", varlik(p)], {
    encoding: "utf8",
  });
  return Number(out.trim()) || null;
};

// ---------- Dosyalar ----------
const dosyaKontrol = (p: string | undefined, yer: string, zorunlu = true) => {
  if (!p) return;
  if (!fs.existsSync(varlik(p))) ekle(zorunlu ? "HATA" : "UYARI", yer, `Dosya yok: assets/${p}`);
};
if (v.muzik) {
  dosyaKontrol(v.muzik.dosya, "müzik");
  if (v.muzik.dosya.includes("gecici")) ekle("UYARI", "müzik", "Geçici (kodla üretilmiş) fon müziği kullanılıyor; yayından önce gerçek müzik koy.");
}

// ---------- Metin kuralları ----------
const KITABI: Record<string, string> = {
  tevhid: "Allah'ın birliği",
  nübüvvet: "peygamberlik",
  meâd: "diriliş / ahiret",
  haşir: "diriliş",
  "ba's": "diriliş",
  mükellef: "sorumlu",
  ibadullah: "Allah'ın kulları",
  "müteşabih": "(sade bir anlatım)",
};

/** Ekranda görünen metinler (künye/kaynak hariç). */
const ekranMetinleri = (s: Sahne): string[] => {
  switch (s.tur) {
    case "kanca":
      return [...s.satirlar, s.ustEtiket ?? ""];
    case "zincir":
      return s.adimlar.map((a) => a.metin);
    case "aciklama":
      return [s.baslik, ...s.maddeler, s.not ?? ""];
    case "sayac":
      return [s.ustYazi ?? "", s.altYazi];
    case "alinti":
      return [s.metin];
    case "dersler":
      return [s.baslik, ...s.maddeler.flatMap((m) => [m.baslik, m.cumle])];
    case "gorsel":
      return [s.baslik ?? "", s.altYazi ?? ""];
    case "etiketler":
      return s.etiketler.flatMap((e) => [e.ust ?? "", e.metin, e.not ?? ""]);
    case "karsilastirma":
      return [s.ust ?? "", ...s.kartlar.flatMap((k) => [k.baslik, k.cumle]), s.soru ?? ""];
    case "sonuc":
      return [s.cumle, s.kopru ?? ""];
    case "cizim":
      return s.adimlar.flatMap((a) => [a.ust ?? "", a.ana]);
    case "kapanis":
      return [s.kunye ?? "", s.devamEdecek ?? "", s.cagri ?? ""];
    case "ayet":
      return [...s.meal];
  }
};

const kelime = (t: string) => t.replace(/\*/g, "").split(/\s+/).filter(Boolean).length;

const sesler: SesSureleri[] = v.sahneler.map((s) => ({
  seslendirmeSn: sesSuresi(s.seslendirme?.dosya),
  tilavetSn: sesSuresi(s.tur === "ayet" ? s.tilavet : undefined),
}));

v.sahneler.forEach((s, i) => {
  const yer = `${i + 1}. sahne (${s.ad ?? s.tur})`;
  const metinler = ekranMetinleri(s).filter(Boolean);
  const hepsi = metinler.join(" ");

  if (/\b\d+\s*\/\s*\d+\b/.test(hepsi) || /\bbölüm\s*\d+/i.test(hepsi))
    ekle("HATA", yer, `Bölüm numarası ("1/3", "Bölüm 2") yazılmaz: "${hepsi.slice(0, 80)}"`);
  if (/\b(SURE|AYET|Ayet|ayet|Sure)\b/.test(hepsi)) ekle("UYARI", yer, "Sûre/Âyet şapkalı yazılır (SÛRE, ÂYET).");
  if (/kandil/i.test(hepsi + (s.seslendirme?.metin ?? ""))) ekle("HATA", yer, "Kandil kullanılmaz (marka kuralı).");
  for (const [k, yerine] of Object.entries(KITABI)) {
    if (new RegExp(`\\b${k}`, "i").test(hepsi + " " + (s.seslendirme?.metin ?? "")))
      ekle("UYARI", yer, `Kitabi terim "${k}" → sade dil: "${yerine}"`);
  }
  if (/hadis/i.test(hepsi + (s.seslendirme?.metin ?? "")) && !/Buhârî|Buhari/i.test(hepsi + (s.seslendirme?.metin ?? "")))
    ekle("UYARI", yer, "Hadis geçiyor ama kaynak Buhârî olarak belirtilmemiş (yalnız Buhârî kullanılır).");

  // Seslendirme
  const sm = s.seslendirme?.metin;
  if (sm) {
    if (/\bHz\./.test(sm)) ekle("HATA", yer, 'Seslendirmede "Hz." yerine "Hazreti" yaz (ses motoru yanlış okur).');
    if (/\d/.test(sm)) ekle("UYARI", yer, "Seslendirmede rakam var; sayıları yazıyla yaz (ör. 16 → on altı).");
    const sure = sesler[i].seslendirmeSn;
    if (s.seslendirme?.dosya) {
      dosyaKontrol(s.seslendirme.dosya, yer);
      if (sure && kelime(sm) / sure > 3.2)
        ekle("UYARI", yer, `Seslendirme çok hızlı: ${(kelime(sm) / sure).toFixed(1)} kelime/sn (sakin tempo ≤ 2,8).`);
    } else {
      const tahmin = kelime(sm) / 2.4 + 0.9;
      if (s.tur !== "ayet" && tahmin > s.saniye + 0.3)
        ekle("UYARI", yer, `Ses dosyası yok; metin tahminen ${tahmin.toFixed(1)} sn sürer ama sahne ${s.saniye} sn.`);
      ekle("BİLGİ", yer, "Seslendirme dosyası henüz yok (ses-yonetmeni üretecek).");
    }
  }

  // İki izleyici testi (14 yaş / 70 yaş): ekrandaki yazı okunacak kadar kalmalı.
  // Tempo kullanıcı isteğiyle hızlı (~2,4 kelime/sn); fazlası için kelime azaltılır.
  if (s.tur !== "kapanis") {
    const ekranKelime = kelime(hepsi);
    const gerek = ekranKelime / 2.4 + 0.6;
    if (gerek > s.saniye + 0.3)
      ekle(
        "UYARI",
        yer,
        `Okuma süresi (14/70 yaş): ekranda ${ekranKelime} kelime var; en az ${gerek.toFixed(1)} sn gerekir, sahne ${s.saniye} sn. ${s.tur === "ayet" ? "Meal kısaltılmaz: sahneyi uzat." : "Kelime azalt."}`,
      );
  }
  if (i === 0 && s.tur === "cizim" && s.adimlar[0]?.ust)
    ekle("UYARI", yer, "Kancanın ilk adımında gri giriş satırı var; kalın ana satır geç gelir (ilk 0,5 sn'de kalın yazı olmalı).");

  // Ekran yoğunluğu
  if (s.tur === "kanca") {
    if (i !== 0) ekle("BİLGİ", yer, "Ara kanca (yeniden merak) sahnesi.");
    if (kelime(s.satirlar[0]) > 9) ekle("UYARI", yer, `İlk kanca satırı uzun (${kelime(s.satirlar[0])} kelime); ≤ 8 kelime hedefle.`);
  }
  if (s.tur === "zincir") s.adimlar.forEach((a, k) => kelime(a.metin) > 12 && ekle("UYARI", yer, `Adım ${k + 1} uzun; ekranda tek kısa cümle olmalı.`));
  if (s.tur === "aciklama" && s.maddeler.some((m) => kelime(m) > 9)) ekle("UYARI", yer, "Madde 9 kelimeyi geçiyor; kısalt.");

  // Âyet
  if (s.tur === "ayet") {
    if (!/[\u0600-\u06FF]/.test(s.arapca.join(""))) ekle("HATA", yer, "Arapça metin Arapça harf içermiyor.");
    if (!/diyanet/i.test(s.mealKaynak)) ekle("HATA", yer, "Meal kaynağı Diyanet değil (kural: Diyanet meali, kelimesi kelimesine).");
    if (/doğrulan(ma)?malı|doğrulanacak|kontrol edilecek|TODO/i.test(s.arapcaKaynak + s.mealKaynak))
      ekle("UYARI", yer, `Kaynak henüz doğrulanmamış: "${s.arapcaKaynak}" / "${s.mealKaynak}"`);
    if (s.sureAdi.toLocaleLowerCase("tr") !== "enbiyâ" && s.sureAdi.toLocaleLowerCase("tr") !== "enbiya")
      ekle("UYARI", yer, `Seri kuralı: yalnız Enbiyâ Sûresi'nden âyet (bu: ${s.sureAdi}).`);
    if (!s.tilavet) ekle("BİLGİ", yer, "Tilavet kaydı yok; âyet sahnesi sessiz/müziksiz okunur.");
    else dosyaKontrol(s.tilavet, yer);
    if (s.kismi) ekle("BİLGİ", yer, "Meal âyetin bir kısmı (kismi=true); ekranda bunun açık olduğundan emin ol.");
  }

  if (s.tur === "gorsel") dosyaKontrol(s.dosya, yer);

  if (s.tur === "kapanis") {
    if (i !== v.sahneler.length - 1) ekle("UYARI", yer, "Kapanış son sahne olmalı.");
    if (!s.kunye) ekle("UYARI", yer, 'Kapanışta sûre adı ve âyet numarası yok: "kunye": "ENBİYÂ SÛRESİ · N. ÂYET".');
    if (!s.logo) ekle("UYARI", yer, "Logo dosyası verilmedi; geçici rozet çiziliyor. assets/logo/EnbiyAnaliz-logo-v2.png ekle.");
    else dosyaKontrol(s.logo, yer);
  }
});

// Viral kanca kuralı (kullanıcı kuralı, 2026-12-06; docs/platform-rehberi.md §1).
{
  const yer = "viral kanca";
  const brifYolu = path.join(KOK, "projeler", proje, "brif.md");
  if (!fs.existsSync(brifYolu)) ekle("UYARI", yer, "brif.md yok – kanca araştırması ve ilk 3 saniye kurgusu brifte olmalı.");
  else {
    const brif = fs.readFileSync(brifYolu, "utf8");
    if (!/^##\s*Kanca araştırması/im.test(brif))
      ekle("UYARI", yer, "Brifte \"Kanca araştırması\" bölümü yok: kanca konunun kendisinden araştırılarak bulunur.");
    if (!/^##\s*İlk 3 saniye/im.test(brif)) ekle("UYARI", yer, "Brifte \"İlk 3 saniye kurgusu\" bölümü yok.");
    const kancaBolumu = brif.split(/^##\s*Kancalar/im)[1]?.split(/^##\s/m)[0] ?? "";
    const satir = kancaBolumu.split("\n").filter((l) => /^\|\s*\d+\s*\|/.test(l)).length;
    if (satir < 5) ekle("UYARI", yer, `Brifte ${satir} kanca var; en az 5 kanca yazılıp puanlanır.`);
    if (!/viral/i.test(kancaBolumu)) ekle("UYARI", yer, "Kanca tablosunda \"Viral\" puanı yok.");
  }
  const ilk = v.sahneler[0];
  if (ilk && ilk.tur === "cizim" && ilk.rol === "kanca") {
    if (ilk.saniye < 2.5 || ilk.saniye > 5) ekle("UYARI", yer, `Kanca sahnesi ${ilk.saniye} sn; ilk 3 saniye kurgusu için 2,5–5 sn olmalı.`);
    if (kelime(ilk.adimlar[0].ana) > 8) ekle("UYARI", yer, "Kancanın ilk adımı 8 kelimeden uzun.");
    if (ilk.adimlar.length < 2) ekle("BİLGİ", yer, "Kancada tek adım var; ~2 sn'de ikinci vuruş (yazı/çizim dönüşümü) önerilir.");
  }
}

// Akıştaki rol: çizim sahneleri `rol` alanını taşır (kanca, ozet, aciklama, sonuc, paylas).
const rolu = (s: Sahne): string => (s.tur === "cizim" ? s.rol : s.tur);
if (v.sahneler[0] && rolu(v.sahneler[0]) !== "kanca") ekle("UYARI", "akış", "Video bir kanca sahnesiyle başlamalı (ilk 3 sn merak).");
// Kanal akışı (kuran-ayet-reels): Kanca → [önceki âyet özeti] → Âyet → Açıklama → Sonuç → Dersler → Kapanış
{
  const turler = v.sahneler.map(rolu);
  const ayetSira = turler.indexOf("ayet");
  if (ayetSira < 0) ekle("UYARI", "akış", "Âyet sahnesi yok (her video tek âyeti işler).");
  else if (ayetSira > 2) ekle("UYARI", "akış", `Âyet ${ayetSira + 1}. sahnede; kanca (ve varsa önceki âyet özeti) hemen ardından gelmeli.`);
  if (!turler.includes("sonuc")) ekle("BİLGİ", "akış", "Sonuç sahnesi yok (tek cümlelik bağlama + sonraki âyete köprü).");
  if (!turler.includes("dersler")) ekle("BİLGİ", "akış", "Dersler sahnesi yok (en çok üç ders).");
  const s = turler.indexOf("sonuc"), d = turler.indexOf("dersler");
  if (s >= 0 && d >= 0 && s > d) ekle("UYARI", "akış", "Sonuç, derslerden önce gelmeli.");
}
if (v.sahneler[v.sahneler.length - 1]?.tur !== "kapanis") ekle("HATA", "akış", "Son sahne kapanış (logo + devam edecek) olmalı.");

const zaman = zamanla(v.sahneler, sesler, FPS);
const toplamSn = toplamKare(zaman) / FPS;
if (toplamSn > 90) ekle("HATA", "süre", `Toplam ${toplamSn.toFixed(1)} sn – Shorts için çok uzun.`);
else if (toplamSn > 60.5) ekle("UYARI", "süre", `Toplam ${toplamSn.toFixed(1)} sn – hedef 60 sn ve altı.`);
else ekle("BİLGİ", "süre", `Toplam ${toplamSn.toFixed(1)} sn.`);

// ---------- Render edilmiş dosya ----------
const ciktiKlasor = path.join(KOK, "cikti", proje);
const mp4ler = fs.existsSync(ciktiKlasor) ? fs.readdirSync(ciktiKlasor).filter((f) => f.endsWith(".mp4") && !f.startsWith("ham")) : [];
const sesliMi = v.sahneler.some((s) => s.seslendirme?.dosya || (s.tur === "ayet" && s.tilavet));
const hedefLufs = sesliMi ? -14 : -18;
for (const f of mp4ler) {
  const yer = `çıktı › ${f}`;
  const p = path.join(ciktiKlasor, f);
  const info = JSON.parse(
    execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", p], { encoding: "utf8" }),
  );
  const vid = info.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  const aud = info.streams.find((s: { codec_type: string }) => s.codec_type === "audio");
  const format = f.includes("4x5") ? "4:5" : f.includes("1x1") ? "1:1" : "9:16";
  const beklenen = FORMATLAR[format];
  const taslak = f.includes("taslak");
  if (!taslak && (vid.width !== beklenen.width || vid.height !== beklenen.height))
    ekle("HATA", yer, `Çözünürlük ${vid.width}x${vid.height}, beklenen ${beklenen.width}x${beklenen.height}.`);
  if (vid.codec_name !== "h264") ekle("HATA", yer, `Video kodeği ${vid.codec_name}; H.264 olmalı.`);
  if (vid.pix_fmt !== "yuv420p") ekle("HATA", yer, `Piksel biçimi ${vid.pix_fmt}; yuv420p olmalı.`);
  const [a, b] = String(vid.r_frame_rate).split("/").map(Number);
  if (Math.abs(a / b - 30) > 0.01) ekle("HATA", yer, `Kare hızı ${(a / b).toFixed(2)}; 30 olmalı.`);
  const sure = Number(info.format.duration);
  if (sure > 60.5) ekle("UYARI", yer, `Süre ${sure.toFixed(1)} sn (> 60).`);
  if (!aud) ekle("UYARI", yer, "Ses izi yok.");
  else {
    if (aud.codec_name !== "aac") ekle("HATA", yer, `Ses kodeği ${aud.codec_name}; AAC olmalı.`);
    const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], {
      encoding: "utf8",
    });
    const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(r.stderr.slice(r.stderr.lastIndexOf("Summary")))?.[1]);
    const tp = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(r.stderr.slice(r.stderr.lastIndexOf("Summary")))?.[1]);
    if (!isFinite(I)) ekle("UYARI", yer, "Ses ölçülemedi.");
    else if (Math.abs(I - hedefLufs) > 1) ekle("HATA", yer, `Ses ${I} LUFS; hedef ${hedefLufs} ±1.`);
    else ekle("BİLGİ", yer, `Ses ${I} LUFS (hedef ${hedefLufs}), gerçek tepe ${tp} dBFS. (Ses dinlenemez, yalnız ölçülür.)`);
    if (isFinite(tp) && tp > -0.9) ekle("UYARI", yer, `Gerçek tepe ${tp} dBFS; ≤ -1 olmalı.`);
  }
  ekle("BİLGİ", yer, `${vid.width}x${vid.height}, ${sure.toFixed(1)} sn, ${(Number(info.format.size) / 1e6).toFixed(1)} MB`);
}
if (!mp4ler.length) ekle("BİLGİ", "çıktı", "Henüz render yok (npm run render -- <proje>).");

rapor();

function rapor(): never {
  const sirala: Seviye[] = ["HATA", "UYARI", "BİLGİ"];
  const satirlar = [
    `# Kalite kontrol – ${proje}`,
    "",
    `Tarih: ${new Date().toISOString().slice(0, 16).replace("T", " ")}`,
    "",
    ...sirala.flatMap((sv) => {
      const b = bulgular.filter((x) => x.seviye === sv);
      return b.length ? [`## ${sv} (${b.length})`, ...b.map((x) => `- **${x.yer}:** ${x.mesaj}`), ""] : [];
    }),
    "## Gözle kontrol (insan / kalite-kontrol ajanı)",
    "- [ ] Arapça metin Tanzil'den alındı ve kullanıcı onayladı",
    "- [ ] Meal Diyanet metniyle birebir",
    "- [ ] Peygamber/sahâbe figürü yok; yıldız/Davut yıldızı çağrışımı yok; kandil yok",
    "- [ ] İlk 3 sn'de merak kancası var",
    "- [ ] Yazılar güvenli alanda (cikti/<proje>/kareler.jpg)",
    "- [ ] Tilavet sırasında müzik tamamen susuyor",
    "",
  ];
  const yol = path.join(KOK, "cikti", proje, "kontrol.md");
  fs.mkdirSync(path.dirname(yol), { recursive: true });
  fs.writeFileSync(yol, satirlar.join("\n"));
  console.log(satirlar.join("\n"));
  console.log(`Rapor: ${yol}`);
  process.exit(bulgular.some((b) => b.seviye === "HATA") ? 1 : 0);
}
