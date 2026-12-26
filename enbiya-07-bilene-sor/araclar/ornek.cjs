/* Örnek kareler: 3B çizim + yazı. node araclar/ornek.cjs CIZIM_DIZINI CIKTI_DIZINI */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const [G, O] = process.argv.slice(2).map((p) => path.resolve(p)), F = path.resolve(__dirname, '../../enbiya-04-alamet/node_modules/@fontsource');
const b64 = (p) => fs.readFileSync(p).toString('base64');
const font = (a, d, w, s) => ['latin', 'latin-ext'].map((k) => `@font-face{font-family:"${a}";font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${b64(`${F}/${d}/files/${d}-${k}-${w}-${s}.woff2`)});unicode-range:${k === 'latin' ? 'U+0000-00FF,U+0131,U+2000-206F' : 'U+0100-0130,U+0132-02BA,U+1E00-1E9F'}}`).join('');
const D = fs.existsSync(`${G}/kovan.png.json`) ? JSON.parse(fs.readFileSync(`${G}/kovan.png.json`)) : {bas: [0, 0], uc: [1, 1], dans: [0, 0]};
const ok = (() => { const [x0, y0] = D.bas, [x1, y1] = D.uc, l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l], n = [-u[1], u[0]], a = [x0 + u[0] * 26, y0 + u[1] * 26], b = [x1 - u[0] * 46, y1 - u[1] * 46], q = (p, s) => `${p[0] + n[0] * s},${p[1] + n[1] * s}`; return `<svg width="1080" height="1920" style="position:absolute;inset:0;filter:drop-shadow(0 0 14px rgba(255,190,80,.8)) drop-shadow(0 4px 8px rgba(0,0,0,.6))"><polygon points="${q(a, 5)} ${q(b, 11)} ${q(b, 34)} ${x1},${y1} ${q(b, -34)} ${q(b, -11)} ${q(a, -5)}" fill="#FFE3A3"/></svg>
<div class="et" style="left:${x1 - 190}px;top:${y1 - 70}px">yön</div>
<div class="et" style="left:${D.dans[0] + 150}px;top:${D.dans[1] + 60}px">uzaklık</div><div style="position:absolute;left:${D.dans[0] + 154}px;top:${D.dans[1] + 138}px;width:250px;height:18px;border-radius:9px;background:rgba(20,8,0,.80);outline:3px solid rgba(255,227,163,.55);box-shadow:0 2px 10px rgba(0,0,0,.5)"><div style="width:66%;height:18px;border-radius:9px;background:#FFE3A3;box-shadow:0 0 16px rgba(255,190,80,.8)"></div></div>`; })();
const K = {
	'1-kuru': ['kuru', 'Bu arı yolu <i>ezbere</i> biliyor.<br>Ama bugün <i>aç kaldı.</i>', ''],
	'2-kovan': ['kovan', 'Dansın <i>yönü</i> yolu,<br><i>süresi</i> uzaklığı anlatıyor.', ok],
	'3-mor': ['mor', 'Arkasına geçti, izledi<br>ve <i>hiç görmediği</i> çiçeği buldu.', '<div style="position:absolute;left:-200px;right:-200px;top:380px;height:420px;background:radial-gradient(50% 50% at 50% 50%,rgba(255,196,120,.13),rgba(255,170,100,0));mix-blend-mode:screen"></div>'],
	'5-araba-ici': ['ic', 'Bilen <i>karşımızda,</i><br>ama <i>sormaya</i> çekiniriz.', ''],
	'6-tarif': ['sor', '<i>Sordu,</i> tarifi aldı,', ''],
	'4-sokak': ['sokak', 'Biz ise aynı sokaktan<br><i>üçüncü kez</i> geçeriz,<br>yine de <i>sormayız.</i>', '<div style="position:absolute;left:0;right:0;top:120px;text-align:center;font:900 132px Montserrat;color:#FAF4E4;text-shadow:0 4px 24px rgba(0,0,0,.55)">3.<span style="font:italic 700 74px \'Playfair Display\';color:#FFD27A;margin-left:18px">tur</span></div>'],
};
(async () => {
	const br = await chromium.launch(), p = await br.newPage({viewport: {width: 1080, height: 1920}}); fs.mkdirSync(O, {recursive: true});
	for (const [ad, [g, yazi, ek]] of Object.entries(K)) {
		if (!fs.existsSync(`${G}/${g}.png`)) continue;
		await p.setContent(`<style>${font('Montserrat', 'montserrat', 800, 'normal')}${font('Montserrat', 'montserrat', 900, 'normal')}${font('Playfair Display', 'playfair-display', 700, 'italic')}
body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:#000}img{position:absolute;inset:0;width:1080px;height:1920px}
.y{position:absolute;left:60px;right:60px;top:1240px;text-align:center;font:800 58px/1.36 Montserrat;color:#FAF4E4;text-shadow:0 3px 16px rgba(0,0,0,.8),0 0 4px rgba(0,0,0,.7)}
.y i,.et{font-family:'Playfair Display';font-weight:700;font-style:italic;color:#FFD27A;text-shadow:0 0 18px rgba(255,196,90,.6),0 0 40px rgba(255,170,60,.35),0 3px 14px rgba(0,0,0,.8)}.y i{font-size:64px}.et{position:absolute;font-size:54px}
.s{position:absolute;left:0;right:0;top:1000px;bottom:0;background:linear-gradient(rgba(14,7,3,0),rgba(14,7,3,.66) 26%,rgba(14,7,3,.70) 62%,rgba(14,7,3,.82))}.v{position:absolute;inset:0;background:radial-gradient(75% 62% at 50% 40%,rgba(0,0,0,0) 55%,rgba(10,5,2,.42))}</style>
<img src="data:image/png;base64,${b64(`${G}/${g}.png`)}"><div class="v"></div>${ek}<div class="s"></div><div class="y">${yazi}</div>`);
		await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `${O}/${ad}.jpg`, type: 'jpeg', quality: 92}); console.log(ad);
	}
	await br.close();
})();
