#!/usr/bin/env node
/**
 * EnbiyAnaliz üretim betiği – Remotion'u bir kez paketler, sonra:
 *
 *   node scripts/uret.mjs kareler <proje>            → güvenli alan katmanlı önizleme kareleri + temas sayfası
 *   node scripts/uret.mjs render  <proje> [--format 4:5] [--taslak]
 *                                                    → MP4 + -14 LUFS normalizasyon + kapak görseli
 *   node scripts/uret.mjs kapak   <proje> [--sn 1.2] → yalnızca kapak (thumbnail) PNG
 *
 * <proje> = projeler/<proje>/video.json
 * Çıktılar: cikti/<proje>/
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, ensureBrowser } from "@remotion/renderer";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STUDIO = path.join(KOK, "studio");
/** Seslendirme/tilavet varsa -14 LUFS (platform standardı); yalnız müzik varsa sakin -18 LUFS. */
const sesliMi = (t) => t.sahneler.some((s) => s.seslendirme?.dosya || s.tilavet);
const TEPE_DB = -1;

const [, , komut, proje, ...kalan] = process.argv;
const bayrak = (ad, vars) => {
  const i = kalan.indexOf(`--${ad}`);
  if (i === -1) return vars;
  const d = kalan[i + 1];
  return d === undefined || d.startsWith("--") ? true : d;
};

if (!komut || !proje) {
  console.error("Kullanım: node scripts/uret.mjs <kareler|render|kapak> <proje> [--format 9:16|4:5|1:1] [--taslak]");
  process.exit(1);
}

const tarifYolu = path.join(KOK, "projeler", proje, "video.json");
if (!fs.existsSync(tarifYolu)) {
  console.error(`Bulunamadı: ${tarifYolu}`);
  process.exit(1);
}
const tarif = JSON.parse(fs.readFileSync(tarifYolu, "utf8"));
const HEDEF_LUFS = sesliMi(tarif) ? -14 : -18;
const format = bayrak("format", tarif.format ?? "9:16");
const cikti = path.join(KOK, "cikti", proje);
fs.mkdirSync(cikti, { recursive: true });

/** Yerleşik Chromium varsa onu kullan (indirme gerektirmez). */
const tarayici = [
  process.env.REMOTION_CHROME,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
].find((p) => p && fs.existsSync(p));

const hazirla = async (ekProps = {}) => {
  if (!tarayici) await ensureBrowser();
  process.stdout.write("Paketleniyor… ");
  const serveUrl = await bundle({
    entryPoint: path.join(STUDIO, "src/index.ts"),
    publicDir: path.join(KOK, "assets"),
    rspack: true,
  });
  console.log("tamam");
  const inputProps = { ...tarif, format, ...ekProps };
  const comp = await selectComposition({
    serveUrl,
    id: "Video",
    inputProps,
    browserExecutable: tarayici ?? null,
  });
  return { serveUrl, inputProps, comp };
};

const sn = (k, fps) => (k / fps).toFixed(2);

const kareler = async () => {
  const { serveUrl, inputProps, comp } = await hazirla({ guvenliAlanGoster: true });
  const z = comp.props.zamanlama;
  const klasor = path.join(cikti, "kareler");
  fs.rmSync(klasor, { recursive: true, force: true });
  fs.mkdirSync(klasor, { recursive: true });
  // Her sahneden iki kare: girişten hemen sonra (0,8 sn) ve sahnenin %75'i.
  // --anlar 5.4,6.2,… verilirse yalnız o saniyeler (ayrıntılı inceleme); yoksa sahne başına iki kare.
  const ozel = bayrak("anlar", null);
  const anlar = [];
  if (ozel) {
    ozel.split(",").forEach((x, i) => anlar.push({ kare: Math.round(Number(x) * comp.fps), ad: `k${String(i + 1).padStart(2, "0")}` }));
  } else {
    z.forEach((s, i) => {
      anlar.push({ kare: s.baslangic + Math.min(Math.round(0.8 * comp.fps), s.kare - 1), ad: `${i + 1}a` });
      anlar.push({ kare: s.baslangic + Math.round(s.kare * 0.75), ad: `${i + 1}b` });
    });
  }
  const dosyalar = [];
  for (const a of anlar) {
    const dosya = path.join(klasor, `${a.ad}-${sn(a.kare, comp.fps)}s.jpg`);
    await renderStill({
      serveUrl,
      composition: comp,
      frame: Math.min(a.kare, comp.durationInFrames - 1),
      output: dosya,
      inputProps,
      imageFormat: "jpeg",
      jpegQuality: 85,
      scale: 0.5,
      browserExecutable: tarayici ?? null,
    });
    dosyalar.push(dosya);
    process.stdout.write(".");
  }
  console.log();
  // Temas sayfası (contact sheet): tüm kareler tek görselde.
  const sutun = 4;
  const satir = Math.ceil(dosyalar.length / sutun);
  const sayfa = path.join(cikti, ozel ? "kareler-ozel.jpg" : "kareler.jpg");
  execFileSync("ffmpeg", [
    "-v", "error", "-y",
    "-pattern_type", "glob", "-i", path.join(klasor, "*.jpg"),
    "-vf", `scale=360:-1,tile=${sutun}x${satir}:padding=8:color=white`,
    "-frames:v", "1", "-q:v", "3", sayfa,
  ]);
  console.log(`Süre: ${sn(comp.durationInFrames, comp.fps)} sn, ${comp.width}x${comp.height}`);
  z.forEach((s, i) =>
    console.log(`  ${i + 1}. ${tarif.sahneler[i].ad ?? tarif.sahneler[i].tur}: ${sn(s.baslangic, comp.fps)}–${sn(s.baslangic + s.kare, comp.fps)} sn`),
  );
  console.log(`Kareler: ${klasor}\nTemas sayfası: ${sayfa}`);
};

