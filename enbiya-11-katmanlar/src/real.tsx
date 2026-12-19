import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {H, W, ip} from './lib';

/* ---------- boyalı katmanlar (paint/*.py) ---------- */
export const OX = 110;
export const OY = 90;
export type Cam = {x: number; y: number; z: number; py?: number};

/** paralaks katman: d=0 sabit (gök), d=1 ana plan, d>1 ön plan */
export const Layer: React.FC<{name: string; cam: Cam; d: number; blur?: number; style?: React.CSSProperties; y?: number}> = ({name, cam, d, blur = 0, style, y = 0}) => {
	const z = 1 + (cam.z - 1) * d;
	const py = cam.py ?? 1300;
	return (
		<Img
			src={staticFile(`layers/${name}.png`)}
			style={{
				position: 'absolute',
				left: -OX,
				top: -OY + y,
				width: W + 2 * OX,
				height: H + 2 * OY,
				transformOrigin: `${540 + OX}px ${py + OY - y}px`,
				transform: `translate(${-cam.x * d}px, ${-cam.y * d}px) scale(${z})`,
				filter: blur > 0 ? `blur(${blur}px)` : undefined,
				...style,
			}}
		/>
	);
};

export const Stack: React.FC<{layers: [string, number, number?][]; cam: Cam; children?: React.ReactNode}> = ({layers, cam, children}) => (
	<>
		{layers.map(([n, d, b]) => (
			<Layer key={n} name={n} cam={cam} d={d} blur={b ?? 0} />
		))}
		{children}
	</>
);

/** ekrandaki bir dünya noktasının kamera dönüşümünden sonraki yeri */
export const proj = (x: number, y: number, cam: Cam, d: number) => {
	const z = 1 + (cam.z - 1) * d;
	const py = cam.py ?? 1300;
	return {x: 540 + (x - 540) * z - cam.x * d, y: py + (y - py) * z - cam.y * d, s: z};
};

/* ---------- ışık hüzmeleri (god rays) ---------- */
export const GodRays: React.FC<{t: number; sx: number; sy: number; o?: number; color?: string; n?: number}> = ({t, sx, sy, o = 1, color = '255,214,150', n = 9}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: o}}>
		<defs>
			<radialGradient id="grg" cx={sx} cy={sy} r={1500} gradientUnits="userSpaceOnUse">
				<stop offset="0" stopColor={`rgb(${color})`} stopOpacity={0.55} />
				<stop offset="0.45" stopColor={`rgb(${color})`} stopOpacity={0.16} />
				<stop offset="1" stopColor={`rgb(${color})`} stopOpacity={0} />
			</radialGradient>
			<filter id="grb">
				<feGaussianBlur stdDeviation={14} />
			</filter>
		</defs>
		<g filter="url(#grb)">
			{new Array(n).fill(0).map((_, i) => {
				const base = -150 + (i / (n - 1)) * 170 + Math.sin(t * 0.35 + i * 1.7) * 3;
				const w = 2.2 + random('rw' + i) * 3.5;
				const a0 = ((base - w / 2) * Math.PI) / 180;
				const a1 = ((base + w / 2) * Math.PI) / 180;
				const L = 2200;
				const fl = 0.55 + 0.45 * Math.sin(t * 0.8 + i * 2.3);
				return <path key={i} d={`M${sx},${sy} L${sx + Math.cos(a0) * L},${sy + Math.sin(a0) * L} L${sx + Math.cos(a1) * L},${sy + Math.sin(a1) * L} Z`} fill="url(#grg)" opacity={0.5 * fl} />;
			})}
		</g>
		<circle cx={sx} cy={sy} r={340} fill="url(#grg)" opacity={0.5} />
	</svg>
);

