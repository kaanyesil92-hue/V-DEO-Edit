import React from 'react';
import {Easing, interpolate, random} from 'remotion';

export const C = {
	cream: '#FAF4E4',
	cream2: '#EDE2C8',
	green: '#17362E',
	gold: '#9A6408',
	gold2: '#E0A526',
	sub: '#566B61',
	asphalt: '#4B5056',
	asphalt2: '#41464C',
	line: '#F4F1E8',
	yellow: '#F2C230',
	red: '#D7262E',
	blue: '#2F6FB5',
	gray: '#8C949C',
	teal: '#2E8B7A',
	ochre: '#C98A2B',
	verge: '#E6DDBF',
};

export const FONT = 'Montserrat, sans-serif';
export const PIXEL = '"Press Start 2P", monospace';

/** clamped interpolate with optional easing */
export const ip = (
	t: number,
	a: [number, number],
	b: [number, number],
	ease: (n: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** piecewise keyframes: [[t,v],...] eased between */
export const kf = (t: number, keys: [number, number][], ease = Easing.inOut(Easing.cubic)) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		if (t <= keys[i][0]) return ip(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], ease);
	}
	return keys[keys.length - 1][1];
};

export const pop = (t: number, t0: number, dur = 0.35) =>
	ip(t, [t0, t0 + dur], [0, 1], Easing.out(Easing.back(2.2)));

export const fade = (t: number, t0: number, t1: number, f = 0.3) =>
	Math.min(ip(t, [t0, t0 + f], [0, 1]), ip(t, [t1 - f, t1], [1, 0]));

export const starPath = (r: number, inner = 0.45) => {
	let d = '';
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI / 2 + (i * Math.PI) / 5;
		const rr = i % 2 === 0 ? r : r * inner;
		d += `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`;
	}
	return d + 'Z';
};

export const Star: React.FC<{x: number; y: number; r?: number; rot?: number; o?: number; color?: string}> = ({
	x,
	y,
	r = 26,
	rot = 0,
	o = 1,
	color = C.gold2,
}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`} opacity={o}>
		<path d={starPath(r)} fill={color} stroke="#8A5A06" strokeWidth={r * 0.12} strokeLinejoin="round" />
	</g>
);

/** star that sits above a car then flies away (stolen) at t0 */
export const StolenStar: React.FC<{
	t: number;
	t0: number;
	x: number;
	y: number;
	label?: string;
	plus?: string;
	tx?: number;
	ty?: number;
}> = ({t, t0, x, y, label, plus, tx = 860, ty = 400}) => {
	const k = ip(t, [t0, t0 + 0.9], [0, 1], Easing.in(Easing.cubic));
	const sx = x + (tx - x) * k;
	const sy = y + (ty - y) * k - Math.sin(k * Math.PI) * 140;
	const o = t < t0 ? 1 : ip(t, [t0 + 0.7, t0 + 0.95], [1, 0]);
	const bob = Math.sin(t * 4 + x) * 5;
	const pk = ip(t, [t0 + 0.1, t0 + 1.4], [0, 1], Easing.out(Easing.quad));
	return (
		<g>
			<Star x={sx} y={sy + (t < t0 ? bob : 0)} r={28} rot={k * 540} o={o} />
			{label && t < t0 + 0.3 ? (
				<text x={x} y={y - 42} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.green} opacity={o}>
					{label}
				</text>
			) : null}
			{plus && t > t0 ? (
				<text
					x={x}
					y={y - 30 - pk * 90}
					textAnchor="middle"
					fontFamily={PIXEL}
					fontSize={34}
					fill="#9AA1A8"
					stroke="#3a3f44"
					strokeWidth={2}
					opacity={1 - ip(t, [t0 + 1.1, t0 + 1.5], [0, 1])}
				>
					{plus}
				</text>
			) : null}
		</g>
	);
};

/** top-down car pointing up at rot=0 */
export const Car: React.FC<{
	x: number;
	y: number;
	rot?: number;
	color?: string;
	w?: number;
	h?: number;
	lights?: number;
	brake?: number;
	children?: React.ReactNode;
}> = ({x, y, rot = 0, color = C.blue, w = 112, h = 204, lights = 0, brake = 0, children}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`}>
		{lights > 0 ? (
			<g opacity={lights}>
				<path d={`M${-w * 0.32},${-h / 2} L${-w * 1.1},${-h * 2.3} L${w * 0.2},${-h * 2.3} Z`} fill="#FFF6C8" opacity={0.55} />
				<path d={`M${w * 0.32},${-h / 2} L${-w * 0.2},${-h * 2.3} L${w * 1.1},${-h * 2.3} Z`} fill="#FFF6C8" opacity={0.55} />
			</g>
		) : null}
		<rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={w * 0.3} fill="rgba(0,0,0,0.22)" />
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.3} fill={color} />
		<rect x={-w / 2 + 10} y={-h / 2 + h * 0.2} width={w - 20} height={h * 0.2} rx={12} fill="#1E2A33" opacity={0.85} />
		<rect x={-w / 2 + 12} y={-h / 2 + h * 0.42} width={w - 24} height={h * 0.3} rx={14} fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
		<rect x={-w / 2 + 12} y={-h / 2 + h * 0.74} width={w - 24} height={h * 0.13} rx={10} fill="#1E2A33" opacity={0.8} />
		<circle cx={-w * 0.32} cy={-h / 2 + 8} r={8} fill="#FFF3B0" />
		<circle cx={w * 0.32} cy={-h / 2 + 8} r={8} fill="#FFF3B0" />
		<rect x={-w * 0.42} y={h / 2 - 9} width={22} height={7} rx={3} fill={brake ? '#FF3B3B' : '#8E1A1A'} />
		<rect x={w * 0.42 - 22} y={h / 2 - 9} width={22} height={7} rx={3} fill={brake ? '#FF3B3B' : '#8E1A1A'} />
		{children}
	</g>
);

