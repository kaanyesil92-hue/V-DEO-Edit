import React from 'react';
import {Easing, interpolate} from 'remotion';

export const W = 1080;
export const H = 1920;

export const C = {
	cream: '#FAF4E4',
	cream2: '#EDE2C8',
	green: '#17362E',
	gold: '#9A6408',
	gold2: '#E0A526',
	sub: '#566B61',
	stone: '#CDBB94',
	stoneD: '#A8946B',
	stoneL: '#E2D4B2',
	stoneLine: '#7D6B4C',
	marble: '#EEE7D8',
	marbleD: '#CFC4AE',
	marbleLine: '#9B8F78',
	mud: '#C49A62',
	mudD: '#A47C48',
	night: '#0F2233',
};

export const FONT = 'Montserrat, sans-serif';

/** clamped interpolate with optional easing */
export const ip = (t: number, a: [number, number], b: [number, number], ease: (n: number) => number = Easing.inOut(Easing.cubic)) =>
	interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** piecewise keyframes: [[t,v],...] eased between */
export const kf = (t: number, keys: [number, number][], ease = Easing.inOut(Easing.cubic)) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		if (t <= keys[i][0]) return ip(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], ease);
	}
	return keys[keys.length - 1][1];
};

export const pop = (t: number, t0: number, dur = 0.35) => ip(t, [t0, t0 + dur], [0, 1], Easing.out(Easing.back(2.0)));

export const fade = (t: number, t0: number, t1: number, f = 0.3) => Math.min(ip(t, [t0, t0 + f], [0, 1]), ip(t, [t1 - f, t1], [1, 0]));

/** a short bright pulse 0→1→0 starting at t0 */
export const pulse = (t: number, t0: number, up = 0.18, down = 0.9) => Math.min(ip(t, [t0, t0 + up], [0, 1]), ip(t, [t0 + up, t0 + up + down], [1, 0]));

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, ...style}}>
		{children}
	</svg>
);

/* ---------------- Meal layout (shared by the echo in scene 3) ---------------- */
export const MEAL_Y0 = 270;
export const MEAL_LH = 80;
export const MEAL_FS = 56;
export const MEAL_LINES = [
	['Biz', 'zulmetmekte', 'olan'],
	['nice', 'memleketleri'],
	['kırıp', 'geçirdik', 've'],
	['onlardan', 'sonra'],
	['başka', 'başka', 'toplumlar'],
	['meydana', 'getirdik.'],
];
export const ECHO_IDX = [8, 9];
export const ECHO_Y = MEAL_Y0 + 3 * MEAL_LH;
/** gold "highlighter" style used for the echo words, both in scene 3 and in the meal */
export const echoStyle = (u: number): React.CSSProperties => ({
	color: `rgb(${ip(u, [0, 1], [23, 154])},${ip(u, [0, 1], [54, 100])},${ip(u, [0, 1], [46, 8])})`,
	backgroundImage: `linear-gradient(${C.gold2}66, ${C.gold2}66)`,
	backgroundSize: `${u * 100}% 22px`,
	backgroundRepeat: 'no-repeat',
	backgroundPosition: '0 78%',
});

/* ---------------- Göbekli Tepe ---------------- */
const RELIEF_FILL = '#DCCBA6';
const RELIEF_LINE = '#8A7652';
const RELIEF_SHADOW = '#9C8761';