/* ---------- havada toz zerreleri ---------- */
const MOTES = new Array(70).fill(0).map((_, i) => ({x: random('mx' + i) * W, y: random('my' + i) * H, z: random('mz' + i), p: random('mp' + i) * 10}));
export const Dust: React.FC<{t: number; o?: number; wind?: number; color?: string; area?: [number, number]}> = ({t, o = 1, wind = 18, color = '255,226,170', area = [0, H]}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o, mixBlendMode: 'screen'}}>
		<defs>
			<filter id="dmb">
				<feGaussianBlur stdDeviation={2.2} />
			</filter>
		</defs>
		{MOTES.map((m, i) => {
			const x = (((m.x + t * wind * (0.4 + m.z) + Math.sin(t * 0.7 + m.p) * 14) % (W + 40)) + W + 40) % (W + 40) - 20;
			const y = area[0] + ((m.y + Math.sin(t * 0.5 + m.p) * 20 - t * 6 * m.z) % (area[1] - area[0]) + (area[1] - area[0])) % (area[1] - area[0]);
			const r = 1.2 + m.z * 3.8;
			const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + m.p));
			return <circle key={i} cx={x} cy={y} r={r} fill={`rgb(${color})`} opacity={tw * (0.25 + 0.5 * m.z)} filter={m.z > 0.6 ? 'url(#dmb)' : undefined} />;
		})}
	</svg>
);

/* ---------- renk düzeltme + vinyet ---------- */
export const Grade: React.FC<{warm?: number; vig?: number; gray?: number}> = ({warm = 0.12, vig = 0.45}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
		<defs>
			<radialGradient id="vig" cx="50%" cy="55%" r="75%">
				<stop offset="0.55" stopColor="#000" stopOpacity={0} />
				<stop offset="1" stopColor="#1A1008" stopOpacity={vig} />
			</radialGradient>
			<linearGradient id="warm" x1="0" y1="0" x2="1" y2="0.3">
				<stop offset="0" stopColor="#FFB060" stopOpacity={warm} />
				<stop offset="0.6" stopColor="#FFB060" stopOpacity={0} />
			</linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#warm)" style={{mixBlendMode: 'soft-light'}} />
		<rect width={W} height={H} fill="url(#vig)" />
	</svg>
);

/* ---------- toprak / kül örtüsü: düzensiz yüzey, tanecikler, savrulan toz ---------- */
const edge = (x: number, seed: number, t: number) =>
	Math.sin(x * 0.011 + seed) * 16 + Math.sin(x * 0.027 + seed * 2.1 + t * 1.3) * 7 + Math.sin(x * 0.061 + seed * 3.3 - t * 2.1) * 3.5;
