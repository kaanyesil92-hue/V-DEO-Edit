import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {
	Ambulance,
	Brick,
	C,
	Car,
	FONT,
	Horn,
	LossText,
	Makbuz,
	Note,
	PIXEL,
	Road,
	RoadSign,
	Smoke,
	UyariTag,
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
const Flash: React.FC<{o: number; color?: string}> = ({o, color = '#fff'}) => (o > 0 ? <rect width={W} height={H} fill={color} opacity={o} /> : null);

/* =========================================================
   1 ARCADE (0–4) + used by CRACK up to 4.35
   ========================================================= */
const ARC_X: [number, number][] = [
	[0, 540],
	[0.3, 760],
	[0.8, 760],
	[1.0, 320],
	[1.5, 320],
	[1.7, 540],
	[2.15, 540],
	[2.3, 760],
	[2.6, 760],
	[2.75, 540],
	[2.9, 540],
];
const ARC_PASS = [0.5, 1.2, 1.9, 2.5];
const ARC_CRASH = 2.9;
const ARC_CARS = [
	{x: 540, tp: 0.5, c: '#2BD9FE'},
	{x: 320, tp: 0.55, c: '#FFD23F'},
	{x: 540, tp: 1.2, c: '#7CFF6B'},
	{x: 760, tp: 1.25, c: '#FF6BD6'},
	{x: 760, tp: 1.9, c: '#2BD9FE'},
	{x: 320, tp: 1.95, c: '#FFD23F'},
	{x: 540, tp: 2.5, c: '#7CFF6B'},
	{x: 320, tp: 2.55, c: '#FF6BD6'},
	{x: 540, tp: 3.085, c: '#FF8A3D'},
];
const PIX = new Array(26).fill(0).map((_, i) => ({
	a: random('pa' + i) * Math.PI * 2,
	d: 80 + random('pd' + i) * 260,
	s: 16 + Math.floor(random('ps' + i) * 3) * 10,
	c: ['#FFE14D', '#FF8A3D', '#FF3D3D', '#fff'][i % 4],
}));

export const Arcade: React.FC<{t: number}> = ({t}) => {
	const tm = Math.min(t, ARC_CRASH);
	const crashed = t >= ARC_CRASH;
	const redX = kf(tm, ARC_X, Easing.inOut(Easing.quad));
	const redY = 1300;
	const trafficY = (tp: number) => redY + (tm - tp) * 1100;
	const scroll = tm * 1400;
	const passes = ARC_PASS.filter((p) => t >= p).length;
	const reset = t >= 4.0;
	const scoreVal = reset ? 0 : passes * 100;
	const rot = crashed ? 18 : (redX - kf(tm - 0.05, ARC_X, Easing.inOut(Easing.quad))) * 0.6;
	const boom = ip(t, [ARC_CRASH, ARC_CRASH + 0.6], [0, 1], Easing.out(Easing.cubic));
	const go = t >= 3.15 ? pop(t, 3.15, 0.3) : 0;
	const cd = t >= 3.6 ? Math.max(1, 3 - Math.floor((t - 3.6) / 0.35)) : 0;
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
				{ARC_CARS.map((c, i) => (
					<Car key={i} x={c.x} y={trafficY(c.tp)} color={crashed && i === ARC_CARS.length - 1 ? '#6b3a1c' : c.c} rot={crashed && i === ARC_CARS.length - 1 ? -12 : 0} />
				))}
				<Car x={redX} y={redY} color={crashed ? '#5a1010' : C.red} rot={rot} />
				{reset && Math.floor(t * 8) % 2 === 0 ? <Car x={540} y={1560} color={C.red} /> : null}
			</g>
			{crashed && boom < 1
				? PIX.map((p, i) => (
						<rect
							key={i}
							x={redX + Math.cos(p.a) * p.d * boom - p.s / 2}
							y={redY - 110 + Math.sin(p.a) * p.d * boom - p.s / 2}
							width={p.s}
							height={p.s}
							fill={p.c}
							opacity={1 - boom}
						/>
					))
				: null}
			{ARC_PASS.map((p, i) =>
				t > p && t < p + 0.9 && !crashed ? (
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
			{passes > 0 && !crashed ? (
				<g transform={`translate(540,1660) scale(${0.9 + 0.25 * pop(t, ARC_PASS[passes - 1], 0.3)})`}>
					<rect x={-330} y={-60} width={660} height={96} fill="#000" stroke="#FF3DD2" strokeWidth={6} />
					<text x={0} y={10} textAnchor="middle" fontFamily={PIXEL} fontSize={40} fill="#FF3DD2">
						MAKAS COMBO ×{passes}
					</text>
				</g>
			) : null}
			{go > 0 ? (
				<g transform={`translate(540,830) scale(${go})`} fontFamily={PIXEL}>
					<rect x={-380} y={-90} width={760} height={140} fill="#000" stroke="#FF3D3D" strokeWidth={8} />
					<text x={0} y={22} textAnchor="middle" fontSize={78} fill="#FF3D3D">
						GAME OVER
					</text>
				</g>
			) : null}
			{cd > 0 ? (
				<g transform={`translate(540,1100) scale(${pop(t, 3.6, 0.3)})`} fontFamily={PIXEL}>
					<rect x={-300} y={-110} width={600} height={210} fill="#000" stroke="#2BD9FE" strokeWidth={8} />
					<text x={0} y={-18} textAnchor="middle" fontSize={64} fill="#fff" opacity={Math.floor(t * 4) % 2 ? 1 : 0.55}>
						DEVAM?
					</text>
					<text x={0} y={70} textAnchor="middle" fontSize={72} fill="#FFE14D">
						{cd}
					</text>
				</g>
			) : null}
			<g fontFamily={PIXEL}>
				<text x={90} y={430} fontSize={34} fill="#FF4D4D" opacity={Math.floor(t * 3) % 2 ? 1 : 0.35}>
					1UP
				</text>
				<text x={90} y={480} fontSize={30} fill="#fff">
					SKOR
				</text>
				<text x={90} y={525} fontSize={34} fill="#FFE14D">
					{String(scoreVal).padStart(6, '0')}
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

/* =========================================================
   2 CRACK (4–6.5): DEVAM? cracks, real road
   ========================================================= */
const CRK = {x: 540, y: 1080};
const CRACKS = new Array(12).fill(0).map((_, i) => {
	const a = (i / 12) * Math.PI * 2 + random('ca' + i) * 0.4;
	let d = `M${CRK.x},${CRK.y}`;
	let x = CRK.x;
	let y = CRK.y;
	for (let s = 0; s < 7; s++) {
		const len = 90 + random('cl' + i + s) * 130;
		const aa = a + (random('cj' + i + s) - 0.5) * 0.6;
		x += Math.cos(aa) * len;
		y += Math.sin(aa) * len;
		d += ` L${x.toFixed(0)},${y.toFixed(0)}`;
	}
	return d;
});
const ROAD_A = {x0: 180, x1: 700, lane: 440};
const LeftTrees: React.FC<{scroll: number}> = ({scroll}) => (
	<g>
		{new Array(8).fill(0).map((_, i) => {
			const yy = ((i * 300 + scroll) % 2400) - 240;
			const xx = 80 + random('lt' + i) * 30;
			return (
				<g key={i}>
					<circle cx={xx + 8} cy={yy + 10} r={44} fill="rgba(0,0,0,0.12)" />
					<circle cx={xx} cy={yy} r={44} fill={i % 3 ? '#8DA66E' : '#7C9A5E'} />
				</g>
			);
		})}
	</g>
);
const RoadA: React.FC<{scroll: number; children?: React.ReactNode}> = ({scroll, children}) => (
	<Road x0={ROAD_A.x0} x1={ROAD_A.x1} scroll={scroll} lanes={[{x: ROAD_A.lane, kind: 'dash'}]} trees={false}>
		<LeftTrees scroll={scroll} />
		{children}
	</Road>
);

export const Crack: React.FC<{t: number}> = ({t}) => {
	if (t < 0.35) return <Arcade t={4.9 + t} />;
	if (t < 0.95) {
		const k = ip(t, [0.35, 0.45], [0, 1]);
		return (
			<>
				<Arcade t={5.25} />
				<Svg>
					<Flash o={ip(t, [0.35, 0.5], [0.8, 0])} />
					<g opacity={k}>
						{CRACKS.map((d, i) => (
							<g key={i}>
								<path d={d} stroke="#000" strokeWidth={10} fill="none" opacity={0.6} />
								<path d={d} stroke="#fff" strokeWidth={4} fill="none" />
							</g>
						))}
						{[110, 250, 410].map((r) => (
							<circle key={r} cx={CRK.x} cy={CRK.y} r={r} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="60 90" opacity={0.8} />
						))}
					</g>
				</Svg>
			</>
		);
	}
	if (t < 1.25)
		return (
			<Svg>
				<rect width={W} height={H} fill="#000" />
			</Svg>
		);
	const tt = t - 1.25;
	return (
		<Svg style={{opacity: ip(tt, [0, 0.4], [0, 1])}}>
			<RoadA scroll={tt * 500}>
				<Car x={560} y={1350} color={C.red} />
				<Car x={320} y={700 + tt * 500} rot={180} color={C.teal} />
			</RoadA>
		</Svg>
	);
};

/* =========================================================
   3 RULE (6.5–9): UYARI · CEZA · ?
   ========================================================= */
export const Rule: React.FC<{t: number}> = ({t}) => {
	const sc = (1.25 + t) * 500;
	const signs: {k: 'uyari' | 'ceza' | 'q'; y: number; t0: number}[] = [
		{k: 'uyari', y: 640, t0: 0.25},
		{k: 'ceza', y: 1050, t0: 0.9},
		{k: 'q', y: 1460, t0: 1.5},
	];
	return (
		<Svg>
			<RoadA scroll={sc}>
				<Car x={320} y={700 + (t + 1.25) * 500} rot={180} color={C.teal} />
				<Car x={560 + Math.sin(t * 3) * 6} y={1350} color={C.red} />
			</RoadA>
			{signs.map((s, i) => (
				<g key={i}>
					<RoadSign x={890} y={s.y - 90} kind={s.k} s={0.95 * pop(t, s.t0, 0.4)} o={t >= s.t0 ? 1 : 0} />
				</g>
			))}
			{[0, 1].map((i) => (
				<path key={i} d={`M890,${640 + i * 410 + 150} l0,60`} stroke={C.sub} strokeWidth={6} strokeDasharray="10 10" opacity={t > signs[i + 1].t0 ? 0.6 : 0} />
			))}
		</Svg>
	);
};

/* =========================================================
   4 WARN (9–17): overtake (0–4) + queue (4–8)
   ========================================================= */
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
const OT_RX: [number, number][] = [
	[0, 680],
	[0.4, 680],
	[1.0, 400],
	[2.4, 400],
	[3.0, 680],
];
const Overtake: React.FC<{t: number}> = ({t}) => {
	const redX = kf(t, OT_RX);
	const redY = kf(t, [
		[0, 1300],
		[0.4, 1260],
		[2.4, 820],
		[3.0, 760],
		[4, 760],
	]);
	const slowY = kf(t, [[0, 1000], [4, 1250]], (x) => x);
	const blueY = kf(t, [[0, -300], [1.8, 520], [2.4, 760], [4, 1500]], (x) => x);
	const blueX = kf(t, [[0, 400], [1.7, 400], [2.3, 205], [4, 190]]);
	const blueRot = 180 + kf(t, [[1.7, 0], [2.3, -28], [4, -22]]);
	const flash = t > 1.2 && t < 2.0 ? (Math.floor(t * 8) % 2 ? 1 : 0.3) : 0;
	const note = t > 3.2 ? ip(t, [3.2, 3.8], [0.8, 1.3], Easing.out(Easing.back(2))) : 0;
	const sc = t * 340;
	return (
		<Svg>
			<Road x0={260} x1={820} scroll={sc} lanes={[{x: 540, kind: 'double'}]}>
				{/* earlier wrecks on the verges */}
				{[
					{x: 140, off: 300},
					{x: 945, off: 1500},
				].map((w, i) => (
					<g key={i} opacity={0.75}>
						<Wreck x={w.x} y={((sc + w.off) % 2400) - 200} rot={i ? 160 : -20} s={0.6} color="#9AA1A8" />
					</g>
				))}
				<Car x={680} y={slowY} color={C.gray} />
				<Car x={blueX} y={blueY} rot={blueRot} color={C.blue} lights={flash} />
				<Car x={redX} y={redY} rot={(redX - kf(t - 0.08, OT_RX)) * 0.35} color={C.red} />
				<Horn t={t} t0={1.5} x={blueX + 60} y={blueY + 40} />
				<Horn t={t} t0={1.8} x={blueX + 60} y={blueY + 40} />
				<LossText t={t} t0={2.5} x={blueX + 40} y={blueY - 150} text="+200" />
				<UyariTag x={redX} y={redY - 190} s={pop(t, 2.7)} o={fade(t, 2.7, 4.0, 0.2)} />
				{note > 0 ? <Note x={redX + 110} y={redY + 20} s={note} rot={Math.sin(t * 10) * 10} /> : null}
				<g opacity={ip(t, [0.3, 0.6], [0, 1]) * ip(t, [1.6, 1.9], [1, 0])}>
					<rect x={560} y={1000} width={250} height={64} rx={14} fill={C.green} />
					<text x={685} y={1043} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cream}>
						ÇİFT ÇİZGİ
					</text>
				</g>
			</Road>
		</Svg>
	);
};
const QUEUE = [760, 1000, 1240, 1480];
const QR_X: [number, number][] = [
	[0, 640],
	[0.9, 640],
	[1.7, 420],
];
const Queue: React.FC<{t: number}> = ({t}) => {
	const redX = kf(t, QR_X);
	const redY = kf(t, [[0, 1900], [0.9, 860], [1.7, 520]], Easing.out(Easing.quad));
	const red = t > 2.1;
	const note = t > 2.6 ? ip(t, [2.6, 3.2], [1.3, 1.7], Easing.out(Easing.back(2))) : 0;
	return (
		<Svg>
			<Road x0={300} x1={780} scroll={0} lanes={[{x: 540, kind: 'solid'}]}>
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
						{t > 1.5 + i * 0.1 ? <Anger x={520} y={y - 60} s={pop(t, 1.5 + i * 0.1) * (1 + Math.sin(t * 12 + i) * 0.08)} /> : null}
						<Horn t={t} t0={1.9 + i * 0.2} x={480} y={y - 60} />
					</g>
				))}
				<LossText t={t} t0={2.0} x={420} y={QUEUE[1] - 130} text="+300" />
				<Car x={redX} y={redY} rot={(redX - kf(t - 0.08, QR_X)) * 0.4} color={C.red} />
				<UyariTag x={610} y={redY + 100} s={pop(t, 2.4)} o={fade(t, 2.4, 4.0, 0.2)} />
				{note > 0 ? <Note x={redX - 120} y={redY + 70} s={note} rot={Math.sin(t * 12) * 12} /> : null}
			</Road>
			<TrafficLight x={170} y={560} t={t} red={red} />
			<Flash o={ip(t, [0, 0.15], [0.7, 0])} />
		</Svg>
	);
};
export const Warn: React.FC<{t: number}> = ({t}) => (t < 4 ? <Overtake t={t} /> : <Queue t={t - 4} />);

/* =========================================================
   5 FINES (17–25): radar + receipts -> bricks (0–4), ambulance (4–8)
   ========================================================= */
type MK = {tf: number; fly: [number, number]; stick: number; thr: [number, number]; morph: [number, number]; slide: [number, number]; bx: number; n: string};
const MKS: MK[] = [
	{tf: 0.5, fly: [0.55, 1.05], stick: 1.6, thr: [1.6, 2.2], morph: [2.2, 2.5], slide: [2.7, 3.2], bx: 540, n: '1'},
	{tf: 2.1, fly: [2.15, 2.4], stick: 2.5, thr: [2.5, 2.8], morph: [2.8, 2.95], slide: [3.0, 3.4], bx: 400, n: '2'},
	{tf: 2.75, fly: [2.8, 3.0], stick: 3.1, thr: [3.1, 3.5], morph: [3.5, 3.6], slide: [3.7, 4.05], bx: 680, n: '3'},
];
const FR = {x: 680, y: 1250};
const BY = 600;
const Radar: React.FC<{x: number; y: number; flash: number}> = ({x, y, flash}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-8} y={-160} width={16} height={260} fill="#6b7178" />
		<rect x={-58} y={-210} width={92} height={60} rx={10} fill="#2b3036" />
		<circle cx={-40} cy={-180} r={14} fill="#9fd3ff" />
		{flash > 0 ? <circle cx={-40} cy={-180} r={30 + 120 * flash} fill="#fff" opacity={1 - flash} /> : null}
	</g>
);
const FinesRadar: React.FC<{t: number}> = ({t}) => {
	const sc = t * 600;
	const winY = FR.y - 50;
	const scr = Math.max(0, ...MKS.map((m) => (t >= m.tf ? ip(t, [m.tf, m.tf + 0.25], [0.45, 0]) : 0)));
	return (
		<Svg>
			<Road x0={260} x1={820} scroll={sc} lanes={[{x: 540, kind: 'dash'}]}>
				{MKS.map((m, i) => {
					const py = 1100 + (t - m.tf) * 600;
					if (py < -300 || py > 2300) return null;
					return <Radar key={i} x={925} y={py} flash={t >= m.tf ? ip(t, [m.tf, m.tf + 0.3], [0, 1]) : 0} />;
				})}
				<Car x={FR.x} y={FR.y} color={C.red} />
				{MKS.map((m, i) => {
					const camX = 885;
					const camY = 930;
					if (t < m.fly[0]) return null;
					// brick
					const bo = ip(t, [m.morph[0], m.morph[1]], [0, 1]);
					const by = BY - ip(t, [m.slide[0], m.slide[1]], [0, BY + 200], Easing.in(Easing.cubic));
					const brick = bo > 0 ? <Brick key={'b' + i} x={m.bx} y={by} n={m.n} s={0.6 + 0.6 * pop(t, m.morph[0], 0.3)} o={bo} /> : null;
					if (t >= m.morph[1]) return brick;
					let x: number;
					let y: number;
					let r: number;
					let s: number;
					if (t < m.fly[1]) {
						const k = ip(t, m.fly, [0, 1], Easing.in(Easing.quad));
						x = camX + (FR.x - camX) * k;
						y = camY + (winY - camY) * k - Math.sin(k * Math.PI) * 120;
						r = 200 * (1 - k) - 8;
						s = 0.35 + 0.2 * k;
					} else if (t < m.thr[0]) {
						x = FR.x + Math.sin(t * 30) * 2;
						y = winY;
						r = -8 + Math.sin(t * 25) * 3;
						s = 0.55;
					} else {
						const k = ip(t, m.thr, [0, 1], Easing.out(Easing.quad));
						x = FR.x + (m.bx - FR.x) * k;
						y = winY + (BY - winY) * k - Math.sin(k * Math.PI) * 160;
						r = -8 + 380 * k;
						s = 0.55 + 0.25 * k;
					}
					return (
						<g key={'m' + i}>
							<Makbuz x={x} y={y} rot={r} s={s} o={1 - bo} />
							{brick}
						</g>
					);
				})}
			</Road>
			<Flash o={scr} />
		</Svg>
	);
};

