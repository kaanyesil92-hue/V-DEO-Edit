import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {C, FONT, H, Kinetic, SERIF, W, ip, kf, lin} from './lib';
import {Branch, Figure, ShadowDefs, WallShadows} from './shadows';
import gece from './gece.json';
import oda from './oda.json';
import score from './score.json';
import track from './track.json';

const file = (n: string) => staticFile(`kd/${n}`);
const linear = (x: number) => x;
const Full: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
	<Img src={file(src)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover', ...style}} />
);

/* ---------- yardımcılar: grid → 4 köşe projeksiyonu ---------- */
type P2 = number[];
const quad = (w: number, h: number, p: P2[]) => {
	const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
	const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
	const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
	const den = dx1 * dy2 - dx2 * dy1;
	const g = (dx3 * dy2 - dx2 * dy3) / den;
	const k = (dx1 * dy3 - dx3 * dy1) / den;
	const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
	return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
};

/* ---------- toz zerreleri ---------- */
export const Dust: React.FC<{t: number; color?: string; n?: number; o?: number}> = ({t, color = '#FFE3AE', n = 34, o = 1}) =>
	o <= 0 ? null : (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o, mixBlendMode: 'screen'}}>
			{Array.from({length: n}).map((_, i) => {
				const r = (k: string) => random(`${k}${i}`);
				const x = (r('x') * 1300 - 110 + Math.sin(t * (0.2 + r('a') * 0.3) + r('b') * 6) * 60 + t * (r('v') - 0.3) * 16 + 4000) % 1300 - 110;
				const y = (((r('y') * 2100 - t * (8 + r('w') * 18)) % 2100) + 2100) % 2100 - 90;
				const big = r('s') > 0.86;
				return <circle key={i} cx={x} cy={y} r={big ? 9 + r('q') * 8 : 1.4 + r('q') * 2.4} fill={color} opacity={(big ? 0.1 : 0.5) * (0.55 + 0.45 * Math.sin(t * (0.8 + r('c')) + r('d') * 6))} />;
			})}
		</svg>
	);

/* ---------- taşa vuran ışıktan söz (SVG içinde) ---------- */
export const WHISPER = ['"Bu da ancak sizin', 'gibi bir insan…"'];
const LightText: React.FC<{id: string; k: number; sweep?: number; lines?: string[]; y?: number; size?: number}> = ({id, k, sweep = -1, lines = WHISPER, y = 650, size = 96}) => {
	const tx = (fill: string, extra?: object) =>
		lines.map((l, i) => (
			<text key={i} x={540} y={y + i * size * 1.2} textAnchor="middle" fontFamily="Playfair Display" fontStyle="italic" fontWeight={700} fontSize={size} fill={fill} {...extra}>{l}</text>
		));
	return (
		<g>
			<defs>
				<filter id={`${id}g`} x={-200} y={y - 400} width={1480} height={1000} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={34} /></filter>
				<filter id={`${id}g2`} x={-200} y={y - 400} width={1480} height={1000} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={9} /></filter>
				<filter id={`${id}s`} x={-200} y={y - 400} width={1480} height={1000} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={1.1} /></filter>
				<mask id={`${id}t`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><g filter={`url(#${id}s)`}>{tx('#fff')}</g></mask>
				<linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={sweep * 1500 - 260} y1={0} x2={sweep * 1500 + 260} y2={120}>
					<stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.95} /><stop offset="1" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
			</defs>
			<g style={{mixBlendMode: 'screen'}}>
				<g filter={`url(#${id}g)`} opacity={0.6 * k}>{tx('#FF9A2E', {stroke: '#FF9A2E', strokeWidth: 26})}</g>
				<g filter={`url(#${id}g2)`} opacity={0.75 * k}>{tx('#FFA63C')}</g>
			</g>
			<g mask={`url(#${id}t)`} opacity={0.55 + 0.45 * Math.min(1, k)}>
				<rect width={W} height={H} fill="#FFD98C" />
				<image href={file('w_sun4.jpg')} width={W} height={H} preserveAspectRatio="xMidYMid slice" style={{filter: 'brightness(1.55) contrast(1.25)', mixBlendMode: 'multiply'}} />
				<rect width={W} height={H} fill="#FFF0C4" opacity={0.42} />
				{sweep > -0.3 && sweep < 1.3 ? <rect width={W} height={H} fill={`url(#${id}w)`} /> : null}
			</g>
		</g>
	);
};

/* ---------- taş duvar: ay ışığı, gölgeler maske ile ---------- */
const NightWall: React.FC<{t: number; id: string; z?: number; light?: number; sh?: number; soft?: number; blur?: number; rise?: number; fig?: number; amb?: number; children?: React.ReactNode}> = ({t, id, z = 1, light = 1, sh = 1, soft = 1, blur = 1, rise = 0, fig = 1, amb = 0.72, children}) => (
	<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#070B14'}}>
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 46%'}}>
			<ShadowDefs blur={blur} />
			<defs>
				<radialGradient id={`${id}p`} cx="50%" cy="47%" r="62%" gradientTransform="translate(0.5 0.5) rotate(-14) scale(0.92 1) translate(-0.5 -0.5)">
					<stop offset="0" stopColor="#fff" />
					<stop offset="0.55" stopColor="#ddd" />
					<stop offset="1" stopColor="#1a1a1a" />
				</radialGradient>
				<mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
					<rect width={W} height={H} fill={`url(#${id}p)`} />
					{sh > 0 ? <WallShadows t={t} o={sh} soft={soft} rise={rise} fig={fig} /> : null}
				</mask>
			</defs>
			<image href={file('w_amb.jpg')} width={W} height={H} preserveAspectRatio="xMidYMid slice" opacity={amb} />
			<image href={file('w_moon.jpg')} width={W} height={H} preserveAspectRatio="xMidYMid slice" mask={`url(#${id}m)`} opacity={light} style={{filter: 'brightness(1.28)'}} />
			{children}
		</svg>
	</div>
);

