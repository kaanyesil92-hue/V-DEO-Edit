/** v5: aynı film, 3B bahçe labirenti. Zaman planı ve ses v4 ile aynı (score.json); görüntüler blender/cek.py karelerinden (public/v5). */
import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Cover, FONT, Kinetic, SERIF, glowGold, ip} from '../lib';
import {AyetBody, Vurgu} from '../scenes';
import score from '../score.json';
import iz from './iz.json';

const S = score.scenes as Record<string, number[]>;
const [HK, OG, OY, YV, SON] = [1, 2, 3, 5, 6].map((i) => score.anim[i][0]);
const fr = (x: number) => Math.round(x * 30);
const no = (n: number) => String(n).padStart(4, '0');
const Kare: React.FC<{ad: string; f: number; style?: React.CSSProperties}> = ({ad, f, style}) => (
	<Img src={staticFile(`v5/${ad}/${no(f)}.jpg`)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, ...style}} />
);

/** çekimler: [ad, başlangıç, bitiş, giriş geçişi]. Geçiş: öncekinin fazladan çizilmiş kareleri üstüne yakınlaşarak erir. */
const GEC = 5;
const CEKIM: {ad: string; a: number; b: number; gir: 'yok' | 'dal' | 'yuksel'}[] = [
	{ad: 'kanca', a: 0, b: HK, gir: 'yok'},
	{ad: 'ogut', a: HK, b: OG, gir: 'dal'},
	{ad: 'oyun', a: OG, b: OY, gir: 'yuksel'},
	{ad: 'dalgin', a: OY, b: YV, gir: 'dal'},
	{ad: 'sonuc', a: YV, b: SON, gir: 'yuksel'},
	{ad: 'kopru', a: S.kopru[0], b: S.kopru[1], gir: 'yok'},
	{ad: 'fisilti', a: S.fisilti[0], b: S.fisilti[1], gir: 'yok'},
];

const Cekimler: React.FC<{f: number}> = ({f}) => (
	<>
		{CEKIM.map((c, i) => {
			const a = fr(c.a);
			const b = fr(c.b);
			const son = CEKIM[i + 1];
			const uzat = son && son.gir !== 'yok' ? GEC : 0;
			if (f < a || f >= b + uzat) return null;
			const g = c.gir === 'yok' ? 1 : ip(f - a, [0, GEC], [0, 1], Easing.inOut(Easing.quad));
			const c_ = uzat ? ip(f - b, [-5, GEC], [0, 1], Easing.in(Easing.quad)) : 0;
			const yon = son?.gir === 'dal' ? 1 : -0.35;
			const s = (1 + (c.gir === 'dal' ? -0.0 : 0.16) * (1 - g)) * (1 + 0.34 * c_ * Math.max(0, yon) + 0.05 * c_ * (yon < 0 ? 1 : 0));
			const bl = 9 * (1 - g) + 12 * c_;
			return <Kare key={c.ad} ad={c.ad} f={f - a} style={{opacity: g, transform: s !== 1 ? `scale(${s})` : undefined, transformOrigin: '50% 58%', filter: bl > 0.2 ? `blur(${bl}px)` : undefined}} />;
		})}
	</>
);

/** ışıkta süzülen polen: sahneye hava verir */
export const Polen: React.FC<{t: number; o: number}> = ({t, o}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
		{Array.from({length: 34}, (_, i) => {
			const r = (k: number) => {
				const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5;
				return v - Math.floor(v);
			};
			const x = (r(1) * 1240 + t * (14 + 26 * r(2)) + 40 * Math.sin(t * (0.5 + r(3)) + i)) % 1240;
			const y = (r(4) * 1920 - t * (8 + 22 * r(5)) + 3840) % 1920;
			return <circle key={i} cx={x - 80} cy={y} r={1.4 + 3.4 * r(6) ** 2} fill="#FFF1CF" opacity={(0.2 + 0.5 * r(7)) * (0.6 + 0.4 * Math.sin(t * 1.3 + i))} />;
		})}
	</svg>
);