/* ambulance (zipper lanes) */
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
const AmbRoad: React.FC<{children?: React.ReactNode; scroll: number}> = ({children, scroll}) => (
	<Road
		x0={225}
		x1={855}
		scroll={scroll}
		lanes={[
			{x: 435, kind: 'dash'},
			{x: 645, kind: 'dash'},
		]}
	>
		{children}
	</Road>
);
export const Ambul: React.FC<{t: number}> = ({t}) => {
	const zip = (y: number) => ip(t, [0.8 + (1600 - y) / 1600, 1.6 + (1600 - y) / 1600], [0, 1]);
	const ambY = kf(t, [[0, 2150], [2.8, 1220], [8, 1160]], Easing.out(Easing.quad));
	const r = ambRed(t);
	const note = t > 6.0 ? ip(t, [6.0, 6.8], [1.7, 2.1], Easing.out(Easing.back(2))) : 0;
	const win = ip(t, [6.0, 6.8], [0, 1]);
	return (
		<Svg>
			<AmbRoad scroll={t * 120}>
				{AMB_CARS.map((c, i) => {
					const z = zip(c.y);
					const tx = c.lane === 0 ? 290 : c.lane === 2 ? 790 : i % 2 ? 790 : 290;
					const x = LX[c.lane] + (tx - LX[c.lane]) * z;
					return <Car key={i} x={x} y={c.y + t * 10} rot={(c.lane === 0 || (c.lane === 1 && !(i % 2)) ? -8 : 8) * Math.sin(z * Math.PI)} color={c.c} />;
				})}
				<Ambulance x={540} y={ambY} t={t} />
				<Car x={r.x} y={r.y} color={C.red} />
				<LossText t={t} t0={5.2} x={540} y={ambY - 170} text="+500" label="ZAMAN" />
				{t > 3.8 ? (
					<g transform={`translate(700,${ambY - 120}) scale(${pop(t, 3.8)})`}>
						<path d="M-150,-70 L150,-70 Q170,-70 170,-50 L170,20 Q170,40 150,40 L-40,40 L-90,90 L-80,40 L-150,40 Q-170,40 -170,20 L-170,-50 Q-170,-70 -150,-70 Z" fill="#fff" stroke="#D7262E" strokeWidth={6} />
						<text x={0} y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#D7262E">
							YOL VERİN!
						</text>
					</g>
				) : null}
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
			</AmbRoad>
		</Svg>
	);
};
export const Fines: React.FC<{t: number}> = ({t}) =>
	t < 4 ? (
		<FinesRadar t={t} />
	) : (
		<>
			<Ambul t={1.2 + (t - 4) * 1.7} />
			<Svg>
				<Flash o={ip(t, [4, 4.15], [0.7, 0])} />
			</Svg>
		</>
	);

