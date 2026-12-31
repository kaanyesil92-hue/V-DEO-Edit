/** v7 "Hatırla" (SENARYO-v7.md): yeni metin, görüntüler v6'dan. Bütün zamanlar plan7.py -> score.json. */
import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, Cover, FONT, Kinetic, SERIF, glowGold, ip} from '../lib';
import {Ayet5, Polen} from '../v5/Film5';
import {Kare, Klip, Kopru6, Perde, SICAK, Sis, Telefon, YAKIN} from '../v6/Film6';
import score from './score.json';

const Z = score.cek;
const fr = (x: number) => Math.round(x * 30);
const TAM: React.CSSProperties = {position: 'absolute', inset: 0, width: 1080, height: 1920};
const GEC = 6;
const KAY = 7;
const uz = (a: number, b: number) => fr(b) - fr(a);

/* ---------------- görüntüler: sırayla, her biri öncekinin üstüne açılır ---------------- */
type Gir = 'yok' | 'dal' | 'yuksel' | 'kay';
type Cek = {ad: string; a: number; b: number; gir: Gir; ciz: (f: number) => React.ReactNode};
const OYUN0 = 58; // kalabalık klibinin başladığı kare
const el = (a: number, b: number, son = 152) => {
	const n = uz(a, b) + GEC + 2;
	return (f: number) => <Klip ad="ogut" f={Math.round((f * Math.min(son, n)) / n)} />;
};
const CEKIM: Cek[] = [
	{ad: 'kanca', a: 0, b: Z.genis, gir: 'yok', ciz: (f) => <Klip ad="kanca" f={f} />},
	{ad: 'genis', a: Z.genis, b: Z.ogut, gir: 'kay', ciz: (f) => (<><div style={SICAK}><Kare ad="genis" s={1.02 + 0.0011 * f} y={-0.35 * f} o="50% 70%" /></div><Sis t={f / 30} y={900} o={0.5} /></>)},
	{ad: 'ogut', a: Z.ogut, b: Z.telefon, gir: 'dal', ciz: el(Z.ogut, Z.telefon)},
	{ad: 'telefon', a: Z.telefon, b: Z.sinav, gir: 'dal', ciz: (f) => <Klip ad="telefon" f={f} />},
	{ad: 'kopru', a: Z.kopru, b: Z.uc, gir: 'dal', ciz: (f) => <Kopru6 t={f / 30} son={Z.uc - Z.kopru + 0.3} />},
	{ad: 'uc', a: Z.uc, b: Z.oyun, gir: 'yuksel', ciz: (f) => (<><Kare ad="uc" x={-14} s={1.3 + 0.0009 * f} o="50% 10%" /><Sis t={f / 30} y={960} o={0.45} /></>)},
	{ad: 'oyun', a: Z.oyun, b: Z.ayet, gir: 'yuksel', ciz: (f) => <div style={{...TAM, ...SICAK, transform: `scale(${YAKIN})`, transformOrigin: '540px 1920px'}}><Klip ad="oyun" f={OYUN0 + f} /></div>},
	{ad: 'kosu', a: Z.kosu, b: Z.dalgin, gir: 'yok', ciz: (f) => <Klip ad="kanca" f={f} />},
	{ad: 'dalgin', a: Z.dalgin, b: Z.el, gir: 'yuksel', ciz: (f) => (<><Kare ad="dalgin" s={1.16 - 0.0012 * f} o="60% 45%" /><Sis t={f / 30} y={760} o={0.3} /></>)},
	{ad: 'el', a: Z.el, b: Z.son, gir: 'dal', ciz: el(Z.el, Z.son)},
];
const Cekimler: React.FC<{f: number}> = ({f}) => (
	<>
		{CEKIM.map((c, i) => {
			const [a, b, son] = [fr(c.a), fr(c.b), CEKIM[i + 1]];
			const bitisik = son && fr(son.a) === b;
			if (f < a - (c.gir === 'kay' ? KAY : 0) || f >= b + (bitisik ? GEC : 12)) return null;
			if (c.gir === 'kay' || son?.gir === 'kay') {
				const m = c.gir === 'kay' ? a : b;
				const k = (x: number) => ip(x - m, [-KAY, KAY], [0, 1], Easing.inOut(Easing.cubic));
				if (f >= m - KAY && k(f) < 1) {
					return (
						<div key={c.ad} style={{...TAM, overflow: 'hidden', transform: `translateY(${(c.gir === 'kay' ? k(f) - 1 : k(f)) * 1918}px)`, filter: 'url(#kay7)'}}>
							<svg width={0} height={0} style={{position: 'absolute'}}><filter id="kay7" x="0" y="-0.1" width="1" height="1.2"><feGaussianBlur stdDeviation={`0 ${Math.abs(k(f + 1) - k(f)) * 422}`} edgeMode="duplicate" /></filter></svg>
							{c.ciz(Math.max(0, f - a))}
						</div>
					);
				}
				if (f >= m && son?.gir === 'kay') return null;
			}
			const g = c.gir === 'yok' || c.gir === 'kay' ? 1 : ip(f - a, [0, GEC], [0, 1], Easing.inOut(Easing.quad));
			const c_ = bitisik ? ip(f - b, [-5, GEC], [0, 1], Easing.in(Easing.quad)) : 0;
			const dal = son?.gir === 'dal';
			const s = (1 + (c.gir === 'dal' ? 0 : 0.1) * (1 - g)) * (1 + (dal ? 0.3 : 0.05) * c_);
			const bl = 9 * (1 - g) + 12 * c_;
			return (
				<div key={c.ad} style={{...TAM, overflow: 'hidden', opacity: g, transform: s !== 1 ? `scale(${s})` : undefined, transformOrigin: '50% 58%', filter: bl > 0.2 ? `blur(${bl}px)` : undefined}}>
					{c.ciz(f - a)}
				</div>
			);
		})}
	</>
);

