import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {C, FONT, H, W, ip} from '../lib';
import S from './score.json';
import EKRAN from './ekran.json';

export const v = (n: string) => staticFile(`v4/${n}`);
export const pad = (n: number, k = 2) => String(n).padStart(k, '0');
export const lin1 = (x: number) => x;
export const oq = Easing.out(Easing.cubic);
export const L = S.L as Record<string, number[][]>;
export const SC = S.scenes as Record<string, number[]>;
const rnd = (i: number, k = 1) => {
	const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const Kat: React.FC<{s?: React.CSSProperties; children?: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', inset: 0, ...s}}>{children}</div>;
export const R: React.FC<{src: string; o?: number; x?: number; y?: number; w?: number; h?: number; s?: React.CSSProperties}> = ({src, o = 1, x = 0, y = 0, w = W, h = H, s}) =>
	o > 0.003 ? <Img src={v(src)} style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, ...s}} /> : null;

/* ---------- kütük kamerası: kareler arası yumuşak geçiş ---------- */
const kareler = Array.from({length: 150}, (_, i) => i).filter((i) => (i >= 44 && i <= 100) || i % 2 === 0 || i === 149);
const PARLAK = {filter: 'brightness(1.2) contrast(1.03)'};
export const Kamera: React.FC<{u: number}> = ({u}) => {
	const f = Math.min(149, Math.max(0, u * 149));
	let a = 0;
	while (a < kareler.length - 2 && kareler[a + 1] <= f) a++;
	const k = (f - kareler[a]) / (kareler[a + 1] - kareler[a]);
	return (
		<>
			<R src={`kutuk/c${pad(kareler[a], 3)}.jpg`} s={PARLAK} />
			<R src={`kutuk/c${pad(kareler[a + 1], 3)}.jpg`} o={k} s={PARLAK} />
		</>
	);
};

/* ---------- ışıkta süzülen toz ve düşen yaprak ---------- */
export const Toz: React.FC<{T: number; n?: number; o?: number; renk?: string}> = ({T, n = 30, o = 1, renk = '#FFE2A8'}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
		{Array.from({length: n}, (_, i) => {
			const x = (i * 379.3 + 26 * Math.sin(T * 0.5 + i) + T * (6 + (i % 5) * 3)) % W;
			const y = (((i * 613.7 - T * (9 + (i % 7) * 4)) % H) + H) % H;
			return <circle key={i} cx={x} cy={y} r={1 + (i % 4) * 0.7} fill={renk} opacity={0.22 + 0.25 * Math.sin(T * 1.3 + i * 2.4)} />;
		})}
	</svg>
);