/** yazı arkası: üstten yumuşak koyulaşma */
export const Perde: React.FC<{o: number; h?: number}> = ({o, h = 900}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, opacity: o, background: 'linear-gradient(180deg, rgba(10,30,40,0.56) 0%, rgba(10,30,36,0.42) 42%, rgba(9,24,26,0) 100%)'}} />
);

type Iz = Record<string, Record<string, Record<string, number[]>>>;
const yer = (sah: string, k: string, f: number) => (iz as unknown as Iz)[sah]?.[String(f)]?.[k];

const KONUSAN = score.bubbles.map((b) => b.w);
const Balonlar: React.FC<{t: number}> = ({t}) => (
	<>
		{score.bubbles.map((b, i) => {
			if (t < b.t0 || t > b.t1) return null;
			const p = Math.min(ip(t, [b.t0, b.t0 + 0.26], [0, 1], Easing.out(Easing.back(2))), ip(t, [b.t1 - 0.18, b.t1], [1, 0]));
			const q = yer('oyun', KONUSAN[i], fr(t) - fr(OG));
			if (!q) return null;
			const yari = b.text.length * 15 + 50;
			const x = Math.max(yari, Math.min(1080 - yari, q[0]));
			return (
				<div key={i} style={{position: 'absolute', left: 0, top: q[1] - 26, transformOrigin: `${q[0]}px 0px`, transform: `scale(${p})`}}>
					<div style={{position: 'absolute', left: x, bottom: 16, transform: 'translateX(-50%)', background: '#FFFDF6', color: C.green, fontFamily: FONT, fontWeight: 800, fontSize: 50, padding: '17px 32px', borderRadius: 32, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(10,20,10,0.38)'}}>{b.text}</div>
					<svg width={44} height={24} style={{position: 'absolute', left: q[0] - 22, bottom: -6}}>
						<path d="M4 0 L40 0 L22 23 Z" fill="#FFFDF6" />
					</svg>
				</div>
			);
		})}
	</>
);

/** dört köşeye oturan matrix3d: w x h dikdörtgen -> q (sol alt, sağ alt, sağ üst, sol üst) */
export const oturt = (w: number, h: number, q: number[][]) => {
	const [d, c, b, a] = q; // a sol üst, b sağ üst, c sağ alt, d sol alt
	const [dx1, dx2, sx] = [b[0] - c[0], d[0] - c[0], a[0] - b[0] + c[0] - d[0]];
	const [dy1, dy2, sy] = [b[1] - c[1], d[1] - c[1], a[1] - b[1] + c[1] - d[1]];
	const m = dx1 * dy2 - dx2 * dy1;
	const g = (sx * dy2 - dx2 * sy) / m;
	const k = (dx1 * sy - sx * dy1) / m;
	const M = [(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0, 1];
	return `matrix3d(${M.join(',')})`;
};

/** telefon: cepten gelen titreşim baloncuğu; ekrandaki kart, 3B ekranın köşelerine oturur */
const Telefon: React.FC<{t: number}> = ({t}) => {
	const {bzz, sus} = score.telefon;
	const [a, b] = [bzz[0], bzz[0] + 1.55];
	const p = Math.min(ip(t, [a, a + 0.22], [0, 1], Easing.out(Easing.back(2))), ip(t, [b - 0.18, b], [1, 0]));
	const tit = bzz.some((x) => t > x && t < x + 0.5) ? 1 : 0;
	const q = (iz as unknown as {dalgin: Record<string, {tel: number[][]}>}).dalgin[String(fr(t) - fr(OY))]?.tel;
	const k = ip(t, [sus, sus + 0.22], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			{t > a && t < b ? (
				<div style={{position: 'absolute', left: 560, top: 1440, transformOrigin: '88% 150%', transform: `translate(${tit * 5 * Math.sin(t * 190)}px, ${tit * 3 * Math.cos(t * 230)}px) scale(${p})`}}>
					<div style={{background: '#FFFDF6', color: C.green, fontFamily: FONT, fontWeight: 800, fontSize: 60, padding: '20px 40px', borderRadius: 36, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(10,20,10,0.38)'}}>bzz… bzz…</div>
					<svg width={60} height={44} style={{position: 'absolute', right: 34, bottom: -40}}>
						<path d="M4 0 L48 0 L58 42 Z" fill="#FFFDF6" />
					</svg>
				</div>
			) : null}
			{q && k > 0 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 700, height: 1514, transformOrigin: '0 0', transform: oturt(700, 1514, q)}}>
					<div style={{position: 'absolute', left: 36, right: 36, top: 610, padding: '54px 0 60px', borderRadius: 56, background: '#FFFDF6', color: '#16302A', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 121, lineHeight: 1.12, letterSpacing: -3, opacity: Math.min(1, k * 1.5), transform: `scale(${0.8 + 0.2 * k})`}}>
						<span style={{color: '#B3261E'}}>Cevapsız</span>
						<br />
						arama
					</div>
				</div>
			) : null}
		</>
	);
};

export const Yazilar: React.FC<{t: number}> = ({t}) => {
	const cap = score.captions.find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	const o = ip(t, [cap.t1 - 0.25, cap.t1], [1, 0]);
	return (
		<>
			<div style={{position: 'absolute', left: 40, right: 40, top: 230, opacity: o}}>
				<Kinetic t={t} text={cap.text} t0={cap.t0} k={cap.t0 === 0 ? cap.k.map((x, i) => (i < 2 ? -1 : x)) : cap.k} size={68} />
			</div>
		</>
	);
};

/* ---------------- sınav: öğüt anına geri dönüş; cevapta el yeniden çite değer ---------------- */
const Sinav5: React.FC<{t: number}> = ({t}) => {
	const {hatirla, soru, sil, cevap: ans} = score.sinav;
	const ac = ip(t, [ans - 0.1, ans + 0.45], [0, 1]);
	const f = t < ans - 0.35 ? 8 : Math.min(148, 8 + Math.round((t - ans + 0.35) * 30 * 1.15));
	const kart = ip(t, [0.8, 1.3], [0, 1], Easing.out(Easing.cubic));
	const yazO = ip(t, [ans - 0.25, ans], [1, 0]);
	const cz = ip(t, [sil + 0.05, ans - 0.05], [0, 1], (x) => x);
	const czO = Math.min(ip(t, [sil - 0.2, sil + 0.05], [0, 1]), ip(t, [ans - 0.15, ans], [1, 0]));
	return (
		<>
			<Kare ad="ogut" f={f} style={{transform: `scale(${1.1 - 0.012 * t})`, filter: ac < 1 ? `blur(${18 * (1 - ac)}px)` : undefined}} />
			<Cover color="#0B1A16" o={0.62 * (1 - ac)} />
			<div style={{opacity: yazO}}>
				<div style={{position: 'absolute', left: 40, right: 40, top: 360}}>
					<Kinetic t={t} text="*Hatırla…*" t0={0.2} k={hatirla} size={100} />
				</div>
				<div style={{position: 'absolute', left: 70, right: 70, top: 650, padding: '50px 20px', borderRadius: 40, background: 'rgba(250,244,228,0.10)', border: '3px solid rgba(255,210,122,0.55)', textAlign: 'center', opacity: kart, transform: `scale(${0.92 + 0.08 * kart})`}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.36, color: C.cream}}>
						Girişteki duvara elini koy…
						<br />
						ve <span style={{display: 'inline-block', width: 440, height: 8, borderRadius: 4, background: C.glow, verticalAlign: 'middle', boxShadow: '0 0 16px rgba(255,200,100,0.7)', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 3))}} />
					</div>
				</div>
				<div style={{position: 'absolute', left: 40, right: 40, top: 1090}}>
					<Kinetic t={t} text="Öğüdün *asıl kısmı* neydi?" t0={2} k={soru} size={68} />
				</div>
				<div style={{position: 'absolute', left: 290, top: 1300, width: 500, height: 12, borderRadius: 6, background: '#FFFFFF22', opacity: czO}}>
					<div style={{width: 500 * (1 - cz), height: 12, borderRadius: 6, background: C.glow, boxShadow: '0 0 16px rgba(255,200,100,0.6)'}} />
				</div>
			</div>
			{t > ans ? (
				<>
					<Perde o={0.8 * ac} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', opacity: ac, transform: `translateY(${(1 - ac) * 30}px)`, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 138, color: C.glow, textShadow: glowGold}}>Hiç kaldırma.</div>
				</>
			) : null}
		</>
	);
};