const GRAINS = new Array(150).fill(0).map((_, i) => ({x: random('gx' + i) * W, ph: random('gp' + i), v: 0.5 + random('gv' + i), s: random('gs' + i)}));
const CLODS = new Array(18).fill(0).map((_, i) => ({x: random('kx' + i) * W, ph: random('kp' + i), s: random('ks' + i), r: random('kr' + i)}));
const clodPath = (i: number, r: number) => {
	const n = 7;
	let d = '';
	for (let k = 0; k < n; k++) {
		const a = (k / n) * Math.PI * 2;
		const rr = r * (0.7 + random('cp' + i + '_' + k) * 0.5);
		d += `${k === 0 ? 'M' : 'L'}${Math.cos(a) * rr},${Math.sin(a) * rr * 0.8} `;
	}
	return d + 'Z';
};
const PUFFS = new Array(16).fill(0).map((_, i) => ({x: random('px' + i) * W, ph: random('pp' + i), s: random('ps' + i)}));
export const SoilRise: React.FC<{
	t: number;
	top: number; // yüzeyin ortalama yüksekliği (ekran y)
	seed?: number;
	ash?: boolean;
	mound?: number; // ortada kabarıklık
	active?: number; // 0..1 tanecik/toz yoğunluğu
	grass?: number; // 0..1 üstte ot
}> = ({t, top, seed = 1, ash = false, mound = 0, active = 1, grass = 0}) => {
	if (top >= H + 60) return null;
	const ys = (x: number) => top + edge(x, seed, t) - mound * Math.exp(-(((x - 540) / 380) ** 2));
	const pts: string[] = [];
	for (let x = -20; x <= W + 20; x += 20) pts.push(`${x}px ${ys(x)}px`);
	const clip = `polygon(${pts.join(',')}, ${W + 20}px ${H + 40}px, -20px ${H + 40}px)`;
	const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p.replace(/px/g, '').replace(' ', ',')).join(' ');
	const lip = ash ? '#B8B2AA' : '#D2AE80';
	// üst yüzey: kameraya doğru uzanan, ışık alan düzlem (arka kenar puslu)
	const surf = (x: number) => 46 + 30 * Math.sin(x * 0.004 + seed) + mound * 0.35 * Math.exp(-(((x - 540) / 380) ** 2));
	const back: string[] = [];
	for (let x = W + 20; x >= -20; x -= 20) back.push(`${x}px ${ys(x) - surf(x) + Math.sin(x * 0.03 + seed) * 4}px`);
	const surfClip = `polygon(${pts.join(',')}, ${back.join(',')})`;
	const dust = ash ? '150,145,140' : '196,160,118';
	return (
		<>
			<div style={{position: 'absolute', inset: 0, clipPath: surfClip}}>
				<Img src={staticFile(`layers/${ash ? 'ash_tex' : 'soil_tex'}.png`)} style={{position: 'absolute', left: -OX, top: Math.min(0, top - 300) - OY, width: W + 2 * OX, height: H + 2 * OY + 400, filter: 'brightness(1.28) saturate(0.9)'}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: top - 140, height: 160, background: `linear-gradient(rgba(${ash ? '200,196,190' : '236,196,150'},0.55), rgba(255,220,170,0.0))`}} />
			</div>
			<div style={{position: 'absolute', inset: 0, clipPath: clip}}>
				<Img src={staticFile(`layers/${ash ? 'ash_tex' : 'soil_tex'}.png`)} style={{position: 'absolute', left: -OX, top: Math.min(0, top - 300) - OY, width: W + 2 * OX, height: H + 2 * OY + 400}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: top - 60, height: 260, background: 'linear-gradient(rgba(0,0,0,0), rgba(30,18,8,0.28) 40%, rgba(0,0,0,0))'}} />
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id={`pf${seed}`}>
						<feGaussianBlur stdDeviation={16} />
					</filter>
					<filter id={`lf${seed}`}>
						<feGaussianBlur stdDeviation={2} />
					</filter>
				</defs>
				<path d={path} stroke={lip} strokeWidth={7} fill="none" opacity={0.9} filter={`url(#lf${seed})`} />
				{grass > 0
					? new Array(140).fill(0).map((_, i) => {
							const x = (i / 140) * W + random('gg' + i) * 8;
							const y = ys(x) - surf(x) * random('gd' + i);
							const h = (10 + random('gh' + i) * 26) * grass;
							const lean = (random('gl' + i) - 0.5) * 10 + Math.sin(t * 2 + i) * 2;
							return <path key={i} d={`M${x},${y + 2} Q${x + lean * 0.4},${y - h * 0.6} ${x + lean},${y - h}`} stroke={i % 3 ? '#A99A52' : '#C9B46A'} strokeWidth={2.4} fill="none" />;
						})
					: null}
				{active > 0
					? GRAINS.map((g, i) => {
							const per = 0.9 + g.v * 0.5;
							const k = ((t / per + g.ph) % 1 + 1) % 1;
							const x = g.x + (k - 0.5) * 40 + (ash ? 0 : 30 * k);
							const by = ys(g.x) - surf(g.x) * 0.5;
							const y = by - (Math.sin(k * Math.PI) * (20 + g.s * 70));
							const r = 1.2 + g.s * 2.8;
							const c = i % 3 === 0 ? (ash ? '#8E8882' : '#7A5638') : ash ? '#C8C2BA' : '#B88A5C';
							return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={active * (1 - k) * 0.9} />;
						})
					: null}
				{active > 0 && !ash
					? CLODS.map((c, i) => {
							const per = 0.8 + c.s * 0.6;
							const k = ((t / per + c.ph) % 1 + 1) % 1;
							const land = ys(c.x) - surf(c.x) * (0.2 + c.r * 0.7);
							const y = land - (1 - k * k) * (260 + c.s * 300);
							const r = 7 + c.s * 13;
							return (
								<g key={i} transform={`translate(${c.x + k * 30},${y}) rotate(${k * 200 + i * 40})`} opacity={active * Math.min(1, (1 - k) * 4)}>
									<path d={clodPath(i, r)} fill={i % 2 ? '#6A4A30' : '#8A6440'} />
									<path d={clodPath(i, r * 0.6)} fill="#A9805A" opacity={0.5} transform={`translate(${-r * 0.2},${-r * 0.2})`} />
								</g>
							);
						})
					: null}
				{active > 0
					? PUFFS.map((p, i) => {
							const k = ((t * 0.55 + p.ph) % 1 + 1) % 1;
							const x = p.x + k * 160;
							const y = ys(p.x) - surf(p.x) * 0.6 - 10 - k * 60;
							return <circle key={i} cx={x} cy={y} r={40 + p.s * 70 + k * 50} fill={`rgb(${dust})`} opacity={active * 0.32 * Math.sin(k * Math.PI)} filter={`url(#pf${seed})`} />;
						})
					: null}
			</svg>
		</>
	);
};

