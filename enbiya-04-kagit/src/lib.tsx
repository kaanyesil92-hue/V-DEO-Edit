import React from 'react';
import {Easing, Img, interpolate, staticFile} from 'remotion';
import kj from './k.json';

export const W = 1080;
export const H = 1920;
export const C = {cream: '#FAF4E4', green: '#17362E', gold: '#9A6408', kiremit: '#A8431C'};
export const FONT = 'Montserrat, sans-serif';
export const SERIF = '"Playfair Display", serif';
type E = (n: number) => number;
export const ip = (t: number, a: [number, number], b: [number, number], ease: E = Easing.inOut(Easing.cubic)) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** kâğıt kayarak gelir, hafifçe aşıp yerine oturur */
export const OTUR = Easing.bezier(0.16, 1.08, 0.3, 1);
export const gir = (T: number, t0: number, d = 0.75) => ip(T, [t0, t0 + d], [0, 1], OTUR);
export const cik = (T: number, t0: number, d = 0.4) => ip(T, [t0, t0 + d], [0, 1], Easing.in(Easing.quad));
export const K_: Record<string, number[]> = kj as unknown as Record<string, number[]>;
export const url = (ad: string) => staticFile(`k/${ad}.webp`);
/** bir kâğıt parçası; x/y kayma, r derece, s ölçek; o: dönme/ölçek merkezi (ekran koordinatı) */
export const K: React.FC<{ad: string; x?: number; y?: number; r?: number; s?: number; sx?: number; sy?: number; o?: [number, number]; op?: number; f?: string; clip?: string; children?: React.ReactNode}> = ({ad, x = 0, y = 0, r = 0, s = 1, sx, sy, o, op = 1, f, clip, children}) => {
	const [kx, ky, w, h] = K_[ad];
	if (op <= 0 || kx + x > W + 700 || kx + x + w < -700) return null;
	return (
		<div style={{position: 'absolute', left: kx, top: ky, width: w, height: h, opacity: op, filter: f, clipPath: clip, transformOrigin: o ? `${o[0] - kx}px ${o[1] - ky}px` : '50% 50%', transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx ?? s}, ${sy ?? s})`}}>
			<Img src={url(ad)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />
			{children}
		</div>
	);
};
export const Kam: React.FC<{s?: number; x?: number; y?: number; o?: [number, number]; children: React.ReactNode}> = ({s = 1, x = 0, y = 0, o = [540, 900], children}) => <div style={{position: 'absolute', inset: 0, transformOrigin: `${o[0]}px ${o[1]}px`, transform: `translate(${x}px, ${y}px) scale(${s})`}}>{children}</div>;
/** yeni sahne: yırtık kenarlı büyük bir kâğıt gibi kayarak gelir */
export const Sayfa: React.FC<{T: number; t0: number; yon?: 'alt' | 'sag'; d?: number; children: React.ReactNode}> = ({T, t0, yon = 'alt', d = 0.55, children}) => {
	const u = ip(T, [t0 - 0.12, t0 - 0.12 + d], [1, 0], Easing.bezier(0.3, 0, 0.12, 1));
	if (T < t0 - 0.12) return null;
	const dx = yon === 'sag' ? u * (W + 60) : 0;
	const dy = yon === 'alt' ? u * (H + 60) : 0;
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${dx}px, ${dy}px)`}}>
			<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>{children}</div>
			{u > 0.002 ? yon === 'alt' ? <K ad="kenar_ust" y={-893} /> : <K ad="kenar_sol" x={-523} /> : null}
		</div>
	);
};
export const sal = (T: number, i: number, g = 1, h = 1) => g * (Math.sin(T * 1.7 * h + i * 1.9) * 0.6 + Math.sin(T * 2.9 * h + i * 0.7) * 0.4);
/** metin parçaları: *vurgu* */
export const parcala = (s: string) => s.split('*').map((w, i) => ({w, em: i % 2 === 1})).filter((x) => x.w);