/* ---------------- âyet ve kapanış: krem duvarda yaprak gölgesi ---------------- */
const Duvar: React.FC<{t: number}> = ({t}) => {
	const u = (t * 15) % 120; // 15 fps döngü, iki kare arası eritme
	const i = Math.floor(u);
	return (
		<>
			<Kare ad="golge" f={i} />
			<Kare ad="golge" f={(i + 1) % 120} style={{opacity: u - i}} />
			{/* başlığın üstündeki yaprak öbeği yazıya benzemesin */}
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 46% 11% at 56% 28%, rgba(245,238,219,1) 0%, rgba(245,238,219,0.97) 60%, rgba(245,238,219,0) 100%)'}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 46% at 50% 46%, rgba(247,240,222,0.86) 0%, rgba(247,240,222,0.62) 60%, rgba(247,240,222,0.12) 100%)'}} />
		</>
	);
};
export const Ayet5: React.FC<{t: number; vurgu?: React.ReactNode}> = ({t, vurgu}) => {
	const A = score.ayet;
	const k = ip(t, [A.vurguT, A.vurguT + 0.35], [0, 1]);
	// köprüdeki altın yol yukarı çıkar, sûre adının altındaki çizgiye dönüşür
	const y0 = ip(t, [0, 0.55], [1920, 653], Easing.out(Easing.cubic));
	const y1 = ip(t, [0.25, 0.8], [1920, 653], Easing.inOut(Easing.cubic));
	return (
		<>
			<Duvar t={t} />
			{t < 0.85 ? <div style={{position: 'absolute', left: 536, width: 8, top: y0, height: Math.max(0, y1 - y0), borderRadius: 4, background: C.gold2}} /> : null}
			{/* vurgu varken: son üç satır (890-1165) yerini kayan kopyaya bırakır, üstü ve kaynak yazısı silinir */}
			{(vurgu && t >= A.vurguT ? ['inset(0 0 1030px 0)', 'inset(1165px 0 0 0)'] : ['none']).map((c) => (
				<div key={c} style={{position: 'absolute', inset: 0, opacity: vurgu ? ip(t, [A.vurguT, A.vurguT + 0.2], [1, 0]) : 1 - k, transform: 'translateY(110px)', clipPath: c}}>
					<AyetBody t={t} />
				</div>
			))}
			<div style={{position: 'absolute', inset: 0, transform: 'translateY(110px)', opacity: vurgu ? Number(t >= A.vurguT) : ip(t, [A.vurguT + 0.35, A.vurguT + 0.7], [0, 1])}}>
				{vurgu ?? <Vurgu t={t} sil={score.telefon.bag - 0.1 - S.ayet[0]} />}
			</div>
			<Cover color="#0A1020" o={ip(t, [A.son - 0.4, A.son], [0, 1])} />
		</>
	);
};
const Son5: React.FC<{t: number}> = ({t}) => {
	const T = 'Devam edecek…';
	const [a, b] = score.end.devam;
	const n = Math.round(ip(t, [a, b + 0.4], [0, T.length], (x) => x));
	const l = ip(t, [0.85, 1.45], [0, 1], Easing.out(Easing.cubic));
	return (
		<>
			<Kare ad="fisilti" f={59} style={{transform: `scale(${1.08 + 0.02 * t})`, filter: `blur(${ip(t, [0, 0.7], [0, 14])}px)`}} />
			<Cover color="#0A1020" o={ip(t, [0, 0.7], [0, 0.35])} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, color: C.cream, textShadow: '0 3px 16px rgba(0,0,0,0.6)'}}>
				{T.slice(0, n)}
				<span style={{opacity: 0}}>{T.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 750, display: 'flex', justifyContent: 'center', opacity: l}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `translateY(${(1 - l) * 40}px)`, borderRadius: 64, boxShadow: '0 24px 50px rgba(60,40,10,0.28)'}} />
			</div>
		</>
	);
};

