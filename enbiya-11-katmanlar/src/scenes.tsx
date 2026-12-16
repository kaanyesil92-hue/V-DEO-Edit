import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {
	BigPillar,
	C,
	City,
	ECHO_IDX,
	FONT,
	Facade,
	GobekliRing,
	H,
	Kerpic,
	MEAL_FS,
	MEAL_LH,
	MEAL_LINES,
	MEAL_Y0,
	NamePlate,
	Pyramid,
	Svg,
	TPillar,
	Truva,
	W,
	WarnMark,
	echoStyle,
	fade,
	ip,
	kf,
	pop,
	pulse,
} from './lib';
import score from './score.json';

const MT: number[] = score.mealTimes;
const len = (k: keyof typeof score.scenes) => score.scenes[k][1] - score.scenes[k][0];

/* =========================================================
   1 KANCA — gece, dev T sütun, piramit, "?" tabelası
   ========================================================= */
const STARS = new Array(46).fill(0).map((_, i) => ({x: random('sx' + i) * W, y: 40 + random('sy' + i) * 1100, r: 1.5 + random('sr' + i) * 2.5, p: random('sp' + i) * 6}));
const PLATE_LAND = 3.12;
export const Hook: React.FC<{t: number}> = ({t}) => {
	const zoom = ip(t, [0, 5.8], [1, 1.07], (x) => x);
	const drop = ip(t, [PLATE_LAND - 0.3, PLATE_LAND], [-1200, 0], Easing.in(Easing.quad));
	const squash = t > PLATE_LAND ? 1 - 0.08 * Math.exp(-(t - PLATE_LAND) * 9) * Math.cos((t - PLATE_LAND) * 30) : 1;
	const light = ip(t, [PLATE_LAND, PLATE_LAND + 0.6], [0, 1]);
	const dust = ip(t, [PLATE_LAND, PLATE_LAND + 0.7], [0, 1], Easing.out(Easing.quad));
	return (
		<Svg>
			<defs>
				<linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0B1B29" />
					<stop offset="0.6" stopColor="#1D3546" />
					<stop offset="1" stopColor="#4A4A44" />
				</linearGradient>
				<radialGradient id="hpool">
					<stop offset="0" stopColor={C.gold2} stopOpacity={0.55} />
					<stop offset="1" stopColor={C.gold2} stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="url(#hsky)" />
			{STARS.map((s, i) => (
				<circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F4EAD2" opacity={0.35 + 0.35 * Math.sin(t * 2 + s.p)} />
			))}
			<circle cx={905} cy={985} r={105} fill="#F4EAD2" opacity={0.08} />
			<circle cx={905} cy={985} r={56} fill="#F1E6CB" opacity={0.92} />
			<g transform={`translate(540,1150) scale(${zoom}) translate(-540,-1150)`}>
				<path d="M-40,1420 Q260,1300 540,1350 T1120,1330 L1120,1920 L-40,1920 Z" fill="#1B2E3B" />
				<Pyramid x={880} y={1390} s={0.85} o={fade(t, 1.0, 2.95, 0.35) * 0.9} />
				<BigPillar />
				<rect width={W} height={H} fill={C.night} opacity={0.22} />
				<path d="M-40,1600 Q300,1540 560,1570 T1120,1560 L1120,1920 L-40,1920 Z" fill="#2B271F" />
			</g>
			<ellipse cx={540} cy={1680} rx={420} ry={200} fill="url(#hpool)" opacity={light} />
			{dust > 0 && dust < 1
				? [-1, 1].map((d) => <ellipse key={d} cx={540 + d * (60 + dust * 160)} cy={1690} rx={50 + dust * 40} ry={18} fill="#8C7A5E" opacity={(1 - dust) * 0.6} />)
				: null}
			{t > PLATE_LAND - 0.3 ? (
				<g transform={`translate(540,${1690 + drop}) scale(${2 - squash},${squash}) translate(-540,-1690)`}>
					<NamePlate x={540} y={1690} s={1.15} />
				</g>
			) : null}
		</Svg>
	);
};

/* =========================================================
   2 MERAK — şafak, sütunlar dikilir, kabartmalar belirir
   ========================================================= */