const FoxShape: React.FC<{fill: string; stroke: string}> = ({fill, stroke}) => (
	<g fill={fill} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
		<path d="M26,30 C10,26 2,34 0,46 C10,41 18,39 28,37 Z" />
		<line x1={36} y1={40} x2={29} y2={57} strokeWidth={5} />
		<line x1={45} y1={41} x2={42} y2={58} strokeWidth={5} />
		<line x1={60} y1={40} x2={65} y2={57} strokeWidth={5} />
		<line x1={68} y1={38} x2={77} y2={54} strokeWidth={5} />
		<ellipse cx={50} cy={32} rx={26} ry={11} />
		<path d="M70,26 L88,19 L99,27 L86,33 L72,35 Z" />
		<path d="M80,22 L83,9 L88,20 Z" />
		<path d="M86,21 L91,10 L93,23 Z" />
	</g>
);
const BoarShape: React.FC<{fill: string; stroke: string}> = ({fill, stroke}) => (
	<g fill={fill} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
		<rect x={26} y={40} width={7} height={18} rx={2} />
		<rect x={37} y={42} width={7} height={17} rx={2} />
		<rect x={55} y={42} width={7} height={17} rx={2} />
		<rect x={65} y={40} width={7} height={18} rx={2} />
		<path d="M17,27 q-9,-2 -7,7" fill="none" />
		<ellipse cx={46} cy={32} rx={30} ry={16} />
		<path d="M68,21 L97,33 L95,41 L70,45 Z" />
		<path d="M71,22 L75,11 L80,24 Z" />
		<path d="M88,39 q7,-1 6,-9" fill="none" strokeWidth={3} />
		<path d="M24,18 l4,-7 l4,6 l4,-7 l4,6 l4,-7 l4,6 l4,-7 l4,6 l4,-6" fill="none" strokeWidth={2.5} />
	</g>
);
export const Relief: React.FC<{kind: 'fox' | 'boar'; x: number; y: number; s: number; o?: number; flip?: boolean}> = ({kind, x, y, s, o = 1, flip}) => {
	const Shape = kind === 'fox' ? FoxShape : BoarShape;
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} opacity={o}>
			<g transform="translate(2.2,2.2)">
				<Shape fill={RELIEF_SHADOW} stroke={RELIEF_SHADOW} />
			</g>
			<Shape fill={RELIEF_FILL} stroke={RELIEF_LINE} />
		</g>
	);
};

/** T-shaped pillar, origin at the middle of its base. s=1: shaft 52×230, head 150×58. */
export const TPillar: React.FC<{x: number; y: number; s?: number; rot?: number; relief?: 'fox' | 'boar'; reliefO?: number; flip?: boolean; tint?: string}> = ({
	x,
	y,
	s = 1,
	rot = 0,
	relief,
	reliefO = 1,
	flip,
}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
		<path d="M-26,0 L-24,-230 L26,-230 L26,0 Z" fill={C.stone} stroke={C.stoneLine} strokeWidth={3} strokeLinejoin="round" />
		<path d="M12,0 L12,-230 L26,-230 L26,0 Z" fill={C.stoneD} opacity={0.8} />
		<path d="M-48,-230 L-50,-284 L104,-288 L102,-230 Z" fill={C.stone} stroke={C.stoneLine} strokeWidth={3} strokeLinejoin="round" />
		<path d="M-48,-240 L102,-240 L102,-230 L-48,-230 Z" fill={C.stoneD} opacity={0.7} />
		{relief ? <Relief kind={relief} x={-22} y={-150} s={0.44} o={reliefO} /> : null}
	</g>
);

/** night-time close-up pillar used in the hook */
export const BigPillar: React.FC<{reliefO?: number}> = ({reliefO = 1}) => (
	<g>
		<path d="M392,1700 L404,800 L690,800 L704,1700 Z" fill={C.stone} stroke={C.stoneLine} strokeWidth={6} strokeLinejoin="round" />
		<path d="M620,1700 L612,800 L690,800 L704,1700 Z" fill={C.stoneD} opacity={0.85} />
		<path d="M260,800 L250,520 L880,500 L884,800 Z" fill={C.stone} stroke={C.stoneLine} strokeWidth={6} strokeLinejoin="round" />
		<path d="M260,800 L262,752 L884,752 L884,800 Z" fill={C.stoneD} opacity={0.75} />
		<path d="M760,505 L880,500 L884,800 L770,800 Z" fill={C.stoneD} opacity={0.5} />
		{/* weathering lines */}
		<g stroke={C.stoneLine} strokeWidth={3} opacity={0.35} fill="none">
			<path d="M300,600 q60,-12 120,4" />
			<path d="M640,700 q50,10 110,-6" />
			<path d="M430,1520 q40,-10 90,6" />
			<path d="M560,1080 q30,14 60,0" />
		</g>
		<Relief kind="fox" x={420} y={560} s={2.6} o={reliefO} />
		<Relief kind="boar" x={415} y={1100} s={2.5} o={reliefO} />
	</g>
);