/** yukarıdan düşen toprak/kül taneleri (savrulan) */
const FALL = new Array(120).fill(0).map((_, i) => ({x: random('fx' + i) * (W + 300) - 150, ph: random('fp' + i), v: random('fv' + i), s: random('fs' + i)}));
export const FallingGrains: React.FC<{t: number; o: number; ash?: boolean; wind?: number}> = ({t, o, ash, wind = 120}) =>
	o <= 0 ? null : (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
			<defs>
				<filter id="fgb">
					<feGaussianBlur stdDeviation={1.4} />
				</filter>
			</defs>
			{FALL.map((f, i) => {
				const per = ash ? 2.6 + f.v * 2 : 1.1 + f.v * 0.8;
				const k = ((t / per + f.ph) % 1 + 1) % 1;
				const x = f.x + k * wind * (0.5 + f.v) + Math.sin(t * 2 + f.ph * 9) * (ash ? 16 : 4);
				const y = -40 + k * (H + 80);
				const r = ash ? 1.6 + f.s * 3.4 : 0.9 + f.s * 2.2;
				return <rect key={i} x={x} y={y} width={r * (ash ? 1.6 : 1)} height={r * (ash ? 1 : 2.6)} fill={ash ? (i % 2 ? '#7E7A76' : '#A39E98') : i % 2 ? '#6E4E33' : '#A07850'} opacity={0.75} filter={f.s > 0.7 ? 'url(#fgb)' : undefined} transform={`rotate(${ash ? k * 360 + i * 30 : 12} ${x} ${y})`} />;
			})}
		</svg>
	);

/* ---------- duman (Vezüv) ---------- */
export const Plume: React.FC<{t: number; x: number; y: number; o?: number}> = ({t, x, y, o = 1}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
		<defs>
			<filter id="plb">
				<feGaussianBlur stdDeviation={18} />
			</filter>
			<radialGradient id="plg">
				<stop offset="0" stopColor="#5E5650" stopOpacity={0.95} />
				<stop offset="1" stopColor="#5E5650" stopOpacity={0} />
			</radialGradient>
		</defs>
		<g filter="url(#plb)">
			{new Array(16).fill(0).map((_, i) => {
				const k = ((t * 0.35 + i / 16) % 1 + 1) % 1;
				const cx = x + Math.sin(i * 2.1 + t) * 30 + k * 120 + (i % 3) * 20 * k;
				const cy = y - k * 760;
				const r = 70 + k * 260;
				return <circle key={i} cx={cx} cy={cy} r={r} fill="url(#plg)" opacity={0.9 * Math.min(1, k * 4) * (1 - k * 0.5)} />;
			})}
		</g>
	</svg>
);

/* ---------- turistler: orantılı, giyimli silüetler (arkadan; yüz yok) ---------- */
export type Tourist = {
	kind: 'cap' | 'scarf' | 'hat' | 'child' | 'selfie';
	x: number;
	y: number; // ayak hizası
	s: number; // ölçek (boy ~ 420*s)
	shirt: string;
	pants: string;
	walkIn: number; // yürüyüp durma anı (sn)
	raise: number; // telefonu kaldırma anı
	flash: number[];
	pack?: string;
	dir?: number;
};

const shadeId = (k: string) => `tg_${k.replace('#', '')}`;
export const TouristDefs: React.FC<{colors: string[]}> = ({colors}) => (
	<defs>
		{colors.map((c) => (
			<linearGradient key={c} id={shadeId(c)} x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor={c} />
				<stop offset="0.55" stopColor={c} />
				<stop offset="1" stopColor={c} stopOpacity={1} />
			</linearGradient>
		))}
		<linearGradient id="tshade" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stopColor="#FFD9A0" stopOpacity={0.35} />
			<stop offset="0.25" stopColor="#000" stopOpacity={0} />
			<stop offset="1" stopColor="#000" stopOpacity={0.45} />
		</linearGradient>
		<radialGradient id="flashg">
			<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
			<stop offset="0.3" stopColor="#FFF6E0" stopOpacity={0.5} />
			<stop offset="1" stopColor="#FFF6E0" stopOpacity={0} />
		</radialGradient>
		<linearGradient id="tvert" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#000" stopOpacity={0} />
			<stop offset="1" stopColor="#000" stopOpacity={0.25} />
		</linearGradient>
	</defs>
);

