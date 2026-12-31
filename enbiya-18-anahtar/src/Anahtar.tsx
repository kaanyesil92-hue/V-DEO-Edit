import React from 'react';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-ext-800.css';
import './yazitipi/lora.css';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, H, SERIF, W, glowGold, ip, shadowTxt} from './lib';
import S from './score.json';

const SC = S.scenes as unknown as Record<string, [number, number]>;
const L = S.L as unknown as Record<string, [number, number][]>;
const K = S.K as unknown as Record<string, number[]>;
const oq = Easing.out(Easing.cubic);
const TAM: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H};
const Kat: React.FC<{s?: React.CSSProperties; children?: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', inset: 0, ...s}}>{children}</div>;

/* ---------- meal: Diyanet, harfi harfine; dizideki sayı o kelimenin söyleniş sırası ---------- */
type Mk = [string, boolean][];
const M18: Mk[] = [
	[['“Hayır,', false], ['biz', false]],
	[['hakkı', true], ['batılın', true]],
	[['üzerine', false], ['atarız', true], ['da', false]],
	[['beynini', false], ['parçalar.', false]],
	[['Bir', false], ['de', false], ['bakarsın', false]],
	[['yok', true], ['olup', true], ['gitmiş.”', true]],
];
const M24: Mk[] = [
	[['“Haydi', false], ['getirin', false]],
	[['delilinizi!”', true]],
];
const Meal: React.FC<{T: number; sahne: string; bas: number; etiket: string; satir: Mk[]; ust: number; boy: number; t0: number; acik?: boolean}> = ({T, sahne, bas, etiket, satir, ust, boy, t0, acik}) => {
	const e = SC[sahne][1];
	if (T < t0 - 0.3 || T > e + 0.1) return null;
	const o = ip(T, [e - 0.42, e - 0.1], [1, 0]), g = ip(T, [t0, t0 + 0.4], [0, 1]);
	let i = bas - 1;
	return (
		<Kat s={{opacity: o}}>
			<Kat s={{opacity: g, background: acik ? 'linear-gradient(rgba(14,7,3,0.34), rgba(14,7,3,0.58) 34%, rgba(14,7,3,0.58) 52%, rgba(14,7,3,0.30))' : `radial-gradient(ellipse 820px ${satir.length * 85 + 300}px at 540px ${ust + 60 + satir.length * 58}px, rgba(14,7,3,0.80), rgba(14,7,3,0.62) 55%, transparent)`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: ust, textAlign: 'center'}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: C.glow, opacity: g, textShadow: shadowTxt}}>{etiket}</div>
				<div style={{width: 170 * g, height: 4, background: C.gold2, margin: '22px auto 34px'}} />
				{satir.map((l, li) => (
					<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: boy, lineHeight: 1.44, color: C.cream, whiteSpace: 'nowrap', marginTop: li === 4 ? 26 : 0, textShadow: shadowTxt}}>
						{l.map(([w, vur], wi) => {
							i++;
							const a = K[sahne][i] - 0.1, p = ip(T, [a, a + 0.32], [0, 1], oq);
							return <span key={wi} style={{display: 'inline-block', margin: '0 0.13em', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...(vur ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: boy * 1.22, lineHeight: 1.2, color: C.glow, textShadow: glowGold} : {})}}>{w}</span>;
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
	const pay = (y: (typeof Y)[0]) => ip(T, [y.satir[0][0][2] - 0.2, y.satir[0][0][2] + 0.12], [0, 1]) * ip(T, [y.t1 - 0.17, y.t1 + 0.03], [1, 0]);
	/* arka arkaya gelen iki yazı arasında karartma açılıp kapanmasın: 0,8 sn'den kısa boşlukta aynı kalır */
	const zemin = Math.max(0, ...Y.map(pay), ...Y.slice(1).map((y, i) => (y.satir[0][0][2] - Y[i].t1 < 0.8 && T > Y[i].t1 - 0.17 && T < y.satir[0][0][2] + 0.12 ? 1 : 0)));
	return (
		<>
			<Kat s={{top: 1120, opacity: zemin, background: 'linear-gradient(rgba(14,7,3,0), rgba(14,7,3,0.62) 36%, rgba(14,7,3,0.74))'}} />
			{Y.map((y, j) => {
				const o = pay(y);
				if (o < 0.01) return null;
				const boy = y.satir.length > 2 ? 54 : y.satir.some((s) => s.map((w) => w[0]).join(' ').length > 33) ? 48 : 58;
				return (
					<div key={j} style={{position: 'absolute', left: 0, right: 0, top: y.satir.length > 2 ? 1390 : 1430, opacity: o}}>
						{y.satir.map((k, i) => <Satir key={i} T={y.ad === 'kanca' && i === 0 ? T + 1 : T} k={k} boy={boy} />)}
					</div>
				);
			})}
		</>
	);
};

/** Meal'in `acik` seçeneği: arkası aydınlık gökyüzü olan sahnede bulut gibi leke yerine bütün kareyi eşit karartır */
export const Anahtar: React.FC<{adim: number; taslak: boolean}> = ({adim, taslak}) => {
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '700 40px Montserrat', 'italic 700 40px Lora'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const f = useCurrentFrame(), T = f / 30, LG = SC.logo[0];
	const son = Math.ceil((LG + 0.5) * 30) - 1;
	const kes = Math.max(...Object.values(SC).filter((s) => s[0] * 30 <= f + 1e-6).map((s) => Math.ceil(s[0] * 30 - 1e-6)));
	const ff = Math.min(Math.max(Math.floor(f / adim) * adim, Math.ceil(kes / adim) * adim), Math.floor(son / adim) * adim);
	const flas = Math.exp(-(((T - K.demir[13] - 0.4) / 0.16) ** 2));
	const isima = ip(T, [0, 0.5], [0.6, 1]) * (T < SC.kanca[1] ? 1 : 0);
	return (
		<AbsoluteFill style={{background: '#120A05', overflow: 'hidden'}}>
			{T < LG + 0.4 ? <Img src={staticFile(`film/${String(ff).padStart(5, '0')}.jpg`)} style={{...TAM, filter: 'contrast(1.06) saturate(1.10) brightness(1.06)'}} /> : null}
			<Kat s={{background: 'radial-gradient(80% 66% at 50% 42%, rgba(0,0,0,0) 55%, rgba(10,5,2,0.40))'}} />
			{isima > 0 ? <div style={{position: 'absolute', left: 145, top: 330, width: 640, height: 640, opacity: isima, background: 'radial-gradient(closest-side, rgba(255,206,120,0.34), rgba(255,180,90,0.12) 48%, rgba(255,170,80,0))', mixBlendMode: 'screen'}} /> : null}
			{flas > 0.01 ? <Kat s={{background: 'linear-gradient(rgba(255,200,110,0) 640px, rgba(255,200,110,0.20) 830px, rgba(255,200,110,0) 1020px)', opacity: flas}} /> : null}
			<Yazilar T={T} />
			<Meal T={T} sahne="meal" bas={5} etiket="ENBİYÂ SÛRESİ · 18. ÂYETTEN" satir={M18} ust={330} boy={70} t0={L.meal[0][0] - 0.05} />
			<Meal T={T} sahne="delil" bas={7} etiket="ENBİYÂ SÛRESİ · 24. ÂYETTEN" acik satir={M24} ust={640} boy={82} t0={L.delil[1][0] - 0.2} />
			{taslak ? <div style={{position: 'absolute', top: 150, right: 50, fontFamily: FONT, fontWeight: 700, fontSize: 28, color: C.cream, opacity: 0.6, textShadow: shadowTxt}}>TASLAK · SESSİZ</div> : null}
			{T > LG - 0.05 ? <Kat s={{opacity: ip(T, [LG - 0.05, LG + 0.35], [0, 1])}}><Logo T={T} /></Kat> : null}
		</AbsoluteFill>
	);
};