// sol, sağ, sol, sağ: art arda gelen baloncuklar üst üste binmez
const FISILDAYAN = ['L1', 'L3', 'L2', 'L4'];
const Fisilti5: React.FC<{t: number}> = ({t}) => (
	<>
		{FISILDAYAN.map((k, i) => {
			const a = 0.2 + i * 0.42;
			const p = Math.min(ip(t, [a, a + 0.25], [0, 1], Easing.out(Easing.back(1.6))), ip(t, [a + 0.64, a + 0.82], [1, 0]));
			const q = yer('fisilti', k, Math.min(59, fr(t)));
			if (!q || p <= 0) return null;
			return (
				<div key={k} style={{position: 'absolute', left: q[0] + (i % 2 ? 62 : -62), top: q[1] - 20, transform: `translate(-50%,-100%) scale(${1.5 * p})`, transformOrigin: '50% 100%', background: 'rgba(226,234,250,0.93)', color: '#26344F', fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: '34px', padding: '8px 24px 24px', borderRadius: 26, letterSpacing: 3}}>
					…
				</div>
			);
		})}
		<Cover color="#0A1020" o={ip(t, [0, 0.35], [1, 0])} />
	</>
);

export const Film5: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const ic = (k: string) => (f >= fr(S[k][0]) && f < fr(S[k][1]) ? Math.max(0, t - S[k][0]) : null);
	const [q, a, w, e] = ['sinav', 'ayet', 'fisilti', 'end'].map(ic);
	const kop = ic('kopru');
	// sınav, bahçenin üstüne eriyerek gelir ve köprünün üstünden eriyerek gider (sert kesme olmasın)
	const sin = Math.min(ip(t, [S.sinav[0] - 0.33, S.sinav[0]], [0, 1]), ip(t, [S.sinav[1], S.sinav[1] + 0.33], [1, 0]));
	const gun = q === null && a === null && w === null && e === null;
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<Cekimler f={f} />
			{sin > 0 ? (
				<AbsoluteFill style={{opacity: sin}}>
					<Sinav5 t={Math.max(0, t - S.sinav[0])} />
				</AbsoluteFill>
			) : null}
			{gun ? <Polen t={t} o={kop !== null ? 0.35 : 0.8} /> : null}
			{gun ? <Perde o={0.8} /> : null}
			{t > YV && t < SON ? <Perde o={0.75 * ip(t, [YV + 0.6, YV + 1.1], [0, 1])} h={760} /> : null}
			{t >= OG && t < OY ? <Balonlar t={t} /> : null}
			{t >= OY && t < YV + 0.2 ? <Telefon t={t} /> : null}
			<Yazilar t={t} />
			{kop !== null ? <Cover color="#EFE4CB" o={Math.max(ip(kop, [0, 0.3], [1, 0]) * 0.0, ip(kop, [3.55, 3.95], [0, 1]))} /> : null}
			{a !== null ? <Ayet5 t={a} /> : null}
			{w !== null ? <Fisilti5 t={w} /> : null}
			{e !== null ? <Son5 t={e} /> : null}
		</AbsoluteFill>
	);
};
