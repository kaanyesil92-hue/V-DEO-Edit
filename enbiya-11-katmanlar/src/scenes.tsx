import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {
	BigPillar,
	C,
	Catal,
	ECHO_IDX,
	FONT,
	Facade,
	GobekliRing,
	H,
	MEAL_LINES,
	Pompei,
	Pyramid,
	Svg,
	TPillar,
	Truva,
	W,
	echoStyle,
	ip,
	kf,
	pop,
	pulse,
} from './lib';
import score from './score.json';

const MT: number[] = score.mealTimes;
const len = (k: keyof typeof score.scenes) => score.scenes[k][1] - score.scenes[k][0];
const Cover: React.FC<{color: string; o: number}> = ({color, o}) => (o > 0 ? <rect width={W} height={H} fill={color} opacity={o} /> : null);

/* =========================================================
   1 MERAK (0–4 sn) — gece, dev T sütun; büyük cümle; sarsıntı; toprak yükselir
   ========================================================= */
const STARS = new Array(46).fill(0).map((_, i) => ({x: random('sx' + i) * W, y: 40 + random('sy' + i) * 1100, r: 1.5 + random('sr' + i) * 2.5, p: random('sp' + i) * 6}));
const L2_T = 1.7;
export const Hook: React.FC<{t: number}> = ({t}) => {
	const zoom = kf(t, [[0, 1.2], [0.5, 1.0], [4, 1.06]], Easing.out(Easing.cubic));
	const shake = t > L2_T && t < L2_T + 0.6 ? (random('hs' + Math.floor(t * 30)) - 0.5) * 34 * ip(t, [L2_T, L2_T + 0.6], [1, 0]) : 0;
	const soil = ip(t, [1.9, 3.6], [0, 1]);
	const soilTop = 1920 - soil * 1160;
	const hk = score.hook;
	const shadow = '0 4px 18px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.8)';
	return (
		<>
			<Svg>
				<defs>
					<linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#0B1B29" />
						<stop offset="0.6" stopColor="#1D3546" />
						<stop offset="1" stopColor="#4A4A44" />
					</linearGradient>
				</defs>
				<g transform={`translate(${shake},${shake * 0.4})`}>
					<rect x={-40} y={-40} width={W + 80} height={H + 80} fill="url(#hsky)" />
					{STARS.map((s, i) => (
						<circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F4EAD2" opacity={0.35 + 0.35 * Math.sin(t * 2 + s.p)} />
					))}
					<g transform={`translate(540,1430) scale(${zoom}) translate(-540,-1430) translate(0,280)`}>
						<path d="M-40,1420 Q260,1300 540,1350 T1120,1330 L1120,2300 L-40,2300 Z" fill="#1B2E3B" />
						<Pyramid x={880} y={1390} s={0.85} o={ip(t, [0.45, 0.7], [0, 0.9])} />
						<BigPillar />
						<rect x={-200} y={-400} width={W + 400} height={H + 800} fill={C.night} opacity={0.22} />
						<path d="M-40,1600 Q300,1540 560,1570 T1120,1560 L1120,2300 L-40,2300 Z" fill="#2B271F" />
					</g>
					{soil > 0 ? (
						<g>
							<rect x={-40} y={soilTop} width={W + 80} height={H} fill="#6E553C" />
							{[60, 150, 260].map((d) => (
								<rect key={d} x={-40} y={soilTop + d} width={W + 80} height={6} fill="#4F3D2B" opacity={0.5} />
							))}
							<rect x={-40} y={soilTop - 6} width={W + 80} height={10} fill="#5E7A43" opacity={ip(soil, [0.6, 1], [0, 1])} />
						</g>
					) : null}
				</g>
			</Svg>
			<div style={{position: 'absolute', left: 50, right: 50, top: 190, textAlign: 'center', fontFamily: FONT, transform: `translate(${shake}px,0)`}}>
				<div style={{fontWeight: 800, fontSize: 40, letterSpacing: 8, color: C.gold2, opacity: 1, textShadow: shadow}}>{hk.kicker}</div>
				<div style={{fontWeight: 900, fontSize: 84, lineHeight: 1.12, color: C.cream, marginTop: 18, textShadow: shadow}}>
					{hk.l1.map((w, i) => {
						const p = 1;
						return (
							<span key={i} style={{display: 'inline-block', margin: '0 12px', opacity: Math.min(1, p), transform: `scale(${0.6 + 0.4 * p})`, color: i === 1 ? C.gold2 : C.cream}}>
								{w}
							</span>
						);
					})}
				</div>
				<div
					style={{
						fontWeight: 900,
						fontSize: 84,
						lineHeight: 1.12,
						color: C.cream,
						marginTop: 30,
						opacity: ip(t, [L2_T, L2_T + 0.12], [0, 1]),
						transform: `scale(${t > L2_T ? 1.5 - 0.5 * Math.min(1, pop(t, L2_T, 0.3)) : 1.5})`,
						textShadow: shadow,
					}}
				>
					<span>sonra </span>
					<span style={{color: C.gold2}}>toprağın altında</span>
					<span> kayboldu.</span>
				</div>
			</div>
			<Svg>
				<Cover color={C.cream} o={ip(t, [3.65, 4.0], [0, 1])} />
			</Svg>
		</>
	);
};

