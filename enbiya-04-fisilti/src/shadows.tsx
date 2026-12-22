import React from 'react';
import {W, H} from './lib';

/* Duvara düşen gölgeler: başı örtülü, yüzsüz insan siluetleri + rüzgârda dal gölgesi.
   Tümü siyah çizilir; ay ışığı katmanının maskesinde "ışık yok" anlamına gelir. */

/** sağa dönük, öne eğilmiş figür; başın merkezi (0,0) */
export const Figure: React.FC<{t: number; ph: number; talk?: number; hand?: boolean}> = ({t, ph, talk = 0, hand}) => {
	const nod = Math.sin(t * 2.3 + ph) * 3.2 * talk + Math.sin(t * 4.1 + ph) * 1.1 * talk + Math.sin(t * 0.9 + ph) * 2.6 + (1 - talk) * 2.4 * Math.max(0, Math.sin(t * 1.5 + ph));
	const lean = Math.sin(t * 0.75 + ph) * 1.8;
	const wv = (k: number, a: number) => Math.sin(t * 1.9 + ph + k) * a;
	const br = Math.sin(t * 1.25 + ph) * 5;
	return (
		<g transform={`translate(0,${br * 0.6}) rotate(${lean} -60 1100)`}>
			{/* gövde: omuzdan aşağı pelerin */}
			<path d={`M -70,95 C -190,${150 + br} -290,250 ${-335 + wv(0, 6)},430 C ${-385 + wv(0.8, 14)},640 ${-400 + wv(1.6, 26)},900 ${-410 + wv(2.4, 38)},1300 L ${260 + wv(2.2, 22)},1300 C ${262 + wv(1.4, 14)},1000 250,760 214,560 C 190,420 168,300 120,${222 + br} C 95,185 70,160 58,128 Z`} />
			{/* baş + örtü */}
			<g transform={`rotate(${nod + 6} -10 120)`}>
				<path d="M -30,-128 C 38,-136 86,-96 92,-40 C 94,-22 98,-12 108,6 C 114,16 104,22 97,24 C 100,38 96,48 88,54 C 90,82 70,104 34,108 C 30,130 36,150 60,172 L -120,190 C -112,140 -128,100 -134,50 C -142,-50 -108,-120 -30,-128 Z" />
				<path d={`M -130,10 C ${-140 + wv(0.4, 5)},60 ${-146 + wv(1, 10)},110 ${-138 + wv(1.5, 16)},${170 + wv(2, 6)} L -30,215 L -60,50 Z`} />
				{/* sarık kıvrımı */}
				<path d="M 84,-70 C 104,-112 60,-160 -20,-164 C -104,-166 -156,-116 -150,-52 C -148,-18 -132,4 -112,10 Z" />
			</g>
			{/* ağza siper edilen el */}
			{hand ? (
				<g transform={`rotate(${Math.sin(t * 1.7 + ph) * 3.4 + Math.sin(t * 3.3) * 1.2} 60 330)`}>
					<path d="M 10,420 C 70,400 120,330 150,235 C 160,200 158,160 150,118 C 147,98 166,94 171,112 L 178,140 C 174,112 172,84 178,62 C 183,48 199,52 198,68 C 197,90 200,112 203,136 C 214,118 226,122 224,140 C 222,190 214,230 200,268 C 172,370 120,450 40,510 Z" />
				</g>
			) : null}
		</g>
	);
};

export const Branch: React.FC<{t: number}> = ({t}) => {
	const r = Math.sin(t * 0.8) * 2.4 + Math.sin(t * 1.9 + 1) * 0.8;
	const fr = (x: number, y: number, a: number, L: number, k: number) => (
		<g key={k} transform={`translate(${x},${y}) rotate(${a + r * (1 + k * 0.25)})`}>
			<path d={`M0,0 Q ${L * 0.5},${-30} ${L},${40}`} stroke="#000" strokeWidth={9} fill="none" />
			{Array.from({length: 15}).map((_, i) => {
				const u = (i + 1.5) / 16;
				const px = L * u;
				const py = -60 * u * (1 - u) * 1 + 40 * u * u;
				const l = 120 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.15)) + 40;
				return [-1, 1].map((s) => <ellipse key={`${i}${s}`} cx={l / 2} cy={0} rx={l / 2} ry={10} transform={`translate(${px},${py}) rotate(${s * (58 - 20 * u)})`} />);
			})}
		</g>
	);
	return (
		<g>
			{fr(1130, -40, 152, 620, 0)}
			{fr(1150, 60, 128, 520, 1)}
			{fr(1060, -80, 172, 560, 2)}
		</g>
	);
};

export const WallShadows: React.FC<{t: number; soft?: number; o?: number; rise?: number; fig?: number}> = ({t, soft = 1, o = 1, rise = 0, fig = 1}) => (
	<g>
		<g opacity={0.55 * o} filter="url(#sh3)">
			<Branch t={t} />
		</g>
		<g opacity={0.62 * o * fig} filter="url(#sh2)" transform={`translate(560,${905 + rise * 0.6}) scale(${0.92 * soft},${0.92 * soft})`}>
			<g transform="scale(-1,1) rotate(-3)">
				<Figure t={t} ph={2.2} />
			</g>
		</g>
		<g opacity={0.93 * o * fig} filter="url(#sh1)">
			<g transform={`translate(${292 + Math.sin(t * 0.6) * 4},${1075 + rise}) scale(${1.02 * soft}) rotate(5)`}>
				<Figure t={t} ph={0} talk={1} hand />
			</g>
			<g transform={`translate(${826 - Math.sin(t * 0.5) * 4},${1040 + rise}) scale(${-1.04 * soft},${1.04 * soft}) rotate(7)`}>
				<Figure t={t} ph={1.3} />
			</g>
		</g>
	</g>
);

export const ShadowDefs: React.FC<{blur?: number}> = ({blur = 1}) => (
	<defs>
		{[9, 22, 11].map((b, i) => (
			<filter key={i} id={`sh${i + 1}`} x={-300} y={-300} width={W + 600} height={H + 600} filterUnits="userSpaceOnUse">
				<feGaussianBlur stdDeviation={b * blur} />
			</filter>
		))}
	</defs>
);