/* ---------- KANCA (0–4) — telefondaki 'video' da budur ---------- */
export const Hook: React.FC<{T: number}> = ({T}) => {
	const h = score.hook[T < 2.15 ? 0 : 1];
	const o = ip(T, [h.t1 - 0.18, h.t1], [1, 0]);
	const k = 0.72 + ip(T, [0.4, 1.2], [0, 0.6]) - ip(T, [1.4, 2.4], [0, 0.25]) + 0.05 * Math.sin(T * 2.3);
	return (
		<>
			<NightWall t={T} id="hk" z={kf(T, [[0, 1.12], [4, 1.02]], Easing.out(Easing.quad))}>
				<LightText id="hkL" k={k} sweep={ip(T, [0.35, 1.7], [-0.3, 1.3], linear)} />
			</NightWall>
			<Dust t={T} color="#BBD0FF" n={22} o={0.8} />
			<div style={{position: 'absolute', left: 36, right: 36, top: 215}}>
				<Shade />
				<Kinetic t={T} text={h.text} t0={h.t0} step={0.11} size={73} style={{position: 'relative', opacity: o}} />
			</div>
		</>
	);
};
export const Shade: React.FC<{o?: number}> = ({o = 1}) => <div style={{position: 'absolute', opacity: o, left: -60, right: -60, top: -150, height: 520, background: 'radial-gradient(ellipse at center, rgba(4,6,12,0.62), rgba(4,6,12,0) 68%)'}} />;

/* ---------- MASA (4–9.4): Blender kareleri + ekrana/sayfaya oturan yazılar ---------- */
const NF = track.n;
const MARK: number[][] = track.mark;
const Desk: React.FC<{T: number}> = ({T}) => {
	const f = Math.max(0, Math.min(NF, Math.round(lin(T, score.desk) * 30)));
	const tr = track.f[f] as {v: P2[]; p: P2[]};
	const ui = ip(T, [4.05, 4.6], [0, 1]);
	const push = 1 + 1.1 * ip(T, [8.55, 9.45], [0, 1], Easing.in(Easing.cubic));
	const hl = ip(T, [7.35, 7.6], [0, 1]) * ip(T, [8.0, 8.2], [1, 0]);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#120B06', transform: `scale(${push})`, transformOrigin: '50% 56%'}}>
			<Full src={`d/d_${String(f).padStart(4, '0')}.jpg`} />
			{/* cümlenin üstünden geçen ışık hüzmesi */}
			{hl > 0 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1500, height: 2100, transformOrigin: '0 0', transform: quad(1500, 2100, tr.p), mixBlendMode: 'overlay', opacity: 0.62 * hl}}>
					{MARK.map((r, k) => {
						const q = ip(T, [7.38 + k * 0.13, 7.62 + k * 0.13], [0, 1], linear);
						const w = r[2] * 1500 + 90;
						return (
							<React.Fragment key={k}>
								<div style={{position: 'absolute', left: r[0] * 1500 - 45, top: r[1] * 2100 - 16, width: w * q, height: r[3] * 2100 + 34, borderRadius: 60, background: 'rgba(255,206,110,0.9)', filter: 'blur(26px)'}} />
								<div style={{position: 'absolute', left: r[0] * 1500 - 45, top: r[1] * 2100 - 8, width: w * q, height: r[3] * 2100 + 18, borderRadius: 60, background: 'rgba(255,236,190,0.6)', filter: 'blur(18px)'}} />
							</React.Fragment>
						);
					})}
				</div>
			) : null}
			{/* telefon ekranı: görüntü + durum çubuğu + yorum satırı ekranı tam doldurur */}
			{T < 7.7 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: quad(W, H, tr.v)}}>
					<div style={{position: 'absolute', left: 0, right: 0, top: -103, height: 2306, borderRadius: 124, overflow: 'hidden', background: '#0B0D12'}}>
						<div style={{position: 'absolute', left: 0, top: 103, width: W, height: H, overflow: 'hidden', background: '#000'}}>
							<Hook T={T} />
							<PhoneUI o={ui} />
						</div>
						<div style={{position: 'absolute', left: 96, right: 96, top: 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#fff'}}>
							<span>23:41</span>
							<svg width={78} height={36}><rect x={2} y={3} width={62} height={30} rx={9} fill="none" stroke="#fff" strokeWidth={4} /><rect x={9} y={10} width={36} height={16} rx={3} fill="#fff" /><rect x={68} y={12} width={6} height={12} rx={3} fill="#fff" /></svg>
						</div>
						<div style={{position: 'absolute', left: 44, right: 44, top: 2058, height: 112, borderRadius: 56, border: '3px solid #ffffff3a', color: '#ffffffa0', fontFamily: FONT, fontWeight: 700, fontSize: 42, lineHeight: '106px', paddingLeft: 46, boxSizing: 'border-box'}}>Yorum ekle…</div>
						<div style={{position: 'absolute', left: 390, top: 2240, width: 300, height: 10, borderRadius: 5, background: '#ffffffb0'}} />
						<div style={{position: 'absolute', inset: 0, opacity: 0.55 * ui, background: `linear-gradient(118deg, rgba(255,226,180,0) ${18 + 10 * ip(T, [4, 7], [0, 1], linear)}%, rgba(255,226,180,0.22) ${19 + 10 * ip(T, [4, 7], [0, 1], linear)}%, rgba(255,226,180,0.06) ${38 + 10 * ip(T, [4, 7], [0, 1], linear)}%, rgba(255,255,255,0) ${39 + 10 * ip(T, [4, 7], [0, 1], linear)}%)`}} />
					</div>
				</div>
			) : null}
			<Dust t={T} o={ip(T, [4.6, 6], [0, 0.85])} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 52%, rgba(12,5,0,0.55) 100%)', opacity: ip(T, [4.1, 5.5], [0, 1])}} />
		</div>
	);
};
const PhoneUI: React.FC<{o: number}> = ({o}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
		<defs>
			<linearGradient id="uib" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopOpacity={0} />
				<stop offset="1" stopOpacity={0.7} />
			</linearGradient>
		</defs>
		<rect y={1450} width={W} height={470} fill="url(#uib)" />
		<g fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
			<path d="M975,1150 c-46,-42 -66,-62 -66,-92 c0,-24 18,-40 38,-40 c13,0 23,7 28,18 c5,-11 15,-18 28,-18 c20,0 38,16 38,40 c0,30 -20,50 -66,92 Z" fill="#fff" />
			<path d="M975,1260 a62,54 0 1 1 -34,98 l-28,10 l10,-30 a62,54 0 0 1 52,-78 Z" />
			<path d="M915,1478 L1035,1440 L990,1552 L968,1500 Z" />
		</g>
		<circle cx={98} cy={1690} r={42} fill={C.cream} stroke={C.gold2} strokeWidth={6} />
		<path d="M76,1676 q11,-7 22,0 q11,-7 22,0 v30 q-11,-7 -22,0 q-11,-7 -22,0 Z M98,1676 v30" fill="none" stroke={C.green} strokeWidth={5} />
		<text x={164} y={1705} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff">EnbiyAnaliz</text>
		<rect x={0} y={1900} width={W} height={12} fill="#ffffff44" />
		<rect x={0} y={1900} width={W * 0.09} height={12} fill="#fff" />
	</svg>
);

