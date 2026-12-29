import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {C, FONT, ip} from './lib';

export const P = {krem: '#FAF4E4', yesil: '#17362E', acele: '#FFD27A', gri: '#B9B7A8', soluk: '#D8D4C2'};
const YAZI: React.CSSProperties = {fontFamily: FONT, fontWeight: 800, fontSize: 72, lineHeight: '84px', letterSpacing: '-0.01em', whiteSpace: 'pre'};
const cikis = Easing.out(Easing.back(1.3));

/** Büyüğün balonu: hep üstte, solda; kuyruğu kadrajın dışına çıkar. acele: kehribar zemin */
export const Buyuk: React.FC<{T: number; a: number; b: number; metin: string; acele?: boolean}> = ({T, a, b, metin, acele}) => {
	const o = ip(T, [a, a + 0.12], [0, 1]) * ip(T, [b - 0.3, b], [1, 0]);
	if (o < 0.01) return null;
	const s = ip(T, [a, a + 0.28], [0.9, 1], cikis);
	const zemin = acele ? P.acele : P.krem;
	return (
		<AbsoluteFill style={{opacity: o, transform: `scale(${s})`, transformOrigin: '60px 560px', filter: 'drop-shadow(0 10px 22px rgba(20,16,10,.32))'}}>
			<div style={{position: 'absolute', left: 90, top: 330, padding: '36px 44px', borderRadius: 36, background: zemin, color: P.yesil, ...YAZI}}>{metin}</div>
			<svg style={{position: 'absolute', left: 0, top: 430}} width={160} height={180}>
				<path d="M 92 20 L 92 78 C 70 100 40 116 -6 128 C 40 74 60 46 92 20 Z" fill={zemin} />
			</svg>
		</AbsoluteFill>
	);
};

/** söz söylendikçe harf harf görünür; yer baştan ayrılır, balon büyümez */
const Konus: React.FC<{T: number; a: number; b: number; metin: string}> = ({T, a, b, metin}) => {
	const n = Math.round(ip(T, [a, b], [0, metin.length], (x) => x));
	return (
		<>
			{metin.slice(0, n)}
			<span style={{opacity: 0}}>{metin.slice(n)}</span>
		</>
	);
};

/** Çocuğun balonu: hep altta, sağda; alt kenarı sabit. kesik: sözün kesildiği an */
export const Cocuk: React.FC<{T: number; a: number; b: number; metin: string; uc: [number, number]; kesik?: boolean; soluk?: boolean; sag?: number; tam?: number}> = ({T, a, b, metin, uc, kesik, soluk, sag = 150, tam}) => {
	const o = ip(T, [a, a + 0.15], [0, 1]) * (kesik ? ip(T, [b + 0.15, b + 0.5], [1, 0]) : ip(T, [b - 0.3, b], [1, 0]));
	if (o < 0.01) return null;
	const s = ip(T, [a, a + 0.3], [0.88, 1], cikis) * (kesik ? ip(T, [b + 0.1, b + 0.5], [1, 0.8]) : 1);
	const zemin = soluk || (kesik && T > b) ? P.gri : P.krem;
	const x = uc[0];
	return (
		<AbsoluteFill style={{opacity: o, transform: `scale(${s})`, transformOrigin: `${uc[0]}px ${uc[1]}px`, filter: 'drop-shadow(0 10px 22px rgba(20,16,10,.32))'}}>
			<div style={{position: 'absolute', right: sag, bottom: 1920 - 1010, padding: '30px 42px', borderRadius: 36, background: zemin, color: P.yesil, ...YAZI}}>{tam ? <Konus T={T} a={a + 0.12} b={tam} metin={metin} /> : metin}</div>
			<svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1200}>
				<path d={`M ${x - 62} 1006 L ${x + 2} 1006 C ${x + 2} 1030 ${x + 4} ${uc[1] - 18} ${x + 6} ${uc[1]} C ${x - 24} ${uc[1] - 14} ${x - 48} 1036 ${x - 62} 1006 Z`} fill={zemin} />
			</svg>
		</AbsoluteFill>
	);
};

/** Gün etiketi: hep aynı yerde */
export const Gun: React.FC<{T: number; a: number; b: number; metin: string}> = ({T, a, b, metin}) => {
	const o = ip(T, [a, a + 0.2], [0, 1]) * ip(T, [b - 0.2, b], [1, 0]);
	if (o < 0.01) return null;
	return <div style={{position: 'absolute', left: 90, top: 190, padding: '10px 34px', borderRadius: 18, background: 'rgba(23,54,46,.92)', color: C.cream, opacity: o, ...YAZI, fontSize: 64}}>{metin}</div>;
};

/** Çocuğun söylemediği cümle: onun balonunun yerinde, içi boş ve kesik çizgili; sessizce solar */
export const Ic: React.FC<{T: number; a: number; b: number; metin: string; uc: [number, number]; sag?: number}> = ({T, a, b, metin, uc, sag = 150}) => {
	const o = ip(T, [a, a + 0.5], [0, 1]) * ip(T, [b, b + 0.8], [1, 0]);
	if (o < 0.01) return null;
	return (
		<AbsoluteFill style={{opacity: o}}>
			<div style={{position: 'absolute', right: sag, bottom: 1920 - 1010, padding: '27px 39px', borderRadius: 36, border: '4px dashed rgba(250,244,228,.6)', background: 'rgba(18,20,18,.42)', color: '#EFE9DA', ...YAZI, fontWeight: 600}}>{metin}</div>
			{[[uc[0] - 14, 1036, 11], [uc[0] - 2, 1062, 7]].map(([x, y, r]) => (
				<div key={y} style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: 'rgba(250,244,228,.7)'}} />
			))}
		</AbsoluteFill>
	);
};