/**
 * Son kodlama: platformların sevdiği H.264 High / yuv420p (TV aralığı) / 30 fps / +faststart,
 * ses iki geçişli loudnorm ile hedef LUFS'e, gerçek tepe -1 dBTP.
 */
const sonKodlama = (giris, cikis, taslak) => {
  const olc = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", giris, "-af", `loudnorm=I=${HEDEF_LUFS}:TP=${TEPE_DB}:LRA=11:print_format=json`, "-f", "null", "-"],
    { encoding: "utf8" },
  );
  const json = olc.stderr.slice(olc.stderr.lastIndexOf("{"), olc.stderr.lastIndexOf("}") + 1);
  const m = json ? JSON.parse(json) : null;
  const sesVar = m && isFinite(Number(m.input_i));
  const ses = sesVar
    ? ["-af", `loudnorm=I=${HEDEF_LUFS}:TP=${TEPE_DB}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`, "-ar", "48000", "-c:a", "aac", "-b:a", "192k"]
    : ["-c:a", "copy"];
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-i", giris,
    "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p",
    "-c:v", "libx264", "-profile:v", "high", "-preset", taslak ? "veryfast" : "slow",
    "-crf", taslak ? "26" : "18", "-r", "30", "-g", "60", "-color_range", "tv",
    ...ses,
    "-movflags", "+faststart", cikis,
  ]);
  return sesVar ? m : null;
};

const kapak = async (hazir) => {
  const { serveUrl, inputProps, comp } = hazir ?? (await hazirla());
  const saniye = Number(bayrak("sn", tarif.kapakSn ?? 1.6));
  const dosya = path.join(cikti, `${proje}-kapak-${format.replace(":", "x")}.png`);
  await renderStill({
    serveUrl,
    composition: comp,
    frame: Math.min(Math.round(saniye * comp.fps), comp.durationInFrames - 1),
    output: dosya,
    inputProps,
    imageFormat: "png",
    browserExecutable: tarayici ?? null,
  });
  console.log(`Kapak: ${dosya}`);
};

const render = async () => {
  const hazir = await hazirla();
  const { serveUrl, inputProps, comp } = hazir;
  const taslak = Boolean(bayrak("taslak", false));
  const ek = format.replace(":", "x");
  const ham = path.join(cikti, `ham-${ek}.mp4`);
  const son = path.join(cikti, `${proje}-${ek}${taslak ? "-taslak" : ""}.mp4`);
  let son10 = -1;
  await renderMedia({
    serveUrl,
    composition: comp,
    codec: "h264",
    crf: taslak ? 22 : 12, // ara dosya yüksek kalite; son kodlama ayrıca yapılır
    pixelFormat: "yuv420p",
    audioCodec: "aac",
    audioBitrate: "320k",
    scale: taslak ? 0.5 : 1,
    outputLocation: ham,
    inputProps,
    browserExecutable: tarayici ?? null,
    concurrency: null,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 10);
      if (p !== son10) {
        son10 = p;
        process.stdout.write(`${p * 10}% `);
      }
    },
  });
  console.log(`\nSon kodlama (H.264 High, yuv420p) + ses ${HEDEF_LUFS} LUFS…`);
  const m = sonKodlama(ham, son, taslak);
  fs.rmSync(ham, { force: true });
  if (m) console.log(`  ölçülen: ${m.input_i} LUFS → hedef ${HEDEF_LUFS} LUFS`);
  else console.log("  ses izi yok (sessiz video)");
  await kapak(hazir);
  console.log(`Video: ${son}`);
};

const komutlar = { kareler, render, kapak: () => kapak() };
if (!komutlar[komut]) {
  console.error(`Bilinmeyen komut: ${komut}`);
  process.exit(1);
}
await komutlar[komut]();