/* =========================================================
   2 TOPRAK ALTI — her yer kendi karesinde; toprak (Pompeii'de kül) aşağıdan yükselir
   ========================================================= */
const G = 1430;
type Shot = {t0: number; t1: number; c: [number, number]; node: React.ReactNode; h: number; soil: string; ash?: boolean; whip?: boolean};
const SHOTS: Shot[] = [
	{t0: 0, t1: 2.4, c: [0.55, 2.15], h: 560, soil: '#A98962', node: <g transform={`translate(540,${G}) scale(1.7)`}><GobekliRing b={1} /></g>},
	{t0: 2.4, t1: 4.75, c: [2.95, 4.5], h: 700, soil: '#A98962', node: <g transform={`translate(540,${G}) scale(2.05)`}><Facade b={1} /></g>},
	{t0: 4.75, t1: 5.85, c: [5.05, 5.8], h: 510, soil: '#A98962', whip: true, node: <g transform={`translate(540,${G}) scale(1.55)`}><Truva b={1} /></g>},
	{t0: 5.85, t1: 6.95, c: [6.15, 6.9], h: 380, soil: '#A98962', whip: true, node: <g transform={`translate(540,${G}) scale(1.75)`}><Catal /></g>},
	{t0: 6.95, t1: 8.05, c: [7.2, 8.0], h: 480, soil: '#8E8A86', ash: true, whip: true, node: <g transform={`translate(540,${G}) scale(1.85)`}><Pompei /></g>},
];
const ASH = new Array(70).fill(0).map((_, i) => ({x: random('ax' + i) * W, d: random('ad' + i), v: 260 + random('av' + i) * 260, s: 3 + random('as' + i) * 5}));
const Vesuv: React.FC<{lt: number}> = ({lt}) => (
	<g transform={`translate(0,${G - 1380})`}>
		<path d="M-60,1380 L260,1000 Q330,940 400,960 L470,940 Q540,960 600,1010 L1140,1380 Z" fill="#7F7468" />
		{[0, 1, 2, 3].map((i) => (
			<circle key={i} cx={430 + Math.sin(lt * 2 + i) * 30 + i * 20} cy={900 - i * 90 - lt * 60} r={70 + i * 30} fill="#6B6560" opacity={0.55 - i * 0.1} />
		))}
	</g>
);
const ShotView: React.FC<{s: Shot; t: number}> = ({s, t}) => {
	const lt = t - s.t0;
	const c = ip(t, s.c, [0, 1]);
	const top = G - c * (s.h + 70);
	const z = ip(lt, [0, s.t1 - s.t0], [1.06, 1.0], (x) => x);
	return (
		<g transform={`translate(540,${G}) scale(${z}) translate(-540,${-G})`}>
			<rect width={W} height={H} fill="url(#gsky2)" />
			<path d="M-60,1330 Q240,1250 520,1300 T1140,1290 L1140,1400 L-60,1400 Z" fill="#DCC9A0" transform={`translate(0,${G - 1380})`} />
			{s.ash ? <Vesuv lt={lt} /> : null}
			<rect x={-60} y={G} width={W + 120} height={H} fill="#8F7050" />
			<rect x={-60} y={G - 4} width={W + 120} height={10} fill="#7FA35A" />
			{s.node}
			{c > 0 ? (
				<g>
					<rect x={-60} y={top} width={W + 120} height={G - top + 4} fill={s.soil} opacity={0.93} />
					{[0.25, 0.5, 0.75].map((f) => (
						<rect key={f} x={-60} y={top + (G - top) * f} width={W + 120} height={5} fill="#000" opacity={0.08} />
					))}
					{s.ash ? null : <rect x={-60} y={top - 8} width={W + 120} height={10} fill="#7FA35A" opacity={ip(c, [0.7, 1], [0, 1])} />}
				</g>
			) : null}
			{s.ash
				? ASH.map((a, i) => {
						const k = (lt * 0.9 + a.d) % 1;
						return <rect key={i} x={a.x} y={700 + k * a.v * 2.5} width={a.s} height={a.s} fill="#5E5955" opacity={0.7 * (1 - k)} />;
					})
				: null}
		</g>
	);
};
const MOUNDS = new Array(6).fill(0).map((_, i) => ({x: 95 + i * 178, w: 165 + (i % 3) * 30, h: 105 + ((i * 37) % 60), k: i % 4}));
const Mounds: React.FC<{lt: number}> = ({lt}) => {
	const z = ip(lt, [0, 1.6], [1.15, 1.0]);
	return (
		<g transform={`translate(540,${G}) scale(${z}) translate(-540,${-G})`}>
			<rect width={W} height={H} fill="url(#gsky2)" />
			<rect x={-60} y={G} width={W + 120} height={H} fill="#8F7050" />
			<rect x={-60} y={G - 4} width={W + 120} height={10} fill="#7FA35A" />
			{MOUNDS.map((m, i) => (
				<g key={i}>
					<g opacity={0.35} transform={`translate(${m.x},${G})`}>
						{m.k === 0 ? <TPillar x={0} y={0} s={0.32} /> : m.k === 1 ? <rect x={-30} y={-50} width={60} height={50} fill={C.mud} /> : m.k === 2 ? <rect x={-6} y={-60} width={12} height={60} fill={C.marble} /> : <rect x={-40} y={-30} width={80} height={30} fill="#A59372" />}
					</g>
					<path d={`M${m.x - m.w / 2},${G} Q${m.x},${G - m.h * 2} ${m.x + m.w / 2},${G} Z`} fill="#A98962" opacity={0.9} />
					<path d={`M${m.x - m.w / 2},${G} Q${m.x},${G - m.h * 2} ${m.x + m.w / 2},${G}`} fill="none" stroke="#7FA35A" strokeWidth={6} />
				</g>
			))}
		</g>
	);
};
export const Gomulu: React.FC<{t: number}> = ({t}) => {
	const i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1);
	const cur = i >= 0 ? SHOTS[i] : null;
	const WH = 0.16;
	const inWhip = cur && cur.whip && t - cur.t0 < WH;
	const p = inWhip && cur ? Easing.inOut(Easing.cubic)((t - cur.t0) / WH) : 1;
	const prev = i > 0 ? SHOTS[i - 1] : null;
	const last = SHOTS[SHOTS.length - 1];
	return (
		<Svg>
			<defs>
				<linearGradient id="gsky2" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#F7EDD6" />
					<stop offset="1" stopColor="#EBD3A2" />
				</linearGradient>
			</defs>
			{cur ? (
				<>
					{inWhip && prev ? (
						<g transform={`translate(${-p * W},0)`}>
							<ShotView s={prev} t={prev.t1 - 0.01} />
						</g>
					) : null}
					<g transform={`translate(${(1 - p) * W},0)`}>
						<ShotView s={cur} t={t} />
					</g>
					{i === 1 && t - cur.t0 < 0.35 && prev ? (
						<g opacity={1 - (t - cur.t0) / 0.35}>
							<ShotView s={prev} t={prev.t1 - 0.01} />
						</g>
					) : null}
				</>
			) : (
				<>
					<Mounds lt={t - last.t1} />
					{t - last.t1 < 0.3 ? (
						<g opacity={1 - (t - last.t1) / 0.3}>
							<ShotView s={last} t={last.t1 - 0.01} />
						</g>
					) : null}
				</>
			)}
			<Cover color={C.cream} o={Math.max(ip(t, [0, 0.35], [1, 0]), ip(t, [9.3, 9.6], [0, 1]))} />
		</Svg>
	);
};