/* ---------- O GECE + SORU (8.6–17) : geniş, yandan açı; duvar düzlemine oturan gölgeler ---------- */
const GW = 2087, GH = 1000;
const wind = (t: number, i: number) => {
	const r = (k: string) => random(`lf${k}${i}`);
	const sp = 260 + r('s') * 260;
	const x = ((r('x') * 1700 + t * sp) % 1700) - 300;
	const y = 820 + r('y') * 760 - 150 * Math.abs(Math.sin(t * (1.1 + r('b')) + r('c') * 6)) - (x * 0.12);
	return {x, y, a: t * (200 + r('r') * 260) + r('d') * 360, k: 0.35 + 0.65 * Math.abs(Math.cos(t * (3 + r('f') * 3) + i)), z: 0.5 + r('z') * 1.3};
};
const Gece: React.FC<{T: number}> = ({T}) => {
	const q = Math.min(T, 13.5);                               // 13,5'te her şey donar
	const fz = ip(T, [13.45, 13.8], [0, 1]);
	const f = Math.max(0, Math.min(134, Math.round((T - 9.03) * 30)));
	const push = kf(T, [[8.6, 1.0], [13.5, 1.0], [16.9, 1.07]], Easing.inOut(Easing.quad));
	// gölgeler sırayla yürüyüp gelir
	const come = (a: number, b: number, from: number, to: number) => {
		const p = ip(q, [a, b], [0, 1], Easing.out(Easing.quad));
		return {x: from + (to - from) * p, bob: Math.sin(p * Math.PI * 5) * 11 * (1 - p), o: ip(q, [a, a + 0.3], [0, 1])};
	};
	const A = come(8.7, 10.1, 720, 925), B = come(9.5, 11.0, 1830, 1455), D = come(10.5, 11.9, 1750, 1235);
	const lean = ip(q, [11.7, 12.7], [0, 1]);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#050A16'}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '52% 52%'}}>
				<Full src={`g/g_${String(f).padStart(4, '0')}.jpg`} style={{filter: 'brightness(1.32) contrast(1.06)'}} />
				<div style={{position: 'absolute', left: 0, top: 0, width: GW, height: GH, transformOrigin: '0 0', transform: quad(GW, GH, gece[f]), mixBlendMode: 'multiply', overflow: 'hidden'}}>
					<svg width={GW} height={GH} viewBox={`0 0 ${GW} ${GH}`} style={{WebkitMaskImage: 'linear-gradient(90deg,transparent 16%,#000 24%,#000 90%,transparent 95%)', maskImage: 'linear-gradient(90deg,transparent 16%,#000 24%,#000 90%,transparent 95%)'}}>
						<defs>
							<filter id="ga" x={-300} y={-300} width={GW + 600} height={GH + 600} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={6} /></filter>
							<filter id="gb" x={-300} y={-300} width={GW + 600} height={GH + 600} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={13} /></filter>
						</defs>
						<g opacity={0.42} filter="url(#gb)" transform="translate(620,-60) scale(0.95)"><Branch t={q * 1.5} /></g>
						<g fill="#0A1122" filter="url(#gb)" opacity={0.6 * D.o} transform={`translate(${D.x},${392 + D.bob}) scale(0.50)`}>
							<g transform={`scale(-1,1) rotate(${-2 + 3 * lean} 0 900)`}><Figure t={q} ph={2.2} /></g>
						</g>
						<g fill="#070D1C" filter="url(#ga)" opacity={0.9}>
							<g opacity={A.o} transform={`translate(${A.x},${372 + A.bob}) scale(0.54) rotate(${1 + 6 * lean} 0 900)`}><Figure t={q} ph={0} talk={lean} hand={T > 11.2} /></g>
							<g opacity={B.o} transform={`translate(${B.x},${356 + B.bob}) scale(-0.55,0.55) rotate(${1 + 7 * lean} 0 900)`}><Figure t={q} ph={1.3} /></g>
						</g>
					</svg>
				</div>
			</div>
			{/* rüzgârda uçuşan kuru yapraklar: soruda havada asılı kalır */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 13}).map((_, i) => {
					const p = wind(q, i);
					return <path key={i} d="M-15,0 Q-3,-10 15,0 Q-3,9 -15,0 Z" fill={i % 3 ? '#8291A8' : '#A59A86'} opacity={0.75} transform={`translate(${p.x},${p.y}) rotate(${p.a}) scale(${p.z},${p.z * p.k})`} />;
				})}
			</svg>
			<Dust t={q * 2.4} color="#BBD0FF" n={30} o={0.9} />
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 46% at 52% 54%, rgba(2,4,10,0) 30%, rgba(2,4,10,${0.45 + 0.35 * fz}) 100%)`}} />
		</div>
	);
};

/* ---------- meal düzeni ---------- */
type Meal = {meal: string[][]; mealT: number[]; refT: number; ref: string};
/** geri sarmada meal yazıları gizlenir (üst üste yazı olmasın) */
export const NoText = React.createContext(1);
const MealText: React.FC<{T: number; A: Meal; label: string; t0: number; top: number; size: number; color: string; em: string; sub: string; lh?: number}> = ({T, A, label, t0, top, size, color, em: emC, sub, lh = 1.75}) => {
	const vis = React.useContext(NoText);
	let i = 0;
	let em = false;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: vis}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: top - 155, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: emC, opacity: ip(T, [t0, t0 + 0.4], [0, 1])}}>
				{label}
				<div style={{width: 160 * ip(T, [t0, t0 + 0.8], [0, 1]), height: 4, background: emC, margin: '18px auto 0', borderRadius: 2}} />
			</div>
			<div style={{position: 'absolute', left: 30, right: 30, top, textAlign: 'center'}}>
				{A.meal.map((ln, li) => (
					<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: `${size * lh}px`, color, whiteSpace: 'nowrap'}}>
						{ln.map((tk, k) => {
							const a = A.mealT[i++];
							const p = ip(T, [a, a + 0.55], [0, 1]);
							const hot = ip(T, [a + 0.15, a + 1.4], [1, 0]);
							const m = tk.split('*').length - 1;
							const on = em || m > 0;
							if (m === 1) em = !em;
							return (
								<span key={k} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: p < 1 ? `blur(${(1 - p) * 9}px) brightness(${1 + 1.5 * (1 - p)})` : undefined, fontFamily: on ? SERIF : undefined, fontStyle: on ? 'italic' : undefined, fontWeight: on ? 700 : undefined, fontSize: on ? size * 1.2 : undefined, color: on ? emC : undefined, textShadow: `0 0 ${34 * hot}px rgba(255,196,80,${hot}), 0 0 12px rgba(255,250,235,0.9)`}}>
									{tk.replace(/\*/g, '')}
								</span>
							);
						})}
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: top + A.meal.length * size * lh + 36, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 42, color: sub, opacity: ip(T, [A.refT, A.refT + 0.4], [0, 1])}}>{A.ref}</div>
		</div>
	);
};

/* ---------- GÜN DOĞUMU + ÂYET 4 → AKŞAM + KISILAN SES (16–30.8) ---------- */
const NS = 6;
const LINE_Y = 1010;
const Sabah: React.FC<{T: number}> = ({T}) => {
	// 0: gece, 1..6: w_sun0..5 — güneş âyet boyunca ilerler, sonra akşam olur
	const u = T < 23.7 ? kf(T, [[15.95, 0], [17.1, 3.2], [23.4, 6]], Easing.out(Easing.quad)) : kf(T, [[23.7, 6], [26.3, 0]], Easing.inOut(Easing.quad));
	const day = ip(T, [16.1, 17.2], [0, 1]) * ip(T, [23.9, 25.6], [1, 0]);
	const eve = ip(T, [23.9, 25.0], [0, 1]) * ip(T, [25.6, 26.8], [1, 0]);
	const z = kf(T, [[16, 1.1], [23.7, 1.0], [30.6, 1.09]], Easing.inOut(Easing.quad));
	const sx = ip(T, [16, 25.5], [-150, 170], linear);          // dal gölgesi güneşle kayar
	const calm = ip(T, [25.7, 27.1], [1, 0], linear);
	const late = T > 23.7;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: ip(T, [15.95, 16.7], [0, 1])}}>
			{late ? <NightWall t={T} id="ks" z={z} light={0.62 * ip(T, [25, 26.8], [0, 1]) * (1 - 0.45 * ip(T, [26.6, 27.6], [0, 1]))} fig={0} /> : <div style={{position: 'absolute', inset: 0, background: '#38445E'}} />}
			<div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 46%'}}>
				{Array.from({length: NS}).map((_, k) => {
					const o = Math.max(late ? 0 : k ? 0 : 1, Math.min(1, u - k));
					return o > 0 && u < k + 2 ? <Full key={k} src={`w_sun${k}.jpg`} style={{opacity: o}} /> : null;
				})}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.4 * day}}>
					<ShadowDefs blur={1.1} />
					<g fill="#4A3A2A" filter="url(#sh3)" transform={`translate(${sx},${-sx * 0.35 - 20})`}><Branch t={T * 1.1} /></g>
				</svg>
			</div>
			<div style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: 0.9 * day, background: `linear-gradient(${238 - 22 * ip(T, [16, 24], [0, 1], linear)}deg, rgba(255,226,160,0.95) 0%, rgba(255,214,140,0.35) 38%, rgba(255,214,140,0) 62%)`}} />
			<div style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.75 * eve, background: 'linear-gradient(200deg, #FF9D5C 0%, #C7606A 48%, #4B4478 100%)'}} />
			<div style={{position: 'absolute', inset: 0, opacity: 0.6 * day, background: 'radial-gradient(ellipse 78% 46% at 50% 47%, #FFF8E8 0%, rgba(255,247,228,0.8) 52%, rgba(255,247,228,0) 100%)'}} />
			<Dust t={T} color="#FFF0C8" o={0.9 * day} />
			{T > 16.4 && T < 24.2 ? (
				<div style={{position: 'absolute', inset: 0, opacity: ip(T, [23.7, 24.1], [1, 0])}}>
					<MealText T={T} A={score.ayet} label="ENBİYÂ SÛRESİ · 4. ÂYET" t0={16.6} top={655} size={63} color={C.green} em={C.gold} sub={C.sub} />
				</div>
			) : null}
			{late ? (
				<>
					<div style={{position: 'absolute', inset: 0, opacity: ip(T, [25, 27.2], [0, 1]), background: 'radial-gradient(ellipse 75% 40% at 50% 46%, rgba(4,7,16,0.35) 0%, rgba(4,7,16,0.72) 100%)'}} />
					<Ses T={T} L={calm} />
				</>
			) : null}
		</div>
	);
};

/** ses dalgası: L=1 tam ses, 0 düz çizgi; sonda mesaj imlecine dönüşür */
const Ses: React.FC<{T: number; L: number}> = ({T, L}) => {
	const [a, b] = score.kisik;
	const vis = React.useContext(NoText);
	const inn = ip(T, [24.2, 25.0], [0, 1]);
	const talk = 0.55 + 0.45 * Math.abs(Math.sin(T * 5.2) * Math.sin(T * 2.3 + 1));
	const path = (k: number) => {
		let d = '';
		for (let x = -20; x <= W + 20; x += 9) {
			const e = Math.exp(-(((x - 540) / 330) ** 2));
			const y = LINE_Y + 270 * L * inn * talk * e * (1 - 0.22 * k) * Math.sin(x * (0.021 + 0.004 * k) + T * (7 - k * 1.5) + k * 1.3) * Math.cos(x * 0.0061 * (k + 1) - T * 2.1);
			d += `${d ? 'L' : 'M'}${x},${y.toFixed(1)}`;
		}
		return d;
	};
	const w = ip(T, [24.1, 24.9], [0, 1]);
	const go = ip(T, [30.0, 30.75], [0, 1]);
	const col = ip(T, [24.7, 25.15], [0, 1]);
	const ink = `rgb(${Math.round(90 + 165 * col)},${Math.round(50 + 160 * col)},${Math.round(20 + 125 * col)})`;
	const P = (n: number) => ip(T, [n, n + 0.35], [0, 1]);
	return (
		<>
			{go <= 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<defs>
						<linearGradient id="sl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.2" stopColor="#fff" /><stop offset="0.8" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
						<mask id="sm" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect x={540 - 540 * w} width={1080 * w} height={H} fill="url(#sl)" /></mask>
						<filter id="sg" x={-50} y={600} width={1180} height={820} filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation={12} /></filter>
					</defs>
					<g mask="url(#sm)" fill="none" strokeLinecap="round">
						<path d={path(0)} stroke="#FFB24A" strokeWidth={14} opacity={0.55} filter="url(#sg)" />
						{[2, 1, 0].map((k) => <path key={k} d={path(k)} stroke={ink} strokeWidth={k ? 3 : 6} opacity={k ? 0.45 * L : 0.95} />)}
					</g>
				</svg>
			) : null}
			{T < 27.35 ? (
				<div style={{position: 'absolute', left: 50, right: 50, top: 560, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.42 + 0.58 * L})`, opacity: vis * (0.25 + 0.75 * L) * ip(T, [26.9, 27.2], [1, 0])}}>
					<Kinetic t={T} text={a.text} t0={a.t0} step={0.11} size={94} color="#FFF6E2" emColor={C.glow} style={{textShadow: '0 4px 22px rgba(20,10,20,0.85)'}} />
				</div>
			) : (
				<div style={{position: 'absolute', left: 40, right: 40, top: 560, opacity: vis * ip(T, [b.t1! - 0.3, b.t1!], [1, 0])}}>
					<Kinetic t={T} text={b.text} t0={b.t0} step={0.12} size={98} style={{transform: `scale(${1 + 0.03 * P(28)})`}} />
				</div>
			)}
		</>
	);
};

