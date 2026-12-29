/* Örnek kareler: 3B çizim + yazı. node araclar/ornek.cjs CIZIM_DIZINI CIKTI_DIZINI */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const [G, O] = process.argv.slice(2).map((p) => path.resolve(p)), F = path.resolve(__dirname, '../../enbiya-04-alamet/node_modules/@fontsource');
const b64 = (p) => fs.readFileSync(p).toString('base64');
const font = (a, d, w, s) => ['latin', 'latin-ext'].map((k) => `@font-face{font-family:"${a}";font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(`${F}/${d}/files/${d}-${k}-${w}-${s}.woff2`)});unicode-range:${k === 'latin' ? 'U+0000-00FF,U+0131,U+2000-206F' : 'U+0100-0130,U+0132-02FF,U+1E00-1EFF'}}`).join('');
/* [çizim, yazı, üst boşluk, ışıma yeri (x,y,yarıçap) ya da boş] */
const K = {
	'1-kanca': ['kanca', 'Bu anahtarı <i>bin kişi</i> paylaştı.<br><i>Hiçbiri</i> denemedi.', 1390, [455, 690, 330]],
	'2-kilit': ['kilit', 'Bu anahtar <i>dördünü</i> hizaladı,<br><i>beşincisi</i> aşağıda kaldı.', 1440, null],
	'3-kapi': ['acik', 'Kapıdan ilk,<br><i>yanıldığını gören</i> adam geçti.', 1410, null],
	'4-esik': ['esik', 'Peki son paylaştığın haberin<br><i>delili</i> var mıydı?', 1420, null],
};
(async () => {
	const br = await chromium.launch(), p = await br.newPage({viewport: {width: 1080, height: 1920}}); fs.mkdirSync(O, {recursive: true});
	for (const [ad, [g, yazi, ust, is]] of Object.entries(K)) {
		if (!fs.existsSync(`${G}/${g}.png`)) continue;
		await p.setContent(`<style>${font('Montserrat', 'montserrat', 800, 'normal')}${font('Playfair Display', 'playfair-display', 700, 'italic')}
body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:#000}img{position:absolute;inset:0;width:1080px;height:1920px;filter:contrast(1.06) saturate(1.10) brightness(1.06)}
.y{position:absolute;left:60px;right:60px;top:${ust}px;text-align:center;font:800 58px/1.36 Montserrat;color:#FAF4E4;text-shadow:0 3px 16px rgba(0,0,0,.85),0 0 4px rgba(0,0,0,.7)}
.y i{font-family:'Playfair Display';font-weight:700;font-style:italic;font-size:66px;color:#FFD27A;text-shadow:0 0 18px rgba(255,196,90,.5),0 3px 14px rgba(0,0,0,.85)}
.s{position:absolute;left:0;right:0;top:${ust - 260}px;bottom:0;background:linear-gradient(rgba(14,7,3,0),rgba(14,7,3,.62) 40%,rgba(14,7,3,.74))}.v{position:absolute;inset:0;background:radial-gradient(80% 66% at 50% 42%,rgba(0,0,0,0) 55%,rgba(10,5,2,.40))}</style>
<img src="data:image/png;base64,${b64(`${G}/${g}.png`)}"><div class="v"></div>${is ? `<div style="position:absolute;left:${is[0] - is[2]}px;top:${is[1] - is[2]}px;width:${is[2] * 2}px;height:${is[2] * 2}px;background:radial-gradient(closest-side,rgba(255,206,120,.42),rgba(255,180,90,.14) 48%,rgba(255,170,80,0));mix-blend-mode:screen"></div>` : ''}<div class="s"></div><div class="y">${yazi}</div>`);
		await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `${O}/${ad}.jpg`, type: 'jpeg', quality: 93}); console.log(ad);
	}
	await br.close();
})();