export const Ambulance: React.FC<{x: number; y: number; t: number; rot?: number}> = ({x, y, t, rot = 0}) => {
	const w = 124;
	const h = 250;
	const on = Math.floor(t * 6) % 2 === 0;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot})`}>
			<circle cx={-30} cy={-h / 2 + 46} r={70} fill={on ? '#FF3030' : '#2F7CFF'} opacity={0.22} />
			<circle cx={30} cy={-h / 2 + 46} r={70} fill={on ? '#2F7CFF' : '#FF3030'} opacity={0.22} />
			<rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={26} fill="rgba(0,0,0,0.22)" />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="#F7F7F2" />
			<rect x={-w / 2 + 10} y={-h / 2 + 14} width={w - 20} height={44} rx={12} fill="#1E2A33" opacity={0.85} />
			<rect x={-w / 2} y={-h / 2 + 100} width={w} height={22} fill="#D7262E" />
			<rect x={-34} y={-h / 2 + 64} width={30} height={14} rx={4} fill={on ? '#FF3030' : '#7a1d1d'} />
			<rect x={4} y={-h / 2 + 64} width={30} height={14} rx={4} fill={on ? '#1f3d7a' : '#2F7CFF'} />
			{/* rear window with faint stretcher */}
			<rect x={-w / 2 + 14} y={h / 2 - 70} width={w - 28} height={56} rx={10} fill="#2a3742" />
			<g opacity={0.45}>
				<rect x={-26} y={h / 2 - 64} width={52} height={44} rx={6} fill="#cfd6dc" />
				<circle cx={0} cy={h / 2 - 54} r={8} fill="#cfd6dc" />
			</g>
			<text x={0} y={-h / 2 + 175} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={21} fill="#D7262E" transform={`rotate(180 0 ${-h / 2 + 168})`}>
				AMBULANS
			</text>
		</g>
	);
};

/** crumpled wreck */
export const Wreck: React.FC<{x: number; y: number; rot?: number; s?: number; airbag?: number; color?: string}> = ({x, y, rot = 0, s = 1, airbag = 0, color = C.red}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path
			d="M-56,-40 L-40,-70 L-18,-58 L2,-80 L24,-60 L48,-74 L58,-30 L56,90 Q56,102 40,102 L-40,102 Q-56,102 -56,90 Z"
			fill="rgba(0,0,0,0.25)"
			transform="translate(6,10)"
		/>
		<path d="M-56,-40 L-40,-70 L-18,-58 L2,-80 L24,-60 L48,-74 L58,-30 L56,90 Q56,102 40,102 L-40,102 Q-56,102 -56,90 Z" fill={color} />
		<path d="M-40,-62 L-18,-48 L2,-66 L24,-50 L44,-62" fill="none" stroke="#7d1116" strokeWidth={6} strokeLinejoin="round" />
		<path d="M-44,-20 L44,-24 L40,10 L-40,12 Z" fill="#1E2A33" opacity={0.85} />
		<path d="M-30,-18 L-8,4 M10,-20 L22,6" stroke="#c9d3da" strokeWidth={3} />
		<rect x={-44} y={58} width={88} height={26} rx={9} fill="#1E2A33" opacity={0.8} />
		{airbag > 0 ? <circle cx={-18} cy={-4} r={30 * airbag} fill="#FBFBF7" stroke="#d9d9d0" strokeWidth={3} /> : null}
	</g>
);

export const Smoke: React.FC<{x: number; y: number; t: number; n?: number; o?: number; dark?: boolean}> = ({x, y, t, n = 7, o = 1, dark = true}) => (
	<g opacity={o}>
		{new Array(n).fill(0).map((_, i) => {
			const ph = (t * 0.55 + i / n) % 1;
			const dx = (random('sx' + i) - 0.5) * 60 + Math.sin(ph * 5 + i) * 30;
			return (
				<circle
					key={i}
					cx={x + dx}
					cy={y - ph * 320}
					r={22 + ph * 70}
					fill={dark ? '#5d6166' : '#b9bcbf'}
					opacity={(1 - ph) * 0.55}
				/>
			);
		})}
	</g>
);

export const Badge: React.FC<{x: number; y: number; text: string; color: string; s?: number; o?: number}> = ({x, y, text, color, s = 1, o = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		<path d="M0,-58 L52,34 L-52,34 Z" fill={color} stroke="#2b2b2b" strokeWidth={6} strokeLinejoin="round" />
		<text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={text.length > 2 ? 34 : 46} fill="#1d1d1d">
			{text}
		</text>
	</g>
);

export const Note: React.FC<{x: number; y: number; s: number; o?: number; rot?: number}> = ({x, y, s, o = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`} opacity={o}>
		<circle cx={0} cy={0} r={22} fill="#20262b" stroke="#fff" strokeWidth={5} />
		<text x={0} y={13} textAnchor="middle" fontSize={34} fontFamily={FONT} fontWeight={900} fill="#fff">
			♪
		</text>
	</g>
);