/* ---------- SİLİNEN MESAJ (30–37) ---------- */
const PH = 2310;
const KEYS = [['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'Ğ', 'Ü'], ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ş', 'İ'], ['⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Ö', 'Ç', '⌫'], ['123', ' ', '.', '↵']];
const proj = (q: P2[], x: number, y: number, w: number, h: number) => {
	const m = quad(w, h, q).slice(9, -1).split(',').map(Number);
	const d = m[3] * x + m[7] * y + 1;
	return [(m[0] * x + m[4] * y + m[12]) / d, (m[1] * x + m[5] * y + m[13]) / d];
};
const INY = 1215;   // yazı kutusunun ortası (ekran birimi)
const Silinen: React.FC<{T: number}> = ({T}) => {
	const Y = score.yaz;
	const L = Y.text.length;
	const n0 = Math.floor(ip(T, [Y.type[0], Y.type[1]], [0, L], linear));
	const n1 = Math.floor(ip(T, [Y.erase[0], Y.erase[1]], [L, 0], linear));
	const n = Math.min(n0, n1);
	const typing = T > Y.type[0] && n0 < L, erasing = T > Y.erase[0] && n1 > 0;
	const ch = typing ? Y.text[n0].toLocaleUpperCase('tr') : erasing ? '⌫' : '';
	const on = typing || erasing || Math.floor((T - 30) * 1.9) % 2 === 0;
	const z = kf(T, [[30, 1.0], [37, 1.09]], linear);
	const go = ip(T, [30.0, 30.75], [0, 1], Easing.inOut(Easing.cubic));
	const lit = 1 + 0.03 * Math.sin(T * 3);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#03060E', opacity: ip(T, [30.0, 30.6], [0, 1])}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '46% 60%'}}>
				<Full src="oda.jpg" />
				<div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.55 * lit, background: 'radial-gradient(ellipse 72% 58% at 48% 62%, rgba(70,110,200,0.75) 30%, rgba(40,70,150,0.28) 66%, rgba(0,0,0,0) 100%)'}} />
				<div style={{position: 'absolute', left: 0, top: 0, width: W, height: PH, transformOrigin: '0 0', transform: quad(W, PH, oda)}}>
					<div style={{position: 'absolute', inset: 0, borderRadius: 127, overflow: 'hidden', background: 'linear-gradient(180deg,#111827,#0B1120)', fontFamily: FONT, color: '#E8EEFA'}}>
						<div style={{position: 'absolute', left: 100, right: 100, top: 44, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 40}}><span>01:17</span><svg width={78} height={36}><rect x={2} y={3} width={62} height={30} rx={9} fill="none" stroke="#fff" strokeWidth={4} /><rect x={9} y={10} width={20} height={16} rx={3} fill="#fff" /><rect x={68} y={12} width={6} height={12} rx={3} fill="#fff" /></svg></div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 128, height: 170, borderBottom: '3px solid #ffffff18'}}>
							<svg width={120} height={120} viewBox="0 0 120 120" style={{position: 'absolute', left: 70, top: 22}}><circle cx={60} cy={60} r={58} fill="#33507E" /><circle cx={60} cy={47} r={20} fill="#C9D8F2" /><path d="M22,100 C26,74 94,74 98,100 A58,58 0 0 1 22,100 Z" fill="#C9D8F2" /></svg>
							<div style={{position: 'absolute', left: 224, top: 48, fontWeight: 800, fontSize: 58}}>Bir dost</div>
						</div>
						<div style={{position: 'absolute', left: 60, top: 760, background: '#26334D', borderRadius: '56px 56px 56px 14px', padding: '34px 56px', fontWeight: 700, fontSize: 76, opacity: ip(T, [30.2, 30.6], [0, 1])}}>Nasılsın?</div>
						<div style={{position: 'absolute', left: 64, top: 930, fontWeight: 700, fontSize: 36, color: '#8FA0C0'}}>01:16</div>
						<div style={{position: 'absolute', left: 44, right: 44, top: INY - 82, height: 164, borderRadius: 82, background: '#1E2A42', border: '4px solid #4B6AA6', boxSizing: 'border-box', fontWeight: 700, fontSize: 76, lineHeight: '154px', whiteSpace: 'nowrap'}}>
							<span style={{position: 'absolute', left: 70}}>
								{Y.text.slice(0, n)}
								<span style={{display: 'inline-block', width: 8, height: 88, marginLeft: 5, verticalAlign: '-14px', borderRadius: 4, background: C.glow, boxShadow: '0 0 26px #FFC25A', opacity: go < 1 ? 0 : on ? 1 : 0}} />
							</span>
							<svg width={112} height={112} viewBox="-56 -56 112 112" style={{position: 'absolute', right: 20, top: 22}}><circle r={54} fill={n > 0 ? '#5B8BE8' : '#33425F'} /><path d="M-22,-24 L30,0 L-22,24 L-14,0 Z" fill="#fff" opacity={n > 0 ? 1 : 0.4} /></svg>
						</div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 1370, bottom: 0, background: '#0A0F1B', padding: '26px 14px'}}>
							{KEYS.map((r, i) => (
								<div key={i} style={{display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 22}}>
									{r.map((k) => {
										const hit = ch === k || (ch === ' ' && k === ' ') || (k === 'İ' && ch === 'İ');
										const wd = k === ' ' ? 560 : k === '123' || k === '↵' ? 170 : k === '⇧' || k === '⌫' ? 104 : 78;
										return <div key={k} style={{width: wd, height: 146, borderRadius: 18, background: hit ? '#F2C66B' : k.length > 1 || '⇧⌫↵'.includes(k) ? '#18223A' : '#263250', color: hit ? '#1A1206' : '#DCE6FA', fontWeight: 700, fontSize: k === '123' ? 44 : 52, lineHeight: '146px', textAlign: 'center'}}>{k}</div>;
									})}
								</div>
							))}
						</div>
						<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(200,220,255,0.07) 31%, rgba(200,220,255,0.02) 52%, rgba(255,255,255,0) 53%)'}} />
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 48% 60%, rgba(0,0,0,0) 48%, rgba(1,3,9,0.7) 100%)'}} />
			<Dust t={T} color="#A9C4FF" n={16} o={0.5} />
		</div>
	);
};
/** düz ses çizgisi → yazı imleci */
const Morph: React.FC<{T: number}> = ({T}) => {
	const go = ip(T, [30.0, 30.75], [0, 1], Easing.inOut(Easing.cubic));
	if (T < 30 || T >= 30.75) return null;
	const [x, y] = proj(oda, 122, INY, W, PH);
	const k = 0.6, z = 1 + 0.01 * go;
	const X = 540 + (x * z - 540) * go, Y = LINE_Y + (y * z - LINE_Y) * go;
	const len = 760 * Math.pow(1 - go, 1.6) + 54 * go;
	return <div style={{position: 'absolute', left: X - len / 2, top: Y - 3, width: len, height: 6, borderRadius: 3, background: '#FFD28A', boxShadow: `0 0 ${20 * k + 10}px #FFB24A`, transform: `rotate(${95 * ip(go, [0.35, 1], [0, 1])}deg)`}} />;
};

