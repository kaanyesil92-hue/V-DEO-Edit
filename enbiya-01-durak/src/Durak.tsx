import React from 'react';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, H, SERIF, W, glowGold, ip, kf, shadowTxt} from './lib';
import S from './score.json';
import netB from './net_bavul.json';
import netK from './net_kanca.json';
import netS from './net_soru.json';

const SC = S.scenes as unknown as Record<string, [number, number]>;
const L = S.L as unknown as Record<string, [number, number][]>;
const K = S.K as unknown as Record<string, number[]>;
const AN = S.an;
const oq = Easing.out(Easing.cubic);
const lin1 = (n: number) => n;
const TAM: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H};
const Kat: React.FC<{s?: React.CSSProperties; children?: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', inset: 0, ...s}}>{children}</div>;
const tepe = (T: number, t0: number, g: number) => Math.exp(-(((T - t0) / g) ** 2));

/** kamera: kaynaktaki (x,y) noktasını, s büyütmeyle ekrandaki (ex,ey) noktasına getirir; u=0 iken görüntü olduğu gibi */
const kam = (u: number, s1: number, x: number, y: number, ex: number, ey: number) => {
	const s = 1 + (s1 - 1) * u, q = s1 > 1.0001 ? (s - 1) / (s1 - 1) : 0;
	return `translate(${(ex - x * s1) * q}px, ${(ey - y * s1) * q}px) scale(${s})`;
};
const kamera = (T: number): string => {
	const ke = SC.kanca[1];
	if (T < ke) return kam(1 - ip(T, [L.kanca[1][0] - 0.12, L.kanca[1][0] + 0.75], [0, 1]), 1.95, 560, 1000, 540, 860);
	if (T >= SC.bavul[0] && T < AN.b1) return kam(ip(T, [SC.bavul[0], SC.bavul[0] + 1.3], [0, 1]) + 0.06 * ip(T, [SC.bavul[0] + 1, AN.b1], [0, 1], lin1), 1.7, 600, 1200, 480, 872);
	if (T >= SC.soru[0] && T < SC.logo[0] + 0.5) return kam(ip(T, [SC.soru[0], SC.logo[0] + 0.4], [0.93, 1], lin1), 2.9, 215, 1200, 400, 850);
	if (T >= SC.meal[0] && T < SC.geri[0]) return kam(ip(T, [SC.meal[0], SC.geri[0]], [0, 1], lin1), 1.03, 540, 960, 540, 960);
	return 'none';
};

/** yakınlaşan planların netleştirilmiş kareleri (araclar/yakin_net.py): kutu = kaynaktaki [x, y, en, boy] */
const netKutu = (T: number, ad: string) => ((T < SC.kanca[1] ? netK : T < AN.b1 ? netB : netS) as unknown as Record<string, number[]>)[ad];

const Goruntu: React.FC<{T: number; f: number}> = ({T, f}) => {
	const g0 = SC.geri[0], geri = T >= g0 - 0.02 && T < AN.g1;
	const kay = S.src[Math.min(f, S.src.length - 1)], far = kay >= 6 && kay < 9 ? ip(kay, [7.45, 7.75], [0, 1]) : 0; // duran otobüsün farı: yumuşak parlama, halka seçilmesin
	const ad = S.kare[Math.min(f, S.kare.length - 1)], km = kamera(T), bk = Number(/scale\(([\d.]+)\)/.exec(km)?.[1] ?? 1), nk = bk > 1.04 ? netKutu(T, ad) : undefined;
	return (
		<Kat s={{overflow: 'hidden'}}>
			<div style={{...TAM, transformOrigin: '0 0', transform: km}}>
				<Img src={staticFile(`film/${ad}.jpg`)} style={{...TAM, transform: geri ? `scale(1.02)` : undefined, filter: geri ? 'saturate(0.6) brightness(0.92)' : undefined}} />
				{nk ? <Img src={staticFile(`film/n/${ad.replace('/', '_')}.jpg`)} style={{position: 'absolute', left: nk[0], top: nk[1], width: nk[2], height: nk[3], opacity: ip(bk, [1.04, 1.35], [0, 1])}} /> : null}
			</div>
			{far > 0 ? <div style={{position: 'absolute', left: 972 - 170, top: 1080 - 170, width: 340, height: 340, opacity: far, background: 'radial-gradient(circle, rgba(255,240,190,1) 0%, rgba(255,232,165,0.92) 24%, rgba(255,220,140,0.45) 42%, transparent 70%)'}} /> : null}
		</Kat>
	);
};
/* ---------- meal ---------- */
const MEAL: [string, boolean][][] = [
	[['“İnsanların', false]],
	[['hesaba', true], ['çekilmeleri', true]],
	[['yaklaştı.', true]],
	[['Halbuki', false], ['onlar', false]],
	[['gaflet', false], ['içinde', false]],
	[['yüz', true], ['çevirmekteler.”', true]],
];
const Meal: React.FC<{T: number}> = ({T}) => {
	const [b, e] = SC.meal;
	if (T < b - 0.3 || T > e + 0.1) return null;
	const o = ip(T, [e - 0.6, e - 0.28], [1, 0]), g = ip(T, [b - 0.05, b + 0.35], [0, 1]);
	let i = -1;
	return (
		<Kat s={{opacity: o}}>
			<Kat s={{opacity: g, background: 'radial-gradient(ellipse 760px 720px at 540px 850px, rgba(10,18,48,0.42), rgba(10,18,48,0.20) 65%, transparent)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center'}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: C.glow, opacity: g}}>ENBİYÂ SÛRESİ · 1. ÂYET</div>
				<div style={{width: 170 * g, height: 4, background: C.gold2, margin: '24px auto 40px'}} />
				{MEAL.map((l, li) => (
					<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: 76, lineHeight: 1.42, color: C.cream, whiteSpace: 'nowrap', marginTop: li === 3 ? 34 : 0, textShadow: shadowTxt}}>
						{l.map(([w, vur]) => {
							i++;
							const t0 = K.meal[i] - 0.1, p = ip(T, [t0, t0 + 0.32], [0, 1], oq);
							return <span key={w} style={{display: 'inline-block', margin: '0 0.13em', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...(vur ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: li === 2 ? 128 : 98, lineHeight: 1.26, color: C.glow, textShadow: glowGold} : {})}}>{w}</span>;
						})}
					</div>
				))}
			</div>
		</Kat>
	);
};