export const Horn: React.FC<{x: number; y: number; t: number; t0: number; flip?: boolean}> = ({x, y, t, t0, flip}) => {
	const k = (t - t0) / 0.6;
	if (k < 0 || k > 1.6) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`} opacity={1 - ip(k, [1, 1.6], [0, 1])}>
			{[0, 1, 2].map((i) => {
				const r = 30 + i * 26 + (k % 1) * 20;
				return <path key={i} d={`M${r * 0.7},${-r * 0.7} A${r},${r} 0 0 1 ${r * 0.7},${r * 0.7}`} fill="none" stroke="#2b2b2b" strokeWidth={8} strokeLinecap="round" />;
			})}
		</g>
	);
};

/** vertical road with lanes; scroll moves markings down */
export const Road: React.FC<{
	x0: number;
	x1: number;
	scroll: number;
	lanes: {x: number; kind: 'dash' | 'double' | 'solid'}[];
	children?: React.ReactNode;
	trees?: boolean;
}> = ({x0, x1, scroll, lanes, children, trees = true}) => {
	const dash = 120;
	const off = scroll % (dash * 2);
	return (
		<g>
			<rect x={0} y={0} width={1080} height={1920} fill={C.verge} />
			{trees
				? new Array(14).fill(0).map((_, i) => {
						const side = i % 2;
						const yy = ((i * 280 + scroll * 1.0) % (14 * 140 + 400)) - 200;
						const xx = side ? x1 + 70 + random('tx' + i) * 60 : x0 - 70 - random('tx' + i) * 60;
						return (
							<g key={i}>
								<circle cx={xx + 8} cy={yy + 10} r={44} fill="rgba(0,0,0,0.12)" />
								<circle cx={xx} cy={yy} r={44} fill={i % 3 ? '#8DA66E' : '#7C9A5E'} />
								<circle cx={xx - 12} cy={yy - 12} r={18} fill="#A6BD86" opacity={0.8} />
							</g>
						);
					})
				: null}
			<rect x={x0} y={0} width={x1 - x0} height={1920} fill={C.asphalt} />
			<rect x={x0} y={0} width={10} height={1920} fill={C.line} />
			<rect x={x1 - 10} y={0} width={10} height={1920} fill={C.line} />
			{lanes.map((l, i) =>
				l.kind === 'double' ? (
					<g key={i}>
						<rect x={l.x - 16} y={0} width={11} height={1920} fill={C.yellow} />
						<rect x={l.x + 5} y={0} width={11} height={1920} fill={C.yellow} />
					</g>
				) : l.kind === 'solid' ? (
					<rect key={i} x={l.x - 5} y={0} width={10} height={1920} fill={C.line} />
				) : (
					<g key={i}>
						{new Array(10).fill(0).map((_, j) => (
							<rect key={j} x={l.x - 5} y={j * dash * 2 - dash * 2 + off} width={10} height={dash} fill={C.line} />
						))}
					</g>
				),
			)}
			{children}
		</g>
	);
};

/** gray "+N" loss text floating up (someone else's loss) */
export const LossText: React.FC<{t: number; t0: number; x: number; y: number; text: string; label?: string}> = ({t, t0, x, y, text, label}) => {
	if (t < t0 - (label ? 1.2 : 0) || t > t0 + 1.5) return null;
	const pk = ip(t, [t0, t0 + 1.3], [0, 1], Easing.out(Easing.quad));
	const o = 1 - ip(t, [t0 + 1.0, t0 + 1.45], [0, 1]);
	return (
		<g opacity={o}>
			{label && t < t0 + 0.35 ? (
				<g opacity={t < t0 ? 1 : 1 - ip(t, [t0, t0 + 0.35], [0, 1])}>
					<rect x={x - 80} y={y - 34} width={160} height={46} rx={12} fill="#fff" stroke={C.green} strokeWidth={4} />
					<text x={x} y={y - 2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.green}>
						{label}
					</text>
				</g>
			) : null}
			{t >= t0 ? (
				<text x={x} y={y - pk * 90} textAnchor="middle" fontFamily={PIXEL} fontSize={36} fill="#9AA1A8" stroke="#2f3438" strokeWidth={3} paintOrder="stroke">
					{text}
				</text>
			) : null}
		</g>
	);
};

/** traffic fine receipt */
export const Makbuz: React.FC<{x: number; y: number; rot?: number; s?: number; o?: number}> = ({x, y, rot = 0, s = 1, o = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
		<rect x={-61} y={-79} width={132} height={172} rx={8} fill="rgba(0,0,0,0.18)" />
		<rect x={-66} y={-86} width={132} height={172} rx={8} fill="#FFFDF4" stroke="#C9BFA6" strokeWidth={3} />
		<path d="M-66,-78 Q-66,-86 -58,-86 L58,-86 Q66,-86 66,-78 L66,-40 L-66,-40 Z" fill="#C3141C" />
		<text x={0} y={-51} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff" letterSpacing={3}>
			CEZA
		</text>
		{[-16, 4, 24, 44].map((yy, i) => (
			<rect key={i} x={-48} y={yy} width={i % 2 ? 66 : 96} height={8} rx={4} fill="#B9B3A3" />
		))}
		<rect x={-48} y={62} width={52} height={14} rx={4} fill="#20262b" />
	</g>
);

/** brick made of a folded receipt */
export const Brick: React.FC<{x: number; y: number; w?: number; h?: number; n?: string; rot?: number; s?: number; o?: number}> = ({
	x,
	y,
	w = 140,
	h = 64,
	n,
	rot = 0,
	s = 1,
	o = 1,
}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
		<rect x={-w / 2 + 4} y={-h / 2 + 5} width={w} height={h} rx={6} fill="rgba(0,0,0,0.22)" />
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#F3EBD6" stroke="#7d1116" strokeWidth={4} />
		<rect x={-w / 2 + 2} y={-h / 2 + 2} width={w * 0.3} height={h - 4} rx={4} fill="#C3141C" />
		{n ? (
			<text x={-w / 2 + w * 0.15 + 2} y={h * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.55} fill="#fff">
				{n}
			</text>
		) : null}
		<text x={w * 0.15} y={h * 0.14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.36} fill="#C3141C" letterSpacing={1}>
			CEZA
		</text>
	</g>
);

/** roadside signs: uyari (yellow diamond), ceza (orange plate), q (red round "?") */
export const RoadSign: React.FC<{x: number; y: number; kind: 'uyari' | 'ceza' | 'q'; s?: number; o?: number}> = ({x, y, kind, s = 1, o = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		<rect x={-8} y={70} width={16} height={190} fill="#6b7178" />
		{kind === 'uyari' ? (
			<>
				<g transform="rotate(45)">
					<rect x={-80} y={-80} width={160} height={160} rx={14} fill={C.yellow} stroke="#20262b" strokeWidth={9} />
				</g>
				<text x={0} y={38} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#20262b">
					!
				</text>
				<rect x={-100} y={132} width={200} height={60} rx={10} fill={C.yellow} stroke="#20262b" strokeWidth={6} />
				<text x={0} y={174} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#20262b">
					UYARI
				</text>
			</>
		) : kind === 'ceza' ? (
			<>
				<rect x={-100} y={-100} width={200} height={170} rx={16} fill="#F28C28" stroke="#20262b" strokeWidth={9} />
				<Makbuz x={0} y={-16} s={0.62} rot={-6} />
				<rect x={-100} y={132} width={200} height={60} rx={10} fill="#F28C28" stroke="#20262b" strokeWidth={6} />
				<text x={0} y={174} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#20262b">
					CEZA
				</text>
			</>
		) : (
			<>
				<circle r={104} fill="#fff" stroke="#20262b" strokeWidth={8} />
				<circle r={88} fill="#C3141C" />
				<text x={0} y={42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill="#fff">
					?
				</text>
			</>
		)}
	</g>
);

/** small yellow UYARI tag shown above a car */
export const UyariTag: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		<rect x={-118} y={-38} width={236} height={76} rx={16} fill={C.yellow} stroke="#20262b" strokeWidth={6} />
		<path d="M-96,22 L-70,-24 L-44,22 Z" fill="#20262b" />
		<text x={-70} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.yellow}>
			!
		</text>
		<text x={26} y={13} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#20262b">
			UYARI
		</text>
	</g>
);

/** YOL HAKKI plate: lit green; at tOff goes dark (gray), then drops and fades */
export const Plate: React.FC<{x: number; y: number; t?: number; tOff?: number; s?: number; o?: number; noFall?: boolean}> = ({
	x,
	y,
	t = 0,
	tOff,
	s = 1,
	o = 1,
	noFall,
}) => {
	const off = tOff !== undefined && t >= tOff ? ip(t, [tOff, tOff + 0.15], [0, 1]) : 0;
	const fall = tOff !== undefined && !noFall ? ip(t, [tOff + 0.3, tOff + 0.95], [0, 1], Easing.in(Easing.quad)) : 0;
	if (fall >= 1) return null;
	const flick = tOff !== undefined && t >= tOff && t < tOff + 0.2 ? (Math.floor((t - tOff) * 30) % 2 ? 0.4 : 1) : 1;
	const fill = off > 0.5 ? '#7A8287' : '#23A05A';
	const ink = off > 0.5 ? '#4A5257' : '#fff';
	return (
		<g transform={`translate(${x},${y + fall * 140}) rotate(${fall * 35}) scale(${s})`} opacity={o * (1 - fall) * flick}>
			{off < 0.5 ? <rect x={-122} y={-38} width={244} height={76} rx={18} fill="#23A05A" opacity={0.25} /> : null}
			<rect x={-114} y={-31} width={228} height={62} rx={13} fill={fill} stroke="#fff" strokeWidth={5} />
			<path d="M-87,14 L-87,-4 L-97,-4 L-79,-24 L-61,-4 L-71,-4 L-71,14 Z" fill={ink} />
			<text x={22} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={ink}>
				YOL HAKKI
			</text>
		</g>
	);
};

/** red rubber stamp "VERMEDİ" landing at t0 */
export const Vermedi: React.FC<{x: number; y: number; t: number; t0: number; s?: number}> = ({x, y, t, t0, s = 1}) => {
	if (t < t0) return null;
	const k = ip(t, [t0, t0 + 0.12], [0, 1], Easing.in(Easing.quad));
	const sc = 1.9 - 0.9 * k;
	return (
		<g transform={`translate(${x},${y}) rotate(-12) scale(${sc * s})`} opacity={0.25 + 0.7 * k}>
			<rect x={-150} y={-46} width={300} height={92} rx={12} fill="#fff" fillOpacity={0.55} stroke="#C3141C" strokeWidth={9} />
			<text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#C3141C" letterSpacing={1}>
				VERMEDİ
			</text>
		</g>
	);
};