/* ---------- ŞEHİR → PENCERE → PERDE + ÂYET 110 (36.2–43.2) : iç içe zum ---------- */
const NZ = 8;
const R = Math.pow(38.269, 1 / (NZ - 1));
const LAMPS = [[240, 1064, 40, 52, 36.5], [943, 859, 40, 54, 36.72], [437, 855, 48, 62, 36.95], [573, 640, 20, 26, 36.6], [833, 1165, 40, 54, 36.85]];
const City: React.FC<{T: number}> = ({T}) => {
	const o = ip(T, [36.2, 36.8], [0, 1]);
	const u = (NZ - 1) * ip(T, [36.85, 38.95], [0, 1], Easing.bezier(0.5, 0.02, 0.4, 1)) + 0.02 * ip(T, [36.2, 36.85], [0, 1]);
	const k = Math.min(NZ - 2, Math.floor(u));
	const s = Math.pow(R, u - k);
	const slow = kf(T, [[38.5, 1], [43.2, 1.06]], linear);
	const cu = (((T - 38) * 7.2) % 28 + 28) % 28;   // esinti döngüsü: 28 kare
	const c0 = Math.floor(cu), cf = cu - c0;
	const pr = (n: number) => `pr/p_${String(n % 28).padStart(2, '0')}.jpg`;
	const feather = 'radial-gradient(ellipse closest-side, #000 82%, transparent 100%)';
	const inner = ip(u - k, [0.05, 0.55], [0, 1], linear);
	const P = ip(T, [38.45, 38.9], [0, 1]);
	const W1 = ip(u, [3.6, 6.4], [0, 1]);
	const far = ip(u, [0, 1.3], [1, 0], linear);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o, overflow: 'hidden', background: '#0A0F1C'}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>
				<Full src={`z${k}.jpg`} />
				{k === 0 ? (
					<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
						<defs><filter id="lp" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16} /></filter></defs>
						{LAMPS.map(([x, y, w, h, t], i) => {
							const on = ip(T, [t, t + 0.09], [1, 0], linear);
							return on > 0 ? (
								<g key={i} opacity={on}>
									<rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#FFB45E" filter="url(#lp)" opacity={0.55} />
									<rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#E9B26E" />
									<rect x={x - 1.5} y={y - h / 2} width={3} height={h} fill="#6A4A2A" />
								</g>
							) : null;
						})}
					</svg>
				) : null}
				<div style={{position: 'absolute', inset: 0, transform: `scale(${1 / R})`, opacity: inner, WebkitMaskImage: u > NZ - 1.02 ? undefined : feather, maskImage: u > NZ - 1.02 ? undefined : feather}}>
					<Full src={`z${k + 1}.jpg`} />
				</div>
			</div>
			{/* bulut gölgesi */}
			{far > 0 ? <div style={{position: 'absolute', inset: 0, opacity: 0.6 * far, mixBlendMode: 'multiply', background: `radial-gradient(ellipse 60% 22% at ${-20 + (T - 36) * 60}% 48%, rgba(4,8,20,0.9), rgba(4,8,20,0) 100%)`}} /> : null}
			{P > 0 ? (
				<div style={{position: 'absolute', inset: 0, opacity: P, transform: `scale(${slow})`}}>
					<Full src={pr(c0)} style={{filter: 'contrast(1.22) saturate(1.15)'}} />
					<Full src={pr(c0 + 1)} style={{opacity: cf, filter: 'contrast(1.22) saturate(1.15)'}} />
				</div>
			) : null}
			<Stars T={T} u={u} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(3,6,14,0.55) 100%)', opacity: 1 - 0.8 * W1}} />
			<div style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: W1, background: `radial-gradient(ellipse at 50% 46%, rgba(255,232,180,${0.95 + 0.05 * Math.sin(T * 1.7)}) 0%, rgba(255,196,110,0.55) 55%, rgba(200,110,40,0.55) 100%)`}} />
			<div style={{position: 'absolute', inset: 0, opacity: 0.5 * ip(T, [38.7, 39.6], [0, 1]), background: 'radial-gradient(ellipse 76% 40% at 50% 47%, rgba(255,246,222,0.95) 0%, rgba(255,246,222,0.6) 55%, rgba(255,246,222,0) 100%)'}} />
			<Dust t={T} color="#FFF3D6" n={26} o={0.8 * P} />
			{T > 38.4 ? <MealText T={T} A={score.ayet110} label="ENBİYÂ SÛRESİ · 110. ÂYET" t0={38.65} top={640} size={70} lh={1.6} color="#3A2010" em="#8A3E06" sub="#6A4524" /> : null}
		</div>
	);
};
const Stars: React.FC<{T: number; u: number}> = ({T, u}) => {
	const o = ip(u, [0, 1.1], [1, 0], linear);
	return o <= 0 ? null : (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o, transform: `scale(${Math.pow(R, u)})`}}>
			{Array.from({length: 70}).map((_, i) => (
				<circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * 470} r={0.8 + random(`sr${i}`) * 1.5} fill="#DCE8FF" opacity={(0.25 + 0.55 * random(`so${i}`)) * (0.75 + 0.25 * Math.sin(T * 2.2 + i))} />
			))}
		</svg>
	);
};