/** the "?" name plate on a post. Origin at post foot. */
export const NamePlate: React.FC<{x: number; y: number; s?: number; o?: number; glow?: number; dark?: boolean}> = ({x, y, s = 1, o = 1, glow = 0, dark}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		{glow > 0 ? <ellipse cx={0} cy={-180} rx={210 + glow * 30} ry={130 + glow * 20} fill={C.gold2} opacity={glow * 0.35} /> : null}
		<rect x={-9} y={-150} width={18} height={150} fill={dark ? '#5A4630' : '#7A5C3A'} />
		<rect x={-150} y={-270} width={300} height={140} rx={16} fill={C.cream} stroke={C.gold2} strokeWidth={8} />
		<rect x={-136} y={-256} width={272} height={112} rx={10} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.6} />
		<text x={0} y={-166} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={C.green}>
			?
		</text>
	</g>
);

export const Pyramid: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		<path d="M-130,0 L0,-170 L130,0 Z" fill="#C9A36A" />
		<path d="M0,-170 L130,0 L30,0 Z" fill="#A9844E" />
	</g>
);

/* ---------------- Cross-section structures (origin = middle of base) ---------------- */
export const GobekliRing: React.FC<{b: number; reliefO?: number}> = ({b, reliefO = 1}) => {
	const P: [number, number, 'fox' | 'boar' | undefined][] = [
		[-250, 0.78, undefined],
		[-130, 0.92, undefined],
		[-40, 1.12, 'fox'],
		[90, 1.12, 'boar'],
		[220, 0.92, undefined],
	];
	return (
		<g>
			{[-1, 1].map((d) => (
				<g key={d} transform={`translate(${d * 370},0) scale(${d},1)`}>
					<path d="M-60,0 L-56,-120 L50,-112 L60,0 Z" fill={C.stoneD} stroke={C.stoneLine} strokeWidth={3} />
					{[0, 1, 2, 3].map((r) => (
						<line key={r} x1={-58} y1={-28 - r * 28} x2={56} y2={-26 - r * 28} stroke={C.stoneLine} strokeWidth={2} opacity={0.6} />
					))}
				</g>
			))}
			{P.map(([x, s, rel], i) => {
				const bi = Math.max(0, Math.min(1, b * 5 - i));
				return bi > 0 ? <TPillar key={i} x={x} y={0} s={s} rot={(1 - bi) * -75} relief={rel} reliefO={reliefO} /> : null;
			})}
		</g>
	);
};

const HOUSES: [number, number, number][] = [
	[-330, 150, 110],
	[-150, 170, 140],
	[50, 140, 120],
	[250, 180, 100],
];
export const Kerpic: React.FC<{b: number}> = ({b}) => (
	<g>
		{HOUSES.map(([x, w, h], i) => {
			const bi = Math.max(0, Math.min(1, b * 4 - i));
			if (bi <= 0) return null;
			const sy = Easing.out(Easing.back(1.8))(bi);
			return (
				<g key={i} transform={`translate(${x},0) scale(1,${sy})`}>
					<rect x={-w / 2} y={-h} width={w} height={h} fill={C.mud} stroke={C.mudD} strokeWidth={3} />
					{new Array(Math.floor(h / 22)).fill(0).map((_, r) => (
						<line key={r} x1={-w / 2} y1={-h + 22 * (r + 1)} x2={w / 2} y2={-h + 22 * (r + 1)} stroke={C.mudD} strokeWidth={1.5} opacity={0.6} />
					))}
					<rect x={-w / 2 - 6} y={-h - 10} width={w + 12} height={12} fill={C.mudD} />
					{[-0.3, 0, 0.3].map((f) => (
						<rect key={f} x={f * w - 4} y={-h - 18} width={8} height={10} fill="#6E4E2A" />
					))}
					<rect x={-12} y={-46} width={24} height={46} fill="#5B3F22" rx={3} />
				</g>
			);
		})}
	</g>
);