const MP: {x: number; y: number; s: number; st: number; rel?: 'fox' | 'boar'}[] = [
	{x: 370, y: 1262, s: 0.9, st: 0.0},
	{x: 720, y: 1262, s: 0.9, st: 0.5},
	{x: 245, y: 1330, s: 1.05, st: 0.0},
	{x: 835, y: 1330, s: 1.05, st: 0.5},
	{x: 420, y: 1372, s: 1.5, st: 1.0, rel: 'fox'},
	{x: 660, y: 1372, s: 1.5, st: 1.0, rel: 'boar'},
];
const RING = {cx: 540, cy: 1330, rx: 460, ry: 130};
const CHIPS = new Array(14).fill(0).map((_, i) => ({a: random('ca' + i) * Math.PI * 2, d: 20 + random('cd' + i) * 50, p: i % 2}));
export const Merak: React.FC<{t: number}> = ({t}) => {
	const zoom = ip(t, [0, 5.4], [1.3, 1.15], (x) => x);
	const relO = ip(t, [1.65, 2.45], [0, 1]);
	const plate = t > 2.8 ? pop(t, 2.8, 0.4) : 0;
	const glow = pulse(t, 4.0, 0.3, 1.1);
	const {cx, cy, rx, ry} = RING;
	return (
		<Svg>
			<defs>
				<linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#F7EBD0" />
					<stop offset="1" stopColor="#EFCB8E" />
				</linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#msky)" />
			<g transform={`translate(540,1230) scale(${zoom}) translate(-540,-1300)`}>
				<path d="M-60,1180 Q200,1080 430,1150 T900,1120 T1140,1150 L1140,1300 L-60,1300 Z" fill="#DCC08C" />
				<rect x={-60} y={1185} width={1200} height={900} fill="#C79F68" />
				<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#B48A55" />
				<path d={`M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx},${cy} L${cx + rx},${cy - 70} A${rx},${ry} 0 0 0 ${cx - rx},${cy - 70} Z`} fill={C.stoneD} stroke={C.stoneLine} strokeWidth={3} />
				<path d={`M${cx - rx},${cy - 35} A${rx},${ry} 0 0 1 ${cx + rx},${cy - 35}`} fill="none" stroke={C.stoneLine} strokeWidth={2} opacity={0.5} />
				{MP.map((p, i) => {
					const r = ip(t, [p.st, p.st + 0.35], [0, 1], Easing.out(Easing.back(1.4)));
					return <TPillar key={i} x={p.x} y={p.y} s={p.s} rot={(1 - r) * -80} relief={p.rel} reliefO={relO} />;
				})}
				{t > 1.65 && t < 2.6
					? MP.filter((p) => p.rel).map((p, j) =>
							CHIPS.map((c, i) => {
								const k = ((t - 1.65) * 3 + i * 0.13 + j * 0.4) % 1;
								return <circle key={`${j}-${i}`} cx={p.x + 10 * p.s + Math.cos(c.a) * c.d * k} cy={p.y - 150 * p.s + Math.sin(c.a) * c.d * k} r={3} fill={C.stoneL} opacity={1 - k} />;
							}),
						)
					: null}
				<path d={`M${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy} L${cx + rx},${cy - 45} A${rx},${ry} 0 0 1 ${cx - rx},${cy - 45} Z`} fill={C.stone} stroke={C.stoneLine} strokeWidth={3} />
			</g>
			{plate > 0 ? (
				<g transform={`translate(540,1740) scale(${plate}) translate(-540,-1740)`}>
					<NamePlate x={540} y={1740} s={1.0} glow={glow} />
				</g>
			) : null}
		</Svg>
	);
};

/* =========================================================
   KESİT DÜNYASI — 5 katman, kamera
   ========================================================= */
const BASE = [3420, 3000, 2580, 2160, 1740];
const TOP = [3000, 2580, 2160, 1740, 1380];
const SOIL = ['#7E6145', '#8F7050', '#A0805C', '#B08F68'];
const MARK_X = [1010, 990, 985, 960, 1000];
const STRUCT = [GobekliRing, Kerpic, Truva, Facade, City];
type Cam = {cx: number; cy: number; z: number; sy: number};
type WS = {cam: Cam; cover: number[]; build: number[]; dim?: number[]; hl?: number[]; flash?: number[]; shake?: number; extra?: React.ReactNode};
const Z5 = [0, 0, 0, 0, 0];

