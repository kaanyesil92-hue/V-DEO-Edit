#!/usr/bin/env node
/**
 * Motion Canvas klibini başsız (headless) render eder.
 *
 *   npm run render -- <klip> [--kareler]
 *
 * 1) Vite sunucusu açılır, editör `/<klip>?render` ile Chromium'da başlatılır
 *    (editör bu parametreyle render'ı kendisi başlatır; ayarlar <klip>.meta'dan gelir).
 * 2) @motion-canvas/ffmpeg ham MP4'ü motion/cikti/<klip>.mp4'e yazar.
 * 3) Son kodlama: H.264 High, yuv420p (TV aralığı), 30 fps, +faststart, sessiz
 *    → assets/video/motion/<klip>.mp4 (Remotion `gorsel` sahnesi bu dosyayı kullanır).
 * 4) --kareler: 8 karelik önizleme → cikti/motion/<klip>-kareler.jpg
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {createRequire} from 'node:module';

// Playwright ortamda önceden kurulu (NODE_PATH); yoksa: npm i -D playwright
const {chromium} = createRequire(import.meta.url)('playwright');

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const depo = path.resolve(kok, '..');
const klip = process.argv[2];
const kareler = process.argv.includes('--kareler');

const projeler = fs.readdirSync(path.join(kok, 'src/klipler')).filter(f => f.endsWith('.ts')).map(f => f.slice(0, -3));
if (!klip || !projeler.includes(klip)) {
  console.error(`Kullanım: npm run render -- <klip> [--kareler]\nKlipler: ${projeler.join(', ') || '(yok)'}`);
  process.exit(1);
}

// Varsayılan: Playwright'ın kendi Chromium'u. Başka bir tarayıcı için REMOTION_CHROME.
const CHROME = process.env.REMOTION_CHROME || undefined;

const hamYol = path.join(kok, 'cikti', `${klip}.mp4`);
fs.rmSync(hamYol, {force: true});

const server = await createServer({root: kok, configFile: path.join(kok, 'vite.config.ts'), logLevel: 'warn'});
await server.listen();
const adres = server.resolvedUrls.local[0];

let bitti, hata;
const bekle = new Promise((res, rej) => ((bitti = res), (hata = rej)));
// ffmpeg köprüsü 'end' çağrısını, dosya tamamen yazılınca onaylar (ffmpeg-ack).
server.ws.on('motion-canvas/ffmpeg', ({method}) => {
  if (method === 'start') console.log('▶ render başladı');
});

const tarayici = await chromium.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
const sayfa = await tarayici.newPage({viewport: {width: 1600, height: 1000}});
sayfa.on('console', m => {
  const t = m.text();
  if (/Failed to load resource|net::ERR_/.test(t)) return;
  if (m.type() === 'error' || /error|hata/i.test(t)) console.error('  [tarayıcı]', t);
});
// Editör internete çıkmak ister (sürüm kontrolü, tema CSS'i); render için gerekmez → kapat.
await sayfa.route(u => !u.href.startsWith(adres), r => r.abort());
sayfa.on('pageerror', e => {
  if (/Failed to fetch/.test(e.message)) return; // engellenen dış istek – zararsız
  hata(e);
});
sayfa.on('websocket', ws =>
  ws.on('framereceived', ({payload}) => {
    if (typeof payload !== 'string' || !payload.includes('motion-canvas/ffmpeg-ack')) return;
    const {data} = JSON.parse(payload);
    if (data?.method === 'end') data.status === 'success' ? bitti() : hata(new Error(data.message));
    else if (data?.status === 'error') hata(new Error(`${data.method}: ${data.message}`));
  }),
);

const t0 = Date.now();
// Proje adresi, vite.config içindeki yola göre: /src/klipler/<klip>
await sayfa.goto(`${adres}src/klipler/${klip}?render`);
const zaman = setTimeout(() => hata(new Error('Render 10 dakikada bitmedi.')), 10 * 60_000);
try {
  await bekle;
} finally {
  clearTimeout(zaman);
  await tarayici.close();
  await server.close();
}
console.log(`✔ ham MP4 (${((Date.now() - t0) / 1000).toFixed(1)} sn): ${path.relative(depo, hamYol)}`);

// Son kodlama – Remotion hattıyla aynı teknik şartlar.
const hedefDizin = path.join(depo, 'assets/video/motion');
fs.mkdirSync(hedefDizin, {recursive: true});
const hedef = path.join(hedefDizin, `${klip}.mp4`);
const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`ffmpeg başarısız: ${args.join(' ')}`);
};
ff([
  '-i', hamYol,
  // Ham dosya zaten sınırlı (TV) aralıkta yuv420p; aralığı yalnız etiketle, yeniden ölçekleme.
  '-vf', 'setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709,format=yuv420p',
  '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '14', '-r', '30', '-g', '60',
  '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-movflags', '+faststart', '-an',
  hedef,
]);
const sure = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', hedef]).stdout.toString().trim();
console.log(`✔ ${path.relative(depo, hedef)} (${Number(sure).toFixed(2)} sn)`);

if (kareler) {
  const dizin = path.join(depo, 'cikti/motion');
  fs.mkdirSync(dizin, {recursive: true});
  const jpg = path.join(dizin, `${klip}-kareler.jpg`);
  const n = 8;
  ff([
    '-i', hedef,
    '-vf', `fps=${n}/${Number(sure)},scale=360:-1,tile=${n / 2}x2:padding=8:color=white`,
    '-frames:v', '1', '-q:v', '3', jpg,
  ]);
  console.log(`✔ önizleme: ${path.relative(depo, jpg)}`);
}