export const Truva: React.FC<{b: number}> = ({b}) => {
	const sy = Easing.out(Easing.back(1.5))(Math.max(0, Math.min(1, b)));
	if (sy <= 0) return null;
	return (
		<g transform={`scale(1,${sy})`}>
			<path d="M-330,0 L330,0 L290,-150 L-290,-150 Z" fill="#A59372" stroke="#6F6248" strokeWidth={3} />
			{[0, 1, 2, 3, 4].map((r) => (
				<path key={r} d={`M${-326 + r * 8},${-28 - r * 28} L${326 - r * 8},${-28 - r * 28}`} stroke="#6F6248" strokeWidth={2} opacity={0.5} />
			))}
			{new Array(11).fill(0).map((_, i) => (
				<line key={i} x1={-300 + i * 60} y1={-150} x2={-310 + i * 62} y2={0} stroke="#6F6248" strokeWidth={1.5} opacity={0.35} />
			))}
			<rect x={-280} y={-235} width={560} height={85} fill="#B98F5E" stroke="#8C6A40" strokeWidth={3} />
			{new Array(10).fill(0).map((_, i) => (
				<rect key={i} x={-280 + i * 58} y={-255} width={30} height={22} fill="#B98F5E" stroke="#8C6A40" strokeWidth={2} />
			))}
			<rect x={-75} y={-300} width={150} height={300} fill="#A88758" stroke="#6F6248" strokeWidth={3} />
			{[0, 1, 2].map((i) => (
				<rect key={i} x={-75 + i * 55} y={-320} width={40} height={22} fill="#A88758" stroke="#6F6248" strokeWidth={2} />
			))}
			<path d="M-36,0 L-36,-90 Q0,-130 36,-90 L36,0 Z" fill="#3E3122" />
		</g>
	);
};

export const Facade: React.FC<{b: number}> = ({b}) => {
	const sy = Easing.out(Easing.back(1.5))(Math.max(0, Math.min(1, b)));
	if (sy <= 0) return null;
	const col = (x: number, y0: number, y1: number, w: number) => (
		<g key={`${x}-${y0}`}>
			<rect x={x - w / 2} y={y1} width={w} height={y0 - y1} fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
			<rect x={x - w / 2 - 4} y={y1} width={w + 8} height={7} fill={C.marbleD} stroke={C.marbleLine} strokeWidth={1.5} />
			<rect x={x - w / 2 - 4} y={y0 - 7} width={w + 8} height={7} fill={C.marbleD} stroke={C.marbleLine} strokeWidth={1.5} />
		</g>
	);
	return (
		<g transform={`scale(1,${sy})`}>
			{[0, 1, 2].map((i) => (
				<rect key={i} x={-270 + i * 15} y={-10 - i * 10} width={540 - i * 30} height={10} fill={C.marbleD} stroke={C.marbleLine} strokeWidth={1.5} />
			))}
			<rect x={-235} y={-178} width={470} height={148} fill={C.marbleD} />
			{[-150, 0, 150].map((x) => (
				<path key={x} d={`M${x - 30},-30 L${x - 30},-110 Q${x},-140 ${x + 30},-110 L${x + 30},-30 Z`} fill="#4A4136" />
			))}
			{[-225, -185, -110, -70, 70, 110, 185, 225].map((x) => col(x, -30, -165, 18))}
			<rect x={-245} y={-190} width={490} height={25} fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
			<rect x={-200} y={-280} width={400} height={90} fill={C.marbleD} />
			{[-190, -130, -60, 60, 130, 190].map((x) => col(x, -190, -270, 15))}
			<rect x={-210} y={-292} width={420} height={22} fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
			<path d="M-80,-292 L0,-335 L80,-292 Z" fill={C.marble} stroke={C.marbleLine} strokeWidth={2.5} />
			<path d="M-205,-292 Q-160,-318 -115,-292 Z" fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
			<path d="M115,-292 Q160,-318 205,-292 Z" fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
		</g>
	);
};