/* ---------- sokak ---------- */
const KUTU: Record<string, number[]> = {adam1: [120, 1220, 500, 2100], atki: [0, 1290, 320, 1500], semsiye: [60, 1030, 660, 1900], adam2: [600, 1160, 1040, 2110]};
const Kesik: React.FC<{k: string; src: string; o?: number; s?: React.CSSProperties}> = ({k, src, o = 1, s}) => {
	const [x, y, X, Y] = KUTU[k];
	return <R src={`sokak/${src}.webp`} x={x} y={y} w={X - x} h={Y - y} o={o} s={s} />;
};
/** eğik yağmur çizgileri; sem = şemsiyenin altı kuru kalır */
const Yagmur: React.FC<{T: number; n: number; o: number; k: number; tohum: number; y0?: number; hiz: number}> = ({T, n, o, k, tohum, hiz}) => {
	if (o <= 0.01) return null;
	let a = '';
	let b = '';
	for (let i = 0; i < n; i++) {
		const boy = (50 + 70 * rnd(i, tohum)) * k;
		const tur = H + 400;
		const yy = ((rnd(i, tohum + 1) * tur + T * hiz * (0.85 + 0.3 * rnd(i, tohum + 2))) % tur) - 200;
		const x = rnd(i, tohum + 3) * (W + 300) - 40 - yy * 0.13;
		const d = `M${x.toFixed(1)} ${yy.toFixed(1)}l${(-boy * 0.13).toFixed(1)} ${boy.toFixed(1)}`;
		if (i % 3) a += d;
		else b += d;
	}
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
			<path d={a} stroke="#C4D6E8" strokeWidth={1.5 * k} opacity={0.34} fill="none" strokeLinecap="round" />
			<path d={b} stroke="#E2ECF6" strokeWidth={2.3 * k} opacity={0.4} fill="none" strokeLinecap="round" />
		</svg>
	);
};
const Sicrama: React.FC<{T: number; o: number}> = ({T, o}) => {
	if (o <= 0.01) return null;
	const y0 = 1960;
	return (
		<svg width={W} height={2720} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
			{Array.from({length: 90}, (_, i) => {
				const P = 0.42 + 0.3 * rnd(i, 5);
				const q = T / P + rnd(i, 6);
				const n = Math.floor(q);
				const u = q - n;
				const d = rnd(n * 13 + i, 7);
				const y = y0 - 200 + d * d * 900;
				const x = rnd(n * 17 + i, 8) * W;
				const k = 0.35 + 1.3 * d;
				const g = 20 * k * u;
				const h = 26 * k * Math.sin(Math.PI * u);
				return <path key={i} d={`M${x - g * 0.4} ${y}l${-g * 0.5} ${-h}M${x + g * 0.4} ${y}l${g * 0.5} ${-h}M${x} ${y}l0 ${-h * 1.25}`} stroke="#D8E6F4" strokeWidth={1.7 * k} strokeLinecap="round" opacity={0.75 * (1 - u)} />;
			})}
		</svg>
	);
};
export type SokakP = {T: number; cy: number; z?: number; ox?: number; oy?: number; kara: number; yag: number; sem: number; gaz: number; islak: number};
export const Sokak: React.FC<SokakP> = ({T, cy, z = 1, ox = 540, oy = 1290, kara, yag, sem, gaz, islak}) => {
	const sal = (f: number, g: number) => `rotate(${g * Math.sin(T * 1.5 + f)}deg)`;
	const at = Math.floor(T * 20) % 20;
	const si = Math.min(14, Math.max(0, Math.round(sem * 14)));
	const gi = Math.min(15, Math.max(0, Math.round(gaz * 15)));
	return (
		<Kat s={{background: '#0b1018', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: 2720, transformOrigin: `${ox}px ${oy + cy}px`, transform: `translateY(${-cy}px) scale(${z})`}}>
				<R src="sokak/gok.jpg" x={-270 + 11 * (T - SC.bulut[0])} y={-cy * 0.0} w={1620} h={2720} s={{filter: `brightness(${1.35 - 0.62 * kara})`}} />
				{/* yaklaşan kara bulut kütlesi: aynı göğün büyütülmüş, koyu hâli */}
				<R src="sokak/gok.jpg" x={-1150 + 40 * (T - SC.bulut[0])} y={-900 + 330 * kara} w={3000} h={5030} o={0.75 * kara} s={{filter: 'brightness(0.5) contrast(1.25)', WebkitMaskImage: 'linear-gradient(#000 30%, transparent 62%)', maskImage: 'linear-gradient(#000 30%, transparent 62%)'}} />
				<R src="sokak/zemin.webp" h={2720} s={{filter: `brightness(${1.16 - 0.24 * kara})`}} />
				<Yag T={T} yag={yag} arka cy={cy} />
				<Sicrama T={T} o={yag} />
				<div style={{position: 'absolute', left: 0, top: 0, width: W, height: 2720, transformOrigin: `540px 2075px`, transform: `scale(${1 + 0.02 * (z - 1) * 10})`, filter: `brightness(${1.1 - 0.12 * kara})`}}>
					<div style={{position: 'absolute', inset: 0, transformOrigin: '310px 2075px', transform: sal(0, 0.35)}}>
						<Kesik k="semsiye" src={`sem${pad(si)}`} s={{transformOrigin: '50% 100%', transform: sal(1.1, 0.5 * sem)}} />
						<Kesik k="adam1" src="adam1" />
						<Kesik k="atki" src={`atki${pad(at)}`} />
					</div>
					<div style={{position: 'absolute', inset: 0, transformOrigin: '830px 2090px', transform: `${sal(2.4, 0.3)} translateY(${3 * islak * Math.sin(T * 17)}px)`}}>
						<Kesik k="adam2" src={`gaz${pad(gi)}`} />
						<Kesik k="adam2" src="islak" o={islak} />
					</div>
				</div>
			</div>
			<Yag T={T} yag={yag} arka={false} cy={cy} />
		</Kat>
	);
};
const Yag: React.FC<{T: number; yag: number; arka: boolean; cy: number}> = ({T, yag, arka, cy}) =>
	arka ? (
		<div style={{position: 'absolute', left: 0, top: cy, width: W, height: H}}>
			<Yagmur T={T} n={230} o={0.75 * yag} k={0.62} tohum={11} hiz={1700} />
		</div>
	) : (
		<Yagmur T={T} n={120} o={yag} k={1.25} tohum={31} hiz={2700} />
	);