/* =========================================================
   6 FREEZE (25–30): CEZA PUANI, pan to wall, "Kim soracak?"
   ========================================================= */
const WALL_ROWS = 4;
const WallBricks: React.FC<{id: string; x0: number; x1: number; y: number; numbered?: boolean}> = ({id, x0, x1, y, numbered}) => {
	const bw = 140;
	const bh = 64;
	const out: React.ReactNode[] = [];
	for (let r = 0; r < WALL_ROWS; r++) {
		const off = r % 2 ? -bw / 2 : 0;
		let idx = 0;
		for (let x = x0 + off; x < x1; x += bw, idx++) {
			const n = numbered && r === WALL_ROWS - 1 && idx >= 1 && idx <= 3 ? String(idx) : undefined;
			out.push(<Brick key={r + ':' + idx} x={x + bw / 2} y={y + r * bh} n={n} />);
		}
	}
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<rect x={x0} y={y - bh} width={x1 - x0} height={bh * (WALL_ROWS + 1)} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id})`}>{out}</g>
		</g>
	);
};
const Speedo: React.FC<{tt: number}> = ({tt}) => {
	const needle = kf(tt, [[0, -100], [1.2, 40], [2.1, 62]], Easing.out(Easing.cubic)) + Math.sin(tt * 30) * 2;
	return (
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
	);
};
export const Freeze: React.FC<{t: number}> = ({t}) => {
	if (t < 2.9) {
		const p = ip(t, [1.2, 2.1], [0, 1], Easing.inOut(Easing.cubic));
		const gray = `grayscale(${ip(t, [0, 0.3], [0, 0.85])}) contrast(1.05)`;
		const settle = t > 2.1 ? 1 + 0.06 * Math.sin((t - 2.1) * 20) * Math.exp(-(t - 2.1) * 5) : 1;
		return (
			<>
				<div style={{position: 'absolute', inset: 0, filter: gray, transform: `translateY(${p * H}px)`}}>
					<Ambul t={8} />
				</div>
				<div style={{position: 'absolute', inset: 0, filter: gray, transform: `translateY(${(p - 1) * H}px)`}}>
					<Svg>
						<AmbRoad scroll={8 * 120} />
					</Svg>
				</div>
				<Svg style={{transform: `translateY(${(p - 1) * H}px)`}}>
					<g transform={`translate(540,1100) scale(${settle}) translate(-540,-1100)`}>
						<WallBricks id="wf" x0={225} x1={855} y={1000} numbered />
					</g>
					<rect width={W} height={H} fill="#000" opacity={0} />
				</Svg>
				<Svg>
					<rect width={W} height={H} fill="#000" opacity={ip(t, [0, 0.3], [0, 0.2]) * (1 - p * 0.6)} />
				</Svg>
			</>
		);
	}
	const tt = t - 2.9;
	const signY = kf(tt, [[0.7, -260], [2.4, 1500]], (x) => x);
	return (
		<>
		{tt < 0.25 ? <Freeze t={2.85} /> : null}
		<Svg style={{opacity: ip(tt, [0, 0.25], [0, 1])}}>
			<Road x0={270} x1={810} scroll={tt * 1500} lanes={[{x: 540, kind: 'dash'}]}>
				<Car x={680} y={1150} color={C.red} />
				<g transform={`translate(${680 - 230},${1000}) scale(${pop(tt, 0.8)})`}>
					<path d="M-170,-70 L170,-70 Q190,-70 190,-50 L190,20 Q190,40 170,40 L120,40 L160,100 L60,40 L-170,40 Q-190,40 -190,20 L-190,-50 Q-190,-70 -170,-70 Z" fill="#fff" stroke="#20262b" strokeWidth={6} />
					<text x={0} y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#20262b">
						Kim soracak?
					</text>
				</g>
				<RoadSign x={945} y={signY} kind="q" s={0.8} />
			</Road>
			<Speedo tt={tt} />
		</Svg>
		</>
	);
};

/* =========================================================
   7 CRASH (30–32.5): into his own wall; no "DEVAM?"
   ========================================================= */
const WALL_Y = 520;
const FLY = new Array(9).fill(0).map((_, i) => ({
	x: 380 + i * 50 + (random('fx' + i) - 0.5) * 30,
	y: WALL_Y + 70 + random('fy' + i) * 150,
	dx: (random('fdx' + i) - 0.5) * 900,
	dy: -200 - random('fdy' + i) * 500,
	r: (random('fr' + i) - 0.5) * 720,
	mk: i % 3 === 0,
}));
const DEVAM_SLICES = [0, 1, 2, 3, 4];
export const Crash: React.FC<{t: number}> = ({t}) => {
	const impact = 0.5;
	const crashed = t >= impact;
	const carY = kf(t, [[0, 2150], [impact, 880]], Easing.in(Easing.quad));
	const sh = t > impact && t < impact + 0.5 ? (random('sh' + Math.floor(t * 30)) - 0.5) * 44 * (1 - (t - impact) / 0.5) : 0;
	const burst = ip(t, [impact, impact + 1.0], [0, 1], Easing.out(Easing.cubic));
	const dv = t >= 1.2 && t < 2.15;
	const dvO = dv ? [1, 0.2, 1, 0.1, 0.7, 0, 0.4, 0][Math.floor((t - 1.2) / 0.12)] ?? 0 : 0;
	return (
		<Svg>
			<g transform={`translate(${sh},${sh * 0.6})`}>
				<Road x0={270} x1={810} scroll={0} lanes={[{x: 540, kind: 'dash'}]}>
					<WallBricks id="wc" x0={270} x1={810} y={WALL_Y} />
					{crashed ? (
						<>
							<Smoke x={600} y={840} t={t} />
							<Wreck x={600} y={900} rot={-8} s={1.15} airbag={ip(t, [impact + 0.05, impact + 0.3], [0, 1], Easing.out(Easing.back(2)))} />
						</>
					) : (
						<Car x={600} y={carY} color={C.red} />
					)}
					{crashed
						? FLY.map((f, i) =>
								f.mk ? (
									<Makbuz key={i} x={f.x + f.dx * burst} y={f.y + f.dy * burst + 900 * burst * burst * 0.5} rot={f.r * burst} s={0.5} />
								) : (
									<Brick key={i} x={f.x + f.dx * burst * 0.6} y={f.y + f.dy * burst * 0.5 + 500 * burst * burst * 0.5} rot={f.r * burst * 0.5} s={0.7} />
								),
							)
						: null}
				</Road>
			</g>
			<Flash o={crashed ? ip(t, [impact, impact + 0.2], [0.75, 0]) : 0} />
			{dvO > 0 ? (
				<g opacity={dvO} fontFamily={PIXEL}>
					{DEVAM_SLICES.map((k) => {
						const off = (random('dvo' + k + Math.floor(t * 20)) - 0.5) * 60 * ip(t, [1.5, 2.1], [0, 1]);
						return (
							<g key={k} clipPath={`url(#dvc${k})`} transform={`translate(${off},0)`}>
								<rect x={240} y={1360} width={600} height={180} fill="#000" stroke="#2BD9FE" strokeWidth={8} />
								<text x={540} y={1475} textAnchor="middle" fontSize={64} fill="#fff">
									DEVAM?
								</text>
							</g>
						);
					})}
					<defs>
						{DEVAM_SLICES.map((k) => (
							<clipPath key={k} id={`dvc${k}`}>
								<rect x={0} y={1350 + k * 40} width={W} height={40} />
							</clipPath>
						))}
					</defs>
				</g>
			) : null}
		</Svg>
	);
};

