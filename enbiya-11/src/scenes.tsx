import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {
	Ambulance,
	Badge,
	C,
	Car,
	FONT,
	Horn,
	Note,
	PIXEL,
	Road,
	Smoke,
	Star,
	StolenStar,
	Wreck,
	fade,
	ip,
	kf,
	pop,
} from './lib';
import score from './score.json';

const W = 1080;
const H = 1920;
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, ...style}}>
		{children}
	</svg>
);

/* ---------------- shared bits ---------------- */

const Stamp: React.FC<{t: number; t0: number; x?: number; y?: number}> = ({t, t0, x = 540, y = 980}) => {
	if (t < t0) return null;
	const k = ip(t, [t0, t0 + 0.14], [0, 1], Easing.in(Easing.quad));
	const s = 3 - 2 * k;
	return (
		<g transform={`translate(${x},${y}) rotate(-12) scale(${s})`} opacity={Math.min(1, k * 1.4)}>
			<rect x={-230} y={-82} width={460} height={164} rx={18} fill="rgba(255,255,255,0.15)" stroke="#C3141C" strokeWidth={14} />
			<rect x={-212} y={-64} width={424} height={128} rx={10} fill="none" stroke="#C3141C" strokeWidth={5} />
			<text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={118} fill="#C3141C" letterSpacing={10}>
				PERT
			</text>
		</g>
	);
};