/* =========================================================
   3 YENİ TOPLULUKLAR — ayrı bir şehir: gökdelenler yükselir (antik kentlerle aynı karede değil)
   ========================================================= */
const TOWERS = [
	{x: 90, w: 120, h: 520, c: '#7F98A8'},
	{x: 215, w: 110, h: 760, c: '#94AEBD'},
	{x: 330, w: 130, h: 600, c: '#6E8798'},
	{x: 460, w: 120, h: 900, c: '#A4BCC8'},
	{x: 590, w: 140, h: 700, c: '#7A93A4'},
	{x: 720, w: 110, h: 820, c: '#8EA8B8'},
	{x: 840, w: 130, h: 560, c: '#6F8899'},
	{x: 975, w: 140, h: 680, c: '#97B0BF'},
];
const GY = 1560;
export const Yeni: React.FC<{t: number}> = ({t}) => {
	const tilt = ip(t, [0, 4.8], [0, -60], (x) => x);
	return (
		<Svg>
			<defs>
				<linearGradient id="ysky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#E6EEF0" />
					<stop offset="1" stopColor="#F6EAD0" />
				</linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#ysky)" />
			<g transform={`translate(0,${tilt})`}>
				{/* yeni gün: güneş ufuktan yükselir, kuşlar geçer */}
				<circle cx={760} cy={ip(t, [0, 3.2], [GY + 40, GY - 820], Easing.out(Easing.cubic))} r={110} fill="#F6D58A" opacity={0.9} />
				<circle cx={760} cy={ip(t, [0, 3.2], [GY + 40, GY - 820], Easing.out(Easing.cubic))} r={190} fill="#F6D58A" opacity={0.18} />
				{[0, 1, 2, 3, 4].map((b) => {
					const bx = -120 + (t * 260 + b * 70) % 1400;
					const by = 760 + b * 38 + Math.sin(t * 3 + b) * 10;
					const f = Math.sin(t * 14 + b * 1.7) * 12;
					return <path key={b} d={`M${bx - 26},${by - f} Q${bx - 12},${by - 14} ${bx},${by} Q${bx + 12},${by - 14} ${bx + 26},${by - f}`} stroke="#4E5E66" strokeWidth={5} fill="none" strokeLinecap="round" />;
				})}
				{TOWERS.map((tw, i) => {
					const g = ip(t, [1.45 + i * 0.1, 2.15 + i * 0.1], [0, 1], Easing.out(Easing.cubic));
					if (g <= 0) return null;
					const h = tw.h * g;
					const rows = Math.floor(h / 46);
					return (
						<g key={i}>
							<rect x={tw.x - tw.w / 2} y={GY - h} width={tw.w} height={h} fill={tw.c} stroke="#55697A" strokeWidth={3} />
							<rect x={tw.x + tw.w / 2 - 24} y={GY - h} width={24} height={h} fill="#000" opacity={0.08} />
							{new Array(rows).fill(0).map((_, r) =>
								[0, 1, 2].map((k) => <rect key={`${r}-${k}`} x={tw.x - tw.w / 2 + 12 + k * ((tw.w - 24) / 3)} y={GY - h + 16 + r * 46} width={(tw.w - 24) / 3 - 10} height={24} fill="#EEF4F6" opacity={0.7} />),
							)}
						</g>
					);
				})}
				<rect x={-60} y={GY} width={W + 120} height={600} fill="#5C6168" />
				<rect x={-60} y={GY + 120} width={W + 120} height={10} fill="#E8E2D0" opacity={0.6} strokeDasharray="40 30" />
				<rect x={-60} y={GY + 250} width={W + 120} height={500} fill="#8F8F86" />
			</g>
			<Cover color={C.cream} o={ip(t, [0, 0.4], [1, 0])} />
		</Svg>
	);
};