const BLD: [number, number, number, string][] = [
	[-420, 140, 240, '#8FA3B0'],
	[-270, 120, 330, '#A9B7BF'],
	[-130, 150, 210, '#7E929E'],
	[30, 130, 360, '#9AAAB4'],
	[170, 140, 260, '#B4C0C6'],
	[320, 140, 300, '#8798A4'],
];
export const City: React.FC<{b: number}> = ({b}) => (
	<g>
		<rect x={-560} y={-14} width={1120} height={14} fill="#5C6168" />
		{BLD.map(([x, w, h, c], i) => {
			const bi = Math.max(0, Math.min(1, b * 6 - i));
			if (bi <= 0) return null;
			const sy = Easing.out(Easing.back(1.5))(bi);
			return (
				<g key={i} transform={`translate(${x},-14) scale(1,${sy})`}>
					<rect x={-w / 2} y={-h} width={w} height={h} fill={c} stroke="#5F6E78" strokeWidth={3} />
					{new Array(Math.floor((h - 30) / 40)).fill(0).map((_, r) =>
						[0, 1, 2].map((k) => <rect key={`${r}-${k}`} x={-w / 2 + 16 + k * ((w - 32) / 3)} y={-h + 20 + r * 40} width={(w - 32) / 3 - 12} height={20} fill="#E8EEF0" opacity={0.75} />),
					)}
				</g>
			);
		})}
	</g>
);