const Logo: React.FC<{T: number}> = ({T}) => {
	const [b] = SC.logo;
	const l = ip(T, [b + 0.3, b + 0.75], [0, 1], oq);
	return (
		<Kat s={{background: `radial-gradient(ellipse at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [b + 0.12, b + 0.45], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 234, top: 729, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: l, transform: `translateY(${30 * (1 - l)}px) scale(${0.97 + 0.03 * l + 0.01 * (T - b)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
		</Kat>
	);
};

/* ---------- yazılar ---------- */
type Kel = [string, boolean, number];
const Satir: React.FC<{T: number; k: Kel[]; boy: number}> = ({T, k, boy}) => (
	<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: boy, lineHeight: 1.44, color: C.cream, textShadow: shadowTxt, whiteSpace: 'nowrap'}}>
		{k.map(([w, em, t0], i) => {
			const p = ip(T, [t0, t0 + 0.3], [0, 1], oq);
			return <span key={i} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, ...(em ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: boy * 1.12, color: C.glow, textShadow: glowGold} : {})}}>{w}</span>;
		})}
	</div>
);
const Yazilar: React.FC<{T: number}> = ({T}) => {
	const Y = S.yazi as unknown as {ad: string; t1: number; satir: Kel[][]}[];
	const pay = (y: (typeof Y)[0]) => (y.ad === 'kanca' ? 1 : ip(T, [y.satir[0][0][2] - 0.2, y.satir[0][0][2] + 0.12], [0, 1])) * ip(T, [y.t1, y.t1 + 0.22], [1, 0]);
	const zemin = Math.max(...Y.map(pay), T > SC.kanca[0] && T < SC.dunya[1] - 0.3 ? 0.75 : 0, T > AN.g1 && T < SC.logo[0] ? 0.75 : 0);
	const gok = ip(T, [L.dunya[1][1], L.dunya[2][0]], [0, 1]) * (T < SC.meal[1] ? 1 : 0); // düz gökte bant görünmesin
	const yuz = ip(T, [SC.far[0], SC.far[0] + 0.1], [0, 1]) * ip(T, [AN.f1 - 0.05, AN.f1 + 0.05], [1, 0]); // yakın yüzde karartma hafif
	return (
		<>
			<Kat s={{top: 920, opacity: zemin * (1 - 0.55 * yuz) * (1 - 0.6 * gok), background: 'linear-gradient(transparent, rgba(12,8,10,0.10) 12%, rgba(12,8,10,0.32) 24%, rgba(12,8,10,0.56) 38%, rgba(12,8,10,0.64) 55%, rgba(12,8,10,0.40) 80%, rgba(12,8,10,0.25))'}} />
			{Y.map((y, j) => {
				const o = pay(y);
				if (o < 0.01) return null;
				return (
					<div key={j} style={{position: 'absolute', left: 0, right: 0, top: [0, 1370, 1325, 1275, 1235][y.satir.length], opacity: o}}>
						{y.satir.map((k, i) => <Satir key={i} T={y.ad === 'kanca' && i === 0 ? T + 1 : T} k={k} boy={y.satir.length > 3 ? 56 : 62} />)}
					</div>
				);
			})}
		</>
	);
};

export const Durak: React.FC = () => {
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '700 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const f = useCurrentFrame(), T = f / 30, LG = SC.logo[0];
	const saat = ip(T, [K.saat[1] - 0.1, K.saat[1] + 0.5], [0, 1]) * (T < AN.y0 ? 1 : 0);
	const flas = Math.max(0.75 * tepe(T, SC.kanca[1], 0.09), 0.5 * tepe(T, AN.g1, 0.07), 0.35 * tepe(T, SC.geri[0], 0.07));
	const kar = kf(T, [[SC.soru[0] - 0.22, 0], [SC.soru[0], 1], [SC.soru[0] + 0.3, 0]]);
	return (
		<AbsoluteFill style={{background: '#0B1230', overflow: 'hidden'}}>
			{T < LG + 0.4 ? <Goruntu T={T} f={f} /> : null}
			{saat > 0.01 ? <Kat s={{opacity: saat, background: 'linear-gradient(rgba(20,12,8,0.42) 0px, rgba(20,12,8,0.36) 330px, transparent 500px, transparent 730px, rgba(20,12,8,0.34) 960px)'}} /> : null}
			{kar > 0.01 ? <Kat s={{background: '#0B1230', opacity: 0.85 * kar}} /> : null}
			{flas > 0.01 ? <Kat s={{background: '#FFF1D2', opacity: flas}} /> : null}
			<Yazilar T={T} />
			<Meal T={T} />
			{T > LG - 0.05 ? <Kat s={{opacity: ip(T, [LG - 0.05, LG + 0.35], [0, 1])}}><Logo T={T} /></Kat> : null}
		</AbsoluteFill>
	);
};