/* =========================================================
   8 CONFESS (32.5–35.5): side view, head bows, receipts fall
   ========================================================= */
const FALL = new Array(11).fill(0).map((_, i) => ({
	x: 120 + i * 85 + (random('cx' + i) - 0.5) * 40,
	d: random('cd' + i) * 1.6,
	v: 520 + random('cv' + i) * 200,
	rest: 1330 + random('cr' + i) * 60,
	r0: (random('cr0' + i) - 0.5) * 60,
}));
export const Confess: React.FC<{t: number}> = ({t}) => {
	const bow = ip(t, [0.2, 0.9], [0, 1], Easing.inOut(Easing.cubic));
	return (
		<Svg style={{opacity: ip(t, [0, 0.25], [0, 1])}}>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#F1E7CF" />
					<stop offset="1" stopColor="#E2D3B0" />
				</linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#sky)" />
			<rect x={0} y={1360} width={W} height={H - 1360} fill={C.asphalt} />
			<rect x={0} y={1350} width={W} height={18} fill="#C9BFA6" />
			{/* bricks pile */}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Brick key={i} x={900 + (i % 3) * 60 + (i > 2 ? 35 : 0)} y={1320 - (i > 2 ? 60 : 0)} s={0.55} rot={(random('bp' + i) - 0.5) * 30} />
			))}
			{/* wreck, side view */}
			<g transform="translate(700,1290)">
				<Smoke x={170} y={-120} t={t + 1} n={6} o={0.55} dark={false} />
				<path
					d="M-240,40 L-240,-18 Q-236,-50 -200,-56 L-120,-62 L-70,-132 L80,-132 L140,-66 L196,-56 L214,-34 L198,-18 L222,0 L204,18 L218,40 Z"
					fill={C.red}
				/>
				<path d="M-58,-120 L-100,-66 L-10,-66 L-10,-120 Z M6,-120 L6,-66 L118,-66 L72,-120 Z" fill="#1E2A33" opacity={0.85} />
				<path d="M20,-112 L46,-80 M60,-110 L70,-84" stroke="#c9d3da" strokeWidth={3} />
				<path d="M150,-60 L178,-40 L160,-28" fill="none" stroke="#7d1116" strokeWidth={5} />
				<circle cx={-150} cy={44} r={44} fill="#20262b" />
				<circle cx={-150} cy={44} r={18} fill="#8C949C" />
				<circle cx={140} cy={48} r={40} fill="#20262b" transform="rotate(8 140 48)" />
				<circle cx={140} cy={48} r={16} fill="#8C949C" />
			</g>
			{/* faceless person sitting on the curb, knees up, head bowed */}
			<g transform="translate(170,1352)" fill="none" stroke="#2E3A40" strokeLinecap="round" strokeLinejoin="round">
				<ellipse cx={50} cy={6} rx={110} ry={12} fill="rgba(0,0,0,0.2)" stroke="none" />
				<path d="M0,-18 L78,-66" strokeWidth={38} />
				<path d="M78,-66 L104,-6" strokeWidth={32} />
				<ellipse cx={116} cy={-4} rx={26} ry={12} fill="#2E3A40" stroke="none" />
				<path d={`M0,-24 L${ip(bow, [0, 1], [14, 44])},${ip(bow, [0, 1], [-140, -118])}`} strokeWidth={50} />
				<path d={`M${ip(bow, [0, 1], [18, 46])},${ip(bow, [0, 1], [-128, -108])} L76,-78 L${ip(bow, [0, 1], [96, 100])},${ip(bow, [0, 1], [-100, -84])}`} strokeWidth={22} />
				<circle cx={ip(bow, [0, 1], [26, 74])} cy={ip(bow, [0, 1], [-188, -150])} r={36} fill="#2E3A40" stroke="none" />
			</g>
			{FALL.map((f, i) => {
				const y = Math.min(f.rest, -150 + (t - f.d) * f.v);
				if (t < f.d) return null;
				const landed = y >= f.rest;
				const rot = landed ? f.r0 : f.r0 + Math.sin((t - f.d) * 5 + i) * 35;
				const x = f.x + (landed ? 0 : Math.sin((t - f.d) * 3 + i) * 40);
				return <Makbuz key={i} x={x} y={y} rot={rot} s={0.42} />;
			})}
		</Svg>
	);
};