/* ---------- GİZLİ IŞIK: her sahnede aynı nokta ---------- */
export const LX = 200, LY = 1395;
export const Spark: React.FC<{T: number; x?: number; y?: number; k?: number; o?: number}> = ({T, x = LX, y = LY, k = 1, o = 1}) => {
	const p = 1 + 0.1 * Math.sin(T * 2.4);
	const c = (r: number, bg: string, extra?: React.CSSProperties) => <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: bg, ...extra}} />;
	return o <= 0 ? null : (
		<div style={{position: 'absolute', inset: 0, opacity: o}}>
			{c(24 * Math.sqrt(k), 'radial-gradient(circle, rgba(214,112,0,0.62) 0%, rgba(224,130,20,0.34) 52%, rgba(230,140,30,0) 100%)', {mixBlendMode: 'multiply'})}
			{c(46 * k * p, 'radial-gradient(circle, rgba(255,176,60,0.62) 0%, rgba(255,160,50,0.22) 42%, rgba(255,150,40,0) 70%)')}
			{c(46 * k * p, 'radial-gradient(circle, rgba(255,214,130,0.55) 0%, rgba(255,190,90,0.15) 45%, rgba(255,170,60,0) 70%)', {mixBlendMode: 'screen'})}
			{c(8.5 * Math.sqrt(k), 'radial-gradient(circle, #FFFDF2 0%, #FFE6A0 42%, #F0A52C 78%, rgba(226,140,20,0) 100%)')}
		</div>
	);
};