/* ---------- telefon ekranı: 790x1690 yüzey, 3B karedeki ekrana oturtulur ---------- */
const EW = 790;
const EH = 1690;
const homo = (() => {
	// dört köşeden perspektif dönüşümü
	const p = EKRAN as number[][];
	const [a, b, c, d] = p;
	const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0];
	const dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1];
	const D = dx1 * dy2 - dx2 * dy1;
	const g = (sx * dy2 - dx2 * sy) / D;
	const h = (dx1 * sy - sx * dy1) / D;
	const m = [b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h];
	return `matrix3d(${m[0] / EW},${m[3] / EW},0,${m[6] / EW},${m[1] / EH},${m[4] / EH},0,${m[7] / EH},0,0,1,0,${m[2]},${m[5]},0,1)`;
})();
/** T: zaman, dus: 0 canlı 1 alçalmış, balon: 0..1, konus: sesin gürlüğü */
export const Ekran: React.FC<{T: number; dus: number; balon: number; konus: number; sure: number}> = ({T, dus, balon, konus, sure}) => {
	const n = 25;
	const yaz = (y: number, s: number, t: string, c: string, w: number) => <text x={EW / 2} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={w} fontSize={s} fill={c}>{t}</text>;
	const sn = Math.floor(sure);
	return (
		<svg width={EW} height={EH} style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: homo}}>
			<defs>
				<linearGradient id="ekz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C2E37" /><stop offset="0.55" stopColor="#081A26" /><stop offset="1" stopColor="#050D18" /></linearGradient>
			</defs>
			<rect width={EW} height={EH} rx={98} fill="url(#ekz)" />
			<rect x={EW / 2 - 95} y={34} width={190} height={32} rx={16} fill="#030508" />
			{yaz(235, 116, 'Annem', '#F4EEDF', 800)}
			{yaz(345, 50, `02:${pad(14 + sn)}`, '#96BABA', 700)}
			{Array.from({length: n}, (_, i) => {
				const u = i / (n - 1);
				const e = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.27) * Math.cos(i * 0.41 + 0.6));
				const can = 0.25 + 0.75 * konus * (0.62 + 0.38 * Math.sin(T * (9 + (i % 4)) + i * 1.9));
				const a = 200 * e * Math.sin(Math.PI * (0.08 + 0.84 * u)) ** 0.6 * can;
				const geç = Math.min(1, Math.max(0, dus * 1.5 - (1 - u) * 0.5)); // sağdan sola söner
				const tit = 1 + 0.35 * geç * (1 - geç) * 4 * Math.sin(T * 41 + i * 2.3);
				const s = u < 0.3 ? 1 - 0.25 * geç : Math.max(0.06, 0.55 * Math.exp(-(u - 0.3) * 4.6)) * (i % 2 ? 1 : 0.5);
				const h = Math.max(8, a * (1 - geç + geç * s) * tit);
				const x = 78 + (i * (EW - 156)) / (n - 1);
				const m = Math.min(1, geç * (u < 0.3 ? 0.35 : 1.2));
				const mix = (p: number, q: number) => Math.round(p + (q - p) * m);
				return <rect key={i} x={x - 8} y={690 - h} width={16} height={2 * h} rx={8} fill={`rgb(${mix(240, 112)},${mix(181, 172)},${mix(58, 208)})`} />;
			})}
			{balon > 0 ? (
				<g transform={`translate(${EW - 60} 1160) scale(${balon}) translate(${-(EW - 60)} -1160)`} opacity={Math.min(1, balon * 1.5)}>
					<path d={`M296 1010 H${EW - 98} a46 46 0 0 1 46 46 V1114 q0 24 -8 36 L${EW - 60} 1196 L${EW - 112} 1160 H296 a46 46 0 0 1 -46 -46 V1056 a46 46 0 0 1 46 -46Z`} fill="#26686C" />
					<text x={(250 + EW - 52) / 2} y={1086} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={74} fill="#F4EEDF">İyiyim.</text>
				</g>
			) : null}
			<rect x={EW / 2 - 150} y={1450} width={300} height={106} rx={40} fill="#A83A30" />
			{yaz(1505, 46, 'Kapat', '#FFEFE4', 700)}
		</svg>
	);
};
/** camdan aşağı süzülen damlalar */
const CamDamla: React.FC<{T: number}> = ({T}) => (
	<svg width={1300} height={1000} style={{position: 'absolute', left: 0, top: 0}}>
		{Array.from({length: 26}, (_, i) => {
			const P = 2.6 + 3 * rnd(i, 41);
			const q = T / P + rnd(i, 42);
			const u = q - Math.floor(q);
			const x = 330 + rnd(i + Math.floor(q) * 7, 43) * 900;
			const y = -40 + 760 * (u + 0.035 * Math.sin(u * 40 + i));
			const b = 40 + 70 * rnd(i, 44);
			return (
				<g key={i} opacity={Math.min(1, u * 6, (1 - u) * 6) * 0.75} style={{filter: 'blur(1.2px)'}}>
					<rect x={x - 1.6} y={y - b} width={3.2} height={b} rx={1.6} fill="#A9C3DA" opacity={0.28} />
					<path d={`M${x} ${y - 13}c5 8 6 11 6 15a6 6 0 0 1 -12 0c0 -4 1 -7 6 -15Z`} fill="#CFE0EF" opacity={0.8} />
				</g>
			);
		})}
	</svg>
);
export const Anne: React.FC<{T: number; dus: number; balon: number; konus: number; k: number; gir: number}> = ({T, dus, balon, konus, k, gir}) => (
	<Kat s={{background: '#04060b', overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: -110, top: -140, width: 1300, height: 2200, transformOrigin: '650px 700px', transform: `translate(${14 - 26 * k}px, 0) scale(${1.02 + 0.03 * k + 0.35 * (1 - gir)})`}}>
			<R src="anne/arka.webp" w={1300} h={2200} />
			<CamDamla T={T} />
		</div>
		<div style={{position: 'absolute', inset: 0, transformOrigin: '540px 640px', transform: `translate(${-8 + 16 * k}px, ${900 * (1 - gir) ** 2}px) scale(${1 + 0.055 * k + 0.12 * (1 - gir)})`}}>
			<R src="anne/on.webp" />
			<Ekran T={T} dus={dus} balon={balon} konus={konus} sure={k * 5} />
			{/* ekranın masaya vuran rengi: altından maviye döner */}
			<div style={{position: 'absolute', left: 60, top: 940, width: 940, height: 620, WebkitMaskImage: 'linear-gradient(transparent 6%, #000 34%)', maskImage: 'linear-gradient(transparent 6%, #000 34%)', background: `radial-gradient(ellipse at 50% 22%, rgba(${Math.round(255 - 150 * dus)},${Math.round(190 - 20 * dus)},${Math.round(90 + 130 * dus)},0.20), transparent 66%)`, mixBlendMode: 'screen'}} />
		</div>
		<Kat s={{background: '#0A1C38', opacity: 0.30 * dus, mixBlendMode: 'multiply'}} />
	</Kat>
);