/* ---------------- yazılar: yeni cümle gelince önceki küçülüp yukarı çıkar, okunacak kadar kalır ---------------- */
const Yazilar: React.FC<{t: number}> = ({t}) => (
	<>
		{score.captions.map((c, i) => {
			if (t < c.t0 || t > c.t1) return null;
			const sonra = score.captions[i + 1];
			const ust = sonra && sonra.t0 < c.t1 ? ip(t, [sonra.t0 - 0.12, sonra.t0 + 0.25], [0, 1], Easing.inOut(Easing.cubic)) : 0;
			return (
				<div key={i} style={{position: 'absolute', left: 30, right: 30, top: 236 - 142 * ust, opacity: ip(t, [c.t1 - 0.25, c.t1], [1, 0]) * (1 - 0.22 * ust), transform: `scale(${1 - 0.38 * ust})`, transformOrigin: '50% 0%'}}>
					<Kinetic t={t} text={c.text} t0={c.t0} k={c.t0 === 0 ? c.k.map((x, j) => (j < 2 ? -1 : x)) : c.k} size={68} />
				</div>
			);
		})}
	</>
);

/** tek baloncuk: en öndeki açık yeşil gömlekli (labirentten çıkanlardan değil) */
const BAS: [number, number, number][] = [[63, 458, 1358], [112, 491, 1274], [157, 483, 1200], [198, 478, 1123]];
const Balon: React.FC<{t: number}> = ({t}) => {
	const b = score.balon;
	if (t < b.t0 || t > b.t1) return null;
	const p = Math.min(ip(t, [b.t0, b.t0 + 0.26], [0, 1], Easing.out(Easing.back(2))), ip(t, [b.t1 - 0.18, b.t1], [1, 0]));
	const kare = OYUN0 + (t - Z.oyun) * 30;
	const i = Math.max(1, BAS.findIndex((q) => q[0] >= kare));
	const u = (kare - BAS[i - 1][0]) / (BAS[i][0] - BAS[i - 1][0]);
	const [hx, hy] = [1, 2].map((j) => BAS[i - 1][j] + (BAS[i][j] - BAS[i - 1][j]) * u);
	const [x, y] = [540 + (hx - 540) * YAKIN - 52, 1920 - (1920 - hy) * YAKIN];
	const [w, h, cx] = [330, 164, 200];
	return (
		<div style={{...TAM, transformOrigin: `${x}px ${y}px`, transform: `scale(${p})`}}>
			<svg width={1080} height={1920} style={TAM}><path d={`M${cx + w / 2 - 16} ${y - 24} V${y + 24} L${x} ${y} Z`} fill="#FFFDF6" /></svg>
			<div style={{position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: '#FFFDF6', color: C.green, fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: '60px', borderRadius: 34, whiteSpace: 'pre', boxShadow: '0 10px 26px rgba(10,20,10,0.38)'}}>{b.yaz.join('\n')}</div>
		</div>
	);
};
/** sondaki titreşim: aynı baloncuk, bu kez el çitten kalkmaz */
const Bzz: React.FC<{t: number}> = ({t}) => {
	const a = score.bzz;
	if (t < a) return null;
	const p = Math.min(ip(t, [a, a + 0.2], [0, 1], Easing.out(Easing.back(2))), ip(t, [Z.son + 0.25, Z.son + 0.45], [1, 0]));
	const tit = t < a + 0.55 ? 1 : 0;
	return (
		<div style={{position: 'absolute', left: 600, top: 1570, transformOrigin: '84% 150%', transform: `translate(${tit * 5 * Math.sin(t * 190)}px, ${tit * 3 * Math.cos(t * 230)}px) scale(${p})`}}>
			<div style={{background: '#FFFDF6', color: C.green, fontFamily: FONT, fontWeight: 800, fontSize: 60, padding: '20px 40px', borderRadius: 36, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(10,20,10,0.38)'}}>bzz… bzz…</div>
			<svg width={60} height={44} style={{position: 'absolute', right: 46, bottom: -40}}><path d="M6 0 L54 0 L32 42 Z" fill="#FFFDF6" /></svg>
		</div>
	);
};

/* ---------------- sınav ---------------- */
const Sinav7: React.FC<{t: number}> = ({t}) => {
	const {hatirla, soru, sil, cevap: ans} = score.sinav;
	const ac = ip(t, [ans - 0.1, ans + 0.4], [0, 1]);
	const f = Math.round(t < ans - 0.35 ? 8 + t * 12 : 8 + (ans - 0.35) * 12 + (t - ans + 0.35) * 30);
	const kart = ip(t, [0.6, 1.1], [0, 1], Easing.out(Easing.cubic));
	const cz = ip(t, [sil + 0.05, ans - 0.05], [0, 1], (x) => x);
	const czO = Math.min(ip(t, [sil - 0.2, sil + 0.05], [0, 1]), ip(t, [ans - 0.15, ans], [1, 0]));
	return (
		<>
			<div style={{...TAM, transform: `scale(${1.1 - 0.012 * t})`, filter: ac < 1 ? `blur(${18 * (1 - ac)}px)` : undefined}}><Klip ad="ogut" f={f} /></div>
			<Cover color="#0B1A16" o={0.62 * (1 - ac)} />
			<div style={{opacity: ip(t, [ans - 0.25, ans], [1, 0])}}>
				<div style={{position: 'absolute', left: 40, right: 40, top: 340}}><Kinetic t={t} text="*Hatırla…*" t0={0.2} k={hatirla} size={104} /></div>
				<div style={{position: 'absolute', left: 70, right: 70, top: 620, padding: '50px 20px', borderRadius: 40, background: 'rgba(250,244,228,0.10)', border: '3px solid rgba(255,210,122,0.55)', textAlign: 'center', opacity: kart, transform: `scale(${0.92 + 0.08 * kart})`}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.36, color: C.cream}}>
						Girişteki duvara elini koy
						<br />
						ve <span style={{display: 'inline-block', width: 380, height: 8, borderRadius: 4, background: C.glow, verticalAlign: 'middle', boxShadow: '0 0 16px rgba(255,200,100,0.7)', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 3))}} /> ilerle.
					</div>
				</div>
				<div style={{position: 'absolute', left: 40, right: 40, top: 1000}}><Kinetic t={t} text="Çıkabilmek için ne |*tavsiye edilmişti?*" t0={1} k={soru} size={72} /></div>
				<div style={{position: 'absolute', left: 290, top: 1260, width: 500, height: 12, borderRadius: 6, background: '#FFFFFF22', opacity: czO}}>
					<div style={{width: 500 * (1 - cz), height: 12, borderRadius: 6, background: C.glow, boxShadow: '0 0 16px rgba(255,200,100,0.6)'}} />
				</div>
			</div>
			{t > ans - 0.1 ? (
				<>
					<Perde o={ac} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', opacity: ac, transform: `translateY(${(1 - ac) * 30}px)`, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 112, color: C.glow, textShadow: glowGold}}>Elini hiç kaldırma!</div>
				</>
			) : null}
		</>
	);
};