/* =========================================================
   9 TOWN (35.5–44.5): community on the same road -> HELAK
   ========================================================= */
const TR = {x0: 170, x1: 910};
const TL = [262, 447, 632, 817];
const TCARS = new Array(16).fill(0).map((_, i) => ({
	lane: i % 4,
	base: random('tb' + i) * 2400,
	v: 180 + random('tv' + i) * 260,
	ph: random('tp' + i) * 6,
	weave: random('tw' + i) > 0.35,
	c: [C.red, '#B8323A', C.red, C.blue, C.ochre, '#C2453D', C.teal, '#9E2A2F'][i % 8],
	horn: random('th' + i) * 2,
	angry: random('ta' + i) > 0.55,
}));
const RUINS = new Array(6).fill(0).map((_, i) => ({side: i % 2, off: i * 420 + random('ro' + i) * 120, s: 0.8 + random('rs' + i) * 0.4}));
const Ruin: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M-60,40 L-50,-10 L-30,-20 L-28,-60 L-6,-60 L-4,-18 L20,-30 L28,-4 L52,-12 L62,40 Z" fill="#8A8F94" />
		<path d="M-40,40 L-34,10 L-10,4 L0,22 L24,12 L40,40 Z" fill="#6E7378" />
		<rect x={-22} y={-50} width={10} height={14} fill="#5A5F64" />
		{[-46, -10, 30].map((xx, i) => (
			<rect key={i} x={xx} y={44 + (i % 2) * 6} width={18} height={10} rx={2} fill="#9AA0A6" transform={`rotate(${i * 20 - 15} ${xx} 44)`} />
		))}
	</g>
);
export const HelakSign: React.FC<{y: number; o?: number; s?: number}> = ({y, o = 1, s = 1}) => (
	<g transform={`translate(540,${y}) scale(${s})`} opacity={o}>
		<rect x={-430} y={-12} width={860} height={24} fill="#4a4f55" />
		<rect x={-446} y={-26} width={36} height={52} fill="#3a3f44" />
		<rect x={410} y={-26} width={36} height={52} fill="#3a3f44" />
		<rect x={-300} y={-84} width={600} height={168} rx={16} fill="#7d0f14" stroke="#fff" strokeWidth={9} />
		<rect x={-284} y={-68} width={568} height={136} rx={10} fill="none" stroke="#ffffff55" strokeWidth={3} />
		<text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={112} fill="#fff" letterSpacing={14}>
			HELAK
		</text>
	</g>
);
const HELAK_STOP = 9.0;
export const TOWN_SIGN_Y = 480;
export const Town: React.FC<{t: number}> = ({t}) => {
	const tm = Math.min(t, HELAK_STOP);
	const zoom = kf(t, [[0, 1.9], [1.4, 1]], Easing.out(Easing.cubic));
	const sc = tm * 520;
	const signY = kf(tm, [[7.0, -300], [8.9, TOWN_SIGN_Y]], Easing.out(Easing.cubic));
	const frozen = t >= HELAK_STOP;
	return (
		<Svg style={{filter: frozen ? `saturate(${1 - ip(t, [HELAK_STOP, HELAK_STOP + 0.3], [0, 0.35])})` : undefined}}>
			<g transform={`translate(540,1100) scale(${zoom}) translate(-540,-1100)`}>
				<Road
					x0={TR.x0}
					x1={TR.x1}
					scroll={sc}
					trees={false}
					lanes={[
						{x: 355, kind: 'dash'},
						{x: 540, kind: 'dash'},
						{x: 725, kind: 'dash'},
					]}
				>
					{/* UYARI signs on verges (3–6.6) */}
					{tm > 3.9 && tm < 7.4
						? new Array(10).fill(0).map((_, j) => {
								const y = (((tm - 3.9) * 900 + j * 480) % 2400) - 1200 + (j % 2) * 240;
								const o = ip(tm, [3.9, 4.2], [0, 1]) * ip(tm, [6.8, 7.4], [1, 0]);
								return <RoadSign key={j} x={j % 2 ? 1000 : 82} y={y} kind="uyari" s={0.5} o={o} />;
							})
						: null}
					{/* ruins of earlier towns (6+) */}
					{tm > 6.3
						? RUINS.map((r, j) => {
								const y = (((tm - 6.3) * 700 + r.off) % 2600) - 1300;
								return (
									<g key={j} opacity={ip(tm, [6.3, 6.7], [0, 1])}>
										<Ruin x={r.side ? 1000 : 80} y={y} s={r.s} />
									</g>
								);
							})
						: null}
					{TCARS.map((c, i) => {
						const y = ((((c.base - tm * c.v) % 2600) + 2600) % 2600) - 300;
						const x = TL[c.lane] + (c.weave ? Math.sin(tm * 1.7 + c.ph) * 70 : 0);
						const rot = c.weave ? Math.cos(tm * 1.7 + c.ph) * 10 : 0;
						const k = Math.floor((tm - c.horn) / 1.7);
						const hornT0 = c.horn + k * 1.7;
						return (
							<g key={i}>
								<Car x={x} y={y} rot={rot} color={c.c} w={96} h={176} />
								{tm < 6.6 ? <Horn t={tm} t0={hornT0} x={x + 50} y={y - 30} /> : null}
								{c.angry && tm < 6.6 ? <Anger x={x - 50} y={y - 110} s={0.7 + Math.sin(tm * 10 + i) * 0.06} /> : null}
							</g>
						);
					})}
					{[0.8, 1.6, 2.4].map((t0, i) => (
						<LossText key={i} t={tm} t0={t0} x={TL[(i * 2 + 1) % 4]} y={900 + i * 260} text={['+100', '+200', '+300'][i]} />
					))}
				</Road>
				<HelakSign y={signY} />
			</g>
			{frozen ? <rect width={W} height={H} fill="#000" opacity={ip(t, [HELAK_STOP, HELAK_STOP + 0.2], [0, 0.12])} /> : null}
			<Flash o={ip(t, [0, 0.3], [1, 0])} color={C.cream} />
		</Svg>
	);
};