/** warning mark in the material of each era. kind 0..4. Origin = base of the mark. */
export const WarnMark: React.FC<{kind: number; x: number; y: number; o?: number; flash?: number; s?: number}> = ({kind, x, y, o = 1, flash = 0, s = 1}) => {
	const mat = [
		{slab: '#9C8B6C', tri: '#B9A884', line: '#5E5038'},
		{slab: '#A47C48', tri: '#D8B070', line: '#5B3F22'},
		{slab: '#8E7F62', tri: '#C2B391', line: '#4E4434'},
		{slab: '#D9D0BD', tri: '#F2ECDF', line: '#8A7E66'},
		{slab: '#6C7378', tri: '#F2C230', line: '#2B2B2B'},
	][kind];
	return (
		<g transform={`translate(${x},${y}) scale(${s * (1 + flash * 0.25)})`} opacity={Math.min(1, o + flash)}>
			{flash > 0 ? <circle cx={0} cy={-70} r={70 + flash * 20} fill={C.gold2} opacity={flash * 0.45} /> : null}
			{kind === 4 ? <rect x={-5} y={-60} width={10} height={60} fill="#6C7378" /> : <rect x={-48} y={-112} width={96} height={112} rx={kind === 0 ? 26 : 6} fill={mat.slab} />}
			<path d={kind === 4 ? 'M0,-130 L42,-58 L-42,-58 Z' : 'M0,-98 L34,-30 L-34,-30 Z'} fill={mat.tri} stroke={mat.line} strokeWidth={5} strokeLinejoin="round" />
			<text x={0} y={kind === 4 ? -68 : -40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={kind === 4 ? 46 : 40} fill={mat.line}>
				!
			</text>
		</g>
	);
};

/** a nameless ancient city: colonnade with broken columns. Origin = middle of base. */
const RCOLS: [number, number][] = [
	[-270, 250],
	[-200, 250],
	[-130, 130],
	[-60, 250],
	[10, 250],
	[80, 70],
	[150, 250],
	[220, 170],
	[280, 230],
];
export const Ruins: React.FC<{b: number}> = ({b}) => {
	const sy = Easing.out(Easing.back(1.5))(Math.max(0, Math.min(1, b)));
	if (sy <= 0) return null;
	const M = '#E6DCC6';
	const L = '#9B8F78';
	return (
		<g transform={`scale(1,${sy})`}>
			<rect x={-310} y={-12} width={620} height={12} fill={C.marbleD} stroke={L} strokeWidth={2} />
			<rect x={-295} y={-24} width={590} height={12} fill={C.marbleD} stroke={L} strokeWidth={2} />
			{RCOLS.map(([x, h]) => (
				<g key={x}>
					<rect x={x - 13} y={-24 - h} width={26} height={h} fill={M} stroke={L} strokeWidth={2} />
					{h >= 230 ? <rect x={x - 19} y={-24 - h - 8} width={38} height={9} fill={C.marbleD} stroke={L} strokeWidth={1.5} /> : <path d={`M${x - 13},${-24 - h} l8,-9 l7,7 l6,-10 l5,12 Z`} fill={M} stroke={L} strokeWidth={1.5} />}
				</g>
			))}
			<rect x={-284} y={-302} width={98} height={22} fill={M} stroke={L} strokeWidth={2} />
			<rect x={-74} y={-302} width={98} height={22} fill={M} stroke={L} strokeWidth={2} />
			<g transform="translate(70,-36) rotate(-8)">
				<rect x={-34} y={-12} width={68} height={24} rx={4} fill={M} stroke={L} strokeWidth={2} />
			</g>
			<path d="M170,-24 L215,-62 L250,-24 Z" fill={M} stroke={L} strokeWidth={2} />
		</g>
	);
};

/** Çatalhöyük: bitişik kerpiç evler, kapı yok; damdaki açıklıktan merdivenle girilir. Origin = middle of base. */
const CATAL: [number, number, number, string][] = [
	[-300, 122, 112, '#C9A06A'],
	[-180, 122, 140, '#BF955E'],
	[-60, 122, 124, '#C79C66'],
	[60, 122, 152, '#BC915B'],
	[180, 122, 118, '#C49A63'],
	[300, 122, 134, '#BF955E'],
];
export const Catal: React.FC<{b?: number}> = () => (
	<g>
		{CATAL.map(([x, w, h, c]) => (
			<g key={x} transform={`translate(${x},0)`}>
				<rect x={-w / 2} y={-h} width={w} height={h} fill={c} stroke={C.mudD} strokeWidth={3} />
				<rect x={-w / 2 - 2} y={-h - 8} width={w + 4} height={10} fill={C.mudD} />
				<rect x={-18} y={-h - 8} width={36} height={8} fill="#4E3720" />
				<line x1={-10} y1={-h - 2} x2={-10} y2={-h - 58} stroke="#6E4E2A" strokeWidth={5} />
				<line x1={10} y1={-h - 2} x2={10} y2={-h - 58} stroke="#6E4E2A" strokeWidth={5} />
				{[0, 1, 2].map((r) => (
					<line key={r} x1={-10} y1={-h - 16 - r * 15} x2={10} y2={-h - 16 - r * 15} stroke="#6E4E2A" strokeWidth={4} />
				))}
			</g>
		))}
	</g>
);

/** Pompeii: Roma evleri ve sütunlu revak. Origin = middle of base. */
export const Pompei: React.FC<{b?: number}> = () => (
	<g>
		{[
			[-230, 200, 190, '#C8664A'],
			[230, 200, 210, '#D7A15A'],
		].map(([x, w, h, c]) => (
			<g key={x as number} transform={`translate(${x},0)`}>
				<rect x={-(w as number) / 2} y={-(h as number)} width={w as number} height={h as number} fill={c as string} stroke="#7A4A33" strokeWidth={3} />
				<path d={`M${-(w as number) / 2 - 14},${-(h as number)} L0,${-(h as number) - 46} L${(w as number) / 2 + 14},${-(h as number)} Z`} fill="#A8452F" stroke="#7A3424" strokeWidth={3} />
				<rect x={-22} y={-74} width={44} height={74} fill="#3E2A20" />
				<rect x={-70} y={-(h as number) + 40} width={34} height={34} fill="#3E2A20" />
				<rect x={36} y={-(h as number) + 40} width={34} height={34} fill="#3E2A20" />
			</g>
		))}
		<rect x={-130} y={-200} width={260} height={18} fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
		{[-110, -55, 0, 55, 110].map((x) => (
			<rect key={x} x={x - 10} y={-182} width={20} height={182} fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
		))}
		<path d="M-140,-200 L0,-246 L140,-200 Z" fill={C.marble} stroke={C.marbleLine} strokeWidth={2} />
	</g>
);
