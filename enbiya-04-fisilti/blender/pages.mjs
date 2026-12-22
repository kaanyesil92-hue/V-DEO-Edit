// Kitap sayfası dokuları (Diyanet meali, gerçek metin) → $OUT/p*.png ; vurgu cümlesinin yeri → mark.json
import {createRequire} from 'module';
import fs from 'fs';
const {chromium} = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const OUT = process.argv[2];
const meal = JSON.parse(fs.readFileSync(new URL('./meal-21.json', import.meta.url)));
const strip = (s) => s.replace(/^\(\d+-\d+\)\s*/, '');
const v = (n, body) => `<p><b>${n}.</b> ${body}</p>`;
const m2 = strip(meal[2]);
const key = m2.slice(m2.indexOf('O zulmedenler'), m2.indexOf('insan.') + 6);
const pages = [[v(1, meal[1]), v('2-3', m2.replace(key, `<mark>${key}</mark>`)), v(4, meal[4])].join('')];
const rest = Object.keys(meal).map(Number).filter((n) => n > 4);
for (let i = 0; i < 10; i++) {
	const s = []; for (let j = 0; j < 7; j++) { const n = rest[(i * 5 + j * 1) % rest.length]; s.push(v(n, strip(meal[n]))); }
	pages.push(s.join(''));
}
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1500, height: 2100}});
const f = (n) => 'data:font/woff2;base64,' + fs.readFileSync(new URL(`../node_modules/@fontsource/playfair-display/files/${n}.woff2`, import.meta.url)).toString('base64');
const css = `@font-face{font-family:P;src:url(${f('playfair-display-latin-ext-400-normal')});unicode-range:U+0100-024F,U+1E00-1EFF}@font-face{font-family:P;src:url(${f('playfair-display-latin-400-normal')});unicode-range:U+0000-00FF,U+0131,U+2000-206F}
body{margin:0;width:1500px;height:2100px;overflow:hidden;background:#fff;font-family:P;color:#1b1712}
.h{position:absolute;top:120px;left:170px;right:170px;text-align:center;font-size:50px;letter-spacing:10px;border-bottom:3px solid #8a6a30;padding-bottom:34px;color:#6d4f1a}
.t{position:absolute;top:290px;left:170px;right:170px;height:1640px;overflow:hidden;font-size:var(--fs);line-height:1.5}p{margin:0 0 .75em}mark{background:none;color:inherit}b{color:#8a6a30;font-weight:400}`;
for (let i = 0; i < pages.length; i++) {
	await pg.setContent(`<style>${css}</style><div class=h>ENBİYÂ SÛRESİ</div><div class=t style="--fs:${i ? 50 : 68}px">${pages[i]}</div>`);
	await pg.evaluate(() => document.fonts.ready);
	if (!i) fs.writeFileSync(`${OUT}/mark.json`, JSON.stringify(await pg.evaluate(() => [...document.querySelector('mark').getClientRects()].map((r) => [r.x / 1500, r.y / 2100, r.width / 1500, r.height / 2100]))));
	await pg.screenshot({path: `${OUT}/p${i}.png`});
}
await b.close();
console.log(key);