/* =========================================================
   10 AYET (44.5–53.5) + used by END
   ========================================================= */
const LINES = [
	['Biz', 'zulmetmekte', 'olan', 'nice'],
	['memleketleri', 'kırıp', 'geçirdik'],
	['ve', 'onlardan', 'sonra'],
	['başka', 'başka', 'toplumlar'],
	['meydana', 'getirdik.'],
];
const MT: number[] = score.mealTimes;
const T_KIRIP = MT[5];
const T_BASKA = MT[10];
const OLD = new Array(9).fill(0).map((_, i) => ({
	x: 90 + i * 112 + (random('ox' + i) - 0.5) * 20,
	w: 90 + random('ow' + i) * 30,
	h: 110 + random('oh' + i) * 110,
	c: ['#9A8F86', '#A3958A', '#8E8B88'][i % 3],
	tilt: (random('ot' + i) - 0.5) * 30,
}));
const NEW = new Array(9).fill(0).map((_, i) => ({
	x: 90 + i * 112 + (random('nx' + i) - 0.5) * 20,
	w: 88 + random('nw' + i) * 30,
	h: 110 + random('nh' + i) * 110,
	c: [C.cream2, '#CFE0D2', '#F0D9A8', '#D6E6E0'][i % 4],
	roof: ['#17362E', '#9A6408', '#2E8B7A'][i % 3],
}));
const GROUND = 1560;
const House: React.FC<{x: number; w: number; h: number; c: string; roof: string; sy?: number; rot?: number; o?: number}> = ({x, w, h, c, roof, sy = 1, rot = 0, o = 1}) => (
	<g transform={`translate(${x},${GROUND}) rotate(${rot}) scale(1,${sy})`} opacity={o}>
		<rect x={-w / 2} y={-h} width={w} height={h} fill={c} stroke="#00000022" strokeWidth={3} />
		<path d={`M${-w / 2 - 10},${-h} L0,${-h - w * 0.42} L${w / 2 + 10},${-h} Z`} fill={roof} />
		{[0, 1].map((r) =>
			[0, 1].map((k) => <rect key={r + '-' + k} x={-w / 2 + 16 + k * (w / 2 - 6)} y={-h + 22 + r * 50} width={w / 2 - 30} height={30} rx={4} fill="#ffffffaa" opacity={h > 60 + r * 50 ? 1 : 0} />),
		)}
	</g>
);
const MiniCar: React.FC<{x: number; y: number; c: string; amb?: boolean; t?: number}> = ({x, y, c, amb, t = 0}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-44} y={-26} width={88} height={30} rx={10} fill={c} />
		<path d="M-26,-26 L-16,-46 L18,-46 L30,-26 Z" fill={c} />
		<path d="M-20,-28 L-13,-42 L0,-42 L0,-28 Z M4,-28 L4,-42 L15,-42 L24,-28 Z" fill="#1E2A33" opacity={0.8} />
		{amb ? (
			<>
				<rect x={-44} y={-14} width={88} height={8} fill="#D7262E" />
				<rect x={-6} y={-54} width={14} height={8} rx={2} fill={Math.floor(t * 6) % 2 ? '#FF3030' : '#2F7CFF'} />
			</>
		) : null}
		<circle cx={-24} cy={6} r={10} fill="#20262b" />
		<circle cx={24} cy={6} r={10} fill="#20262b" />
	</g>
);
const TownStrip: React.FC<{t: number}> = ({t}) => {
	const col = ip(t, [T_KIRIP, T_KIRIP + 0.8], [0, 1], Easing.in(Easing.quad));
	const rub = ip(t, [T_BASKA - 0.9, T_BASKA - 0.2], [1, 0]);
	const dust = ip(t, [T_KIRIP, T_KIRIP + 1.4], [0, 1]);
	const ambX = kf(t, [[T_BASKA + 1.1, -120], [T_BASKA + 3.3, 1200]], (x) => x);
	return (
		<g>
			<rect x={0} y={GROUND} width={W} height={18} fill="#C9BFA6" />
			<rect x={0} y={GROUND + 18} width={W} height={110} fill={C.asphalt} opacity={0.85} />
			<rect x={0} y={GROUND + 128} width={W} height={H - GROUND - 128} fill={C.cream2} />
			<rect x={0} y={GROUND + 70} width={W} height={6} fill={C.line} opacity={0.5} />
			{/* old town collapses */}
			{rub > 0
				? OLD.map((h, i) => (
						<House key={i} x={h.x} w={h.w} h={h.h} c={h.c} roof="#6E6A66" sy={1 - col * 0.82} rot={h.tilt * col} o={rub} />
					))
				: null}
			{dust > 0 && dust < 1
				? new Array(10).fill(0).map((_, i) => (
						<circle key={i} cx={80 + i * 105} cy={GROUND - 40 - dust * 120} r={40 + dust * 90} fill="#CBBFA8" opacity={(1 - dust) * 0.6} />
					))
				: null}
			{/* new town rises */}
			{NEW.map((h, i) => {
				const k = ip(t, [T_BASKA + i * 0.12, T_BASKA + 0.6 + i * 0.12], [0, 1], Easing.out(Easing.back(1.4)));
				return k > 0 ? <House key={i} x={h.x} w={h.w} h={h.h} c={h.c} roof={h.roof} sy={k} /> : null;
			})}
			{/* neat queue pulled aside + ambulance passing */}
			{t > T_BASKA + 0.6
				? [0, 1, 2, 3, 4].map((i) => (
						<g key={i} opacity={ip(t, [T_BASKA + 0.6 + i * 0.1, T_BASKA + 0.9 + i * 0.1], [0, 1])}>
							<MiniCar x={720 - i * 120} y={GROUND + 112} c={[C.blue, C.teal, C.ochre, C.gray, '#6B5CA5'][i]} />
						</g>
					))
				: null}
			{t > T_BASKA + 1.1 ? <MiniCar x={ambX} y={GROUND + 64} c="#F7F7F2" amb t={t} /> : null}
		</g>
	);
};
const AyetBg: React.FC<{t: number}> = ({t}) => (
	<>
		<Town t={9.5} />
		<Svg>
			<rect width={W} height={H} fill={C.cream} opacity={ip(t, [0, 0.7], [0, 0.86])} />
			<g opacity={ip(t, [0, 0.7], [0, 0.55])}>
				<HelakSign y={TOWN_SIGN_Y} s={0.9} />
			</g>
			<TownStrip t={t} />
		</Svg>
	</>
);
const Meal: React.FC<{t: number; o?: number}> = ({t, o = 1}) => {
	const hl = new Set(score.mealHighlight);
	let idx = 0;
	const lineH = 96;
	const y0 = 720;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o}}>
			<div style={{position: 'absolute', left: 80, right: 80, top: 600, textAlign: 'center', opacity: ip(t, [0.4, 1.0], [0, 1])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 11. ÂYET</div>
				<div style={{width: 160, height: 4, background: C.gold, margin: '18px auto 0', borderRadius: 2}} />
			</div>
			{LINES.map((ln, li) => (
				<div
					key={li}
					style={{
						position: 'absolute',
						left: 60,
						right: 60,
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
						const t0 = MT[idx] - 0.1;
						idx++;
						const op = ip(t, [t0, t0 + 0.35], [0, 1]);
						const isH = hl.has(w);
						const u = isH ? ip(t, [t0 + 0.35, t0 + 0.8], [0, 1]) : 0;
						return (
							<span
								key={wi}
								style={{
									display: 'inline-block',
									margin: '0 12px',
									opacity: op,
									transform: `translateY(${(1 - op) * 24}px)`,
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
			<div style={{position: 'absolute', left: 0, right: 0, top: y0 + LINES.length * lineH + 16, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.sub, opacity: ip(t, [score.mealRefT, score.mealRefT + 0.4], [0, 1])}}>
				{score.mealRef}
			</div>
		</div>
	);
};
export const Ayet: React.FC<{t: number}> = ({t}) => (
	<>
		<AyetBg t={t} />
		<Meal t={t} />
	</>
);

/* =========================================================
   11 END (53.5–57.5)
   ========================================================= */
export const End: React.FC<{t: number}> = ({t}) => {
	const AL = score.scenes.ayet[1] - score.scenes.ayet[0];
	const cream = ip(t, [1.9, 2.3], [0, 1]);
	const logo = ip(t, [2.7, 3.3], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<AyetBg t={AL + t} />
			<Meal t={AL} o={ip(t, [0, 0.4], [1, 0])} />
			<Svg>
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
					opacity: ip(t, [2.15, 2.5], [0, 1]),
					transform: `translateY(${(1 - ip(t, [2.15, 2.6], [0, 1])) * 30}px)`,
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
