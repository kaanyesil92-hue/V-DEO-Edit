import React from 'react';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, H, SERIF, W, glowGold, ip, shadowTxt} from './lib';
import S from './score.json';

type Kelime = [string, boolean, number];
type Sayfa = {ad: string; yer: string; satir: Kelime[][]; t1: number};
const SC = S.scenes as unknown as Record<string, [number, number]>;
const MK = (S.K as unknown as Record<string, [string, number][][]>).meal;
const KL = S.kl as {a: number; b: number; s: number[]; z: number[][]}[];
const GEC = 0.22; // çekimler arası yumuşak geçiş
const oq = Easing.out(Easing.cubic);
const yum = Easing.inOut(Easing.sin);
const KAT: React.CSSProperties = {position: 'absolute', inset: 0};

/** kullanıcının Kling videosundan bir çekim: kaynak zamanı + yakınlaşma (z kat; x,y = kadrajın ortasına gelen nokta, 0-1) */
const Cekim: React.FC<{T: number; k: (typeof KL)[0]}> = ({T, k}) => {
	const u = Math.max(0, (T - k.a) / (k.b - k.a));
	const s = k.s[0] + (k.s[1] - k.s[0]) * Math.min(1, u);
	const no = Math.min(2303, Math.max(0, Math.round(s * 96)));
	const e = yum(Math.min(1, u));
	const [z, x, y] = k.z[0].map((a, i) => a + (k.z[1][i] - a) * e);
	const w = 1088 * z, h = 1922 * z;
	const sol = Math.min(0, Math.max(W - w, W / 2 - x * w)), ust = Math.min(0, Math.max(H - h, H / 2 - y * h));
	return <Img src={staticFile(`film/k${String(no).padStart(5, '0')}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `translate(${sol}px, ${ust}px)`}} />;
};

const Satir: React.FC<{T: number; sat: Kelime[]; boy: number; koyu?: boolean; em?: number}> = ({T, sat, boy, koyu, em = 1.14}) => (
	<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: boy, lineHeight: 1.36, color: koyu ? C.green : C.cream, textShadow: koyu ? '0 0 22px rgba(255,250,235,0.9)' : shadowTxt, whiteSpace: 'nowrap'}}>
		{sat.map(([w, e, t], i) => {
			const p = t < 0 ? 1 : ip(T, [t, t + 0.24], [0, 1], oq);
			return <span key={i} style={{display: 'inline-block', margin: '0 0.13em', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...(e ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: boy * em, color: koyu ? C.gold : C.glow, textShadow: koyu ? '0 0 22px rgba(255,250,235,0.9)' : glowGold} : {})}}>{w}</span>;
		})}
	</div>
);

const YER: Record<string, {top: number; boy: number; em?: number; koyu?: boolean; ilk?: number; kar?: number}> = {
	ust: {top: 140, boy: 70}, alt: {top: 1240, boy: 66}, gok: {top: 270, boy: 56, koyu: true}, soru: {top: 190, boy: 66, em: 1.95, koyu: true}, hak: {top: 110, boy: 54, koyu: true, ilk: 4}, buyuk: {top: 1180, boy: 74, em: 1.75, kar: 0.55},
};
const Yazilar: React.FC<{T: number}> = ({T}) => (
	<>
		{(S.yazi as unknown as Sayfa[]).map((p, i) => {
			const t0 = Math.max(-1, p.satir[0][0][2]), y = YER[p.yer];
			if (T < t0 || T > p.t1 + 0.2) return null;
			const o = ip(T, [p.t1, p.t1 + 0.2], [1, 0]);
			return (
				<div key={i} style={{...KAT, opacity: o}}>
					{y.koyu ? null : <div style={{...KAT, opacity: t0 < 0 ? 1 : ip(T, [t0, t0 + 0.3], [0, 1]) * (y.kar ?? 1), background: p.yer === 'ust' ? 'linear-gradient(rgba(8,10,16,0.72) 0%, rgba(8,10,16,0.5) 22%, rgba(8,10,16,0) 38%)' : 'linear-gradient(rgba(8,10,16,0) 52%, rgba(8,10,16,0.62) 68%, rgba(8,10,16,0.72) 100%)'}} />}
					<div style={{position: 'absolute', left: 0, right: 0, top: y.top}}>{p.satir.map((s, j) => <Satir key={j} T={T} sat={s} boy={y.boy} koyu={y.koyu} em={j === 0 && y.ilk ? y.ilk : y.em} />)}</div>
				</div>
			);
		})}
	</>
);

/** meal: Diyanet İşleri, birebir; tırnaklı ve kaynaklı */
const MB = [['“Hayır,', 'biz', 'hakkı', 'batılın'], ['üzerine', 'atarız', 'da'], ['beynini', 'parçalar.'], ['Bir', 'de', 'bakarsın'], ['yok', 'olup', 'gitmiş.', '…”']];
const Meal: React.FC<{T: number}> = ({T}) => {
	const [b, z] = SC.meal, W0 = MK.flat();
	if (T < b - 0.2 || T > z) return null;
	let i = 0;
	const o = ip(T, [b - 0.2, b + 0.2], [0, 1]) * ip(T, [z - 0.25, z], [1, 0]);
	return (
		<div style={{...KAT, opacity: o}}>
			<div style={{...KAT, background: 'linear-gradient(rgba(7,9,14,0.88) 0%, rgba(7,9,14,0.8) 34%, rgba(7,9,14,0) 50%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: C.glow}}>ENBİYÂ SÛRESİ · 18. ÂYET</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 224}}>
				{MB.map((sat, li) => (
					<Satir key={li} T={T} boy={66} em={1.2} sat={sat.map((w) => { const q = W0[i++]; if (q[0] !== w) throw new Error(`meal: ${q[0]} ≠ ${w}`); return [w, li === 4 || ['hakkı', 'batılın'].includes(w), q[1] - 0.08] as Kelime; })} />
				))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 716, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 32, color: 'rgba(250,244,228,0.86)', textShadow: shadowTxt}}>Diyanet İşleri meali</div>
		</div>
	);
};

const Logo: React.FC<{T: number}> = ({T}) => {
	const [b] = SC.logo;
	if (T < b - 0.05) return null;
	const l = ip(T, [b + 0.35, b + 0.8], [0, 1], oq);
	return (
		<div style={{...KAT, opacity: ip(T, [b - 0.05, b + 0.3], [0, 1]), background: `radial-gradient(ellipse at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [b + 0.15, b + 0.5], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 234, top: 729, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: l, transform: `translateY(${30 * (1 - l)}px) scale(${0.97 + 0.03 * l + 0.01 * (T - b)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
		</div>
	);
};

export const Anahtar: React.FC = () => {
	const T = useCurrentFrame() / S.fps;
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '700 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	return (
		<AbsoluteFill style={{background: '#0B0E14', overflow: 'hidden'}}>
			{KL.map((k, i) => (T >= k.a && T < k.b + GEC ? <div key={i} style={{...KAT, opacity: i ? ip(T, [k.a, k.a + GEC], [0, 1]) : 1}}><Cekim T={T} k={k} /></div> : null))}
			<Meal T={T} />
			<Yazilar T={T} />
			<Logo T={T} />
		</AbsoluteFill>
	);
};