const World: React.FC<WS> = ({cam, cover, build, dim = Z5, hl = Z5, flash = Z5, shake = 0, extra}) => {
	const layer = (k: number) => {
		const S = STRUCT[k];
		const base = BASE[k];
		const fillTop = k < 4 ? base - cover[k] * (base - TOP[k]) : base;
		const markO = k === 0 ? 0.4 : build[k] > 0.6 ? 0.4 : 0;
		return (
			<g key={k}>
				{k < 4 && cover[k] > 0 ? <rect x={-1200} y={fillTop} width={3480} height={base - fillTop + 2} fill={SOIL[k]} /> : null}
				{build[k] > 0 ? (
					<g transform={`translate(540,${base})`}>
						<S b={build[k]} />
					</g>
				) : null}
				{k < 4 && cover[k] > 0 ? <rect x={-1200} y={fillTop} width={3480} height={base - fillTop} fill={SOIL[k]} opacity={0.42} /> : null}
				{k < 4 && cover[k] >= 0.999 ? <rect x={-1200} y={TOP[k] - 3} width={3480} height={6} fill="#5E4A36" opacity={0.5} /> : null}
				{k < 4 && cover[k] > 0.02 ? <rect x={-1200} y={fillTop - 8} width={3480} height={10} fill="#7FA35A" opacity={ip(cover[k], [0.02, 0.3], [0, 1])} /> : null}
				{markO > 0 || flash[k] > 0 ? <WarnMark kind={k} x={MARK_X[k]} y={base - 12} o={markO} flash={flash[k]} s={k === 4 ? 1 : 0.8} /> : null}
				{dim[k] > 0 ? <rect x={-1200} y={TOP[k]} width={3480} height={base - TOP[k]} fill="#1A1410" opacity={dim[k]} /> : null}
				{hl[k] > 0 ? (
					<rect x={-40} y={TOP[k] + 6} width={1160} height={base - TOP[k] - 12} fill={C.gold2} fillOpacity={0.1 * hl[k]} stroke={C.gold2} strokeWidth={10} opacity={hl[k]} rx={20} />
				) : null}
			</g>
		);
	};
	return (
		<Svg>
			<defs>
				<linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#F6EEDB" />
					<stop offset="1" stopColor="#E9D9B4" />
				</linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#ksky)" />
			<g transform={`translate(${540 + shake},${cam.sy}) scale(${cam.z}) translate(${-cam.cx},${-cam.cy})`}>
				<rect x={-1200} y={3418} width={3480} height={1800} fill="#5E4A38" />
				{[0, 1, 2, 3, 4].map(layer)}
				{extra}
			</g>
		</Svg>
	);
};
const camAt = (t: number, keys: [number, number, number, number][], ease = Easing.inOut(Easing.cubic)): Cam => ({
	cx: 540,
	cy: kf(t, keys.map((k) => [k[0], k[1]]), ease),
	z: kf(t, keys.map((k) => [k[0], k[2]]), ease),
	sy: kf(t, keys.map((k) => [k[0], k[3]]), ease),
});

/* =========================================================
   3 KAYBOLUŞ — toprak örter, "Onlardan sonra…", kerpiç evler
   ========================================================= */
const kayipState = (t: number): WS => ({
	cam: camAt(t, [
		[0, 3260, 1.35, 1115],
		[2.6, 3160, 1.2, 1115],
		[4.2, 3060, 1.0, 1115],
		[6.2, 2980, 0.92, 1115],
	]),
	cover: [ip(t, [0.2, 2.5], [0, 1]), ip(t, [5.0, 5.9], [0, 1]), 0, 0],
	build: [1, ip(t, [3.6, 4.7], [0, 1], (x) => x), 0, 0, 0],
	flash: [pulse(t, 5.75), pulse(t, 4.75) * 0.6, 0, 0, 0],
});
export const Kayip: React.FC<{t: number}> = ({t}) => (
	<>
		<World {...kayipState(t)} />
		<Svg>
			<rect width={W} height={H} fill={C.cream} opacity={ip(t, [0, 0.35], [1, 0])} />
		</Svg>
	</>
);

/* =========================================================
   4 KATMANLAR — Truva, Efes, bugün
   ========================================================= */