/* ---------------- kapanış: el çitte kalır, bulanıklaşır ---------------- */
const Son7: React.FC<{t: number}> = ({t}) => {
	const T = 'Devam edecek…';
	const [a, b] = score.end.devam;
	const n = Math.round(ip(t, [a, b + 0.4], [0, T.length], (x) => x));
	const l = ip(t, [0.6, 1.15], [0, 1], Easing.out(Easing.cubic));
	return (
		<>
			<div style={{...TAM, filter: `blur(${ip(t, [0, 0.6], [0, 16])}px)`, transform: `scale(${1 + 0.02 * t})`}}><Klip ad="ogut" f={152 - Math.round(t * 12)} /></div>
			<Cover color="#0A1020" o={ip(t, [0, 0.6], [0, 0.55])} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, color: C.cream, textShadow: '0 3px 16px rgba(0,0,0,0.6)'}}>
				{T.slice(0, n)}
				<span style={{opacity: 0}}>{T.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 750, display: 'flex', justifyContent: 'center', opacity: l}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `translateY(${(1 - l) * 40}px)`, borderRadius: 64, boxShadow: '0 24px 50px rgba(20,20,10,0.35)'}} />
			</div>
		</>
	);
};

export const Film7: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const ara = (a: number, b: number) => f >= fr(a) && f < fr(b);
	const sin = Math.min(ip(t, [Z.sinav - 0.33, Z.sinav], [0, 1]), ip(t, [Z.kopru, Z.kopru + 0.33], [1, 0]));
	const ay = ara(Z.ayet, Z.kosu + 0.4);
	// âyet sahnesi: mealden sonraki bekleyişte küçük atlama (hareketsiz an)
	const ta0 = t - Z.ayet + score.ayetKay;
	const ta = ta0 + ip(ta0, [9.2, 9.9], [0, score.ayetAtla], Easing.linear);
	const son = f >= fr(Z.son);
	const gun = !ara(Z.ayet, Z.kosu) && !son && sin < 1;
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<Cekimler f={f} />
			{gun ? <Polen t={t} o={ara(Z.kopru, Z.uc) ? 0.25 : 0.55} /> : null}
			{gun ? <Perde o={0.95} /> : null}
			<Balon t={t} />
			{ara(Z.telefon, Z.sinav) ? <Telefon t={(f - fr(Z.telefon) + 510) / 30} /> : null}
			{sin > 0 ? <AbsoluteFill style={{opacity: sin}}><Sinav7 t={Math.max(0, t - Z.sinav)} /></AbsoluteFill> : null}
			<Yazilar t={t} />
			{ara(Z.ayet - 0.4, Z.ayet) ? <Cover color="#EFE4CB" o={ip(t, [Z.ayet - 0.35, Z.ayet - 0.02], [0, 1])} /> : null}
			{ay ? <AbsoluteFill style={{opacity: ip(t, [Z.kosu, Z.kosu + 0.35], [1, 0])}}><Ayet5 t={Math.min(ta, 16.9)} /></AbsoluteFill> : null}
						{son ? <Son7 t={t - Z.son} /> : null}
			{t < Z.son + 0.5 ? <Bzz t={t} /> : null}
		</AbsoluteFill>
	);
};