/* ---------- hekim ---------- */
export const vurus = (T: number) => {
	let k = 0;
	(S.atis as number[]).forEach((t) => {
		const d = T - t;
		if (d >= 0 && d < 0.8) k += Math.min(1, d / 0.045) * Math.exp(-Math.max(0, d - 0.045) * 9) + (d > 0.2 ? 0.55 * Math.min(1, (d - 0.2) / 0.04) * Math.exp(-(d - 0.2) * 10) : 0);
	});
	return Math.min(1, k);
};
const VK = ['v0', 'v0.35', 'v0.7', 'v1'];
const VD = [0, 0.35, 0.7, 1];
export const Hekim: React.FC<{T: number; k: number}> = ({T, k}) => {
	const b = vurus(T);
	let i = 0;
	while (i < 2 && VD[i + 1] <= b) i++;
	const f = Math.min(1, (b - VD[i]) / (VD[i + 1] - VD[i]));
	return (
		<Kat s={{background: '#0c1c20', overflow: 'hidden'}}>
			<R src="hekim/arka.jpg" x={-110} y={-140} w={1300} h={2200} s={{transformOrigin: '650px 900px', transform: `translateX(${26 - 52 * k}px) scale(1.03)`}} />
			<Kat s={{transformOrigin: '560px 780px', transform: `translateX(${-10 + 20 * k}px) scale(${1.0 + 0.05 * k})`}}>
				<R src={`hekim/${VK[i]}.webp`} />
				<R src={`hekim/${VK[i + 1]}.webp`} o={f} />
			</Kat>
		</Kat>
	);
};
/** kalp çizgisi: sola akar, sivri uç atış anında tam sağdaki yazma noktasından çıkar */
export const nabizYol = (T: number, x0: number, x1: number, y: number, g: number, hiz = 390) => {
	const uc = x1;
	const P: [number, number][] = [];
	const f = (d: number) => {
		// d: atıştan sonra geçen süre (sn)
		const n: [number, number][] = [[-0.16, 0], [-0.11, -20], [-0.05, 0], [-0.025, 14], [0.015, -128], [0.07, 88], [0.115, -12], [0.16, 0], [0.24, 0], [0.32, -26], [0.42, 0]];
		if (d <= n[0][0] || d >= n[n.length - 1][0]) return 0;
		for (let i = 1; i < n.length; i++) if (d <= n[i][0]) return n[i - 1][1] + ((n[i][1] - n[i - 1][1]) * (d - n[i - 1][0])) / (n[i][0] - n[i - 1][0]);
		return 0;
	};
	for (let x = x0; x <= uc; x += 4) {
		const t = T - (uc - x) / hiz;
		let h = 0;
		(S.atis as number[]).forEach((a) => {
			if (Math.abs(t - a) < 0.6) h += f(t - a);
		});
		P.push([x, y + h * g]);
	}
	return P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
};
export const Cizgi: React.FC<{d: string; o?: number; w?: number}> = ({d, o = 1, w = 8}) =>
	o > 0.01 ? (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
			<path d={d} fill="none" stroke="#FFB648" strokeWidth={w * 2.4} strokeLinejoin="round" opacity={0.35} style={{filter: 'blur(12px)'}} />
			<path d={d} fill="none" stroke="#FFCD6E" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
		</svg>
	) : null;