/* =========================================================
   4 İBRET — Efes'i gezenler: bilet, fotoğraf, selfie; "ama" ile durgunluk, yerin altına iniş
   ========================================================= */
const PEOPLE = [
	{x: 120, c: '#3F6E66', h: 1.0, shot: 2.1},
	{x: 330, c: '#8A6A44', h: 1.08, shot: 0.9},
	{x: 545, c: '#5D6B78', h: 0.96, shot: 1.25, selfie: true},
	{x: 760, c: '#7A4E4E', h: 1.05, shot: 1.5},
	{x: 965, c: '#4E5E3E', h: 0.98, shot: 2.55},
];
const FREEZE = 3.45;
const Person: React.FC<{x: number; c: string; h: number; t: number; shot: number; frozen: boolean; selfie?: boolean}> = ({x, c, h, t, shot, frozen, selfie}) => {
	const tt = frozen ? FREEZE : t;
	const bob = Math.sin(tt * 2.2 + x) * 6;
	const fl = frozen ? 0 : pulse(t, shot, 0.04, 0.25);
	const y = 1560 + bob;
	if (selfie) {
		// özçekim: kişi bize dönük (yüz çizilmez), telefon önünde, havada
		return (
			<g transform={`translate(${x},${y}) scale(${h})`}>
				<rect x={-78} y={30} width={156} height={420} rx={70} fill={c} />
				<circle cx={0} cy={-20} r={58} fill={c} />
				{fl > 0 ? <circle cx={0} cy={-20} r={90 + 60 * fl} fill="#FFFFFF" opacity={fl * 0.55} /> : null}
				<path d="M-50,60 L-120,-150" stroke={c} strokeWidth={34} strokeLinecap="round" />
				<rect x={-160} y={-262} width={70} height={116} rx={10} fill="#22262A" />
				<circle cx={-140} cy={-242} r={7} fill="#5B6670" />
			</g>
		);
	}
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
const IbretInner: React.FC<{t: number}> = ({t}) => {
	const frozen = t >= FREEZE;
	const gray = 0.75 * Math.min(ip(t, [FREEZE, FREEZE + 0.6], [0, 1]), ip(t, [7.6, 8.4], [1, 0]));
	const down = ip(t, [6.7, 8.4], [0, 1800], Easing.inOut(Easing.cubic));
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
					<rect y={1920} width={W} height={1900} fill="url(#gsoil)" />
					{[2100, 2320, 2560].map((y) => (
						<rect key={y} x={0} y={y} width={W} height={6} fill="#5E4A36" opacity={0.4} />
					))}
					<ellipse cx={540} cy={3000} rx={520} ry={300} fill="#C9A97C" opacity={0.35 * ip(t, [7.6, 8.8], [0, 1])} />
					<g opacity={ip(t, [7.4, 8.6], [0.45, 0.85])}>
						<TPillar x={250} y={3200} s={1.55} />
						<TPillar x={540} y={3200} s={1.8} />
						<TPillar x={830} y={3200} s={1.55} />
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


export const Ibret: React.FC<{t: number}> = ({t}) => (
	<>
		<IbretInner t={t} />
		<Svg>
			<Cover color={C.cream} o={Math.max(ip(t, [0, 0.4], [1, 0]), ip(t, [9.1, 9.6], [0, 1]))} />
		</Svg>
	</>
);

/* =========================================================
   5 ÂYET — en sade ve ağırbaşlı sahne: krem zemin, Arapça metin, Diyanet meali; yavaş
   Kaynak: acikkuran.com, Enbiyâ 21/11 (Arapça metin ve Diyanet İşleri meali birebir)
   ========================================================= */
const AR_LINES = ['وَكَمْ قَصَمْنَا مِن قَرْيَةٍ كَانَتْ ظَالِمَةً', 'وَأَنشَأْنَا بَعْدَهَا قَوْمًا آخَرِينَ'];
const AFS = 54;
const AR_FS = 82;
const ALH = 78;
const AY0 = 960;
const AyetBody: React.FC<{t: number}> = ({t}) => {
	let idx = 0;
	return (
		<>
			<div style={{position: 'absolute', left: 80, right: 80, top: 450, textAlign: 'center', opacity: ip(t, [0, 0.9], [0.25, 1])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 11. ÂYET</div>
				<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 560, textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri, serif', fontSize: AR_FS, lineHeight: '140px', color: C.green}}>
				{AR_LINES.map((l, i) => (
					<div key={i} style={{opacity: ip(t, [0.3 + i * 0.8, 1.6 + i * 0.8], [0, 1])}}>
						{l}
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 340, right: 340, top: 900, height: 2, background: C.gold2, opacity: ip(t, [2.2, 3.0], [0, 0.6])}} />
			{MEAL_LINES.map((ln, li) => (
				<div key={li} style={{position: 'absolute', left: 50, right: 50, top: AY0 + li * ALH, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: AFS, lineHeight: `${ALH}px`, color: C.green}}>
					{ln.map((w, wi) => {
						const i = idx++;
						const t0 = MT[i] - 0.12;
						const op = ip(t, [t0, t0 + 0.6], [0, 1]);
						const isE = ECHO_IDX.includes(i);
						const u = isE ? ip(t, [t0 + 0.5, t0 + 1.5], [0, 1]) : 0;
						return (
							<span key={wi} style={{display: 'inline-block', margin: '0 10px', opacity: op, transform: `translateY(${(1 - op) * 10}px)`, ...(isE ? echoStyle(u) : {})}}>
								{w}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: AY0 + MEAL_LINES.length * ALH + 10, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, opacity: ip(t, [score.mealRefT, score.mealRefT + 0.8], [0, 1])}}>
				{score.mealRef}
			</div>
		</>
	);
};
const AyetBg: React.FC<{t: number}> = ({t}) => (
	<Svg>
		<defs>
			<linearGradient id="abg" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={C.cream} />
				<stop offset="1" stopColor={C.cream2} />
			</linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#abg)" />
		<g opacity={0.22} transform={`translate(0,${ip(t, [0, 13], [0, -12], (x) => x)})`}>
			{[
				[160, 300, 120],
				[520, 380, 150],
				[900, 320, 110],
			].map(([x, w, h]) => (
				<path key={x} d={`M${x - w / 2},1760 Q${x},${1760 - h * 2} ${x + w / 2},1760 Z`} fill="#A98962" />
			))}
			<rect y={1756} width={W} height={200} fill="#A98962" />
		</g>
	</Svg>
);
export const Ayet: React.FC<{t: number}> = ({t}) => (
	<>
		<AyetBg t={t} />
		<AyetBody t={t} />
	</>
);

/* =========================================================
   6 SON — Devam edecek… + logo
   ========================================================= */
const DEVAM_TXT = 'Devam edecek…';
export const End: React.FC<{t: number}> = ({t}) => {
	const n = Math.round(ip(t, [1.0, 1.6], [0, DEVAM_TXT.length], (x) => x));
	const logo = ip(t, [1.75, 2.4], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<AyetBg t={len('ayet') + t} />
			<div style={{position: 'absolute', inset: 0, opacity: ip(t, [0, 0.7], [1, 0])}}>
				<AyetBody t={len('ayet')} />
			</div>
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