const katmanState = (t: number): WS => {
	const h2 = fade(t, 2.3, 4.75, 0.3);
	const h3 = ip(t, [4.85, 5.15], [0, 1]);
	const hm = Math.max(h2, h3);
	return {
		cam: camAt(t, [
			[0, 2980, 0.92, 1115],
			[2.0, 2420, 0.78, 1115],
			[2.2, 2420, 0.78, 1115],
			[2.8, 2380, 0.98, 1115],
			[4.75, 2380, 0.98, 1115],
			[5.4, 1990, 0.98, 1115],
			[7.4, 1970, 1.02, 1115],
		]),
		cover: [1, 1, ip(t, [0.4, 0.85], [0, 1]), ip(t, [1.1, 1.55], [0, 1])],
		build: [1, 1, ip(t, [0.15, 0.55], [0, 1]), ip(t, [0.85, 1.25], [0, 1]), ip(t, [1.5, 2.0], [0, 1], (x) => x)],
		hl: [0, 0, h2, h3, 0],
		dim: [0.3 * hm, 0.3 * hm, 0.3 * h3, 0.3 * h2, 0.3 * hm],
		flash: [0, 0, Math.max(pulse(t, 0.55) * 0.6, pulse(t, 2.3)), Math.max(pulse(t, 1.25) * 0.6, pulse(t, 4.85)), pulse(t, 2.0) * 0.6],
	};
};
export const Katman: React.FC<{t: number}> = ({t}) => <World {...katmanState(t)} />;

/* =========================================================
   5 GEZENLER — Efes, bilet, flaşlar; soru ile donma, yerin altına iniş
   ========================================================= */
const PEOPLE = [
	{x: 120, c: '#3F6E66', h: 1.0, shot: 2.1},
	{x: 330, c: '#8A6A44', h: 1.08, shot: 0.9},
	{x: 545, c: '#5D6B78', h: 0.96, shot: 3.0},
	{x: 760, c: '#7A4E4E', h: 1.05, shot: 1.5},
	{x: 965, c: '#4E5E3E', h: 0.98, shot: 2.55},
];
const FREEZE = 4.62;
const Person: React.FC<{x: number; c: string; h: number; t: number; shot: number; frozen: boolean}> = ({x, c, h, t, shot, frozen}) => {
	const tt = frozen ? FREEZE : t;
	const bob = Math.sin(tt * 2.2 + x) * 6;
	const fl = frozen ? 0 : pulse(t, shot, 0.04, 0.25);
	const y = 1560 + bob;
	return (
		<g transform={`translate(${x},${y}) scale(${h})`}>
			<rect x={-78} y={30} width={156} height={420} rx={70} fill={c} />
			<circle cx={0} cy={-20} r={58} fill={c} />
			<path d="M48,60 L96,-120" stroke={c} strokeWidth={34} strokeLinecap="round" />
			<rect x={66} y={-250} width={66} height={112} rx={10} fill="#22262A" />
			<rect x={72} y={-243} width={54} height={96} rx={6} fill={fl > 0 ? '#FFFFFF' : '#CFD8DC'} />
			{fl > 0 ? <circle cx={99} cy={-195} r={60 + 80 * fl} fill="#FFFFFF" opacity={fl * 0.7} /> : null}
		</g>
	);
};
export const Gez: React.FC<{t: number}> = ({t}) => {
	const frozen = t >= FREEZE;
	const gray = Math.min(ip(t, [FREEZE, FREEZE + 0.25], [0, 1]), ip(t, [5.6, 6.4], [1, 0]));
	const down = ip(t, [5.35, 6.8], [0, 1000], Easing.in(Easing.cubic));
	const ticket = t > 0.35 ? pop(t, 0.35, 0.4) * ip(t, [1.7, 2.0], [1, 0]) : 0;
	const turn = ip(t, [0.35, 0.7], [0, 90]);
	const flashAll = Math.max(...PEOPLE.map((p) => pulse(t, p.shot, 0.04, 0.3))) * (frozen ? 0 : 1);
	return (
		<div style={{position: 'absolute', inset: 0, filter: `grayscale(${gray}) brightness(${1 - gray * 0.12})`}}>
			<Svg>
				<defs>
					<linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#DCE8EA" />
						<stop offset="1" stopColor="#F5EBD3" />
					</linearGradient>
					<linearGradient id="gsoil" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#B08F68" />
						<stop offset="1" stopColor="#6E553C" />
					</linearGradient>
				</defs>
				<g transform={`translate(0,${-down})`}>
					<rect width={W} height={1400} fill="url(#gsky)" />
					<rect y={1300} width={W} height={640} fill="#D8C9A8" />
					{[0, 1, 2, 3, 4, 5].map((i) => (
						<line key={i} x1={0} y1={1340 + i * i * 22} x2={W} y2={1340 + i * i * 22} stroke="#BFAE88" strokeWidth={3} />
					))}
					{[-3, -2, -1, 0, 1, 2, 3].map((i) => (
						<line key={i} x1={540 + i * 120} y1={1310} x2={540 + i * 420} y2={1940} stroke="#BFAE88" strokeWidth={3} />
					))}
					<g transform="translate(540,1318) scale(1.85)">
						<Facade b={1} />
					</g>
					<rect y={1920} width={W} height={1200} fill="url(#gsoil)" />
					{[2100, 2320, 2560].map((y) => (
						<rect key={y} x={0} y={y} width={W} height={6} fill="#5E4A36" opacity={0.4} />
					))}
					<g opacity={0.35}>
						<TPillar x={540} y={2860} s={1.1} />
					</g>
					<g transform={`translate(150,1640)`}>
						<rect x={-60} y={-120} width={22} height={170} fill="#7C858C" />
						<rect x={38} y={-120} width={22} height={170} fill="#7C858C" />
						<g transform={`translate(0,-70) rotate(${turn})`}>
							{[0, 120, 240].map((a) => (
								<rect key={a} x={-4} y={-4} width={70} height={8} rx={4} fill="#A9B1B6" transform={`rotate(${a})`} />
							))}
						</g>
					</g>
					{PEOPLE.map((p) => (
						<Person key={p.x} {...p} t={t} frozen={frozen} />
					))}
				</g>
				<rect width={W} height={H} fill="#FFFFFF" opacity={flashAll * 0.18} />
				{ticket > 0 ? (
					<g transform={`translate(720,1150) rotate(-8) scale(${ticket})`}>
						<rect x={-190} y={-90} width={380} height={180} rx={18} fill={C.cream} stroke={C.gold2} strokeWidth={7} />
						<line x1={110} y1={-80} x2={110} y2={80} stroke={C.gold} strokeWidth={3} strokeDasharray="8 8" />
						<text x={-40} y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.green}>
							EFES
						</text>
						<text x={-40} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={3} fill={C.gold}>
							GİRİŞ
						</text>
						<circle cx={150} cy={0} r={18} fill="none" stroke={C.gold} strokeWidth={4} />
					</g>
				) : null}
			</Svg>
		</div>
	);
};