/* ---------- SONUÇ (48.6–54.9): yalnız ışık; yavaşça büyüyüp kareyi ısıtır ---------- */
const Sonuc: React.FC<{T: number}> = ({T}) => {
	const r = kf(T, [[48.7, 170], [51.7, 620], [54.1, 980], [55.0, 2700]], Easing.inOut(Easing.quad));
	const m = `radial-gradient(circle ${r}px at ${LX}px ${LY}px, #000 0%, rgba(0,0,0,0.72) 30%, rgba(0,0,0,0.25) 66%, transparent 100%)`;
	const [a, b] = score.sonuc;
	return (
		<div style={{position: 'absolute', inset: 0, background: '#04060C', opacity: ip(T, [48.6, 49.0], [0, 1])}}>
			<Full src="w_amb.jpg" style={{opacity: 0.28}} />
			<div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m}}>
				<Full src="w_sun3.jpg" style={{transform: `scale(${1.02 + 0.01 * (T - 48)})`, filter: 'sepia(0.35) saturate(1.5) brightness(1.02)'}} />
			</div>
			<div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', background: `radial-gradient(circle ${r * 0.8}px at ${LX}px ${LY}px, rgba(255,186,90,0.42) 0%, rgba(255,150,60,0.12) 50%, rgba(0,0,0,0) 100%)`}} />
			<Dust t={T} o={0.9} n={40} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, height: 560, background: 'radial-gradient(ellipse at center, rgba(4,5,10,0.6), rgba(4,5,10,0) 70%)', opacity: ip(T, [54.2, 54.6], [1, 0])}} />
			{T < 51.8 ? (
				<Kinetic t={T} text={a.text} t0={a.t0} step={0.1} size={92} style={{position: 'absolute', left: 50, right: 50, top: 540, opacity: ip(T, [a.t1 - 0.25, a.t1], [1, 0])}} />
			) : (
				<Kinetic t={T} text={b.text} t0={b.t0} step={0.12} size={106} style={{position: 'absolute', left: 50, right: 50, top: 540, opacity: ip(T, [b.t1 - 0.25, b.t1], [1, 0])}} />
			)}
		</div>
	);
};