export {C, ip};

/* ---------- kök: kütükten toprağın altına inen kesit; kollar sırayla aydınlanır (tuval 1080x2560, zemin çizgisi y=1200) ---------- */
export const KOKH = 2560;
const KP = (P: number[][]) => P.map(([x, z], i) => `${i ? 'L' : 'M'}${540 + 300 * x} ${1200 + 300 * (-0.93 - z)}`).join('');
const GOVDE = KP([[0, -0.8], [0, -1.2], [0.02, -1.75]]);
const KOLLAR = [
	KP([[0.0, -1.55], [-0.1, -1.72], [-0.36, -1.9], [-0.66, -1.98], [-0.92, -2.16], [-1.1, -2.42], [-1.26, -2.66]]),
	KP([[0.0, -1.55], [0.05, -1.8], [-0.03, -2.12], [0.06, -2.42], [0.0, -2.68], [0.05, -2.92], [0.01, -3.14]]),
	KP([[0.0, -1.55], [0.14, -1.66], [0.4, -1.78], [0.7, -1.96], [0.9, -2.22], [1.12, -2.44], [1.24, -2.74]]),
];
export const KELIME = [['alâmet', 228, 1118], ['ilim', 545, 1284], ['âlim', 872, 1118]] as [string, number, number][];
/** cy: kameranın indiği piksel (0–640), govde ve kol[i]: 0–1 aydınlanma, kel[i]: 0–1 kelime */
export const Kok: React.FC<{cy: number; z: number; govde: number; kol: number[]; kel: number[]; ka: number}> = ({ka, cy, z, govde, kol, kel}) => (
	<Kat s={{background: '#0a0705', overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: KOKH, transformOrigin: `540px ${cy + 1000}px`, transform: `translateY(${-cy}px) scale(${z})`}}>
			<R src="kok.jpg" h={KOKH} s={{filter: 'brightness(0.9) saturate(0.95)'}} />
			<svg width={W} height={KOKH} style={{position: 'absolute', inset: 0}}>
				<defs>
					<mask id="kolm" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={KOKH}>
						<g style={{filter: 'blur(14px)'}} fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
							{govde > 0.001 ? <path d={GOVDE} pathLength={1} strokeWidth={430} strokeDasharray={`${govde} 2`} strokeLinecap="butt" /> : null}
							{KOLLAR.map((d, i) => (kol[i] > 0.001 ? <path key={i} d={d} pathLength={1} strokeWidth={150} strokeDasharray={`${kol[i]} 2`} /> : null))}
						</g>
					</mask>
				</defs>
				<g mask="url(#kolm)"><image href={staticFile('v4/kokisik.webp')} width={W} height={KOKH} style={{filter: 'brightness(1.24) saturate(1.08)'}} /></g>
			</svg>
			{/* toprağın altı, kamera inene kadar karanlık */}
			<div style={{position: 'absolute', left: -40, right: -40, top: 1170, height: 1500, opacity: 1 - ka, background: 'linear-gradient(transparent, rgba(9,6,4,0.80) 7%, rgba(9,6,4,0.90) 30%)'}} />
			{KELIME.map(([w, x, y], i) => (
				<div key={w} style={{position: 'absolute', left: x - 300, width: 600, top: 640 + y - 92, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, lineHeight: 1.2, opacity: Math.min(1, kel[i] * 1.6), transform: `translateY(${-26 * (1 - kel[i])}px)`, color: '#FAF4E4', textShadow: '0 3px 20px rgba(8,5,3,0.95), 0 0 8px rgba(8,5,3,0.8)'}}>
					{[...w].map((c, k) => <span key={k} style={{color: 'lm'.includes(c) ? '#FFC65C' : undefined}}>{c}</span>)}
				</div>
			))}
		</div>
	</Kat>
);