/* =========================================================
   6 ÂYET — meal üstte, kesit altta
   ========================================================= */
const AYET_SY = 1370;
const T_KIRIP = MT[5];
const RELIGHT = [0, MT[10], MT[11], MT[12], MT[13]];
const ayetState = (t: number): WS => {
	const dim = [0, 1, 2, 3, 4].map((k) => {
		const d = ip(t, [T_KIRIP + (4 - k) * 0.1, T_KIRIP + 0.45 + (4 - k) * 0.1], [0, 0.62]);
		return k === 0 ? d : d * ip(t, [RELIGHT[k], RELIGHT[k] + 0.3], [1, 0]);
	});
	return {
		cam: camAt(t, [
			[0, 2420, 0.55, AYET_SY],
			[5.0, 2420, 0.55, AYET_SY],
			[6.1, 3230, 0.95, AYET_SY],
			[8.1, 3230, 0.95, AYET_SY],
			[9.8, 1640, 0.75, AYET_SY],
			[11.4, 1620, 0.76, AYET_SY],
		]),
		cover: [1, 1, 1, 1],
		build: [1, 1, 1, 1, 1],
		dim,
		flash: [0, 1, 2, 3, 4].map((k) => (k === 0 ? 0 : pulse(t, RELIGHT[k], 0.15, 0.6) * 0.8)),
		shake: t > T_KIRIP && t < T_KIRIP + 0.6 ? Math.sin(t * 90) * 10 * ip(t, [T_KIRIP, T_KIRIP + 0.6], [1, 0]) : 0,
	};
};
const GRAINS = new Array(60).fill(0).map((_, i) => ({x: random('gx' + i) * W, d: random('gd' + i) * 0.5, v: 700 + random('gv' + i) * 600, s: 4 + random('gs' + i) * 7}));
const Grains: React.FC<{t: number}> = ({t}) => (
	<Svg>
		{GRAINS.map((g, i) => {
			const k = t - T_KIRIP - g.d;
			if (k < 0 || k > 1.0) return null;
			return <rect key={i} x={g.x} y={820 + k * g.v} width={g.s} height={g.s} fill="#6E553C" opacity={1 - k} />;
		})}
	</Svg>
);
const Panel: React.FC<{o: number}> = ({o}) => (
	<Svg>
		<defs>
			<linearGradient id="panel" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={C.cream} stopOpacity={1} />
				<stop offset="0.82" stopColor={C.cream} stopOpacity={0.97} />
				<stop offset="1" stopColor={C.cream} stopOpacity={0} />
			</linearGradient>
		</defs>
		<rect width={W} height={880} fill="url(#panel)" opacity={o} />
	</Svg>
);
export const Meal: React.FC<{t: number; o?: number}> = ({t, o = 1}) => {
	let idx = 0;
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o}}>
			<div style={{position: 'absolute', left: 80, right: 80, top: 160, textAlign: 'center', opacity: ip(t, [3.55, 4.0], [0, 1])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 11. ÂYET</div>
				<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
			</div>
			{MEAL_LINES.map((ln, li) => (
				<div
					key={li}
					style={{
						position: 'absolute',
						left: 50,
						right: 50,
						top: MEAL_Y0 + li * MEAL_LH,
						textAlign: 'center',
						fontFamily: FONT,
						fontWeight: 800,
						fontSize: MEAL_FS,
						lineHeight: `${MEAL_LH}px`,
						color: C.green,
					}}
				>
					{ln.map((w, wi) => {
						const i = idx++;
						const t0 = MT[i] - 0.1;
						const op = ip(t, [t0, t0 + 0.35], [0, 1]);
						const isE = ECHO_IDX.includes(i);
						const u = isE ? ip(t, [t0 + 0.3, t0 + 0.75], [0, 1]) : 0;
						return (
							<span key={wi} style={{display: 'inline-block', margin: '0 11px', opacity: op, transform: `translateY(${(1 - op) * 24}px)`, ...(isE ? echoStyle(u) : {})}}>
								{w}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: MEAL_Y0 + MEAL_LINES.length * MEAL_LH + 4, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, opacity: ip(t, [score.mealRefT, score.mealRefT + 0.4], [0, 1])}}>
				{score.mealRef}
			</div>
		</div>
	);
};
export const Ayet: React.FC<{t: number}> = ({t}) => (
	<>
		<World {...ayetState(t)} />
		<Grains t={t} />
		<Panel o={1} />
		<Meal t={t} />
		<Svg>
			<rect width={W} height={H} fill="#6E553C" opacity={ip(t, [0, 0.5], [1, 0])} />
		</Svg>
	</>
);

/* =========================================================
   7 SESSİZLİK — en alttaki T sütun, "?" tabelası
   ========================================================= */
const PLATE_W: [number, number] = [565, 3428];
const sessizState = (t: number): WS => {
	const a = ayetState(len('ayet'));
	const q = ip(t, [0.9, 1.45], [0, 1]);
	return {
		...a,
		shake: 0,
		flash: Z5,
		cam: camAt(t, [
			[0, 1620, 0.76, AYET_SY],
			[1.35, 3265, 1.45, 1000],
		]),
		extra: q > 0 ? <NamePlate x={PLATE_W[0]} y={PLATE_W[1]} s={0.6} o={q} glow={q * 0.8} /> : null,
	};
};
export const Sessiz: React.FC<{t: number}> = ({t}) => {
	const AL = len('ayet');
	return (
		<>
			<World {...sessizState(t)} />
			<Panel o={ip(t, [0, 0.6], [1, 0])} />
			<Meal t={AL} o={ip(t, [0, 0.45], [1, 0])} />
		</>
	);
};

/* =========================================================
   8 KAPANIŞ — kamera yükselir, sütun ve bugünün şehri aynı karede; Devam edecek… + logo
   ========================================================= */
const DEVAM_TXT = 'Devam edecek…';
export const End: React.FC<{t: number}> = ({t}) => {
	const base = sessizState(len('sessiz'));
	const st: WS = {
		...base,
		cam: camAt(t, [
			[0.2, 3265, 1.45, 1000],
			[3.4, 2420, 0.78, 1130],
		]),
		extra: <NamePlate x={PLATE_W[0]} y={PLATE_W[1]} s={0.6} glow={0.8} />,
	};
	const cream = ip(t, [4.3, 4.75], [0, 1]);
	const n = Math.round(ip(t, [4.8, 5.4], [0, DEVAM_TXT.length], (x) => x));
	const logo = ip(t, [5.55, 6.15], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<World {...st} />
			<Svg>
				<rect width={W} height={H} fill={C.cream} opacity={cream} />
			</Svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 74, color: C.green}}>
				{DEVAM_TXT.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM_TXT.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `scale(${0.8 + 0.2 * logo})`, filter: 'drop-shadow(0 18px 30px rgba(23,54,46,0.25))'}} />
			</div>
		</>
	);
};