const Person: React.FC<{x: number; y: number; rot?: number; o?: number}> = ({x, y, rot = 0, o = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`} opacity={o}>
		<ellipse cx={4} cy={8} rx={40} ry={22} fill="rgba(0,0,0,0.2)" />
		<ellipse cx={0} cy={0} rx={40} ry={22} fill="#2E3A40" />
		<circle cx={0} cy={0} r={18} fill="#1F282D" />
	</g>
);

/* crash set: road curving right, barrier at outside of curve */
const CurveRoad: React.FC<{shake?: number}> = () => (
	<g>
		<rect width={W} height={H} fill={C.verge} />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<g key={i}>
				<circle cx={140 + (i % 2) * 40} cy={1100 + i * 150} r={44} fill="#8DA66E" />
				<circle cx={950 - (i % 2) * 30} cy={1050 + i * 160} r={44} fill="#7C9A5E" />
			</g>
		))}
		<path d="M540,2000 L540,900 Q540,560 1000,560 L1300,560" fill="none" stroke={C.asphalt} strokeWidth={470} />
		<path d="M540,2000 L540,900 Q540,560 1000,560 L1300,560" fill="none" stroke={C.line} strokeWidth={10} strokeDasharray="110 110" />
		<path d="M300,2000 L300,900 Q300,320 1000,320 L1300,320" fill="none" stroke="#9aa1a8" strokeWidth={26} />
		<path d="M300,2000 L300,900 Q300,320 1000,320 L1300,320" fill="none" stroke="#D7262E" strokeWidth={16} strokeDasharray="40 40" />
		<path d="M300,2000 L300,900 Q300,320 1000,320 L1300,320" fill="none" stroke="#fff" strokeWidth={16} strokeDasharray="40 40" strokeDashoffset={40} />
	</g>
);

const BURST = new Array(7).fill(0).map((_, i) => {
	const a = -Math.PI / 2 + (i - 3) * 0.42;
	const d = 260 + random('bd' + i) * 120;
	return {dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8};
});
export const CRASH_AT = {x: 470, y: 470};
const CRASH_OFF = 480;
export const HangingStars: React.FC<{t: number; k?: number; o?: number; cx?: number; cy?: number}> = ({t, k = 1, o = 1, cx = CRASH_AT.x, cy = CRASH_AT.y}) => (
	<g opacity={o}>
		{BURST.map((b, i) => (
			<Star key={i} x={cx + b.dx * k} y={cy + b.dy * k + Math.sin(t * 2 + i) * 8 * k} r={26} rot={k * 300 + i * 20} />
		))}
	</g>
);

const CrashSet: React.FC<{t: number; hook?: boolean}> = ({t, hook}) => {
	// t: local. hook=true -> final state from start
	const impact = hook ? -10 : 0.9;
	const carY = hook ? 0 : kf(t, [[0, 1500], [0.5, 1100], [0.9, CRASH_AT.y]], Easing.in(Easing.quad));
	const crashed = t >= impact;
	const sh = !hook && t > impact && t < impact + 0.5 ? (random('sh' + Math.floor(t * 30)) - 0.5) * 40 * (1 - (t - impact) / 0.5) : 0;
	const burst = hook ? 0 : ip(t, [impact, impact + 0.8], [0, 1], Easing.out(Easing.cubic));
	const flash = !hook ? ip(t, [impact, impact + 0.2], [0.7, 0]) * (t >= impact ? 1 : 0) : 0;
	return (
		<g transform={`translate(${sh},${sh * 0.6})`}>
			<rect width={W} height={H} fill={C.verge} />
			{[0, 1, 2, 3].map((i) => (
				<circle key={i} cx={160 + i * 260} cy={330 + (i % 2) * 90} r={46} fill={i % 2 ? '#7C9A5E' : '#8DA66E'} />
			))}
			<g transform={`translate(0,${CRASH_OFF})`}>
			<CurveRoad />
			{crashed ? (
				<>
					<Smoke x={CRASH_AT.x} y={CRASH_AT.y - 40} t={t} />
					<Wreck x={CRASH_AT.x} y={CRASH_AT.y} rot={-14} s={1.15} airbag={hook ? 0 : ip(t, [impact + 0.05, impact + 0.3], [0, 1], Easing.out(Easing.back(2)))} />
				</>
			) : (
				<Car x={540 - ip(t, [0.5, 0.9], [0, 70])} y={carY} rot={-ip(t, [0.5, 0.9], [0, 10])} color={C.red} />
			)}
			{!hook && crashed ? <HangingStars t={t} k={burst} /> : null}
			{!hook && t > impact + 1.1 ? (
				<Person x={ip(t, [impact + 1.1, impact + 2.0], [CRASH_AT.x + 80, CRASH_AT.x + 240])} y={ip(t, [impact + 1.1, impact + 2.0], [CRASH_AT.y + 60, CRASH_AT.y + 220])} rot={30} />
			) : null}
			</g>
			<Stamp t={t} t0={hook ? 0.3 : impact + 0.5} x={540} y={CRASH_AT.y + CRASH_OFF + 290} />
			{flash > 0 ? <rect width={W} height={H} fill="#fff" opacity={flash} /> : null}
		</g>
	);
};

/* ---------------- 1 hook ---------------- */
export const Hook: React.FC<{t: number}> = ({t}) => {
	const rw = ip(t, [2.3, 2.5], [0, 1]);
	const jit = rw > 0 ? (random('j' + Math.floor(t * 30)) - 0.5) * 30 : 0;
	return (
		<>
			<Svg style={{filter: rw > 0 ? `saturate(${1 - rw * 0.7}) contrast(1.1)` : undefined}}>
				<g transform={`translate(${jit},0) translate(470,1000) scale(${1.3 - ip(t, [0, 2.3], [0, 0.08])}) translate(-470,-1000)`}>
					<CrashSet t={t} hook />
				</g>
				{rw > 0 ? (
					<g opacity={rw}>
						{new Array(24).fill(0).map((_, i) => (
							<rect key={i} x={0} y={((i * 80 + t * 2400) % 1920) - 10} width={W} height={6} fill="#fff" opacity={0.25} />
						))}
						<g transform="translate(540,1250)">
							<rect x={-170} y={-90} width={340} height={180} rx={30} fill="rgba(0,0,0,0.55)" />
							<path d="M-20,-55 L-20,55 L-110,0 Z M90,-55 L90,55 L0,0 Z" fill="#fff" />
						</g>
					</g>
				) : null}
			</Svg>
		</>
	);
};

/* ---------------- 2 arcade ---------------- */
const ARC_PASS = [0.9, 1.9, 2.9];
export const Arcade: React.FC<{t: number}> = ({t}) => {
	const redX = kf(t, [[0, 540], [0.45, 760], [1.3, 760], [1.6, 320], [2.3, 320], [2.6, 540], [4, 540]], Easing.inOut(Easing.quad));
	const redY = 1300;
	const trafficY = (tp: number) => redY + (t - tp) * 1100;
	const cars: {x: number; tp: number; c: string}[] = [
		{x: 540, tp: 0.9, c: '#2BD9FE'},
		{x: 320, tp: 0.95, c: '#FFD23F'},
		{x: 760, tp: 1.9, c: '#7CFF6B'},
		{x: 540, tp: 1.95, c: '#FF6BD6'},
		{x: 320, tp: 2.9, c: '#2BD9FE'},
		{x: 760, tp: 2.95, c: '#FFD23F'},
	];
	const scroll = t * 1400;
	const passes = ARC_PASS.filter((p) => t >= p).length;
	return (
		<Svg>
			<rect width={W} height={H} fill="#0C0A24" />
			{new Array(30).fill(0).map((_, i) => (
				<rect key={i} x={0} y={i * 64 + ((scroll * 0.3) % 64)} width={W} height={2} fill="#2a1f5e" />
			))}
			<rect x={200} y={0} width={680} height={H} fill="#17143A" />
			<rect x={196} y={0} width={10} height={H} fill="#FF3DD2" />
			<rect x={874} y={0} width={10} height={H} fill="#FF3DD2" />
			{[430, 650].map((lx) => (
				<g key={lx}>
					{new Array(12).fill(0).map((_, j) => (
						<rect key={j} x={lx - 6} y={j * 200 - 200 + (scroll % 200)} width={12} height={100} fill="#2BD9FE" />
					))}
				</g>
			))}
			<g shapeRendering="crispEdges">
				{cars.map((c, i) => (
					<Car key={i} x={c.x} y={trafficY(c.tp)} color={c.c} />
				))}
				<Car x={redX} y={redY} color={C.red} rot={(redX - kf(t - 0.05, [[0, 540], [0.45, 760], [1.3, 760], [1.6, 320], [2.3, 320], [2.6, 540], [4, 540]])) * 0.6} />
			</g>
			{ARC_PASS.map((p, i) =>
				t > p && t < p + 0.9 ? (
					<text
						key={i}
						x={redX}
						y={redY - 140 - (t - p) * 160}
						textAnchor="middle"
						fontFamily={PIXEL}
						fontSize={52}
						fill="#FFE14D"
						stroke="#000"
						strokeWidth={4}
						paintOrder="stroke"
						opacity={1 - ip(t, [p + 0.6, p + 0.9], [0, 1])}
					>
						+100
					</text>
				) : null,
			)}
			{passes > 0 ? (
				<g transform={`translate(540,1640) scale(${0.9 + 0.25 * pop(t, ARC_PASS[passes - 1], 0.3)})`}>
					<rect x={-330} y={-60} width={660} height={96} fill="#000" stroke="#FF3DD2" strokeWidth={6} />
					<text x={0} y={10} textAnchor="middle" fontFamily={PIXEL} fontSize={40} fill="#FF3DD2">
						MAKAS COMBO ×{passes}
					</text>
				</g>
			) : null}
			{/* HUD */}
			<g fontFamily={PIXEL}>
				<text x={90} y={430} fontSize={34} fill="#FF4D4D" opacity={Math.floor(t * 3) % 2 ? 1 : 0.35}>
					1UP
				</text>
				<text x={90} y={480} fontSize={30} fill="#fff">
					SKOR
				</text>
				<text x={90} y={525} fontSize={34} fill="#FFE14D">
					{String(passes * 100).padStart(6, '0')}
				</text>
				<text x={990} y={430} fontSize={30} fill="#2BD9FE" textAnchor="end">
					HIGH SCORE
				</text>
				<text x={990} y={480} fontSize={34} fill="#fff" textAnchor="end">
					009900
				</text>
			</g>
			{new Array(240).fill(0).map((_, i) => (
				<rect key={i} x={0} y={i * 8} width={W} height={2} fill="#000" opacity={0.18} />
			))}
		</Svg>
	);
};

/* ---------------- 3 crack ---------------- */
const CRACKS = new Array(11).fill(0).map((_, i) => {
	const a = (i / 11) * Math.PI * 2 + random('ca' + i) * 0.4;
	let d = 'M540,980';
	let x = 540;
	let y = 980;
	for (let s = 0; s < 6; s++) {
		const len = 90 + random('cl' + i + s) * 120;
		const aa = a + (random('cj' + i + s) - 0.5) * 0.6;
		x += Math.cos(aa) * len;
		y += Math.sin(aa) * len;
		d += ` L${x.toFixed(0)},${y.toFixed(0)}`;
	}
	return d;
});
export const Crack: React.FC<{t: number}> = ({t}) => {
	if (t < 0.6) {
		const k = ip(t, [0, 0.12], [0, 1]);
		return (
			<>
				<Arcade t={3.98} />
				<Svg>
					<rect width={W} height={H} fill="#fff" opacity={ip(t, [0, 0.15], [0.8, 0])} />
					<g opacity={k}>
						{CRACKS.map((d, i) => (
							<g key={i}>
								<path d={d} stroke="#000" strokeWidth={9} fill="none" opacity={0.6} />
								<path d={d} stroke="#fff" strokeWidth={4} fill="none" />
							</g>
						))}
						{[120, 260, 420].map((r) => (
							<circle key={r} cx={540} cy={980} r={r} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="60 90" opacity={0.8} />
						))}
					</g>
				</Svg>
			</>
		);
	}
	if (t < 0.9) return <Svg><rect width={W} height={H} fill="#000" /></Svg>;
	const tt = t - 0.9;
	const o = ip(tt, [0, 0.4], [0, 1]);
	return (
		<Svg style={{opacity: o}}>
			<Road x0={260} x1={820} scroll={tt * 260} lanes={[{x: 540, kind: 'double'}]}>
				<Car x={400} y={600 + tt * 300} rot={180} color={C.teal} />
				<Car x={680} y={1150} color={C.red} />
				<Car x={680} y={1500 + tt * 30} color={C.gray} />
				<Car x={400} y={1400 + tt * 300} rot={180} color={C.ochre} />
			</Road>
		</Svg>
	);
};

/* ---------------- 4 overtake ---------------- */
export const Overtake: React.FC<{t: number}> = ({t}) => {
	const redX = kf(t, [[0, 680], [1.0, 680], [1.9, 400], [3.2, 400], [4.1, 680]]);
	const redY = kf(t, [[0, 1300], [1.0, 1250], [3.2, 820], [4.1, 760], [6, 760]]);
	const slowY = kf(t, [[0, 1000], [6, 1350]], (x) => x);
	const blueY = kf(t, [[0, -300], [2.6, 520], [3.2, 760], [6, 1500]], (x) => x);
	const blueX = kf(t, [[0, 400], [2.4, 400], [3.1, 205], [6, 190]]);
	const blueRot = 180 + kf(t, [[2.4, 0], [3.1, -28], [6, -22]]);
	const flash = t > 2.1 && t < 3.0 ? (Math.floor(t * 8) % 2 ? 1 : 0.3) : 0;
	const warn = fade(t, 3.6, 6.0, 0.2);
	const note = t > 4.5 ? ip(t, [4.5, 5.3], [0.8, 1.35], Easing.out(Easing.back(2))) : 0;
	return (
		<Svg>
			<Road x0={260} x1={820} scroll={t * 340} lanes={[{x: 540, kind: 'double'}]}>
				<Car x={680} y={slowY} color={C.gray} />
				<Car x={blueX} y={blueY} rot={blueRot} color={C.blue} lights={flash} />
				<Car x={redX} y={redY} rot={(redX - kf(t - 0.08, [[0, 680], [1.0, 680], [1.9, 400], [3.2, 400], [4.1, 680]])) * 0.35} color={C.red} />
				<StolenStar t={t} t0={3.3} x={blueX} y={blueY - 150} plus="+200" />
				<Horn t={t} t0={2.3} x={blueX + 60} y={blueY + 40} />
				<Horn t={t} t0={2.6} x={blueX + 60} y={blueY + 40} />
				<Badge x={redX} y={redY - 190} text="!" color={C.yellow} s={pop(t, 3.6)} o={warn} />
				{note > 0 ? <Note x={redX + 110} y={redY + 20} s={note} rot={Math.sin(t * 10) * 10} /> : null}
				<g opacity={ip(t, [0.6, 1.0], [0, 1]) * ip(t, [2.6, 3.0], [1, 0])}>
					<rect x={560} y={1000} width={250} height={64} rx={14} fill={C.green} />
					<text x={685} y={1043} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cream}>
						ÇİFT ÇİZGİ
					</text>
				</g>
			</Road>
		</Svg>
	);
};

/* ---------------- 5 junction ---------------- */
const Anger: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[0, 90, 180, 270].map((a) => (
			<path key={a} transform={`rotate(${a})`} d="M8,-30 Q2,-12 14,-8 Q24,-4 30,-10" stroke="#E0262E" strokeWidth={9} fill="none" strokeLinecap="round" />
		))}
	</g>
);
const TrafficLight: React.FC<{x: number; y: number; t: number; red: boolean}> = ({x, y, t, red}) => {
	const blink = red ? (Math.floor(t * 4) % 2 ? 1 : 0.45) : 0;
	return (
		<g transform={`translate(${x},${y})`}>
			<rect x={-8} y={60} width={16} height={180} fill="#3a3f44" />
			<rect x={-48} y={-130} width={96} height={200} rx={20} fill="#22272b" />
			<circle cx={0} cy={-88} r={26} fill="#FF2D2D" opacity={red ? blink : 0.22} />
			<circle cx={0} cy={-30} r={26} fill="#FFC22D" opacity={0.22} />
			<circle cx={0} cy={28} r={26} fill="#33D17A" opacity={red ? 0.22 : 1} />
			{red ? <circle cx={0} cy={-88} r={60} fill="#FF2D2D" opacity={blink * 0.25} /> : null}
		</g>
	);
};
const QUEUE = [760, 1000, 1240, 1480];
export const Junction: React.FC<{t: number}> = ({t}) => {
	const redX = kf(t, [[0, 640], [1.4, 640], [2.4, 420]]);
	const redY = kf(t, [[0, 1900], [1.4, 860], [2.4, 520]], Easing.out(Easing.quad));
	const red = t > 3.3;
	const warn = fade(t, 3.6, 6.0, 0.2);
	const note = t > 4.4 ? ip(t, [4.4, 5.2], [1.35, 1.7], Easing.out(Easing.back(2))) : 0;
	return (
		<Svg>
			<Road x0={300} x1={780} scroll={0} lanes={[{x: 540, kind: 'solid'}]} trees>
				<rect x={300} y={300} width={480} height={16} fill={C.line} />
				{[1150, 1650].map((y) => (
					<path key={y} d={`M420,${y} l0,-110 l-40,0 l60,-70 l60,70 l-40,0 l0,110 Z`} transform={`rotate(-30 420 ${y - 60})`} fill={C.line} opacity={0.85} />
				))}
				<text x={420} y={1830} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.line} opacity={0.85}>
					SOLA DÖNÜŞ
				</text>
				{QUEUE.map((y, i) => (
					<g key={i}>
						<Car x={420} y={y} color={[C.blue, C.teal, C.ochre, C.gray][i]} brake={1} />
						<StolenStar t={t} t0={2.7 + i * 0.15} x={420} y={y - 130} plus={i === 0 ? '+300' : undefined} />
						{t > 2.5 + i * 0.12 ? <Anger x={520} y={y - 60} s={pop(t, 2.5 + i * 0.12) * (1 + Math.sin(t * 12 + i) * 0.08)} /> : null}
						<Horn t={t} t0={3.4 + i * 0.25} x={480} y={y - 60} />
					</g>
				))}
				<Car x={redX} y={redY} rot={(redX - kf(t - 0.08, [[0, 640], [1.4, 640], [2.4, 420]])) * 0.4} color={C.red} />
				<Badge x={redX + 150} y={redY - 40} text="!!" color="#F28C28" s={pop(t, 3.6)} o={warn} />
				{note > 0 ? <Note x={redX - 120} y={redY + 60} s={note} rot={Math.sin(t * 12) * 12} /> : null}
			</Road>
			<TrafficLight x={170} y={560} t={t} red={red} />
		</Svg>
	);
};

/* ---------------- 6 ambulance ---------------- */
const AMB_CARS = [
	{lane: 0, y: 560, c: C.blue},
	{lane: 2, y: 640, c: C.ochre},
	{lane: 0, y: 980, c: C.teal},
	{lane: 2, y: 1060, c: C.gray},
	{lane: 1, y: 1300, c: '#6B5CA5'},
	{lane: 0, y: 1500, c: C.ochre},
	{lane: 2, y: 1540, c: C.blue},
];
const LX = [330, 540, 750];
export const ambRed = (t: number) => ({x: 540, y: kf(t, [[0, 820], [8, 760]], (x) => x)});
export const Ambul: React.FC<{t: number}> = ({t}) => {
	const zip = (y: number) => ip(t, [0.8 + (1600 - y) / 1600, 1.6 + (1600 - y) / 1600], [0, 1]);
	const ambY = kf(t, [[0, 2150], [2.8, 1220], [8, 1160]], Easing.out(Easing.quad));
	const r = ambRed(t);
	const warn = t > 5 ? (Math.floor(t * 5) % 2 ? 1 : 0.35) : 0;
	const note = t > 6.0 ? ip(t, [6.0, 6.8], [1.7, 2.1], Easing.out(Easing.back(2))) : 0;
	const win = ip(t, [6.0, 6.8], [0, 1]);
	return (
		<Svg>
			<Road
				x0={225}
				x1={855}
				scroll={t * 120}
				lanes={[
					{x: 435, kind: 'dash'},
					{x: 645, kind: 'dash'},
				]}
			>
				{AMB_CARS.map((c, i) => {
					const z = zip(c.y);
					const tx = c.lane === 0 ? 290 : c.lane === 2 ? 790 : i % 2 ? 790 : 290;
					const x = LX[c.lane] + (tx - LX[c.lane]) * z;
					return <Car key={i} x={x} y={c.y + t * 10} rot={(c.lane === 0 || (c.lane === 1 && !(i % 2)) ? -8 : 8) * Math.sin(z * Math.PI)} color={c.c} />;
				})}
				<Ambulance x={540} y={ambY} t={t} />
				<Car x={r.x} y={r.y} color={C.red} />
				<StolenStar t={t} t0={5.2} x={540} y={ambY - 170} label="ZAMAN" plus="+500" />
				{t > 3.8 ? (
					<g transform={`translate(700,${ambY - 120}) scale(${pop(t, 3.8)})`}>
						<path d="M-150,-70 L150,-70 Q170,-70 170,-50 L170,20 Q170,40 150,40 L-40,40 L-90,90 L-80,40 L-150,40 Q-170,40 -170,20 L-170,-50 Q-170,-70 -150,-70 Z" fill="#fff" stroke="#D7262E" strokeWidth={6} />
						<text x={0} y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#D7262E">
							YOL VERİN!
						</text>
					</g>
				) : null}
				<Badge x={r.x - 160} y={r.y - 40} text="!!!" color="#E5383B" s={pop(t, 5)} o={warn} />
				{note > 0 ? (
					<g>
						<Note x={r.x + 130} y={r.y - 30} s={note} rot={Math.sin(t * 14) * 14} />
						<Note x={r.x + 190} y={r.y - 120} s={note * 0.6} rot={-Math.sin(t * 14) * 14} />
					</g>
				) : null}
				{win > 0 ? (
					<g transform={`translate(${r.x - 150},${r.y + 120})`} opacity={win}>
						<rect x={-50} y={-50} width={100} height={100} rx={14} fill="#fff" stroke="#20262b" strokeWidth={6} />
						<rect x={-38} y={38 - 76 * win} width={76} height={76 * win} fill="#5d7f9a" />
						<path d="M0,-30 L-18,-6 L18,-6 Z" fill="#20262b" />
					</g>
				) : null}
			</Road>
		</Svg>
	);
};

/* ---------------- 7 freeze ---------------- */
const Thumb: React.FC<{x: number; y: number; s: number; kind: number}> = ({x, y, s, kind}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-125} y={-125} width={250} height={250} rx={22} fill={C.asphalt} stroke={C.cream} strokeWidth={8} />
		<g transform="scale(0.55)">
			{kind === 0 ? (
				<>
					<rect x={-10} y={-220} width={20} height={440} fill={C.yellow} />
					<Car x={-120} y={20} rot={150} color={C.blue} />
					<Car x={90} y={30} color={C.red} />
				</>
			) : kind === 1 ? (
				<>
					<Car x={-90} y={-130} color={C.red} />
					<Car x={-90} y={110} color={C.teal} />
					<Anger x={40} y={70} s={1.4} />
				</>
			) : (
				<>
					<Car x={0} y={-120} color={C.red} />
					<Ambulance x={0} y={140} t={0} />
				</>
			)}
		</g>
		<path d={`M-20,-150 L20,-150 L0,-120 Z`} fill="none" />
	</g>
);
export const Freeze: React.FC<{t: number}> = ({t}) => {
	if (t < 2.5) {
		const r = ambRed(8);
		return (
			<>
				<div style={{position: 'absolute', inset: 0, filter: `grayscale(${ip(t, [0, 0.3], [0, 0.85])}) contrast(1.05)`}}>
					<Ambul t={8} />
				</div>
				<Svg>
					<rect width={W} height={H} fill="#000" opacity={ip(t, [0, 0.3], [0, 0.25])} />
					<g transform={`translate(${r.x},${r.y - 170}) scale(${pop(t, 0.5)}) rotate(-6)`}>
						<path d="M-30,60 L0,20" stroke="#E0A526" strokeWidth={5} />
						<rect x={-130} y={-60} width={260} height={90} rx={14} fill="#B3121A" stroke="#fff" strokeWidth={6} />
						<circle cx={-100} cy={-15} r={10} fill="#fff" />
						<text x={12} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#fff" letterSpacing={4}>
							ZALİM
						</text>
					</g>
					{[0, 1, 2].map((k) => (
						<Thumb key={k} x={220 + k * 320} y={1430} s={pop(t, 0.8 + k * 0.35, 0.3)} kind={k} />
					))}
				</Svg>
			</>
		);
	}
	const tt = t - 2.5;
	const needle = kf(tt, [[0, -100], [1.2, 40], [2.5, 62]], Easing.out(Easing.cubic)) + Math.sin(tt * 30) * 2;
	const signY = kf(tt, [[0, -260], [2.5, 820]], (x) => x);
	return (
		<Svg>
			<Road x0={270} x1={810} scroll={tt * 1500} lanes={[{x: 540, kind: 'dash'}]}>
				<Car x={680} y={1150} color={C.red} />
				<g transform={`translate(${680 - 230},${1000}) scale(${pop(tt, 0.2)})`}>
					<path d="M-170,-70 L170,-70 Q190,-70 190,-50 L190,20 Q190,40 170,40 L120,40 L160,100 L60,40 L-170,40 Q-190,40 -190,20 L-190,-50 Q-190,-70 -170,-70 Z" fill="#fff" stroke="#20262b" strokeWidth={6} />
					<text x={0} y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#20262b">
						Kim soracak?
					</text>
				</g>
				<g transform={`translate(925,${signY})`}>
					<rect x={-7} y={70} width={14} height={260} fill="#6b7178" />
					<g transform="rotate(45)">
						<rect x={-95} y={-95} width={190} height={190} rx={14} fill={C.yellow} stroke="#20262b" strokeWidth={8} />
					</g>
					<path d="M-30,60 L-30,-10 Q-30,-50 20,-50 L20,-75 L60,-35 L20,5 L20,-20 Q0,-20 0,-5 L0,60 Z" fill="#20262b" />
					<rect x={-140} y={150} width={280} height={120} rx={12} fill={C.yellow} stroke="#20262b" strokeWidth={6} />
					<text x={0} y={200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#B3121A">
						SON UYARI
					</text>
					<text x={0} y={244} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#20262b">
						KESKİN VİRAJ
					</text>
				</g>
			</Road>
			<g transform="translate(250,1480)">
				<circle r={150} fill="#1d2226" stroke="#fff" strokeWidth={8} />
				<path d="M-110,60 A125,125 0 1 1 110,60" fill="none" stroke="#3a4148" strokeWidth={26} />
				<path d="M70,-103 A125,125 0 0 1 110,60" fill="none" stroke="#E5383B" strokeWidth={26} />
				<g transform={`rotate(${needle})`}>
					<path d="M-8,0 L0,-118 L8,0 Z" fill="#FF4040" />
				</g>
				<circle r={16} fill="#fff" />
				<text y={95} textAnchor="middle" fontFamily={PIXEL} fontSize={26} fill="#fff">
					{Math.round(ip(needle, [-100, 62], [40, 190], (x) => x))}
				</text>
			</g>
		</Svg>
	);
};

/* ---------------- 8 crash ---------------- */
export const Crash: React.FC<{t: number}> = ({t}) => (
	<Svg>
		<CrashSet t={t} />
	</Svg>
);

/* ---------------- 9 ayet ---------------- */
const LINES = [
	['Biz', 'zulmetmekte', 'olan', 'nice'],
	['memleketleri', 'kırıp', 'geçirdik'],
	['ve', 'onlardan', 'sonra'],
	['başka', 'başka', 'toplumlar'],
	['meydana', 'getirdik.'],
];
export const Ayet: React.FC<{t: number}> = ({t}) => {
	const hl = new Set(score.mealHighlight);
	let idx = 0;
	const lineH = 96;
	const y0 = 760;
	return (
		<>
			<Svg>
				<defs>
					<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={C.cream} />
						<stop offset="1" stopColor={C.cream2} />
					</linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#cg)" />
				<g opacity={0.9}>
					<Smoke x={540} y={1600} t={t + 3} o={0.55} dark={false} />
					<Wreck x={540} y={1660} rot={-14} s={0.85} />
					<HangingStars t={t} k={0.8} cx={540} cy={1640} o={0.85} />
				</g>
			</Svg>
			<div style={{position: 'absolute', left: 80, right: 80, top: 520, textAlign: 'center', opacity: ip(t, [0.3, 0.9], [0, 1])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 11. ÂYET</div>
				<div style={{width: 160, height: 4, background: C.gold, margin: '22px auto 0', borderRadius: 2}} />
			</div>
			{LINES.map((ln, li) => (
				<div
					key={li}
					style={{
						position: 'absolute',
						left: 70,
						right: 70,
						top: y0 + li * lineH,
						textAlign: 'center',
						fontFamily: FONT,
						fontWeight: 800,
						fontSize: 60,
						lineHeight: `${lineH}px`,
						color: C.green,
					}}
				>
					{ln.map((w, wi) => {
						const t0 = 1.6 + idx * 0.24;
						idx++;
						const o = ip(t, [t0, t0 + 0.35], [0, 1]);
						const isH = hl.has(w);
						const u = isH ? ip(t, [5.0, 5.6], [0, 1]) : 0;
						return (
							<span
								key={wi}
								style={{
									display: 'inline-block',
									margin: '0 12px',
									opacity: o,
									transform: `translateY(${(1 - o) * 24}px)`,
									color: isH ? `rgb(${ip(u, [0, 1], [23, 154])},${ip(u, [0, 1], [54, 100])},${ip(u, [0, 1], [46, 8])})` : C.green,
									backgroundImage: isH ? `linear-gradient(${C.gold2}66, ${C.gold2}66)` : undefined,
									backgroundSize: `${u * 100}% 22px`,
									backgroundRepeat: 'no-repeat',
									backgroundPosition: '0 78%',
								}}
							>
								{w}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: y0 + LINES.length * lineH + 30, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.sub, opacity: ip(t, [5.8, 6.3], [0, 1])}}>
				{score.mealRef}
			</div>
		</>
	);
};

/* ---------------- 10 ders ---------------- */
const DQ = [{y: 760}, {y: 980}, {y: 1200}, {y: 1420}];
export const Ders: React.FC<{t: number}> = ({t}) => {
	const flow = ip(t, [3.0, 5.0], [0, 1], Easing.in(Easing.quad)) * 700;
	const starTo = (i: number, t0: number, tx: number, ty: number) => {
		const k = ip(t, [t0, t0 + 0.7], [0, 1], Easing.inOut(Easing.cubic));
		const sx = 540 + (i - 2.5) * 120;
		const sy = 470;
		return {x: sx + (tx - sx) * k, y: sy + (ty - sy) * k - Math.sin(k * Math.PI) * 120, k};
	};
	const ambY = kf(t, [[0, 1350], [0.9, 1350], [2.2, -400]], Easing.in(Easing.cubic));
	const blueBack = ip(t, [2.6, 3.4], [0, 1]);
	const blueX = 860 + (660 - 860) * blueBack;
	const blueRot = 25 * (1 - blueBack);
	return (
		<Svg>
			<Road x0={300} x1={780} scroll={flow * 0.6} lanes={[{x: 540, kind: 'dash'}]}>
				<Smoke x={150} y={1580} t={t} n={5} o={0.5} dark={false} />
				<Wreck x={150} y={1640} rot={-14} s={0.7} />
				{DQ.map((q, i) => {
					const al = ip(t, [1.8 + i * 0.12, 2.7 + i * 0.12], [0, 1]);
					const off = (i % 2 ? 1 : -1) * 40 * (1 - al);
					return <Car key={i} x={420 + off} y={q.y - flow} rot={(i % 2 ? 10 : -10) * (1 - al)} color={[C.blue, C.teal, C.ochre, C.gray][i]} />;
				})}
				<Ambulance x={660} y={ambY} t={t > 0.9 ? t : 0} />
				<Car x={blueX} y={620 - flow} rot={blueRot} color={C.blue} />
				{[0, 1].map((k) => (
					<Car key={k} x={k ? 660 : 420} y={2000 + 260 * k - flow * 0.9} color={k ? '#6B5CA5' : C.teal} />
				))}
				{/* stars returning */}
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const target =
						i === 0
							? {t0: 0.3, x: 660, y: ambY - 160}
							: i < 5
								? {t0: 1.5 + (i - 1) * 0.12, x: 420, y: DQ[i - 1].y - flow - 130}
								: {t0: 2.4, x: blueX, y: 620 - flow - 140};
					const p = starTo(i, target.t0, target.x, target.y);
					const o = i === 0 && ambY < -100 ? 0 : 1;
					return <Star key={i} x={p.k >= 1 ? target.x : p.x} y={p.k >= 1 ? target.y : p.y} r={p.k >= 1 ? 22 : 28} rot={p.k * 360} o={o} />;
				})}
			</Road>
		</Svg>
	);
};

/* ---------------- 11 end ---------------- */
export const End: React.FC<{t: number}> = ({t}) => {
	const look = kf(t, [[0.6, 0], [1.0, 160], [1.4, 160], [1.7, 30]]);
	const px = kf(t, [[1.6, 250], [2.9, 860]], Easing.in(Easing.quad));
	const py = kf(t, [[1.6, 1500], [2.9, 930]], Easing.in(Easing.quad));
	const cream = ip(t, [2.6, 3.3], [0, 1]);
	const logo = ip(t, [3.2, 3.9], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<Svg>
				<Road x0={330} x1={720} scroll={0} lanes={[{x: 525, kind: 'dash'}]}>
					<path d="M720,1250 Q760,900 1100,700" fill="none" stroke={C.asphalt} strokeWidth={170} />
					<Smoke x={170} y={1380} t={t} n={5} o={0.45} dark={false} />
					<Wreck x={170} y={1440} rot={-14} s={0.85} />
					<g transform="translate(905,1180)">
						<rect x={-8} y={40} width={16} height={240} fill="#6b7178" />
						<rect x={-150} y={-110} width={300} height={170} rx={16} fill="#0E6B3E" stroke="#fff" strokeWidth={7} />
						<text x={-40} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#fff">
							ÇIKIŞ
						</text>
						<rect x={52} y={-82} width={80} height={64} rx={8} fill="#fff" />
						<text x={92} y={-34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#0E6B3E">
							12
						</text>
						<path d="M-60,40 L40,-10 L30,-28 L80,-20 L62,26 L52,8 L-48,58 Z" fill="#fff" transform="translate(0,-8)" />
					</g>
					<Person x={px} y={py} rot={look + (t > 1.6 ? 50 : 0)} o={1 - ip(t, [2.7, 3.0], [0, 1])} />
				</Road>
				<rect width={W} height={H} fill={C.cream} opacity={cream} />
			</Svg>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 520,
					textAlign: 'center',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 74,
					color: C.green,
					opacity: fade(t, 2.4, 5.2, 0.4),
					transform: `translateY(${(1 - ip(t, [2.4, 2.9], [0, 1])) * 30}px)`,
				}}
			>
				Devam edecek…
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `scale(${0.8 + 0.2 * logo})`, filter: 'drop-shadow(0 18px 30px rgba(23,54,46,0.25))'}} />
			</div>
		</>
	);
};