/* ---------- SON (54.4–57.5): ışık logonun altın halkasını çizer, yerine döner ---------- */
const DEVAM = 'Devam edecek…';
const LG = {x: 540, y: 1035, s: 612};
const RING = {x: LG.x, y: LG.y - 0.1275 * LG.s, r: 0.318 * LG.s};
const End: React.FC<{T: number}> = ({T}) => {
	const n = Math.round(ip(T, [54.75, 55.2], [0, DEVAM.length], linear));
	const logo = ip(T, [55.45, 56.0], [0, 1]);
	const d = ip(T, [54.95, 55.6], [0, 1], Easing.inOut(Easing.quad));
	const L = 2 * Math.PI * RING.r;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: ip(T, [54.4, 54.9], [0, 1])}}>
			<Full src="w_sun5.jpg" style={{transform: `scale(${1.08 - 0.02 * (T - 54.4)})`}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 48%, rgba(252,246,230,0.95) 30%, rgba(246,235,208,0.62) 100%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [56.8, 57.05], [1, 0])}}>
				{DEVAM.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: LG.x - LG.s / 2, top: LG.y - LG.s / 2, width: LG.s, height: LG.s, borderRadius: 74, overflow: 'hidden', opacity: logo * ip(T, [56.85, 57.15], [1, 0]), transform: `scale(${1 + 0.012 * Math.max(0, T - 55.5)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ip(T, [55.7, 56.1], [1, 0])}}>
				<circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke="#E0A526" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${L * d} ${L}`} transform={`rotate(-90 ${RING.x} ${RING.y})`} style={{filter: 'drop-shadow(0 0 12px rgba(255,180,60,0.9))'}} />
			</svg>
			<Dust t={T} color="#FFE9B0" o={0.6} />
		</div>
	);
};
/** ışığın yeri: hep aynı nokta; yalnız sonda halkayı çizip geri döner */
export const sparkPos = (T: number) => {
	const top = [RING.x, RING.y - RING.r];
	if (T < 54.5 || T > 57.0) return [LX, LY];
	if (T < 54.95) { const p = ip(T, [54.5, 54.95], [0, 1]); return [LX + (top[0] - LX) * p - 130 * Math.sin(Math.PI * p), LY + (top[1] - LY) * p]; }
	if (T < 55.6) { const a = -Math.PI / 2 + 2 * Math.PI * ip(T, [54.95, 55.6], [0, 1], Easing.inOut(Easing.quad)); return [RING.x + RING.r * Math.cos(a), RING.y + RING.r * Math.sin(a)]; }
	const p = ip(T, [56.2, 57.0], [0, 1]);
	return [top[0] + (LX - top[0]) * p - 170 * Math.sin(Math.PI * p), top[1] + (LY - top[1]) * p];
};

/* ---------- tüm film, tek zaman çizgisi ---------- */
export const Film: React.FC<{T: number}> = ({T}) => (
	<>
		{T < 4 ? <Hook T={T} /> : null}
		{T >= 8.6 && T < 16.75 ? <Gece T={T} /> : null}
		{T >= 4 && T < 9.45 ? <div style={{position: 'absolute', inset: 0, opacity: ip(T, [8.7, 9.4], [1, 0])}}><Desk T={T} /></div> : null}
		{T >= 15.95 && T < 30.7 ? <Sabah T={T} /> : null}
		{T >= 30 && T < 36.85 ? <Silinen T={T} /> : null}
		<Morph T={T} />
		{T >= 36.2 && T < 43.5 ? <City T={T} /> : null}
		{T >= 48.6 && T < 55 ? <Sonuc T={T} /> : null}
		{T >= 54.4 ? <End T={T} /> : null}
		{T > 56.9 ? <div style={{position: 'absolute', inset: 0, opacity: ip(T, [56.95, 57.45], [0, 1])}}><Hook T={0} /></div> : null}
	</>
);