const Limb: React.FC<{x: number; y: number; len: number; w: number; a: number; c: string; foot?: string}> = ({x, y, len, w, a, c, foot}) => (
	<g transform={`translate(${x},${y}) rotate(${a})`}>
		<path d={`M${-w / 2},0 L${w / 2},0 L${w * 0.42},${len} L${-w * 0.42},${len} Z`} fill={c} />
		<path d={`M${-w / 2},0 L${w / 2},0 L${w * 0.42},${len} L${-w * 0.42},${len} Z`} fill="url(#tshade)" />
		{foot ? <path d={`M${-w * 0.5},${len - 4} Q${-w * 0.55},${len + 12} ${w * 0.2},${len + 12} L${w * 0.75},${len + 10} Q${w * 0.7},${len - 2} ${w * 0.4},${len - 4} Z`} fill={foot} /> : null}
	</g>
);

/** telefon ekranında Celsus'un küçük görüntüsü (arkadan bakınca ekran görünür) */
const Phone: React.FC<{x: number; y: number; w: number; flash: number; screen?: boolean; rot?: number}> = ({x, y, w, flash, screen = true, rot = 0}) => {
	const h = w * 1.9;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot})`}>
			<rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx={7} fill="#15181B" />
			{screen ? (
				<>
					<svg x={-w / 2} y={-h / 2} width={w} height={h} viewBox="150 640 640 1216" preserveAspectRatio="xMidYMid slice">
						<image href={staticFile('layers/ef_main.png')} x={-OX * 1} y={-OY * 1} width={W + 2 * OX} height={H + 2 * OY} />
					</svg>
					<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#9FC2E0" opacity={0.12} />
				</>
			) : null}
			{flash > 0 ? (
				<>
					<circle cx={0} cy={-h * 0.38} r={w * 1.8} fill="url(#flashg)" opacity={flash} />
					<circle cx={0} cy={-h * 0.38} r={4} fill="#FFFFFF" opacity={flash} />
				</>
			) : null}
		</g>
	);
};

export const TouristFig: React.FC<{p: Tourist; t: number; frozen: number | null}> = ({p, t, frozen}) => {
	const tt = frozen ?? t;
	const walking = tt < p.walkIn;
	const ph = tt * 6.2 + p.x * 0.01;
	const sw = walking ? Math.sin(ph) : 0;
	const bob = walking ? Math.abs(Math.cos(ph)) * -6 : Math.sin(tt * 1.6 + p.x) * 2.5;
	const sway = walking ? 0 : Math.sin(tt * 1.1 + p.x * 0.3) * 1.4;
	const dx = walking ? -(p.walkIn - tt) * 70 * (p.dir ?? 1) : 0;
	const up = ip(tt, [p.raise, p.raise + 0.45], [0, 1]);
	const fl = frozen !== null ? 0 : Math.max(0, ...p.flash.map((f) => (t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0)));
	const child = p.kind === 'child';
	const S = p.s * (child ? 0.62 : 1);
	const sh = p.shirt;
	const pa = p.pants;
	const skin = '#8A6248';
	const legL = 190;
	const hipY = -legL;
	const shoulderY = hipY - 165;
	// telefon kolu: aşağıdan (yanda) yukarıya
	const armA = ip(up, [0, 1], [8, 168]);
	const selfie = p.kind === 'selfie';
	return (
		<g transform={`translate(${p.x + dx},${p.y + bob * S}) rotate(${sway}) scale(${S},${S})`}>
			{/* zemin gölgesi (güneş solda → sağa uzanır) */}
			<ellipse cx={110} cy={4} rx={170} ry={14} fill="#1A1008" opacity={0.32} />
			{/* bacaklar */}
			{p.kind === 'scarf' ? (
				<>
					<Limb x={-18} y={hipY + 40} len={legL - 40} w={34} a={sw * 14} c="#2B2A30" foot="#1E1A18" />
					<Limb x={18} y={hipY + 40} len={legL - 40} w={34} a={-sw * 14} c="#2B2A30" foot="#1E1A18" />
					<path d={`M-56,${hipY - 30} L56,${hipY - 30} Q66,${hipY + 60} ${70 + sw * 6},-40 L${-70 + sw * 6},-40 Q-66,${hipY + 60} -56,${hipY - 30} Z`} fill={sh} />
					<path d={`M-56,${hipY - 30} L56,${hipY - 30} Q66,${hipY + 60} ${70 + sw * 6},-40 L${-70 + sw * 6},-40 Q-66,${hipY + 60} -56,${hipY - 30} Z`} fill="url(#tshade)" />
					<path d={`M0,${hipY - 30} L${sw * 4},-42`} stroke="#000" strokeOpacity={0.18} strokeWidth={3} />
					{[-40, -12, 16, 44].map((fx) => (
						<path key={fx} d={`M${fx},${hipY} L${fx * 1.25 + sw * 4},-38`} stroke="#000" strokeOpacity={0.14} strokeWidth={4} />
					))}
				</>
			) : (
				<>
					<Limb x={-22} y={hipY} len={legL} w={40} a={sw * 18} c={pa} foot="#2A2420" />
					<Limb x={22} y={hipY} len={legL} w={40} a={-sw * 18} c={pa} foot="#2A2420" />
					<path d={`M-50,${hipY - 10} L50,${hipY - 10} L46,${hipY + 30} L-46,${hipY + 30} Z`} fill={pa} />
				</>
			)}
			{/* gövde */}
			<path
				d={`M-58,${shoulderY + 8} Q-70,${shoulderY} -52,${shoulderY - 6} L52,${shoulderY - 6} Q70,${shoulderY} 58,${shoulderY + 8} L54,${hipY + 18} Q0,${hipY + 30} -54,${hipY + 18} Z`}
				fill={sh}
			/>
			<path d={`M-58,${shoulderY + 8} Q-70,${shoulderY} -52,${shoulderY - 6} L52,${shoulderY - 6} Q70,${shoulderY} 58,${shoulderY + 8} L54,${hipY + 18} Q0,${hipY + 30} -54,${hipY + 18} Z`} fill="url(#tshade)" />
			{[-20, 6, 28].map((fx) => (
				<path key={fx} d={`M${fx},${shoulderY + 30} Q${fx + 6},${(shoulderY + hipY) / 2} ${fx - 2},${hipY + 10}`} stroke="#000" strokeOpacity={0.12} strokeWidth={5} fill="none" />
			))}
			{/* sırt çantası */}
			{p.pack ? (
				<g>
					<rect x={-44} y={shoulderY + 18} width={88} height={118} rx={22} fill={p.pack} />
					<rect x={-44} y={shoulderY + 18} width={88} height={118} rx={22} fill="url(#tshade)" />
					<rect x={-30} y={shoulderY + 84} width={60} height={40} rx={10} fill="#000" opacity={0.18} />
					<path d={`M-36,${shoulderY + 20} L-48,${shoulderY - 2} M36,${shoulderY + 20} L48,${shoulderY - 2}`} stroke="#222" strokeWidth={8} />
				</g>
			) : null}
			{/* sol kol (aşağıda / sallanır) */}
			{selfie || p.kind === 'scarf' ? null : <Limb x={-60} y={shoulderY + 6} len={160} w={28} a={walking ? -sw * 16 + 4 : 6} c={sh} foot={undefined} />}
			{/* boyun + baş (arkadan) */}
			<rect x={-14} y={shoulderY - 30} width={28} height={30} fill={skin} />
			{p.kind === 'scarf' ? (
				<>
					<path
						d={`M-34,${shoulderY - 60} Q-40,${shoulderY - 104} 0,${shoulderY - 106} Q40,${shoulderY - 104} 34,${shoulderY - 60} Q40,${shoulderY - 24} 62,${shoulderY + 4} Q66,${shoulderY + 30} 50,${shoulderY + 40} Q0,${shoulderY + 52} -50,${shoulderY + 40} Q-66,${shoulderY + 30} -62,${shoulderY + 4} Q-40,${shoulderY - 24} -34,${shoulderY - 60} Z`}
						fill="#D8C6A2"
					/>
					<path
						d={`M-34,${shoulderY - 60} Q-40,${shoulderY - 104} 0,${shoulderY - 106} Q40,${shoulderY - 104} 34,${shoulderY - 60} Q40,${shoulderY - 24} 62,${shoulderY + 4} Q66,${shoulderY + 30} 50,${shoulderY + 40} Q0,${shoulderY + 52} -50,${shoulderY + 40} Q-66,${shoulderY + 30} -62,${shoulderY + 4} Q-40,${shoulderY - 24} -34,${shoulderY - 60} Z`}
						fill="url(#tshade)"
					/>
					<path d={`M-20,${shoulderY - 30} Q0,${shoulderY - 10} 22,${shoulderY - 30}`} stroke="#000" strokeOpacity={0.15} strokeWidth={4} fill="none" />
					<path d={`M-40,${shoulderY + 10} Q0,${shoulderY + 30} 44,${shoulderY + 10}`} stroke="#000" strokeOpacity={0.12} strokeWidth={4} fill="none" />
				</>
			) : (
				<>
					<ellipse cx={0} cy={shoulderY - 56} rx={34} ry={40} fill={p.kind === 'hat' ? '#6B6E70' : '#2E241E'} />
					<ellipse cx={0} cy={shoulderY - 56} rx={34} ry={40} fill="url(#tshade)" />
					<ellipse cx={-34} cy={shoulderY - 52} rx={6} ry={10} fill={skin} />
					<ellipse cx={34} cy={shoulderY - 52} rx={6} ry={10} fill={skin} />
					{p.kind === 'cap' || p.kind === 'child' || selfie ? <path d={`M-36,${shoulderY - 66} Q0,${shoulderY - 110} 36,${shoulderY - 66} Z`} fill={p.pack ?? '#B03A2E'} /> : null}
					{p.kind === 'hat' ? (
						<>
							<ellipse cx={0} cy={shoulderY - 74} rx={64} ry={12} fill="#D8C9A2" />
							<path d={`M-34,${shoulderY - 74} Q0,${shoulderY - 124} 34,${shoulderY - 74} Z`} fill="#D8C9A2" />
							<rect x={-34} y={shoulderY - 82} width={68} height={8} fill="#5A3E2A" />
						</>
					) : null}
				</>
			)}
			{/* telefon kolu */}
			{selfie ? (
				<g>
					<Limb x={-50} y={shoulderY + 8} len={150} w={26} a={ip(up, [0, 1], [-10, 122])} c={sh} />
					{(() => {
						const a = ((ip(up, [0, 1], [-10, 122]) + 90) * Math.PI) / 180;
						const hx = -50 + Math.cos(a) * 160;
						const hy = shoulderY + 8 + Math.sin(a) * 160;
						return <Phone x={hx} y={hy} w={26} flash={fl} screen={false} rot={ip(up, [0, 1], [0, -20])} />;
					})()}
					<Limb x={52} y={shoulderY + 8} len={150} w={26} a={-6} c={sh} />
				</g>
			) : (
				<g>
					<Limb x={50} y={shoulderY + 8} len={150} w={26} a={walking ? sw * 16 : p.kind === 'scarf' ? ip(up, [0, 1], [-8, 160]) : armA * -1} c={sh} />
					{p.kind === 'scarf' ? <Limb x={-50} y={shoulderY + 8} len={150} w={26} a={walking ? -sw * 16 : ip(up, [0, 1], [8, -160])} c={sh} /> : null}
					{up > 0.05
						? (() => {
								const a = ((-armA + 90) * Math.PI) / 180;
								const hx = 50 + Math.cos(a) * 160;
								const hy = shoulderY + 8 + Math.sin(a) * 160;
								const px = p.kind === 'scarf' ? 0 : hx;
								const pyy = p.kind === 'scarf' ? shoulderY - 160 : hy - 30;
								return <Phone x={px} y={pyy} w={p.kind === 'child' ? 34 : 40} flash={fl} />;
							})()
						: null}
				</g>
			)}
			{/* kenar ışığı (güneş solda) */}
			<path d={`M-58,${shoulderY + 8} L-54,${hipY + 18}`} stroke="#FFD8A0" strokeOpacity={0.35} strokeWidth={4} />
		</g>
	);
};
